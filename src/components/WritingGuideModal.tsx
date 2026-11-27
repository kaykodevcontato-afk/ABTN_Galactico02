import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Circle,
  Compass,
  FileText,
  Lightbulb,
  Quote,
  Sparkles,
  X,
} from 'lucide-react';
import { countWordsAndChars } from '../abnt/formatter';
import { SECTION_GUIDES, getWorkflowStagesForType } from '../abnt/guideContent';
import { DOCUMENT_TYPE_SPECS } from '../abnt/standards';
import { AbntDocument, DocumentTypeId, SectionKind } from '../abnt/types';

interface WritingGuideModalProps {
  doc: AbntDocument | null;
  activeSectionKind?: SectionKind;
  onJumpToSection?: (sectionId: string) => void;
  onInsertTemplateInSection?: (sectionId: string, html: string) => void;
  onOpenMetadataModal?: () => void;
  onOpenComplianceModal?: () => void;
  onClose: () => void;
}

export const WritingGuideModal: React.FC<WritingGuideModalProps> = ({
  doc,
  activeSectionKind,
  onJumpToSection,
  onInsertTemplateInSection,
  onOpenMetadataModal,
  onOpenComplianceModal,
  onClose,
}) => {
  const [tab, setTab] = useState<'roadmap' | 'sections' | 'abnt_rules'>(
    doc ? 'roadmap' : 'sections'
  );
  const [previewDocType, setPreviewDocType] = useState<DocumentTypeId>(doc?.type || 'tcc');
  const [selectedGuideKind, setSelectedGuideKind] = useState<SectionKind>(
    activeSectionKind || 'introducao'
  );

  const effectiveType = doc?.type || previewDocType;
  const spec = DOCUMENT_TYPE_SPECS[effectiveType];
  const stages = getWorkflowStagesForType(effectiveType);
  const selectedGuide = SECTION_GUIDES[selectedGuideKind] || SECTION_GUIDES.introducao;

  const isStageCompleted = (kinds: SectionKind[]): boolean => {
    if (!doc) return false;
    return kinds.some((k) => {
      if (k === 'capa' || k === 'folha_rosto') {
        return Boolean(doc.metadata.institution.trim() && doc.metadata.author.trim() && doc.metadata.title.trim());
      }
      if (k === 'referencias') {
        return doc.references.length > 0;
      }
      const sec = doc.sections.find((s) => s.kind === k && s.enabled);
      return sec ? countWordsAndChars(sec.content).words >= 15 : false;
    });
  };

  const findSectionForStage = (kinds: SectionKind[]) => {
    if (!doc) return undefined;
    return doc.sections.find((s) => kinds.includes(s.kind) && s.enabled) || doc.sections.find((s) => kinds.includes(s.kind));
  };

  const writableGuideKinds: SectionKind[] = [
    'introducao',
    'desenvolvimento',
    'metodologia',
    'resultados',
    'discussao',
    'conclusao',
    'resumo',
    'abstract',
    'agradecimentos',
    'dedicatoria',
    'epigrafe',
    'referencias',
    'apendice',
    'anexo',
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Compass className="w-5 h-5 text-blue-900 dark:text-blue-400" />
              <span>Guia de Construção do Trabalho</span>
            </h2>

            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => setTab('roadmap')}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  tab === 'roadmap'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Passo a Passo ({spec.name})
              </button>
              <button
                type="button"
                onClick={() => setTab('sections')}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  tab === 'sections'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Como Escrever Cada Seção
              </button>
              <button
                type="button"
                onClick={() => setTab('abnt_rules')}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  tab === 'abnt_rules'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Regras ABNT Rápidas
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {tab === 'roadmap' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Roteiro adaptado para <strong className="text-slate-800 dark:text-slate-200">{spec.name}</strong> · {spec.governingStandard}
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 mt-0.5">
                    Siga as etapas na ordem recomendada para estruturar seu conteúdo com segurança antes de exportar.
                  </p>
                </div>

                {!doc && (
                  <select
                    value={previewDocType}
                    onChange={(e) => setPreviewDocType(e.target.value as DocumentTypeId)}
                    className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  >
                    {Object.values(DOCUMENT_TYPE_SPECS).map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="space-y-3">
                {stages.map((stage) => {
                  const done = isStageCompleted(stage.relatedKinds);
                  const targetSec = findSectionForStage(stage.relatedKinds);

                  return (
                    <div
                      key={stage.step}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3">
                        {done ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
                        ) : (
                          <Circle className="w-5 h-5 text-slate-300 dark:text-slate-600 mt-0.5 shrink-0" />
                        )}
                        <div>
                          <div className="text-xs font-mono text-blue-900 dark:text-blue-400 tabular-nums">
                            Etapa {stage.step} de {stages.length} {done ? '· Preenchida' : ''}
                          </div>
                          <h3 className="text-sm font-display font-bold text-slate-900 dark:text-white">
                            {stage.title}
                          </h3>
                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                            {stage.description}
                          </p>
                        </div>
                      </div>

                      {doc && (
                        <div className="flex items-center gap-2 shrink-0 pl-8 sm:pl-0">
                          {stage.relatedKinds.includes('capa') && onOpenMetadataModal ? (
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onOpenMetadataModal();
                              }}
                              className="px-3 py-1.5 text-xs font-medium text-blue-900 dark:text-blue-400 border border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded-lg flex items-center gap-1.5 cursor-pointer"
                            >
                              <span>Preencher dados</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          ) : targetSec && onJumpToSection ? (
                            <button
                              type="button"
                              onClick={() => {
                                onJumpToSection(targetSec.id);
                                onClose();
                              }}
                              className="px-3 py-1.5 text-xs font-medium text-white bg-blue-900 hover:bg-blue-800 rounded-lg flex items-center gap-1.5 cursor-pointer"
                            >
                              <span>Ir para {targetSec.title}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          ) : null}

                          {stage.step === stages.length && onOpenComplianceModal && (
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onOpenComplianceModal();
                              }}
                              className="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                            >
                              Verificar trabalho
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'sections' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-4 space-y-1">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 px-2 pb-1">
                  Escolha uma seção para consultar
                </p>
                {writableGuideKinds.map((kind) => {
                  const g = SECTION_GUIDES[kind];
                  const active = selectedGuideKind === kind;
                  return (
                    <button
                      key={kind}
                      type="button"
                      onClick={() => setSelectedGuideKind(kind)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-blue-900 text-white'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {g.title}
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-8 space-y-5">
                <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 space-y-4">
                  <div>
                    <h3 className="text-base font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <BookOpenCheck className="w-4 h-4 text-blue-900 dark:text-blue-400" />
                      <span>{selectedGuide.title}</span>
                    </h3>
                    <p className="text-sm text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
                      {selectedGuide.purpose}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      O que incluir nesta parte:
                    </p>
                    <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                      {selectedGuide.checklist.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-blue-900 dark:text-blue-400 font-bold">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3 rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50/70 dark:bg-amber-950/30 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                    <Lightbulb className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      <strong>O que evitar:</strong> {selectedGuide.avoid}
                    </span>
                  </div>

                  {selectedGuide.starterTemplateHtml && (
                    <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          Modelo de texto inicial (editável)
                        </p>
                        {doc && onInsertTemplateInSection && (
                          (() => {
                            const matchingSec = doc.sections.find((s) => s.kind === selectedGuide.kind && s.enabled);
                            if (!matchingSec) return null;
                            return (
                              <button
                                type="button"
                                onClick={() => {
                                  onInsertTemplateInSection(matchingSec.id, selectedGuide.starterTemplateHtml);
                                  onClose();
                                }}
                                className="px-3 py-1.5 text-xs font-medium text-white bg-blue-900 hover:bg-blue-800 rounded-lg flex items-center gap-1.5 cursor-pointer"
                              >
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>Inserir roteiro em {matchingSec.title}</span>
                              </button>
                            );
                          })()
                        )}
                      </div>
                      <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 space-y-2 leading-relaxed">
                        {selectedGuide.starterTemplateHtml
                          .split(/<\/p>|<\/h2>/)
                          .map((chunk) => chunk.replace(/<[^>]+>/g, '').trim())
                          .filter(Boolean)
                          .map((para, idx) => (
                            <p key={idx}>{para}</p>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {tab === 'abnt_rules' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                <h3 className="text-sm font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-900 dark:text-blue-400" />
                  <span>Layout A4 e Tipografia (NBR 14724:2024/2025)</span>
                </h3>
                <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 leading-relaxed">
                  <li>• Papel A4 com margens: 3 cm (superior e esquerda) e 2 cm (inferior e direita).</li>
                  <li>• Fonte Times New Roman ou Arial, tamanho 12 pt no texto e 10 pt em citações longas, notas e legendas.</li>
                  <li>• Espaçamento 1,5 entre linhas no texto e recuo de 1,25 cm na primeira linha dos parágrafos.</li>
                  <li>• Paginação contada a partir da Folha de Rosto, exibida apenas a partir da Introdução no canto superior direito.</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                <h3 className="text-sm font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Quote className="w-4 h-4 text-blue-900 dark:text-blue-400" />
                  <span>Citações no Texto (NBR 10520:2023)</span>
                </h3>
                <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 leading-relaxed">
                  <li>• <strong>Atualização 2023:</strong> chamadas entre parênteses usam maiúsculas e minúsculas: <em>(Silva, 2024, p. 15)</em>.</li>
                  <li>• <strong>Direta curta (até 3 linhas):</strong> no mesmo parágrafo, entre aspas duplas e com indicação de página.</li>
                  <li>• <strong>Direta longa (&gt; 3 linhas):</strong> bloco separado com recuo de 4 cm, fonte 10 pt, espaço simples e sem aspas.</li>
                  <li>• <strong>Indireta:</strong> reescrita com suas palavras mantendo o crédito ao autor e ano.</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                <h3 className="text-sm font-display font-bold text-slate-900 dark:text-white">
                  Referências Bibliográficas (NBR 6023:2025)
                </h3>
                <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 leading-relaxed">
                  <li>• Alinhadas exclusivamente à esquerda (nunca justificadas).</li>
                  <li>• Espaçamento simples entre linhas e um espaço em branco separando cada referência.</li>
                  <li>• Organizadas em ordem alfabética pelo sobrenome do primeiro autor.</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                <h3 className="text-sm font-display font-bold text-slate-900 dark:text-white">
                  Ilustrações, Tabelas e Resumo
                </h3>
                <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 leading-relaxed">
                  <li>• Figuras e tabelas recebem identificação no topo (ex.: Figura 1 — Título) e Fonte na parte inferior.</li>
                  <li>• Tabelas ABNT não possuem bordas verticais laterais fechando o quadro.</li>
                  <li>• Resumo em parágrafo único sem recuo, seguido de palavras-chave separadas por ponto e vírgula.</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
