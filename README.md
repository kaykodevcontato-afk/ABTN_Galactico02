# ABNT SMART EDITOR — v0.0.1.2

Plataforma inteligente para criação, importação, edição, organização e formatação automática de trabalhos acadêmicos, escolares, científicos e **Projetos de Vida (2026–2030)** conforme as normas ABNT vigentes.

## Novidades da versão v0.0.1.2 — Módulo Projeto de Vida Inteligente

- **Novo tipo de documento `Projeto de Vida`**: estrutura completa com Capa, Folha de Rosto, Sumário automático, Introdução opcional, os 8 capítulos originais (*Minha visão de futuro*, *Minha principal meta*, *Análise SWOT*, *Estratégias e ações*, *Indicadores de progresso*, *Revisão e ajustes*, *Minha visão para 2030*, *Considerações finais*) e Referências opcionais.
- **Importação real de PDF (`pdfjs-dist`)**: extração no navegador preservando ordem de páginas, títulos, listas e parágrafos, com prévia editável antes de criar ou atualizar qualquer documento (sem sobrescrever trabalhos existentes sem autorização).
- **Quadro Análise SWOT editável**: Forças, Fraquezas, Oportunidades e Ameaças sincronizadas automaticamente com a tabela ABNT da seção.
- **Plano de Ação editável**: estratégias com campos opcionais de Objetivo, Ação, Prazo, Recursos, Situação e Indicador de conclusão.
- **Indicadores e Cronograma 2026–2030**: cinco indicadores de progresso e linha do tempo semestral de 2026 a 2030 com revisão periódica.
- **Duplicação de seções**: opção de duplicar seções diretamente no painel de estrutura.
- **Exportação completa**: PDF vetorial A4, Word (`.docx`) editável, pacote separado em pastas `html/`, `css/` e `js/` (`.zip`), impressão A4 (`@media print`), projeto `.abntproj.json` e código-fonte para GitHub.

## Estrutura de arquivos principais

- `index.html` — Entrada HTML principal
- `src/abnt/` — Motor de normas ABNT (`NBR 14724`, `10520`, `6023`, `6028`, `6024`, `6027`, `15287`, `6022`), paginação A4 e helpers do Projeto de Vida
- `src/components/` — Tela inicial, assistente de criação, editor rico Tiptap, widgets SWOT/Plano/Cronograma, modal de importação PDF e preview A4
- `src/export/` — Importador PDF (`pdfImporter.ts`) e exportadores PDF, DOCX, HTML/CSS/JS (`.zip`) e GitHub (`.zip`)
- `src/storage/` — Persistência local com salvamento automático e recuperação de rascunhos
- `.github/workflows/deploy.yml` — Workflow de build e publicação automática no GitHub Pages

## Como executar localmente

```bash
bun install
bun run dev
```

## Build para GitHub Pages

```bash
bun install
bun run lint
bun run build
```

## Limitações conhecidas

- PDFs digitalizados apenas como imagem (sem camada de texto selecionável) não possuem texto extraível automaticamente sem OCR externo.
- Arquivos pessoais (como PDFs de Projeto de Vida armazenados no dispositivo do usuário) devem ser selecionados localmente pelo botão **Importar PDF / Abrir** e não são embutidos no código-fonte público.
