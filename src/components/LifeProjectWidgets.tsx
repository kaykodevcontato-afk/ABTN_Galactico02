import React, { useState } from 'react';
import { CalendarClock, CheckSquare, Plus, Target, Trash2 } from 'lucide-react';
import {
  createDefaultLifeProjectData,
  serializeActionPlanToHtml,
  serializeIndicatorsToHtml,
  serializeSwotToHtml,
  serializeTimelineToHtml,
} from '../abnt/lifeProjectHelpers';
import {
  AbntDocument,
  ActionPlanItem,
  LifeProjectData,
  ProgressIndicatorItem,
  SwotMatrixData,
  TimelineEntry,
} from '../abnt/types';

interface LifeProjectWidgetProps {
  doc: AbntDocument;
  sectionId: string;
  kind: 'swot' | 'plano_acao' | 'indicadores' | 'cronograma';
  onSyncSectionWithData: (lifeProject: LifeProjectData, generatedHtml: string) => void;
}

export const LifeProjectWidgets: React.FC<LifeProjectWidgetProps> = ({
  doc,
  kind,
  onSyncSectionWithData,
}) => {
  const data = doc.lifeProject || createDefaultLifeProjectData();
  const [newSwotInputs, setNewSwotInputs] = useState<Record<keyof SwotMatrixData, string>>({
    forces: '',
    weaknesses: '',
    opportunities: '',
    threats: '',
  });

  if (kind === 'swot') {
    const quadrants: { key: keyof SwotMatrixData; title: string; tone: string }[] = [
      { key: 'forces', title: 'Forças (Interno +)', tone: 'border-emerald-200 dark:border-emerald-900/60' },
      { key: 'weaknesses', title: 'Fraquezas (Interno -)', tone: 'border-amber-200 dark:border-amber-900/60' },
      { key: 'opportunities', title: 'Oportunidades (Externo +)', tone: 'border-blue-200 dark:border-blue-900/60' },
      { key: 'threats', title: 'Ameaças (Externo -)', tone: 'border-rose-200 dark:border-rose-900/60' },
    ];

    const addSwotItem = (key: keyof SwotMatrixData) => {
      const val = newSwotInputs[key].trim();
      if (!val) return;
      const nextSwot: SwotMatrixData = {
        ...data.swot,
        [key]: [...data.swot[key], val],
      };
      const nextData: LifeProjectData = { ...data, swot: nextSwot };
      setNewSwotInputs((prev) => ({ ...prev, [key]: '' }));
      onSyncSectionWithData(nextData, serializeSwotToHtml(nextSwot));
    };

    const removeSwotItem = (key: keyof SwotMatrixData, index: number) => {
      const nextSwot: SwotMatrixData = {
        ...data.swot,
        [key]: data.swot[key].filter((_, i) => i !== index),
      };
      const nextData: LifeProjectData = { ...data, swot: nextSwot };
      onSyncSectionWithData(nextData, serializeSwotToHtml(nextSwot));
    };

    const updateSwotItem = (key: keyof SwotMatrixData, index: number, value: string) => {
      const nextSwot: SwotMatrixData = {
        ...data.swot,
        [key]: data.swot[key].map((item, i) => (i === index ? value : item)),
      };
      const nextData: LifeProjectData = { ...data, swot: nextSwot };
      onSyncSectionWithData(nextData, serializeSwotToHtml(nextSwot));
    };

    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xs font-display font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              Quadro Editável — Análise SWOT
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Cada item adicionado ou editado atualiza automaticamente a tabela ABNT desta seção.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {quadrants.map((q) => (
            <div key={q.key} className={`rounded-lg border p-3 space-y-2 bg-slate-50/70 dark:bg-slate-950/50 ${q.tone}`}>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">{q.title}</p>
              <div className="space-y-1.5">
                {data.swot[q.key].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => updateSwotItem(q.key, idx, e.target.value)}
                      className="flex-1 px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() => removeSwotItem(q.key, idx)}
                      title="Remover item"
                      className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-1.5 pt-1">
                <input
                  type="text"
                  value={newSwotInputs[q.key]}
                  onChange={(e) => setNewSwotInputs((prev) => ({ ...prev, [q.key]: e.target.value }))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addSwotItem(q.key);
                    }
                  }}
                  placeholder={`Adicionar em ${q.title.split(' ')[0]}...`}
                  className="flex-1 px-2 py-1 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
                <button
                  type="button"
                  onClick={() => addSwotItem(q.key)}
                  className="px-2 py-1 text-xs font-medium text-white bg-blue-900 hover:bg-blue-800 rounded flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'plano_acao') {
    const updateStrategy = (id: string, patch: Partial<ActionPlanItem>) => {
      const nextPlan = data.actionPlan.map((item) => (item.id === id ? { ...item, ...patch } : item));
      const nextData = { ...data, actionPlan: nextPlan };
      onSyncSectionWithData(nextData, serializeActionPlanToHtml(nextPlan));
    };

    const addStrategy = () => {
      const nextPlan: ActionPlanItem[] = [
        ...data.actionPlan,
        {
          id: `strat_${Date.now()}`,
          strategy: `Estratégia ${data.actionPlan.length + 1}`,
          objective: '',
          action: '',
          deadline: '',
          resources: '',
          status: '',
          completionIndicator: '',
        },
      ];
      onSyncSectionWithData({ ...data, actionPlan: nextPlan }, serializeActionPlanToHtml(nextPlan));
    };

    const removeStrategy = (id: string) => {
      const nextPlan = data.actionPlan.filter((item) => item.id !== id);
      onSyncSectionWithData({ ...data, actionPlan: nextPlan }, serializeActionPlanToHtml(nextPlan));
    };

    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckSquare className="w-4 h-4 text-blue-900 dark:text-blue-400" />
            <div>
              <h3 className="text-xs font-display font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Plano de Ação — Estratégias e Ações
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Campos adicionais são opcionais. A tabela ABNT é sincronizada automaticamente.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={addStrategy}
            className="px-2.5 py-1 text-xs font-medium text-white bg-blue-900 hover:bg-blue-800 rounded-md flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Estratégia</span>
          </button>
        </div>

        <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
          {data.actionPlan.map((item, idx) => (
            <div
              key={item.id}
              className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={item.strategy}
                  onChange={(e) => updateStrategy(item.id, { strategy: e.target.value })}
                  placeholder={`Estratégia ${idx + 1}`}
                  className="flex-1 px-2.5 py-1 text-xs font-semibold rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
                <select
                  value={item.status || ''}
                  onChange={(e) =>
                    updateStrategy(item.id, { status: e.target.value as ActionPlanItem['status'] })
                  }
                  className="px-2 py-1 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                >
                  <option value="">Situação (opcional)</option>
                  <option value="Planejada">Planejada</option>
                  <option value="Em andamento">Em andamento</option>
                  <option value="Concluída">Concluída</option>
                </select>
                <button
                  type="button"
                  onClick={() => removeStrategy(item.id)}
                  title="Remover estratégia"
                  className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={item.objective || ''}
                  onChange={(e) => updateStrategy(item.id, { objective: e.target.value })}
                  placeholder="Objetivo (opcional)"
                  className="px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
                <input
                  type="text"
                  value={item.action || ''}
                  onChange={(e) => updateStrategy(item.id, { action: e.target.value })}
                  placeholder="Ação prática (opcional)"
                  className="px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
                <input
                  type="text"
                  value={item.deadline || ''}
                  onChange={(e) => updateStrategy(item.id, { deadline: e.target.value })}
                  placeholder="Prazo (opcional)"
                  className="px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
                <input
                  type="text"
                  value={item.resources || ''}
                  onChange={(e) => updateStrategy(item.id, { resources: e.target.value })}
                  placeholder="Recursos necessários (opcional)"
                  className="px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
                <input
                  type="text"
                  value={item.completionIndicator || ''}
                  onChange={(e) => updateStrategy(item.id, { completionIndicator: e.target.value })}
                  placeholder="Indicador de conclusão (opcional)"
                  className="sm:col-span-2 px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'indicadores') {
    const updateIndicator = (id: string, patch: Partial<ProgressIndicatorItem>) => {
      const next = data.indicators.map((ind) => (ind.id === id ? { ...ind, ...patch } : ind));
      onSyncSectionWithData({ ...data, indicators: next }, serializeIndicatorsToHtml(next));
    };

    const addIndicator = () => {
      const next: ProgressIndicatorItem[] = [
        ...data.indicators,
        {
          id: `ind_${Date.now()}`,
          name: `Indicador ${data.indicators.length + 1}`,
          metric: '',
          target: '',
          current: '',
          frequency: '',
        },
      ];
      onSyncSectionWithData({ ...data, indicators: next }, serializeIndicatorsToHtml(next));
    };

    const removeIndicator = (id: string) => {
      const next = data.indicators.filter((ind) => ind.id !== id);
      onSyncSectionWithData({ ...data, indicators: next }, serializeIndicatorsToHtml(next));
    };

    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-blue-900 dark:text-blue-400" />
            <div>
              <h3 className="text-xs font-display font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Indicadores de Progresso
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Acompanhe os cinco indicadores originais ou adicione novos critérios de medição.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={addIndicator}
            className="px-2.5 py-1 text-xs font-medium text-white bg-blue-900 hover:bg-blue-800 rounded-md flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Indicador</span>
          </button>
        </div>

        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {data.indicators.map((ind) => (
            <div
              key={ind.id}
              className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
            >
              <input
                type="text"
                value={ind.name}
                onChange={(e) => updateIndicator(ind.id, { name: e.target.value })}
                placeholder="Nome do indicador"
                className="sm:col-span-4 px-2 py-1 text-xs font-medium rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
              <input
                type="text"
                value={ind.metric || ''}
                onChange={(e) => updateIndicator(ind.id, { metric: e.target.value })}
                placeholder="Como medir (opcional)"
                className="sm:col-span-3 px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
              <input
                type="text"
                value={ind.target || ''}
                onChange={(e) => updateIndicator(ind.id, { target: e.target.value })}
                placeholder="Meta"
                className="sm:col-span-2 px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
              <input
                type="text"
                value={ind.current || ''}
                onChange={(e) => updateIndicator(ind.id, { current: e.target.value })}
                placeholder="Atual"
                className="sm:col-span-2 px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
              <button
                type="button"
                onClick={() => removeIndicator(ind.id)}
                className="sm:col-span-1 p-1 text-slate-400 hover:text-red-600 justify-self-end cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // kind === 'cronograma'
  const updateTimelineRow = (id: string, patch: Partial<TimelineEntry>) => {
    const next = data.timeline.map((row) => (row.id === id ? { ...row, ...patch } : row));
    onSyncSectionWithData({ ...data, timeline: next }, serializeTimelineToHtml(next, data.periodicReviewNote));
  };

  const updatePeriodicNote = (note: string) => {
    onSyncSectionWithData(
      { ...data, periodicReviewNote: note },
      serializeTimelineToHtml(data.timeline, note)
    );
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
      <div className="flex items-center gap-2">
        <CalendarClock className="w-4 h-4 text-blue-900 dark:text-blue-400" />
        <div>
          <h3 className="text-xs font-display font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
            Cronograma Semestral (2026–2030) e Revisão Periódica
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Defina metas por semestre entre 2026 e 2030 mantendo o ciclo de revisão periódica.
          </p>
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-1">
          Regra de Revisão Periódica
        </label>
        <input
          type="text"
          value={data.periodicReviewNote || ''}
          onChange={(e) => updatePeriodicNote(e.target.value)}
          placeholder="Ex.: Revisão semestral para ajustes de estratégias e indicadores"
          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
        />
      </div>

      <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
        {data.timeline.map((row) => (
          <div
            key={row.id}
            className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50"
          >
            <span className="sm:col-span-2 text-xs font-mono font-semibold text-blue-900 dark:text-blue-400 tabular-nums">
              {row.year} · {row.semester === '1º Semestre' ? '1º Sem' : '2º Sem'}
            </span>
            <input
              type="text"
              value={row.goal}
              onChange={(e) => updateTimelineRow(row.id, { goal: e.target.value })}
              placeholder="Meta prevista para o semestre"
              className="sm:col-span-5 px-2 py-1 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
            <input
              type="text"
              value={row.reviewNote || ''}
              onChange={(e) => updateTimelineRow(row.id, { reviewNote: e.target.value })}
              placeholder="Ajustes / revisão"
              className="sm:col-span-3 px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
            <select
              value={row.status || ''}
              onChange={(e) => updateTimelineRow(row.id, { status: e.target.value as TimelineEntry['status'] })}
              className="sm:col-span-2 px-1.5 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="">Status</option>
              <option value="Planejado">Planejado</option>
              <option value="Em andamento">Em andamento</option>
              <option value="Concluído">Concluído</option>
            </select>
          </div>
        ))}
      </div>
    </div>
  );
};
