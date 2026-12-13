# StudyBuddy Angular Website (GitHub Actions + GitHub Pages)

## Deploy Live to `https://aadi-playz23.github.io/study-app/`

1. Extract this folder into your `AADI-playz23/study-app` repository root (keeping `CBSE/` and `content.json`).
2. Push to `main`:
   ```bash
   git add .
   git commit -m "Deploy StudyBuddy Angular website via GitHub Actions"
   git push origin main
   ```
3. In GitHub → **Settings → Pages → Build and deployment → Source**, choose **GitHub Actions**.
4. GitHub Actions (`.github/workflows/deploy.yml`) will automatically build the Angular 19 production bundle with `--base-href /study-app/` and deploy it live!
