import { useEffect, useRef, useState } from 'react';
import { escapeHtml } from './abnt/formatter';
import { DEFAULT_ABNT_STANDARDS, INSTITUTIONAL_PROFILES } from './abnt/standards';
import {
  AbntDocument,
  AbntStandardRule,
  DocumentTypeId,
  FontFamilyOption,
  InstitutionalProfile,
} from './abnt/types';
import { CreateDocumentModal } from './components/CreateDocumentModal';
import { EditorView } from './components/EditorView';
import { HomeView } from './components/HomeView';
import { PdfImportModal } from './components/PdfImportModal';
import { StandardsAdminModal } from './components/StandardsAdminModal';
import { WritingGuideModal } from './components/WritingGuideModal';
import { sanitizeFileName } from './export/pdfExporter';
import { extractPdfToPreview, PdfExtractionPreview } from './export/pdfImporter';
import {
  clearRecoverySnapshot,
  createDocumentFromTemplate,
  documentRepository,
  getRecoverySnapshot,
  saveRecoverySnapshot,
  uid,
} from './storage/localRepository';

const THEME_KEY = 'abnt_smart_editor_theme_v1';

export default function App() {
  const [documents, setDocuments] = useState<AbntDocument[]>([]);
  const [activeDoc, setActiveDoc] = useState<AbntDocument | null>(null);
  const [standards, setStandards] = useState<AbntStandardRule[]>(DEFAULT_ABNT_STANDARDS);
  const [profiles, setProfiles] = useState<InstitutionalProfile[]>(INSTITUTIONAL_PROFILES);

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [saveStatusText, setSaveStatusText] = useState('Salvo localmente');
  const [createModalState, setCreateModalState] = useState<{ open: boolean; preselected?: DocumentTypeId }>({
    open: false,
  });
  const [showStandardsModal, setShowStandardsModal] = useState(false);
  const [showHomeGuideModal, setShowHomeGuideModal] = useState(false);
  const [pdfPreview, setPdfPreview] = useState<PdfExtractionPreview | null>(null);
  const [recoveryCandidate, setRecoveryCandidate] = useState<{ savedAt: string; doc: AbntDocument } | null>(null);
  const [appToast, setAppToast] = useState<string | null>(null);

  const autosaveTimer = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage error
    }
  }, [darkMode]);

  useEffect(() => {
    const loadInitial = async () => {
      const [docs, stds, profs] = await Promise.all([
        documentRepository.listDocuments(),
        documentRepository.getStandardsCatalog(),
        documentRepository.getInstitutionalProfiles(),
      ]);
      setDocuments(docs);
      setStandards(stds);
      setProfiles(profs);

      const snapshot = getRecoverySnapshot();
      if (snapshot) {
        const stored = docs.find((d) => d.id === snapshot.doc.id);
        if (!stored || new Date(snapshot.savedAt).getTime() > new Date(stored.updatedAt).getTime() + 1500) {
          setRecoveryCandidate(snapshot);
        } else {
          clearRecoverySnapshot();
        }
      }
    };
    loadInitial();
  }, []);

  const notify = (msg: string) => {
    setAppToast(msg);
    setTimeout(() => setAppToast(null), 3500);
  };

  const handleCreateDocument = async (payload: {
    type: DocumentTypeId;
    institution: string;
    course: string;
    author: string;
    title: string;
    subtitle: string;
    periodRange?: string;
    advisor: string;
    city: string;
    year: string;
    fontFamily: FontFamilyOption;
    profileId: string;
  }) => {
    const prof = profiles.find((p) => p.id === payload.profileId) || profiles[0];
    const newDoc = createDocumentFromTemplate(
      payload.type,
      {
        institution: payload.institution,
        course: payload.course,
        author: payload.author,
        title: payload.title,
        subtitle: payload.subtitle,
        periodRange: payload.periodRange,
        advisor: payload.advisor,
        city: payload.city,
        year: payload.year,
      },
      {
        fontFamily: payload.fontFamily,
        institutionalProfileId: prof.id,
        marginsCm: { ...prof.marginsCm },
        paragraphIndentCm: prof.paragraphIndentCm,
        uppercaseInTextParentheses: prof.uppercaseInTextParentheses,
      }
    );

    const saved = await documentRepository.saveDocument(newDoc);
    const updatedList = await documentRepository.listDocuments();
    setDocuments(updatedList);
    setActiveDoc(saved);
    setCreateModalState({ open: false });
    setSaveStatusText('Documento criado e salvo');
  };

  const handleChangeDoc = (updated: AbntDocument) => {
    setActiveDoc(updated);
    setSaveStatusText('Salvando alterações...');
    saveRecoverySnapshot(updated);

    if (autosaveTimer.current) {
      window.clearTimeout(autosaveTimer.current);
    }

    autosaveTimer.current = window.setTimeout(async () => {
      const saved = await documentRepository.saveDocument(updated);
      clearRecoverySnapshot();
      setDocuments((prev) => {
        const exists = prev.some((d) => d.id === saved.id);
        const next = exists ? prev.map((d) => (d.id === saved.id ? saved : d)) : [saved, ...prev];
        return next.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
      });
      const timeStr = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      setSaveStatusText(`Salvo automaticamente às ${timeStr}`);
    }, 550);
  };

  const handleBackHome = async () => {
    if (activeDoc) {
      if (autosaveTimer.current) window.clearTimeout(autosaveTimer.current);
      await documentRepository.saveDocument(activeDoc);
      clearRecoverySnapshot();
      const freshList = await documentRepository.listDocuments();
      setDocuments(freshList);
    }
    setActiveDoc(null);
  };

  const handleDeleteDocument = async (id: string) => {
    await documentRepository.deleteDocument(id);
    const freshList = await documentRepository.listDocuments();
    setDocuments(freshList);
    notify('Documento excluído.');
  };

  const handleDuplicateDocument = async (doc: AbntDocument) => {
    const copy: AbntDocument = {
      ...doc,
      id: uid('doc'),
      metadata: {
        ...doc.metadata,
        title: `${doc.metadata.title} (Cópia)`,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await documentRepository.saveDocument(copy);
    const freshList = await documentRepository.listDocuments();
    setDocuments(freshList);
    notify('Cópia do trabalho criada.');
  };

  const handleExportSingleProject = (doc: AbntDocument) => {
    const blob = new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${sanitizeFileName(doc.metadata.title)}.abntproj.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportAllBackup = async () => {
    const json = await documentRepository.exportAllBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `abnt-smart-editor-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Cópia de segurança exportada.');
  };

  const handleImportProjectFile = async (file: File) => {
    try {
      if (file.name.toLowerCase().endsWith('.pdf') || file.type === 'application/pdf') {
        notify('Extraindo texto e estrutura do PDF...');
        const preview = await extractPdfToPreview(file);
        setPdfPreview(preview);
        return;
      }

      const text = await file.text();
      if (file.name.endsWith('.json') || file.name.endsWith('.abntproj')) {
        const merged = await documentRepository.importBackup(text);
        setDocuments(merged);
        if (merged[0]) setActiveDoc(merged[0]);
        notify('Projeto importado com sucesso.');
      } else {
        // Import plain text / markdown / html into a structured academic work
        const paragraphs = text
          .split(/\r?\n\s*\r?\n/)
          .map((p) => p.trim())
          .filter(Boolean)
          .map((p) => `<p>${escapeHtml(p)}</p>`)
          .join('');
        const importedDoc = createDocumentFromTemplate('trabalho_academico', {
          title: file.name.replace(/\.[^.]+$/, ''),
        });
        const devSec = importedDoc.sections.find((s) => s.kind === 'desenvolvimento');
        if (devSec && paragraphs) {
          devSec.content = paragraphs;
        }
        const saved = await documentRepository.saveDocument(importedDoc);
        const list = await documentRepository.listDocuments();
        setDocuments(list);
        setActiveDoc(saved);
        notify('Texto importado e estruturado no formato ABNT.');
      }
    } catch {
      notify('Não foi possível abrir ou extrair o arquivo selecionado.');
    }
  };

  const buildSectionsFromPdfPreview = (baseDoc: AbntDocument, preview: PdfExtractionPreview): AbntDocument => {
    const preSections = baseDoc.sections.filter((s) => s.part === 'pre_textual');
    const postSections = baseDoc.sections.filter((s) => s.part === 'post_textual');
    const extractedTextual = preview.sections
      .filter((s) => s.kind !== 'referencias')
      .map((s) => ({
        id: uid('sec'),
        kind: s.kind,
        part: 'textual' as const,
        title: s.title,
        level: s.level,
        content: s.html,
        enabled: true,
      }));

    const refExtracted = preview.sections.find((s) => s.kind === 'referencias');
    const updatedPost = postSections.map((p) =>
      p.kind === 'referencias' && refExtracted ? { ...p, enabled: true, content: refExtracted.html } : p
    );

    return {
      ...baseDoc,
      metadata: {
        ...baseDoc.metadata,
        title: preview.detectedTitle || baseDoc.metadata.title,
        subtitle: preview.detectedSubtitle || baseDoc.metadata.subtitle,
        author: preview.detectedAuthor || baseDoc.metadata.author,
        city: preview.detectedCity || baseDoc.metadata.city,
        year: preview.detectedYear || baseDoc.metadata.year,
        periodRange: preview.detectedPeriodRange || baseDoc.metadata.periodRange,
      },
      sections: [...preSections, ...extractedTextual, ...updatedPost],
      lifeProject: preview.lifeProject || baseDoc.lifeProject,
    };
  };

  const handleConfirmPdfNewDocument = async (edited: PdfExtractionPreview) => {
    const base = createDocumentFromTemplate(edited.detectedType, {
      title: edited.detectedTitle,
      subtitle: edited.detectedSubtitle,
      author: edited.detectedAuthor || 'Autor do Documento',
      city: edited.detectedCity,
      year: edited.detectedYear,
      periodRange: edited.detectedPeriodRange,
    });
    const populated = buildSectionsFromPdfPreview(base, edited);
    const saved = await documentRepository.saveDocument(populated);
    const fresh = await documentRepository.listDocuments();
    setDocuments(fresh);
    setActiveDoc(saved);
    setPdfPreview(null);
    setSaveStatusText('PDF importado em novo documento');
    notify('PDF importado com preservação do conteúdo original.');
  };

  const handleConfirmPdfMergeIntoActive = async (edited: PdfExtractionPreview) => {
    if (!activeDoc) return;
    const populated = buildSectionsFromPdfPreview(activeDoc, edited);
    handleChangeDoc(populated);
    setPdfPreview(null);
    notify('Conteúdo do PDF aplicado ao trabalho aberto.');
  };

  const handleUpdateStandards = async (updated: AbntStandardRule[]) => {
    setStandards(updated);
    await documentRepository.saveStandardsCatalog(updated);
    notify('Catálogo de normas atualizado.');
  };

  const handleUpdateProfiles = async (updated: InstitutionalProfile[]) => {
    setProfiles(updated);
    await documentRepository.saveInstitutionalProfiles(updated);
    notify('Perfil institucional salvo.');
  };

  const handleApplyProfileToActiveDoc = (prof: InstitutionalProfile) => {
    if (!activeDoc) return;
    handleChangeDoc({
      ...activeDoc,
      formatting: {
        ...activeDoc.formatting,
        institutionalProfileId: prof.id,
        fontFamily: prof.defaultFont,
        marginsCm: { ...prof.marginsCm },
        paragraphIndentCm: prof.paragraphIndentCm,
        uppercaseInTextParentheses: prof.uppercaseInTextParentheses,
      },
    });
    setShowStandardsModal(false);
    notify(`Perfil "${prof.name}" aplicado ao trabalho atual.`);
  };

  return (
    <>
      {activeDoc ? (
        <EditorView
          doc={activeDoc}
          darkMode={darkMode}
          saveStatusText={saveStatusText}
          onToggleDarkMode={() => setDarkMode((v) => !v)}
          onBackHome={handleBackHome}
          onChangeDoc={handleChangeDoc}
          onOpenStandardsAdmin={() => setShowStandardsModal(true)}
          onImportPdfFile={handleImportProjectFile}
        />
      ) : (
        <HomeView
          documents={documents}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((v) => !v)}
          onCreateNew={(preselected) => setCreateModalState({ open: true, preselected })}
          onOpenDocument={(doc) => {
            setActiveDoc(doc);
            setSaveStatusText('Salvo localmente');
          }}
          onDeleteDocument={handleDeleteDocument}
          onDuplicateDocument={handleDuplicateDocument}
          onImportProjectFile={handleImportProjectFile}
          onExportBackup={handleExportAllBackup}
          onExportSingleProject={handleExportSingleProject}
          onOpenStandardsAdmin={() => setShowStandardsModal(true)}
          onOpenGuide={() => setShowHomeGuideModal(true)}
        />
      )}

      {/* Document Creation Wizard */}
      {createModalState.open && (
        <CreateDocumentModal
          initialType={createModalState.preselected}
          profiles={profiles}
          onClose={() => setCreateModalState({ open: false })}
          onImportPdf={handleImportProjectFile}
          onCreate={handleCreateDocument}
        />
      )}

      {/* PDF Extraction Preview Modal */}
      {pdfPreview && (
        <PdfImportModal
          preview={pdfPreview}
          hasActiveDoc={Boolean(activeDoc)}
          onClose={() => setPdfPreview(null)}
          onConfirmNewDocument={handleConfirmPdfNewDocument}
          onConfirmMergeIntoActive={activeDoc ? handleConfirmPdfMergeIntoActive : undefined}
        />
      )}

      {/* Standards Admin & Institutional Profiles */}
      {showStandardsModal && (
        <StandardsAdminModal
          standards={standards}
          profiles={profiles}
          currentDoc={activeDoc}
          onUpdateStandards={handleUpdateStandards}
          onUpdateProfiles={handleUpdateProfiles}
          onApplyProfileToDoc={activeDoc ? handleApplyProfileToActiveDoc : undefined}
          onClose={() => setShowStandardsModal(false)}
        />
      )}

      {showHomeGuideModal && (
        <WritingGuideModal
          doc={activeDoc}
          onClose={() => setShowHomeGuideModal(false)}
        />
      )}

      {/* Document Recovery Prompt */}
      {recoveryCandidate && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-display font-bold text-slate-900 dark:text-white">
              Recuperação de documento disponível
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Encontramos alterações não finalizadas para{' '}
              <strong>{recoveryCandidate.doc.metadata.title}</strong> de{' '}
              {new Date(recoveryCandidate.savedAt).toLocaleString('pt-BR')}. Deseja restaurar esta versão?
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  clearRecoverySnapshot();
                  setRecoveryCandidate(null);
                }}
                className="px-4 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                Descartar
              </button>
              <button
                type="button"
                onClick={async () => {
                  const saved = await documentRepository.saveDocument(recoveryCandidate.doc);
                  clearRecoverySnapshot();
                  setDocuments(await documentRepository.listDocuments());
                  setActiveDoc(saved);
                  setRecoveryCandidate(null);
                }}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-900 hover:bg-blue-800 rounded-lg cursor-pointer"
              >
                Restaurar trabalho
              </button>
            </div>
          </div>
        </div>
      )}

      {appToast && (
        <div className="no-print fixed bottom-5 left-5 z-50 px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-medium shadow-lg">
          {appToast}
        </div>
      )}
    </>
  );
}
