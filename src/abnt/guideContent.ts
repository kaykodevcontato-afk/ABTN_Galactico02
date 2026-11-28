import { DOCUMENT_TYPE_SPECS } from './standards';
import { DocumentTypeId, SectionKind } from './types';

export interface SectionGuideTip {
  kind: SectionKind;
  title: string;
  purpose: string;
  checklist: string[];
  avoid: string;
  starterTemplateHtml: string;
}

export const SECTION_GUIDES: Record<SectionKind, SectionGuideTip> = {
  capa: {
    kind: 'capa',
    title: 'Capa',
    purpose: 'Identificação externa obrigatória do trabalho com instituição, curso, autor, título, subtítulo, cidade e ano.',
    checklist: [
      'Nome completo da instituição e do curso sem abreviações informais.',
      'Título claro e objetivo; use subtítulo apenas se precisar delimitar melhor o recorte.',
      'Cidade da instituição e ano da entrega final.',
    ],
    avoid: 'Evite adicionar imagens decorativas, bordas coloridas ou informações como e-mail e RA na capa padrão ABNT.',
    starterTemplateHtml: '',
  },
  folha_rosto: {
    kind: 'folha_rosto',
    title: 'Folha de Rosto',
    purpose: 'Contém os elementos essenciais de identificação e a nota de natureza acadêmica com o nome do orientador.',
    checklist: [
      'Verifique se a nota de natureza informa o tipo do trabalho, instituição, curso e objetivo (ex.: obtenção de título).',
      'Inclua a titulação correta do orientador (ex.: Prof. Dr., Prof. Me.).',
    ],
    avoid: 'Não repita o nome da instituição no topo da folha de rosto (isso pertence apenas à capa).',
    starterTemplateHtml: '',
  },
  folha_aprovacao: {
    kind: 'folha_aprovacao',
    title: 'Folha de Aprovação',
    purpose: 'Registra a data de aprovação e os membros da banca examinadora em TCCs, monografias, dissertações e teses.',
    checklist: [
      'Liste o orientador e os demais membros da banca com suas titulações.',
      'Deixe a data de aprovação preenchida ou no formato padrão após a defesa.',
    ],
    avoid: 'Não é utilizada em trabalhos escolares simples ou artigos científicos.',
    starterTemplateHtml: '',
  },
  dedicatoria: {
    kind: 'dedicatoria',
    title: 'Dedicatória',
    purpose: 'Elemento opcional em que o autor presta homenagem ou dedica o trabalho a alguém.',
    checklist: [
      'Texto breve, posicionado na parte inferior direita da folha.',
    ],
    avoid: 'Não coloque título "DEDICATÓRIA" no topo da página segundo a NBR 14724.',
    starterTemplateHtml: '<p>Dedico este trabalho à minha família, pelo apoio constante e incentivo em cada etapa da minha formação.</p>',
  },
  agradecimentos: {
    kind: 'agradecimentos',
    title: 'Agradecimentos',
    purpose: 'Elemento opcional para agradecer pessoas e instituições que contribuíram diretamente para a realização da pesquisa.',
    checklist: [
      'Mencione orientador(a), docentes, participantes da pesquisa e eventual órgão de fomento.',
      'Mantenha tom respeitoso, claro e objetivo.',
    ],
    avoid: 'Evite transformar os agradecimentos em um relato informal longo demais.',
    starterTemplateHtml: '<p>Agradeço primeiramente ao meu orientador(a) pela dedicação, paciência e valiosas contribuições ao longo deste estudo.</p><p>Agradeço também aos professores, colegas e familiares que apoiaram o desenvolvimento desta pesquisa.</p>',
  },
  epigrafe: {
    kind: 'epigrafe',
    title: 'Epígrafe',
    purpose: 'Citação breve de um pensamento relacionado ao tema do trabalho, seguida da indicação de autoria.',
    checklist: [
      'Escolha uma frase que dialogue com o assunto central da pesquisa.',
      'Informe o autor da frase no campo "Autor da Epígrafe".',
    ],
    avoid: 'Não inclua o título "EPÍGRAFE" no topo da folha.',
    starterTemplateHtml: '<p>"A ciência é o grande antídoto contra o veneno do entusiasmo e da superstição."</p>',
  },
  resumo: {
    kind: 'resumo',
    title: 'Resumo (NBR 6028:2021)',
    purpose: 'Apresentação concisa dos pontos relevantes do trabalho em parágrafo único: contexto, objetivo, método, resultados e conclusão.',
    checklist: [
      'Escreva em parágrafo único, sem recuo na primeira linha.',
      'Use verbos na voz ativa e na terceira pessoa do singular (ex.: "Analisa-se...", "O estudo investigou...").',
      'Mantenha entre 150 e 500 palavras (100 a 250 para artigos científicos) e informe 3 a 5 palavras-chave separadas por ponto e vírgula.',
    ],
    avoid: 'Não insira citações bibliográficas, siglas sem definição, tabelas ou enumerações dentro do resumo.',
    starterTemplateHtml: '<p>O presente trabalho investiga [tema central] no contexto de [recorte/área]. O objetivo principal consiste em [objetivo geral]. Para tanto, adotou-se uma abordagem metodológica [qualitativa/quantitativa/bibliográfica], utilizando [procedimentos e instrumentos de coleta/análise]. Os resultados evidenciam que [principais achados]. Conclui-se que [síntese da contribuição do estudo].</p>',
  },
  abstract: {
    kind: 'abstract',
    title: 'Abstract',
    purpose: 'Versão fiel do Resumo em língua estrangeira (geralmente inglês), acompanhada das Keywords.',
    checklist: [
      'Traduza fielmente o conteúdo do Resumo sem adicionar ideias novas.',
      'Mantenha parágrafo único sem recuo e inclua as Keywords correspondentes.',
    ],
    avoid: 'Evite traduções literais que comprometam a clareza terminológica da área.',
    starterTemplateHtml: '<p>This study investigates [central topic] within the context of [field/scope]. The main objective is to [general objective]. Methodologically, a [qualitative/quantitative/bibliographic] approach was adopted using [procedures and instruments]. The findings indicate that [main results]. It is concluded that [final contribution].</p>',
  },
  lista_ilustracoes: {
    kind: 'lista_ilustracoes',
    title: 'Lista de Ilustrações',
    purpose: 'Índice gerado automaticamente com todas as figuras inseridas no texto e suas páginas.',
    checklist: [
      'Ative esta lista apenas se o trabalho contiver figuras/gráficos/imagens.',
    ],
    avoid: 'Não preencha manualmente: o editor atualiza títulos e páginas de forma automática.',
    starterTemplateHtml: '',
  },
  lista_tabelas: {
    kind: 'lista_tabelas',
    title: 'Lista de Tabelas',
    purpose: 'Índice gerado automaticamente com todas as tabelas do trabalho e suas páginas.',
    checklist: [
      'Ative esta lista apenas se o trabalho possuir tabelas inseridas.',
    ],
    avoid: 'Não digite números de páginas manualmente.',
    starterTemplateHtml: '',
  },
  sumario: {
    kind: 'sumario',
    title: 'Sumário (NBR 6027:2012)',
    purpose: 'Enumeração automática das divisões e seções do trabalho na mesma ordem e grafia em que aparecem no texto.',
    checklist: [
      'Verifique se os títulos das seções estão claros e na hierarquia correta (1, 1.1, 1.1.1).',
    ],
    avoid: 'Elementos pré-textuais (Capa, Resumo, Dedicatória) nunca entram no Sumário.',
    starterTemplateHtml: '',
  },
  introducao: {
    kind: 'introducao',
    title: 'Introdução',
    purpose: 'Apresenta o trabalho ao leitor: contextualiza o tema, delimita o problema, justifica a escolha e declara os objetivos.',
    checklist: [
      '1º bloco (Contextualização): apresente o tema do cenário geral até o recorte específico.',
      '2º bloco (Problema de pesquisa): formule a pergunta central que o trabalho responde.',
      '3º bloco (Justificativa): explique por que o tema é relevante (acadêmica, social ou profissionalmente).',
      '4º bloco (Objetivos): defina 1 objetivo geral e de 2 a 4 objetivos específicos com verbos no infinitivo.',
      '5º bloco (Estrutura): resuma brevemente o que cada capítulo aborda.',
    ],
    avoid: 'Não antecipe conclusões ou resultados finais na introdução, nem faça revisões teóricas extensas aqui.',
    starterTemplateHtml:
      '<p><strong>Contextualização do tema:</strong> Nos últimos anos, observa-se um avanço significativo nas discussões sobre [tema]. No âmbito de [contexto/área], compreender esses desdobramentos torna-se essencial para [finalidade].</p><p><strong>Delimitação do problema:</strong> Diante desse cenário, surge a seguinte questão norteadora: de que maneira [problema de pesquisa]?</p><p><strong>Justificativa:</strong> A relevância deste estudo justifica-se pela necessidade de [contribuição teórica ou prática].</p><p><strong>Objetivos:</strong> O objetivo geral deste trabalho é [verbo no infinitivo + objeto]. Como objetivos específicos, busca-se: a) [etapa 1]; b) [etapa 2]; c) [etapa 3].</p>',
  },
  desenvolvimento: {
    kind: 'desenvolvimento',
    title: 'Desenvolvimento / Referencial Teórico',
    purpose: 'Corpo principal do trabalho, onde os conceitos são fundamentados em autores da área e analisados de forma estruturada.',
    checklist: [
      'Divida em subseções (1.1, 1.2) usando o botão de Subtítulo ou criando subseções na árvore à esquerda.',
      'Articule citações diretas e indiretas com suas próprias análises — nunca deixe uma citação isolada sem comentário.',
      'Sempre cadastre a fonte no módulo de Referências antes de citar.',
    ],
    avoid: 'Evite parágrafos longos demais (acima de 8–10 linhas) e evite colagens de citações sem diálogo crítico.',
    starterTemplateHtml:
      '<h2>Conceitos Fundamentais</h2><p>Para compreender o objeto de estudo proposto, faz-se necessário examinar os fundamentos teóricos estabelecidos na literatura especializada. Inicialmente, destaca-se o conceito de [conceito principal], que orienta a análise desenvolvida ao longo desta investigação.</p><h2>Panorama Atual e Estudos Relacionados</h2><p>Pesquisas recentes apontam convergências importantes quanto a [aspecto analisado]. Ao comparar diferentes abordagens, percebe-se que [síntese crítica articulando autores].</p>',
  },
  metodologia: {
    kind: 'metodologia',
    title: 'Metodologia',
    purpose: 'Explica passo a passo como a pesquisa foi planejada e executada, permitindo compreender a validade e replicabilidade dos achados.',
    checklist: [
      'Classifique a pesquisa quanto à natureza (básica/aplicada), abordagem (qualitativa/quantitativa/mista) e objetivos (exploratória/descritiva/explicativa).',
      'Informe os procedimentos técnicos (revisão bibliográfica, estudo de caso, levantamento, experimento).',
      'Descreva universo/amostra, critérios de inclusão, instrumentos de coleta e método de análise dos dados.',
    ],
    avoid: 'Não apresente ainda os resultados obtidos; concentre-se em explicar o caminho percorrido.',
    starterTemplateHtml:
      '<p><strong>Classificação da pesquisa:</strong> Este estudo caracteriza-se como uma pesquisa de natureza [básica/aplicada], com abordagem [qualitativa/quantitativa] e objetivo [exploratório/descritivo].</p><p><strong>Procedimentos e instrumentos:</strong> Para a coleta de dados, adotou-se [levantamento bibliográfico / questionário / entrevista / análise documental], aplicado junto a [amostra/fontes] no período de [período].</p><p><strong>Análise dos dados:</strong> As informações obtidas foram organizadas e interpretadas por meio de [análise de conteúdo / estatística descritiva / comparação temática].</p>',
  },
  resultados: {
    kind: 'resultados',
    title: 'Resultados',
    purpose: 'Apresenta de forma objetiva os dados coletados, evidências, tabelas e figuras produzidas pela pesquisa.',
    checklist: [
      'Organize os achados em sequência lógica alinhada aos objetivos específicos.',
      'Utilize tabelas para dados numéricos comparativos e ilustrações para fluxos, gráficos ou imagens.',
      'Comente no texto o que cada tabela ou figura demonstra.',
    ],
    avoid: 'Não insira tabelas ou figuras sem referência explícita a elas no corpo do parágrafo.',
    starterTemplateHtml:
      '<p>Os dados levantados durante a etapa de investigação permitiram identificar três padrões centrais relacionados aos objetivos do trabalho. Primeiramente, constatou-se que [achado 1].</p><p>Em seguida, a análise comparativa revelou que [achado 2], conforme sintetizado nos registros organizados nesta seção.</p>',
  },
  discussao: {
    kind: 'discussao',
    title: 'Discussão',
    purpose: 'Interpreta o significado dos resultados obtidos, comparando-os com os autores apresentados no Referencial Teórico.',
    checklist: [
      'Mostre onde seus resultados confirmam, ampliam ou divergem da literatura anterior.',
      'Explique possíveis causas para comportamentos inesperados e mencione limitações metodológicas.',
    ],
    avoid: 'Não repita simplesmente os números dos resultados sem interpretá-los criticamente.',
    starterTemplateHtml:
      '<p>Ao confrontar os resultados obtidos com a literatura revisada, observa-se consonância com os apontamentos sobre [tema], sobretudo no que se refere a [ponto convergente].</p><p>Por outro lado, verificou-se uma especificidade relevante neste recorte: [interpretação crítica]. Entre as limitações do estudo, destaca-se [limitação], o que sugere cautela na generalização dos achados.</p>',
  },
  conclusao: {
    kind: 'conclusao',
    title: 'Conclusão / Considerações Finais',
    purpose: 'Retoma o problema e os objetivos da introdução, sintetiza as respostas encontradas e aponta recomendações futuras.',
    checklist: [
      'Responda diretamente à pergunta de pesquisa apresentada na introdução.',
      'Confirme se cada objetivo específico foi alcançado.',
      'Indique contribuições práticas/teóricas e sugestões para pesquisas futuras.',
    ],
    avoid: 'Não apresente dados inéditos, citações longas ou argumentos novos que não foram discutidos anteriormente.',
    starterTemplateHtml:
      '<p>O presente trabalho teve como objetivo analisar [objetivo geral]. A partir do percurso teórico e metodológico desenvolvido, foi possível responder à questão norteadora evidenciando que [resposta sintética ao problema].</p><p>Os objetivos específicos propostos foram atendidos na medida em que [resumo das entregas]. Como recomendação para estudos futuros, sugere-se investigar [desdobramento futuro].</p>',
  },
  swot: {
    kind: 'swot',
    title: 'Análise SWOT (Matriz Pessoal/Estratégica)',
    purpose: 'Organiza fatores internos (Forças e Fraquezas) e fatores externos (Oportunidades e Ameaças) preservando o diagnóstico do Projeto de Vida.',
    checklist: [
      'Registre os pontos reais identificados no seu diagnóstico sem omitir fatores.',
      'Use o quadro interativo acima do editor para atualizar a tabela ABNT automaticamente.',
    ],
    avoid: 'Não misture fatores internos controláveis (Forças/Fraquezas) com fatores externos do ambiente (Oportunidades/Ameaças).',
    starterTemplateHtml: '',
  },
  plano_acao: {
    kind: 'plano_acao',
    title: 'Estratégias e Ações (Plano de Ação)',
    purpose: 'Detalha cada estratégia com objetivo, ação concreta, prazo, recursos, situação atual e indicador de conclusão.',
    checklist: [
      'Mantenha as estratégias originais do seu planejamento.',
      'Preencha apenas os campos aplicáveis; campos extras são opcionais.',
    ],
    avoid: 'Não crie metas desconectadas da sua principal meta nem apague estratégias planejadas.',
    starterTemplateHtml: '',
  },
  indicadores: {
    kind: 'indicadores',
    title: 'Indicadores de Progresso',
    purpose: 'Consolida os indicadores que permitem acompanhar objetivamente o avanço entre 2026 e 2030.',
    checklist: [
      'Mantenha os cinco indicadores essenciais e defina métricas claras quando aplicável.',
    ],
    avoid: 'Evite indicadores vagos que não possam ser verificados nas revisões semestrais.',
    starterTemplateHtml: '',
  },
  cronograma: {
    kind: 'cronograma',
    title: 'Revisão, Ajustes e Cronograma 2026–2030',
    purpose: 'Estrutura a linha do tempo semestral de 2026 a 2030 e os ciclos de revisão periódica para ajustes de rota.',
    checklist: [
      'Distribua metas editáveis por ano e semestre (2026–2030).',
      'Registre critérios e períodos de revisão periódica.',
    ],
    avoid: 'Não exclua a revisão periódica prevista no planejamento.',
    starterTemplateHtml: '',
  },
  referencias: {
    kind: 'referencias',
    title: 'Referências (NBR 6023:2025)',
    purpose: 'Lista alfabética de todas as fontes efetivamente citadas no decorrer do texto.',
    checklist: [
      'Toda citação presente no texto deve constar na lista de referências — e vice-versa.',
      'Utilize o módulo "Citações & Referências" para manter a formatação automática em espaço simples e alinhamento à esquerda.',
    ],
    avoid: 'Não inclua obras apenas lidas mas não citadas no texto (isso seria "Bibliografia consultada", não "Referências").',
    starterTemplateHtml: '',
  },
  apendice: {
    kind: 'apendice',
    title: 'Apêndice',
    purpose: 'Material elaborado pelo próprio autor para complementar a argumentação (questionários, roteiros, códigos, planilhas).',
    checklist: [
      'Identifique por letras maiúsculas consecutivas (Apêndice A, Apêndice B...).',
      'Mencione o apêndice no corpo do texto (ex.: "conforme o Apêndice A").',
    ],
    avoid: 'Não confunda Apêndice (produzido pelo autor) com Anexo (produzido por terceiros).',
    starterTemplateHtml: '<p>Insira aqui o instrumento ou material elaborado pelo próprio autor.</p>',
  },
  anexo: {
    kind: 'anexo',
    title: 'Anexo',
    purpose: 'Documento não elaborado pelo autor que serve de fundamentação ou comprovação (leis, normas, termos, laudos).',
    checklist: [
      'Identifique por letras maiúsculas consecutivas (Anexo A, Anexo B...).',
      'Informe a fonte de origem do documento anexado.',
    ],
    avoid: 'Não insira documentos produzidos por você mesmo na seção de Anexos.',
    starterTemplateHtml: '<p>Descreva ou insira aqui o documento externo complementar.</p>',
  },
  custom_textual: {
    kind: 'custom_textual',
    title: 'Seção Textual Personalizada',
    purpose: 'Capítulo ou subseção adicional para aprofundar tópicos específicos do tema ou atender exigências do projeto.',
    checklist: [
      'Defina um título claro e conciso.',
      'Mantenha a hierarquia correta (1, 1.1, 1.1.1) na árvore à esquerda.',
    ],
    avoid: 'Evite criar subseções com apenas um parágrafo curto; se for breve, integre à seção anterior.',
    starterTemplateHtml:
      '<p>Apresente a ideia central desta seção no primeiro parágrafo, desenvolva os argumentos com base em evidências e conecte ao capítulo seguinte ao final.</p>',
  },
  custom_pre: {
    kind: 'custom_pre',
    title: 'Elemento Pré-textual Personalizado',
    purpose: 'Elemento preliminar complementar antes da introdução.',
    checklist: ['Mantenha formatação limpa e coerente com os demais pré-textuais.'],
    avoid: 'Não numere títulos de elementos pré-textuais.',
    starterTemplateHtml: '<p></p>',
  },
  custom_post: {
    kind: 'custom_post',
    title: 'Elemento Pós-textual Personalizado',
    purpose: 'Elemento complementar após as referências (ex.: Glossário ou Índice).',
    checklist: ['Centralize o título em caixa alta, sem indicativo numérico.'],
    avoid: 'Não utilize numeração progressiva em seções pós-textuais.',
    starterTemplateHtml: '<p></p>',
  },
};

export interface WorkflowStage {
  step: number;
  title: string;
  description: string;
  relatedKinds: SectionKind[];
}

export function getWorkflowStagesForType(docType: DocumentTypeId): WorkflowStage[] {
  const spec = DOCUMENT_TYPE_SPECS[docType];

  if (docType === 'artigo_cientifico') {
    return [
      {
        step: 1,
        title: 'Título, Autoria e Resumo Bilíngue',
        description: 'Preencha título, autor e redija Resumo (100–250 palavras) e Abstract conforme NBR 6022:2018.',
        relatedKinds: ['resumo', 'abstract'],
      },
      {
        step: 2,
        title: 'Introdução e Métodos',
        description: 'Apresente o problema científico, objetivo e os procedimentos replicáveis da pesquisa.',
        relatedKinds: ['introducao', 'metodologia'],
      },
      {
        step: 3,
        title: 'Resultados, Discussão e Considerações Finais',
        description: 'Exponha achados, compare com a literatura e conclua respondendo ao objetivo.',
        relatedKinds: ['resultados', 'discussao', 'conclusao'],
      },
      {
        step: 4,
        title: 'Referências e Verificação ABNT',
        description: 'Cadastre as fontes citadas, rode "Verificar meu trabalho" e exporte em PDF ou Word.',
        relatedKinds: ['referencias'],
      },
    ];
  }

  if (docType === 'resenha_critica') {
    return [
      {
        step: 1,
        title: 'Identificação da Obra Resenhada',
        description: 'Informe a referência completa da obra analisada no formulário de identificação.',
        relatedKinds: ['introducao'],
      },
      {
        step: 2,
        title: 'Síntese e Apreciação Crítica',
        description: 'Resuma os argumentos centrais do autor e desenvolva sua análise crítica fundamentada.',
        relatedKinds: ['desenvolvimento'],
      },
      {
        step: 3,
        title: 'Conclusão e Referências',
        description: 'Avalie a contribuição da obra, indique o público recomendado e liste as fontes citadas.',
        relatedKinds: ['conclusao', 'referencias'],
      },
    ];
  }

  if (docType === 'projeto_pesquisa') {
    return [
      {
        step: 1,
        title: 'Capa, Folha de Rosto e Problematização',
        description: 'Defina instituição, orientador, tema, problema de pesquisa, hipóteses e justificativa (NBR 15287:2025).',
        relatedKinds: ['capa', 'folha_rosto', 'introducao'],
      },
      {
        step: 2,
        title: 'Objetivos e Referencial Teórico',
        description: 'Estabeleça objetivo geral, objetivos específicos e o diálogo teórico inicial.',
        relatedKinds: ['custom_textual', 'desenvolvimento'],
      },
      {
        step: 3,
        title: 'Metodologia, Cronograma e Orçamento',
        description: 'Detalhe o método de pesquisa, as etapas temporais e os recursos previstos.',
        relatedKinds: ['metodologia'],
      },
      {
        step: 4,
        title: 'Referências e Conformidade',
        description: 'Cadastre as referências do projeto e execute o verificador ABNT antes de exportar.',
        relatedKinds: ['referencias'],
      },
    ];
  }

  if (docType === 'projeto_de_vida') {
    return [
      {
        step: 1,
        title: 'Identificação, Capa e Visão de Futuro',
        description: 'Informe autor, título, período (2026–2030), cidade, ano e redija Visão de Futuro e Principal Meta.',
        relatedKinds: ['capa', 'folha_rosto', 'custom_textual'],
      },
      {
        step: 2,
        title: 'Análise SWOT, Estratégias e Indicadores',
        description: 'Organize Forças/Fraquezas/Oportunidades/Ameaças, plano de ação das estratégias e os indicadores de progresso.',
        relatedKinds: ['swot', 'plano_acao', 'indicadores'],
      },
      {
        step: 3,
        title: 'Cronograma 2026–2030, Visão 2030 e Considerações',
        description: 'Preencha as metas semestrais com revisão periódica, Visão para 2030 e Considerações Finais.',
        relatedKinds: ['cronograma', 'custom_textual', 'conclusao'],
      },
      {
        step: 4,
        title: 'Verificação ABNT e Exportação',
        description: 'Conferir sumário, paginação A4 e exportar para PDF/Impressão, JSON ou pacote HTML/CSS/JS.',
        relatedKinds: ['sumario', 'referencias'],
      },
    ];
  }

  // Standard multi-part academic works (TCC, Monografia, Dissertação, Tese, Trabalho Acadêmico, Escolar, Relatórios)
  const stages: WorkflowStage[] = [
    {
      step: 1,
      title: 'Identificação Institucional (Capa e Folha de Rosto)',
      description: `Preencha instituição, curso, autor, título, cidade e ano para ${spec.name}.`,
      relatedKinds: ['capa', 'folha_rosto', 'folha_aprovacao'],
    },
  ];

  if (spec.mandatoryKinds.includes('resumo') || spec.id === 'tcc' || spec.id === 'dissertacao' || spec.id === 'tese') {
    stages.push({
      step: stages.length + 1,
      title: 'Resumo e Palavras-chave (NBR 6028)',
      description: 'Sintetize objetivo, método, resultados e conclusão em parágrafo único (recomendado finalizar após concluir o texto).',
      relatedKinds: ['resumo', 'abstract'],
    });
  }

  stages.push(
    {
      step: stages.length + 1,
      title: 'Introdução e Fundamentação Teórica',
      description: 'Apresente problema, justificativa e objetivos; construa os capítulos teóricos com citações vinculadas.',
      relatedKinds: ['introducao', 'desenvolvimento', 'custom_textual'],
    },
    {
      step: stages.length + 1,
      title: 'Metodologia, Resultados e Conclusão',
      description: 'Explique os procedimentos adotados, exponha os dados obtidos, discuta-os e responda aos objetivos na conclusão.',
      relatedKinds: ['metodologia', 'resultados', 'discussao', 'conclusao'],
    },
    {
      step: stages.length + 1,
      title: 'Referências, Verificação e Exportação',
      description: 'Confira todas as referências na NBR 6023:2025, valide em "Verificar meu trabalho" e exporte em PDF, Word ou HTML/CSS/JS.',
      relatedKinds: ['referencias', 'sumario'],
    }
  );

  return stages;
}
