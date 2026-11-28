import JSZip from 'jszip';

const ROOT_FILES = import.meta.glob(
  [
    '/index.html',
    '/package.json',
    '/bun.lock',
    '/tsconfig.json',
    '/vite.config.ts',
    '/metadata.json',
    '/README.md',
    '/.env.example',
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

const GITHUB_PAGES_WORKFLOW = `name: Deploy to GitHub Pages

on:
  push:
    branches:
      - main
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js LTS
        uses: actions/setup-node@v4
        with:
          node-version: 22

      - name: Setup Bun
        uses: oven-sh/setup-bun@v2
        with:
          bun-version: latest

      - name: Install dependencies
        run: |
          if [ -f bun.lock ] || [ -f bun.lockb ]; then
            bun install --frozen-lockfile
          else
            bun install
          fi

      - name: TypeScript typecheck
        run: bun run lint

      - name: Build for GitHub Pages
        env:
          VITE_BASE_PATH: /\${{ github.event.repository.name }}/
        run: bun run build

      - name: Upload Pages artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist

  deploy:
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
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
  zip.file('.github/workflows/deploy.yml', GITHUB_PAGES_WORKFLOW);

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'abnt-smart-editor-github.zip';
  a.click();
  URL.revokeObjectURL(url);
}
