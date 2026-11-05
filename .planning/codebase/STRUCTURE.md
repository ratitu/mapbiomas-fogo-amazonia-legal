# Structure — mapbiomas_Fogo_API

```
/home/ratitu/Documents/claude/mapbiomas_Fogo_API/
├── AGENTS.md                          # AI agent guide & conventions
├── README.md                          # Project overview & instructions
├── .gitignore                         # Excludes heavy data, cache, and frame artifacts
├── .github/workflows/
│   └── deploy-pages.yml               # GitHub Pages deployment pipeline
├── .planning/
│   └── codebase/                      # Codebase map documents (STACK, ARCHITECTURE, etc.)
├── .serena/memories/                  # Persistent Serena AI memories
├── fetch_burned_area_legal_amazon.py  # Live API query script for burned area (ha)
├── burned_area_legal_amazon.md        # Data analysis and tables for both periods
├── Limites_Amazonia_Legal_2024.geojson # Raw boundary shape (9.5 MB, ~330k coords)
├── website/                           # Local dual-map comparison web app (MapLibre GL JS)
│   ├── index.html                     # pt-BR UI container
│   ├── css/style.css                  # Dark theme, BEM classes, responsive grid
│   ├── js/app.js                      # Core dual-map logic and API integration
│   └── data/limites_amazonia_legal.geojson # Simplified boundary (197 KB)
├── website-globe/                     # Pre-built Vite/React MapLibre Globe viewer (deployed)
├── design/                            # Reusable design system for map videos
│   ├── deckmap.py                     # Visual tokens, satellite treatment, chrome, watermark
│   ├── DESIGN.md                      # Detailed design specification
│   ├── exemplo.py                     # Standalone example script (synthetic data)
│   └── exemplo_*.png                  # Visual verification outputs
<div></div>
├── timelapse/                         # Weekly fire focus timelapse generator
│   ├── render_timelapse.py            # Product script consuming deckmap.py
│   ├── frames/                        # Horizontal PNG frames (1920×1080) — note: folder naming inversion
│   ├── frames_1920x1080/              # Vertical PNG frames (1080×1920) — note: folder naming inversion
│   └── cache/                         # Basemap tile cache
├── carousel/                          # Instagram carousel generator (Python + Playwright)
│   ├── build.py                       # Generates carousel HTML slides
│   ├── export.mjs                     # Playwright PNG exporter
│   ├── verify.mjs                     # Geometric validation script
│   └── package.json                   # Node dependencies (playwright)
├── make_*.py                          # Legacy matplotlib GIF/MP4 render scripts
└── bdqueimadas_*.geojson / .zip       # Raw INPE active fire points (59,709 points, 24 MB)
```
