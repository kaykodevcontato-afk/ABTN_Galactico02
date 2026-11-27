# PROMPT MESTRE — ABNT SMART EDITOR

Desenvolva uma aplicação web moderna, responsiva, funcional e pronta para produção chamada **ABNT SMART EDITOR**, com o slogan **"Você escreve. Nós organizamos conforme a ABNT."**, destinada à criação, edição, organização e formatação automática de trabalhos escolares, acadêmicos e científicos seguindo rigorosamente as normas ABNT vigentes.

---

## 1. STACK TECNOLÓGICA E ARQUITETURA

- **Frontend**: React + TypeScript + Vite + Tailwind CSS v4 (`@import "tailwindcss";` com `@custom-variant dark (&:where(.dark, .dark *));` para alternância global entre tema claro e escuro).
- **Editor de Texto Rico**: Tiptap (`@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-underline`, `@tiptap/extension-text-align`, `@tiptap/extension-table`, `@tiptap/extension-image`, `@tiptap/extension-placeholder`, `@tiptap/extension-character-count`).
- **Exportadores Reais**:
  - `jspdf`: geração de PDF vetorial real em tamanho A4 (`210mm × 297mm`) com texto selecionável.
  - `docx`: geração de documento Word editável (`.docx`) preservando estilos nativos (`HeadingLevel`), margens em twips/cm, espaçamento 1,5, recuos, tabelas e imagens.
  - `jszip`: empacotamento para download em pastas separadas (`html/`, `css/`, `js/`) e download completo do código-fonte pronto para GitHub.
- **Separação de Responsabilidades**:
  - `src/abnt/`: motor isolado de regras ABNT, paginação A4, formatação de referências/citações, guia de construção e verificador de conformidade (desacoplado da interface visual para permitir atualização de normas sem reconstruir o editor).
  - `src/storage/`: interface assíncrona `DocumentRepository` com implementação em `localStorage`, salvamento automático, recuperação de rascunhos, exportação/importação de backups (`.abntproj.json`) e arquitetura preparada para futura sincronização em nuvem e contas de usuário.
  - `src/export/`: módulos dedicados para PDF, DOCX, pacote Web (`html/css/js`) e repositório GitHub.
  - `src/components/`: interface completa da tela inicial, assistente de criação, workspace de 3 painéis e modais funcionais.

---

## 2. IDENTIDADE VISUAL E DESIGN

- **Estética**: Software profissional de produtividade editorial e acadêmica, minimalista, legível e sem poluição visual.
- **Temas**: Tema claro (fundo branco/cinza-claro `#F8FAFC` / `#FFFFFF`) e tema escuro (`#020617` / `#0F172A`) com azul-escuro institucional (`#1E3A8A`) como cor primária de destaque e ações principais.
- **Tipografia da Interface**: `Plus Jakarta Sans` (títulos e marca), `DM Sans` (textos e controles), `JetBrains Mono` (números tabulares, contadores e códigos NBR).
- **Disciplina de Interface**:
  - Metadados em texto limpo com separadores tipográficos (`·`), sem excesso de cápsulas/badges decorativas.
  - Todos os botões e links em linha única (`whitespace-nowrap shrink-0`).
  - Layout adaptável para desktop (`1440px`), tablet e celular (com seletor de abas `Estrutura | Editor | Preview A4` em telas menores).

---

## 3. TELA INICIAL E FLUXO DE ENTRADA

Implemente uma tela inicial completa contendo:
- Barra superior com logotipo + nome **ABNT SMART EDITOR**, links de navegação (`Início`, `Meus trabalhos`, `Modelos`, `Guia`, `Normas ABNT`), alternador de tema claro/escuro e botão primário **Criar novo trabalho**.
- Área principal com o slogan **"Você escreve. Nós organizamos conforme a ABNT."** e três ações diretas:
  1. **Criar novo trabalho** (abre assistente em 2 etapas).
  2. **Meus trabalhos** (navega para a lista de documentos salvos).
  3. **Abrir documento** (importa `.abntproj.json`, arquivos de backup ou textos `.txt`/`.md`/`.html` convertendo-os em estrutura ABNT).
- **Documentos recentes**: cards com barra e percentual real de progresso (calculado a partir de metadados preenchidos, seções textuais redigidas e referências), contagem de palavras, data de atualização e ações de abrir, duplicar, baixar projeto e excluir (com modal de confirmação obrigatório).
- **Modelos de trabalhos disponíveis**: grade com os 12 tipos de documentos e botão direto "Usar modelo".
- **Cópia de segurança e GitHub**: exportação de backup completo em JSON e botão no rodapé para baixar o código-fonte completo empacotado para GitHub (`.zip`) com `README.md`, `.gitignore` e workflow do GitHub Pages (`.github/workflows/deploy.yml`).

---

## 4. TIPOS DE DOCUMENTOS (12 MODALIDADES COM REGRAS PRÓPRIAS)

Cada modalidade deve carregar estrutura e regras específicas, **sem aplicar indiscriminadamente a mesma estrutura a todos**:

1. **Trabalho escolar** (NBR 14724 adaptada — capa, sumário, introdução, desenvolvimento, conclusão, referências; sem folha de rosto obrigatória).
2. **Trabalho acadêmico** (capa, folha de rosto, sumário, introdução, fundamentação, considerações finais, referências).
3. **TCC** (NBR 14724:2024 corr. 2025 completa — capa, folha de rosto, folha de aprovação, opcionais dedicatória/agradecimentos/epígrafe, resumo, abstract, listas de ilustrações/tabelas, sumário, introdução, referencial teórico, metodologia, resultados e discussão, conclusão, referências, apêndices/anexos).
4. **Monografia** (especialização/graduação com folha de aprovação, resumo/abstract e capítulos completos).
5. **Artigo científico** (NBR 6022:2018 — **sem capa, sem folha de rosto e sem sumário**; inicia com título/autoria, resumo/abstract e seções contínuas com paginação visível desde a página 1).
6. **Projeto de pesquisa** (NBR 15287:2025 — capa, folha de rosto, sumário, problematização, objetivos, referencial teórico, metodologia, cronograma de execução, recursos e orçamento, referências).
7. **Relatório técnico** (escopo técnico, procedimentos e parâmetros, resultados e análise técnica, conclusões e recomendações, anexos).
8. **Resenha crítica** (NBR 6028:2021 — sem capa ou sumário obrigatório; cabeçalho com referência da obra resenhada, credenciais do autor, síntese e apreciação crítica, conclusão e referências).
9. **Relatório de estágio** (caracterização da concedente, atividades desenvolvidas, resultados e aprendizagens, termo/comprovantes em anexo).
10. **Dissertação** (pós-graduação stricto sensu — mestrado com estrutura integral e listas habilitadas).
11. **Tese** (doutorado com estrutura completa, discussão e validação da tese).
12. **Documento personalizado** (estrutura configurável livremente).

---

## 5. WORKSPACE DO EDITOR (TRÊS PAINÉIS)

### Painel Esquerdo — Estrutura do Trabalho
- Árvore agrupada em **Pré-textuais**, **Textuais** e **Pós-textuais**.
- Numeração progressiva automática (`1`, `1.1`, `1.1.1`) apenas nas seções textuais.
- Ações por seção: adicionar nova seção/subseção/pré-textual/pós-textual, renomear inline, reordenar (subir/descer dentro da parte), alterar nível hierárquico (`1`, `2`, `3`), ativar/ocultar no documento e remover (protegendo seções bloqueadas essenciais).

### Painel Central — Área de Edição
- Edição contextual inteligente:
  - Ao selecionar `Capa`, `Folha de Rosto` ou `Folha de Aprovação`, exibe os formulários estruturados (instituição, curso, aluno, orientador, título, subtítulo, nota de natureza com gerador automático, banca examinadora, data de aprovação, cidade, ano, fonte e margens).
  - Ao selecionar `Sumário`, `Lista de Ilustrações` ou `Lista de Tabelas`, exibe o índice dinâmico sincronizado com páginas reais e clique para navegar até a seção.
  - Ao selecionar `Referências`, exibe o gerenciador e a pré-visualização ordenada alfabeticamente conforme NBR 6023:2025.
  - Nas seções redigíveis, exibe o **Guia contextual da seção** (expansível com checklist, erros a evitar e botão **Inserir roteiro**) e o editor **Tiptap** completo com: desfazer/refazer, subtítulos H2/H3, negrito, itálico, sublinhado, alinhamentos (esquerda, centro, direita, justificado), listas numeradas e marcadores, recuo de 4 cm (`blockquote`), inserção de citações vinculadas, upload de imagens locais, inserção de tabelas configuráveis, notas de rodapé numeradas, equações com teclado de símbolos matemáticos, higienização automática ao colar textos externos (`transformPastedHTML`) e contagem de palavras/caracteres da seção e do documento total.

### Painel Direito — Preview ABNT em Tempo Real
- Renderiza páginas A4 reais (`210mm × 297mm`) paginadas em múltiplas passadas para manter coerência absoluta entre conteúdo, quebras de página, numeração lógica, sumário com pontilhados (`.....`) e listas de figuras/tabelas.
- Controles de navegação entre páginas, zoom (`40%` a `100%`) e overlay opcional de guias de margem (`3 cm / 2 cm`).
- Exibe fielmente: capa, folha de rosto (com nota de natureza recuada à direita), folha de aprovação, epígrafe/dedicatória, resumo/abstract com palavras-chave, numeração no canto superior direito a 2 cm do topo a partir da primeira página textual (ou página 1 no artigo científico), citações longas com recuo de 4 cm em fonte 10 pt e espaço simples, imagens com legenda superior e fonte inferior, tabelas ABNT sem bordas laterais verticais, notas de rodapé no rodapé da página correspondente e referências alinhadas à esquerda em espaço simples.

---

## 6. MOTOR DE FORMATAÇÃO E NORMAS ABNT

Implemente regras centralizadas considerando:
- **ABNT NBR 14724:2024 (versão corrigida 2025)**: papel A4, margens 3 cm (sup/esq) e 2 cm (inf/dir), Times New Roman ou Arial 12 pt, espaçamento 1,5 no texto, recuo de parágrafo de 1,25 cm, espaçamento simples e fonte 10 pt em citações > 3 linhas, notas e legendas.
- **ABNT NBR 10520:2023**: chamadas autor-data entre parênteses em caixa mista (`(Silva, 2024, p. 15)`), com opção de perfil institucional caso alguma banca exija caixa alta tradicional; suporte a citação direta curta, direta longa, indireta e citação de citação (`apud`).
- **ABNT NBR 6023:2025**: cadastro e formatação automática para **8 tipos de fontes** (Livro, Artigo científico, Site, Documento oficial, Legislação, Tese/Dissertação, Trabalho acadêmico, Documento digital), ordenação alfabética automática, alinhamento à esquerda e validação estrita de campos obrigatórios — **nunca inventar autores, títulos, páginas, editoras ou datas**.
- **ABNT NBR 6028:2021**: resumo em parágrafo único sem recuo e palavras-chave separadas por ponto e vírgula.
- **ABNT NBR 6024:2012 e NBR 6027:2012**: numeração progressiva e sumário sincronizado.
- **ABNT NBR 15287:2025 e NBR 6022:2018**: regras próprias para Projeto de Pesquisa e Artigo Científico.

---

## 7. GUIA DE CONSTRUÇÃO, VERIFICADOR E PAINEL DE NORMAS

- **Guia de Construção do Trabalho**: modal interativo com roteiro passo a passo adaptado ao tipo de trabalho e progresso real, orientações detalhadas por seção ("O que incluir", "O que evitar", inserção de roteiro inicial editável) e guia rápido das normas ABNT.
- **Verificador de Conformidade ("Verificar meu trabalho")**: analisa margens, tipografia, espaçamento/recuo, metadados obrigatórios, elementos obrigatórios por modalidade, preenchimento das seções, resumo (extensão e palavras-chave), sumário, paginação, completude das referências e cruzamento entre citações no texto e referências cadastradas. Nunca declara 100% conforme sem todas as verificações passarem; oferece correções automáticas em um clique e atalhos para as seções pendentes.
- **Painel Administrativo de Normas e Instituições**: exibe todas as 8 NBRs com edição, data de vigência, status, regras vinculadas e histórico de alterações; permite registrar atualizações preservando documentos existentes e cadastrar perfis personalizados por instituição de ensino.

---

## 8. EXPORTAÇÃO, IMPRESSÃO E PERSISTÊNCIA

- **Exportar PDF**: arquivo `.pdf` A4 vetorial preservando margens, paginação, sumário pontilhado, tabelas, imagens, notas e referências.
- **Exportar Word**: arquivo `.docx` editável no Microsoft Word/LibreOffice preservando seções, cabeçalho com numeração de página a partir da parte textual, estilos de título, recuos, espaçamentos, tabelas e imagens.
- **Exportar Pacote Web (HTML/CSS/JS)**: arquivo `.zip` separado nas pastas `html/index.html`, `css/style.css` e `js/script.js` com visualização A4 fiel, controles de zoom e impressão.
- **Imprimir**: impressão direta via `@media print` ocultando toda a interface do editor e mantendo quebras de página A4 sem páginas em branco extras.
- **Segurança e Persistência**: salvamento automático com indicador de horário, snapshot de recuperação após recarregamento inesperado, backup completo em JSON, exportação/importação de projetos individuais (`.abntproj.json`) e build Vite configurado para organizar assets compilados em `css/` e `js/`.
