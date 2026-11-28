import * as pdfjsLib from 'pdfjs-dist';
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { escapeHtml } from '../abnt/formatter';
import { createDefaultLifeProjectData } from '../abnt/lifeProjectHelpers';
import { DocumentTypeId, LifeProjectData, SectionKind } from '../abnt/types';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;

export interface ExtractedPdfSection {
  id: string;
  title: string;
  kind: SectionKind;
  level: 1 | 2 | 3;
  html: string;
  plainText: string;
}

export interface PdfExtractionPreview {
  fileName: string;
  pageCount: number;
  detectedType: DocumentTypeId;
  detectedTitle: string;
  detectedSubtitle: string;
  detectedAuthor: string;
  detectedCity: string;
  detectedYear: string;
  detectedPeriodRange: string;
  sections: ExtractedPdfSection[];
  rawText: string;
  lifeProject?: LifeProjectData;
}

interface PositionedTextItem {
  str: string;
  x: number;
  y: number;
  fontSize: number;
}

interface ReconstructedLine {
  text: string;
  fontSize: number;
  y: number;
  page: number;
}

const LIFE_PROJECT_CHAPTERS: { num: string; pattern: RegExp; title: string; kind: SectionKind }[] = [
  { num: '1', pattern: /^(?:1\.?\s+)?minha\s+vis[aã]o\s+de\s+futuro\b/i, title: 'Minha visão de futuro', kind: 'custom_textual' },
  { num: '2', pattern: /^(?:2\.?\s+)?minha\s+principal\s+meta\b/i, title: 'Minha principal meta', kind: 'custom_textual' },
  { num: '3', pattern: /^(?:3\.?\s+)?an[aá]lise\s+swot\b/i, title: 'Análise SWOT', kind: 'swot' },
  { num: '4', pattern: /^(?:4\.?\s+)?estrat[eé]gias\s+e\s+a[cç][oõ]es\b/i, title: 'Estratégias e ações', kind: 'plano_acao' },
  { num: '5', pattern: /^(?:5\.?\s+)?indicadores\s+de\s+progresso\b/i, title: 'Indicadores de progresso', kind: 'indicadores' },
  { num: '6', pattern: /^(?:6\.?\s+)?revis[aã]o\s+e\s+ajustes\b/i, title: 'Revisão e ajustes', kind: 'cronograma' },
  { num: '7', pattern: /^(?:7\.?\s+)?minha\s+vis[aã]o\s+para\s+2030\b/i, title: 'Minha visão para 2030', kind: 'custom_textual' },
  { num: '8', pattern: /^(?:8\.?\s+)?considera[cç][oõ]es\s+finais\b/i, title: 'Considerações finais', kind: 'conclusao' },
];

function linesToHtml(lines: string[]): string {
  const blocks: string[] = [];
  let listItems: string[] = [];
  let paragraphBuf: string[] = [];

  const flushParagraph = () => {
    if (paragraphBuf.length > 0) {
      const joined = paragraphBuf.join(' ').replace(/\s+/g, ' ').trim();
      if (joined) {
        blocks.push(`<p>${escapeHtml(joined)}</p>`);
      }
      paragraphBuf = [];
    }
  };

  const flushList = () => {
    if (listItems.length > 0) {
      blocks.push(`<ul>${listItems.map((li) => `<li>${escapeHtml(li)}</li>`).join('')}</ul>`);
      listItems = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      flushParagraph();
      continue;
    }

    const bulletMatch = line.match(/^(?:[•●▪\-–*]|\d+[.)])\s+(.+)$/);
    if (bulletMatch) {
      flushParagraph();
      listItems.push(bulletMatch[1].trim());
      continue;
    }

    flushList();
    paragraphBuf.push(line);
    if (/[.!?…:]$/.test(line) && paragraphBuf.join(' ').length > 140) {
      flushParagraph();
    }
  }

  flushList();
  flushParagraph();

  return blocks.length > 0 ? blocks.join('') : '<p></p>';
}

function parseSwotFromText(text: string) {
  const swot = { forces: [] as string[], weaknesses: [] as string[], opportunities: [] as string[], threats: [] as string[] };
  let activeKey: keyof typeof swot | null = null;

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    if (/^for[cç]as\b/i.test(line)) {
      activeKey = 'forces';
      const rest = line.replace(/^for[cç]as\s*[:-]?\s*/i, '').trim();
      if (rest) swot.forces.push(rest);
      continue;
    }
    if (/^fraquezas\b/i.test(line)) {
      activeKey = 'weaknesses';
      const rest = line.replace(/^fraquezas\s*[:-]?\s*/i, '').trim();
      if (rest) swot.weaknesses.push(rest);
      continue;
    }
    if (/^oportunidades\b/i.test(line)) {
      activeKey = 'opportunities';
      const rest = line.replace(/^oportunidades\s*[:-]?\s*/i, '').trim();
      if (rest) swot.opportunities.push(rest);
      continue;
    }
    if (/^amea[cç]as\b/i.test(line)) {
      activeKey = 'threats';
      const rest = line.replace(/^amea[cç]as\s*[:-]?\s*/i, '').trim();
      if (rest) swot.threats.push(rest);
      continue;
    }

    if (activeKey) {
      const cleaned = line.replace(/^(?:[•●▪\-–*]|\d+[.)])\s+/, '').trim();
      if (cleaned) swot[activeKey].push(cleaned);
    }
  }
  return swot;
}

function parseListItemsFromSection(text: string): string[] {
  const items: string[] = [];
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const match = line.match(/^(?:[•●▪\-–*]|\d+[.)])\s+(.+)$/);
    if (match) {
      items.push(match[1].trim());
    } else if (line.length > 6) {
      items.push(line);
    }
  }
  return items;
}

function isLikelyHeading(line: ReconstructedLine, medianFontSize: number): { isHeading: boolean; level: 1 | 2 | 3 } {
  const text = line.text.trim();
  if (!text || text.length > 110) return { isHeading: false, level: 1 };

  for (const ch of LIFE_PROJECT_CHAPTERS) {
    if (ch.pattern.test(text)) {
      return { isHeading: true, level: 1 };
    }
  }

  const numberedSub = text.match(/^(\d+)\.(\d+)(?:\.(\d+))?\s+\S+/);
  if (numberedSub && !/[.!?]$/.test(text)) {
    return { isHeading: true, level: numberedSub[3] ? 3 : 2 };
  }

  const numberedTop = text.match(/^(\d+)\.?\s+[A-ZÀ-Ú]/);
  if (numberedTop && text.length <= 75 && !/[.!?]$/.test(text)) {
    return { isHeading: true, level: 1 };
  }

  if (line.fontSize >= medianFontSize * 1.18 && text.length <= 80 && !/[.,;!?]$/.test(text)) {
    return { isHeading: true, level: 1 };
  }

  if (/^[A-ZÀ-Ú0-9\s\-–—:]{4,60}$/.test(text) && !/\d{4}/.test(text)) {
    return { isHeading: true, level: 1 };
  }

  return { isHeading: false, level: 1 };
}

export async function extractPdfToPreview(file: File): Promise<PdfExtractionPreview> {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;

  const allLines: ReconstructedLine[] = [];
  const allFontSizes: number[] = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();

    const rawItems: PositionedTextItem[] = [];
    for (const item of textContent.items) {
      if ('str' in item && item.str.trim()) {
        const fontSize = Math.abs(item.transform?.[0] || item.height || 12);
        rawItems.push({
          str: item.str,
          x: item.transform?.[4] ?? 0,
          y: item.transform?.[5] ?? 0,
          fontSize,
        });
        allFontSizes.push(fontSize);
      }
    }

    // Group items into horizontal lines (Y descending in PDF coordinate space)
    rawItems.sort((a, b) => b.y - a.y || a.x - b.x);
    const pageLines: { y: number; items: PositionedTextItem[] }[] = [];

    for (const item of rawItems) {
      const existing = pageLines.find((l) => Math.abs(l.y - item.y) <= Math.max(3, item.fontSize * 0.35));
      if (existing) {
        existing.items.push(item);
      } else {
        pageLines.push({ y: item.y, items: [item] });
      }
    }

    for (const lineGroup of pageLines) {
      lineGroup.items.sort((a, b) => a.x - b.x);
      const text = lineGroup.items.map((i) => i.str).join(' ').replace(/\s+/g, ' ').trim();
      const avgFont =
        lineGroup.items.reduce((acc, i) => acc + i.fontSize, 0) / Math.max(1, lineGroup.items.length);
      if (text) {
        allLines.push({ text, fontSize: avgFont, y: lineGroup.y, page: pageNum });
      }
    }

    // Add blank line separator between pages
    allLines.push({ text: '', fontSize: 12, y: 0, page: pageNum });
  }

  const sortedFonts = [...allFontSizes].sort((a, b) => a - b);
  const medianFontSize = sortedFonts[Math.floor(sortedFonts.length / 2)] || 12;

  const rawText = allLines.map((l) => l.text).join('\n').trim();
  const isLifeProject =
    /projeto\s+de\s+vida/i.test(rawText) ||
    LIFE_PROJECT_CHAPTERS.filter((ch) => ch.pattern.test(rawText) || new RegExp(ch.title, 'i').test(rawText)).length >= 3;

  // Attempt conservative metadata extraction (only from actual text, never invented)
  const firstPageLines = allLines.filter((l) => l.page === 1 && l.text.trim()).map((l) => l.text.trim());
  let detectedTitle = file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim();
  let detectedAuthor = '';
  let detectedYear = '';
  let detectedPeriodRange = '';
  const detectedCity = '';

  const periodMatch = rawText.match(/\b(202\d\s*[–\-aà]\s*203\d)\b/i);
  if (periodMatch) {
    detectedPeriodRange = periodMatch[1].replace(/\s*[-aà]\s*/i, '–').replace(/\s+/g, '');
  }

  const titleCandidate = firstPageLines.find((l) => /projeto\s+de\s+vida/i.test(l));
  if (titleCandidate && titleCandidate.length < 90) {
    detectedTitle = titleCandidate;
  }

  const authorPrefix = firstPageLines.find((l) => /^(autor|nome|aluno)\s*:/i.test(l));
  if (authorPrefix) {
    detectedAuthor = authorPrefix.replace(/^(autor|nome|aluno)\s*:\s*/i, '').trim();
  } else if (isLifeProject) {
    // Check if file name carries person's name
    const cleanFile = file.name
      .replace(/\.pdf$/i, '')
      .replace(/\(\d+\)$/, '')
      .replace(/projeto[_\s]+de[_\s]+vida[_\s]*/i, '')
      .replace(/[_]+/g, ' ')
      .trim();
    if (cleanFile.length > 3) {
      detectedAuthor = cleanFile;
    }
  }

  const yearMatch = firstPageLines.join(' ').match(/\b(202[4-9]|203\d)\b/);
  if (yearMatch) {
    detectedYear = yearMatch[1];
  }

  // Split reconstructed lines into sections preserving order
  const sections: ExtractedPdfSection[] = [];
  let currentTitle = isLifeProject ? 'Introdução' : 'Conteúdo Extraído';
  let currentKind: SectionKind = isLifeProject ? 'introducao' : 'desenvolvimento';
  let currentLevel: 1 | 2 | 3 = 1;
  let currentLines: string[] = [];

  const pushCurrent = () => {
    const nonEmpty = currentLines.filter((l) => l.trim().length > 0);
    if (nonEmpty.length === 0) return;

    const cleanTitle = currentTitle.replace(/^\d+(?:\.\d+)*\.?\s+/, '').trim() || currentTitle;
    const plainText = currentLines.join('\n').trim();
    sections.push({
      id: `imp_${sections.length + 1}`,
      title: cleanTitle,
      kind: currentKind,
      level: currentLevel,
      html: linesToHtml(currentLines),
      plainText,
    });
  };

  for (const lineObj of allLines) {
    const trimmed = lineObj.text.trim();
    if (!trimmed) {
      currentLines.push('');
      continue;
    }

    // Skip isolated page numbers or standalone TOC header lines
    if (/^\d{1,3}$/.test(trimmed)) continue;

    const lifeMatch = LIFE_PROJECT_CHAPTERS.find((ch) => ch.pattern.test(trimmed));
    if (lifeMatch) {
      pushCurrent();
      currentTitle = lifeMatch.title;
      currentKind = lifeMatch.kind;
      currentLevel = 1;
      currentLines = [];
      continue;
    }

    const headingCheck = isLikelyHeading(lineObj, medianFontSize);
    if (headingCheck.isHeading && !/^(projeto\s+de\s+vida|sum[aá]rio)$/i.test(trimmed)) {
      pushCurrent();
      currentTitle = trimmed;
      currentKind = /considera[cç][oõ]es|conclus[aã]o/i.test(trimmed)
        ? 'conclusao'
        : /refer[eê]ncias/i.test(trimmed)
          ? 'referencias'
          : /introdu[cç][aã]o/i.test(trimmed)
            ? 'introducao'
            : 'custom_textual';
      currentLevel = headingCheck.level;
      currentLines = [];
      continue;
    }

    currentLines.push(trimmed);
  }
  pushCurrent();

  // Populate structured LifeProjectData from extracted chapters if available (without inventing)
  let lifeProject: LifeProjectData | undefined;
  if (isLifeProject) {
    lifeProject = createDefaultLifeProjectData();
    const swotSec = sections.find((s) => s.kind === 'swot');
    if (swotSec) {
      const parsedSwot = parseSwotFromText(swotSec.plainText);
      if (
        parsedSwot.forces.length ||
        parsedSwot.weaknesses.length ||
        parsedSwot.opportunities.length ||
        parsedSwot.threats.length
      ) {
        lifeProject.swot = parsedSwot;
      }
    }

    const actionSec = sections.find((s) => s.kind === 'plano_acao');
    if (actionSec) {
      const extractedActions = parseListItemsFromSection(actionSec.plainText);
      if (extractedActions.length > 0) {
        lifeProject.actionPlan = extractedActions.map((text, idx) => ({
          id: `strat_imp_${idx + 1}`,
          strategy: text,
          objective: '',
          action: '',
          deadline: '',
          resources: '',
          status: '',
          completionIndicator: '',
        }));
      }
    }

    const indSec = sections.find((s) => s.kind === 'indicadores');
    if (indSec) {
      const extractedInds = parseListItemsFromSection(indSec.plainText);
      if (extractedInds.length > 0) {
        lifeProject.indicators = extractedInds.map((text, idx) => ({
          id: `ind_imp_${idx + 1}`,
          name: text,
          metric: '',
          target: '',
          current: '',
          frequency: '',
        }));
      }
    }
  }

  return {
    fileName: file.name,
    pageCount: pdf.numPages,
    detectedType: isLifeProject ? 'projeto_de_vida' : 'trabalho_academico',
    detectedTitle: detectedTitle || 'Documento Importado',
    detectedSubtitle: '',
    detectedAuthor,
    detectedCity,
    detectedYear: detectedYear || String(new Date().getFullYear()),
    detectedPeriodRange,
    sections,
    rawText,
    lifeProject,
  };
}
