import React, { useState } from 'react';
import { AlertTriangle, Check, FileText, FileUp, X } from 'lucide-react';
import { escapeHtml } from '../abnt/formatter';
import { DocumentTypeId } from '../abnt/types';
import { ExtractedPdfSection, PdfExtractionPreview } from '../export/pdfImporter';

interface PdfImportModalProps {
  preview: PdfExtractionPreview;
  hasActiveDoc: boolean;
  onClose: () => void;
  onConfirmNewDocument: (editedPreview: PdfExtractionPreview) => void;
  onConfirmMergeIntoActive?: (editedPreview: PdfExtractionPreview) => void;
}

export const PdfImportModal: React.FC<PdfImportModalProps> = ({
  preview,
  hasActiveDoc,
  onClose,
  onConfirmNewDocument,
  onConfirmMergeIntoActive,
}) => {
  const [docType, setDocType] = useState<DocumentTypeId>(preview.detectedType);
  const [title, setTitle] = useState(preview.detectedTitle);
  const [subtitle, setSubtitle] = useState(preview.detectedSubtitle);
  const [author, setAuthor] = useState(preview.detectedAuthor);
  const [city, setCity] = useState(preview.detectedCity);
  const [year, setYear] = useState(preview.detectedYear);
  const [periodRange, setPeriodRange] = useState(preview.detectedPeriodRange);
  const [sections, setSections] = useState<ExtractedPdfSection[]>(preview.sections);
  const [confirmReplaceActive, setConfirmReplaceActive] = useState(false);

  const updateSectionField = (id: string, patch: Partial<ExtractedPdfSection>) => {
    setSections((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const next = { ...s, ...patch };
        if (patch.plainText !== undefined) {
          const paras = patch.plainText
            .split(/\r?\n\s*\r?\n/)
            .map((p) => p.trim())
            .filter(Boolean)
            .map((p) => `<p>${escapeHtml(p)}</p>`)
            .join('');
          next.html = paras || '<p></p>';
        }
        return next;
      })
    );
  };

  const buildEditedPreview = (): PdfExtractionPreview => ({
    ...preview,
    detectedType: docType,
    detectedTitle: title.trim() || preview.detectedTitle,
    detectedSubtitle: subtitle.trim(),
    detectedAuthor: author.trim(),
    detectedCity: city.trim(),
    detectedYear: year.trim(),
    detectedPeriodRange: periodRange.trim(),
    sections,
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <FileUp className="w-5 h-5 text-blue-900 dark:text-blue-400 shrink-0" />
            <div className="min-w-0">
              <h2 className="text-base font-display font-bold text-slate-900 dark:text-white truncate">
                Prévia de Importação do PDF — {preview.fileName}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {preview.pageCount} página(s) extraída(s) · {sections.length} seção(ões) identificada(s) · Revise antes de salvar
              </p>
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

        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Modalidade do Documento
              </label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value as DocumentTypeId)}
                className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                <option value="projeto_de_vida">Projeto de Vida (8 capítulos)</option>
                <option value="trabalho_academico">Trabalho Acadêmico</option>
                <option value="tcc">TCC</option>
                <option value="relatorio_tecnico">Relatório Técnico</option>
                <option value="personalizado">Documento Personalizado</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Autor
              </label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Nome completo"
                className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Período (opcional)
              </label>
              <input
                type="text"
                value={periodRange}
                onChange={(e) => setPeriodRange(e.target.value)}
                placeholder="Ex.: 2026–2030"
                className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Título Principal
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Cidade
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Ano
                </label>
                <input
                  type="text"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Subtítulo (opcional)
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-display font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Conteúdo Extraído — Revise títulos e textos se necessário
            </h3>

            {sections.length === 0 ? (
              <div className="p-6 text-center border border-dashed border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-500">
                Nenhum texto selecionável foi encontrado neste PDF (o arquivo pode estar digitalizado como imagem).
              </div>
            ) : (
              sections.map((sec, idx) => (
                <div
                  key={sec.id}
                  className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2 bg-white dark:bg-slate-950/40"
                >
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-blue-900 dark:text-blue-400 shrink-0" />
                    <span className="text-xs font-mono text-slate-400">#{idx + 1}</span>
                    <input
                      type="text"
                      value={sec.title}
                      onChange={(e) => updateSectionField(sec.id, { title: e.target.value })}
                      className="flex-1 px-2.5 py-1 text-sm font-semibold rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                  <textarea
                    rows={4}
                    value={sec.plainText}
                    onChange={(e) => updateSectionField(sec.id, { plainText: e.target.value })}
                    className="w-full px-3 py-2 text-xs leading-relaxed rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-sans"
                  />
                </div>
              ))
            )}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-slate-950/60">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Criar um novo documento preserva integralmente seus trabalhos já salvos.
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasActiveDoc && onConfirmMergeIntoActive && !confirmReplaceActive && (
              <button
                type="button"
                onClick={() => setConfirmReplaceActive(true)}
                className="px-3.5 py-2 text-xs font-medium text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded-lg cursor-pointer"
              >
                Importar para o trabalho aberto
              </button>
            )}

            {hasActiveDoc && onConfirmMergeIntoActive && confirmReplaceActive && (
              <button
                type="button"
                onClick={() => onConfirmMergeIntoActive(buildEditedPreview())}
                className="px-3.5 py-2 text-xs font-medium text-white bg-amber-600 hover:bg-amber-700 rounded-lg flex items-center gap-1.5 cursor-pointer"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Confirmar substituição no trabalho atual</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              Cancelar
            </button>

            <button
              type="button"
              onClick={() => onConfirmNewDocument(buildEditedPreview())}
              disabled={sections.length === 0}
              className="px-4 py-2 text-xs font-medium text-white bg-blue-900 hover:bg-blue-800 disabled:opacity-50 rounded-lg flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Criar novo trabalho com o PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
