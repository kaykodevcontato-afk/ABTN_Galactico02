import {
  ActionPlanItem,
  LifeProjectData,
  ProgressIndicatorItem,
  SwotMatrixData,
  TimelineEntry,
} from './types';

function escapeHtmlBasic(str: string): string {
  return (str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function createDefaultLifeProjectData(): LifeProjectData {
  return {
    swot: {
      forces: [],
      weaknesses: [],
      opportunities: [],
      threats: [],
    },
    actionPlan: Array.from({ length: 6 }, (_, idx) => ({
      id: `strat_${idx + 1}`,
      strategy: `Estratégia ${idx + 1}`,
      objective: '',
      action: '',
      deadline: '',
      resources: '',
      status: '',
      completionIndicator: '',
    })),
    indicators: Array.from({ length: 5 }, (_, idx) => ({
      id: `ind_${idx + 1}`,
      name: `Indicador ${idx + 1}`,
      metric: '',
      target: '',
      current: '',
      frequency: '',
    })),
    timeline: ['2026', '2027', '2028', '2029', '2030'].flatMap((year) => [
      {
        id: `tl_${year}_1`,
        year,
        semester: '1º Semestre' as const,
        goal: '',
        reviewNote: '',
        status: '' as const,
      },
      {
        id: `tl_${year}_2`,
        year,
        semester: '2º Semestre' as const,
        goal: '',
        reviewNote: '',
        status: '' as const,
      },
    ]),
    periodicReviewNote: 'Revisão semestral (junho e dezembro) de 2026 a 2030 para acompanhamento de metas, estratégias e indicadores.',
  };
}

export function serializeSwotToHtml(swot: SwotMatrixData): string {
  const formatItems = (items: string[]) =>
    items.length > 0
      ? items.map((i) => escapeHtmlBasic(i)).join('; ')
      : '—';

  return (
    `<table>` +
    `<tbody>` +
    `<tr><th>Forças (Fatores Internos Positivos)</th><th>Fraquezas (Fatores Internos a Desenvolver)</th></tr>` +
    `<tr><td>${formatItems(swot.forces)}</td><td>${formatItems(swot.weaknesses)}</td></tr>` +
    `<tr><th>Oportunidades (Fatores Externos Positivos)</th><th>Ameaças (Desafios Externos)</th></tr>` +
    `<tr><td>${formatItems(swot.opportunities)}</td><td>${formatItems(swot.threats)}</td></tr>` +
    `</tbody>` +
    `</table>`
  );
}

export function serializeActionPlanToHtml(items: ActionPlanItem[]): string {
  const filled = items.filter(
    (item) =>
      item.strategy.trim() ||
      item.objective?.trim() ||
      item.action?.trim() ||
      item.deadline?.trim() ||
      item.resources?.trim() ||
      item.completionIndicator?.trim()
  );

  if (filled.length === 0) {
    return '<p>Preencha suas estratégias, objetivos, ações, prazos e indicadores de conclusão no painel acima ou importe seu PDF.</p>';
  }

  const rowsHtml = filled
    .map(
      (item) =>
        `<tr>` +
        `<td>${escapeHtmlBasic(item.strategy || '—')}</td>` +
        `<td>${escapeHtmlBasic(item.objective || '—')}</td>` +
        `<td>${escapeHtmlBasic(item.action || '—')}</td>` +
        `<td>${escapeHtmlBasic(item.deadline || '—')}</td>` +
        `<td>${escapeHtmlBasic(item.resources || '—')}</td>` +
        `<td>${escapeHtmlBasic(item.status || '—')}</td>` +
        `<td>${escapeHtmlBasic(item.completionIndicator || '—')}</td>` +
        `</tr>`
    )
    .join('');

  return (
    `<table><tbody>` +
    `<tr><th>Estratégia</th><th>Objetivo</th><th>Ação</th><th>Prazo</th><th>Recursos</th><th>Situação</th><th>Indicador de Conclusão</th></tr>` +
    rowsHtml +
    `</tbody></table>`
  );
}

export function serializeIndicatorsToHtml(items: ProgressIndicatorItem[]): string {
  const filled = items.filter(
    (item) =>
      item.name.trim() ||
      item.metric?.trim() ||
      item.target?.trim() ||
      item.current?.trim() ||
      item.frequency?.trim()
  );

  if (filled.length === 0) {
    return '<p>Cadastre os cinco indicadores de progresso e acompanhe sua evolução ao longo do planejamento 2026–2030.</p>';
  }

  const rowsHtml = filled
    .map(
      (item) =>
        `<tr>` +
        `<td>${escapeHtmlBasic(item.name || '—')}</td>` +
        `<td>${escapeHtmlBasic(item.metric || '—')}</td>` +
        `<td>${escapeHtmlBasic(item.target || '—')}</td>` +
        `<td>${escapeHtmlBasic(item.current || '—')}</td>` +
        `<td>${escapeHtmlBasic(item.frequency || '—')}</td>` +
        `</tr>`
    )
    .join('');

  return (
    `<table><tbody>` +
    `<tr><th>Indicador</th><th>Forma de Medição</th><th>Meta</th><th>Situação Atual</th><th>Frequência</th></tr>` +
    rowsHtml +
    `</tbody></table>`
  );
}

export function serializeTimelineToHtml(entries: TimelineEntry[], reviewNote?: string): string {
  const filled = entries.filter((e) => e.goal.trim() || e.reviewNote?.trim() || e.status?.trim());
  const reviewParagraph = reviewNote?.trim()
    ? `<p>${escapeHtmlBasic(reviewNote.trim())}</p>`
    : '';

  if (filled.length === 0) {
    return `${reviewParagraph}<p>Registre as metas semestrais de 2026 a 2030 e os critérios de revisão periódica.</p>`;
  }

  const rowsHtml = filled
    .map(
      (e) =>
        `<tr>` +
        `<td>${escapeHtmlBasic(e.year)}</td>` +
        `<td>${escapeHtmlBasic(e.semester)}</td>` +
        `<td>${escapeHtmlBasic(e.goal || '—')}</td>` +
        `<td>${escapeHtmlBasic(e.reviewNote || '—')}</td>` +
        `<td>${escapeHtmlBasic(e.status || '—')}</td>` +
        `</tr>`
    )
    .join('');

  return (
    `${reviewParagraph}<table><tbody>` +
    `<tr><th>Ano</th><th>Período</th><th>Meta Planejada</th><th>Revisão / Ajustes</th><th>Situação</th></tr>` +
    rowsHtml +
    `</tbody></table>`
  );
}
