# ABNT GALÁTICO — Editor Acadêmico Inteligente

Versão estática preparada para publicação direta no **GitHub Pages**.

## Arquivos necessários
- `index.html` — estrutura da aplicação.
- `style.css` — estilos, temas e responsividade.
- `app.js` — editor, modelos, referências, armazenamento e impressão.
- `favicon.svg` — ícone do site.
- `.nojekyll` — evita processamento desnecessário do GitHub Pages.
- `.github/workflows/deploy.yml` — publicação automática.

## Publicar no GitHub Pages
1. Envie todos os arquivos e pastas deste projeto para a raiz do repositório.
2. No GitHub, abra **Settings → Pages**.
3. Em **Build and deployment → Source**, selecione **GitHub Actions**.
4. Faça um `push` para a branch `main` (ou execute novamente o workflow na aba Actions).
5. Aguarde o workflow **Deploy static site to GitHub Pages** terminar com sucesso.

Não é necessário `npm install`, Node.js, Vite, React ou etapa de build. O GitHub Pages publica diretamente o `index.html`.

## Uso
- Crie trabalhos a partir dos modelos disponíveis.
- Edite seções, use a barra de formatação e acompanhe a prévia.
- Cadastre fontes e referências.
- Salve trabalhos no armazenamento local do navegador.
- Use **Imprimir / Salvar PDF** e escolha “Salvar como PDF” no diálogo de impressão.
- Exporte e importe backups `.abntproj.json` para transportar trabalhos entre navegadores.

## Limitações importantes
Esta versão é uma aplicação estática, sem servidor ou banco de dados. Os trabalhos ficam no `localStorage` do navegador e não sincronizam automaticamente entre dispositivos. A impressão gera páginas para impressão/PDF pelo navegador. A prévia é uma representação visual e não garante paginação acadêmica automática perfeita nem certificação de conformidade normativa. Confira a norma vigente e o manual da instituição.
