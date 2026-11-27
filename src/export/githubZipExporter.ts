import JSZip from 'jszip';

const ROOT_FILES = import.meta.glob(
  [
    '/index.html',
    '/package.json',
    '/tsconfig.json',
    '/vite.config.ts',
    '/metadata.json',
    '/PROMPT_COMPLETO_ABNT_SMART_EDITOR.md',
  ],
  { query: '?raw', import: 'default' }
) as Record<string, () => Promise<string>>;

const SRC_FILES = import.meta.glob(['/src/**/*.ts', '/src/**/*.tsx', '/src/**/*.css'], {
  query: '?raw',
  import: 'default',
}) as Record<string, () => Promise<string>>;

const GITIGNORE_CONTENT = `node_modules
dist
.DS_Store
*.local
.env
`;

const README_CONTENT = `# ABNT SMART EDITOR

Plataforma inteligente para criação, edição, organização e formatação automática de trabalhos acadêmicos, escolares e científicos conforme as normas ABNT vigentes.

## Estrutura de pastas do projeto

- \`index.html\` — Entrada HTML principal da aplicação
- \`src/index.css\` — Estilos globais (Tailwind CSS v4 e regras de impressão A4)
- \`src/abnt/\` — Motor de regras ABNT (NBR 14724, 10520, 6023, 6028, 6024, 6027, 15287, 6022), paginação A4, guia e verificador
- \`src/components/\` — Interface do editor, preview A4, citações/referências e modais
- \`src/export/\` — Exportadores reais para PDF, Word (.docx), pacote HTML/CSS/JS (.zip) e código-fonte GitHub
- \`src/storage/\` — Persistência local com salvamento automático e recuperação
- \`.github/workflows/deploy.yml\` — Publicação automática no GitHub Pages (gera \`dist/\` separado em \`css/\` e \`js/\`)

## Como executar localmente

\`\`\`bash
npm install
npm run dev
\`\`\`

## Como gerar build estático (pastas \`css/\` e \`js/\` separadas)

\`\`\`bash
npm run build
\`\`\`

Os arquivos estáticos finais serão gerados na pasta \`dist/\` com \`index.html\`, \`css/\` e \`js/\`.
`;

const GITHUB_PAGES_WORKFLOW = `name: Deploy to GitHub Pages

on:
  push:
    branches: ["main"]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm install
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist

  deploy:
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
`;

export async function exportProjectSourceForGitHub(): Promise<void> {
  const zip = new JSZip();

  for (const [path, loader] of Object.entries(ROOT_FILES)) {
    const cleanPath = path.replace(/^\//, '');
    const content = await loader();
    zip.file(cleanPath, content);
  }

  for (const [path, loader] of Object.entries(SRC_FILES)) {
    const cleanPath = path.replace(/^\//, '');
    const content = await loader();
    zip.file(cleanPath, content);
  }

  zip.file('.gitignore', GITIGNORE_CONTENT);
  zip.file('README.md', README_CONTENT);
  zip.file('.github/workflows/deploy.yml', GITHUB_PAGES_WORKFLOW);

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'abnt-smart-editor-github.zip';
  a.click();
  URL.revokeObjectURL(url);
}
