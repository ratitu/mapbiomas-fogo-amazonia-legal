# Phase 1 Research: Maintenance & Stabilization

## Findings
- Project uses static files (`website/`) and a React/Vite build (`website-globe/`).
- GitHub Pages deployment is fully operational via `.github/workflows/deploy-pages.yml` with updated Node 24 Actions (`checkout@v7`, `configure-pages@v6`, `upload-pages-artifact@v5`, `deploy-pages@v5`).
- No unit test runner is configured; verification is measurement-based (syntax check, GeoJSON parse, browser check, and GitHub Actions logs).
