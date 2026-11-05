# Stack — mapbiomas_Fogo_API

## Runtimes & Languages
- **Python 3.12** (`/home/ratitu/miniconda3/envs/qgis_env/bin/python`) — used for API queries, data processing, timelapse rendering, and chart generation.
- **Node.js (v18+)** — used for JavaScript syntax checks, Playwright browser automation (`carousel/export.mjs`, `carousel/verify.mjs`), and dependency management.

## Python Dependencies (`qgis_env` environment)
- `numpy` (2.4.4) — numerical arrays for timelapse rendering and pixel processing.
- `Pillow` (11.3.0) — image processing, composition, and PNG frame generation.
- `cairosvg` (2.9.0) — SVG to PNG rasterization (used for watermark rendering).
- `requests` (2.33.1) — HTTP client for MapBiomas Fogo REST API.
- `geopandas` (1.0.1) — geospatial data handling.
- `shapely` (2.1.0) — geometric operations.
- `matplotlib` (3.10.9) — chart generation and legacy map plotting.
- `contextily` (1.6.2) — web tile retrieval for maps.
- `duckdb` (1.5.2) — analytical queries.

## Node.js Dependencies
- `playwright` (^1.64.1) — headless browser automation for rendering Instagram carousel slides and geometric verification.

## Frontend & Site Stack
- **MapLibre GL JS 4.7.1** — client-side vector/raster map rendering in vanilla JavaScript.
- **Esri World Imagery** — satellite tile base source.
- **Vanilla HTML5 / CSS3 / ES2017+** — no bundler, no framework, global script execution in `website/`.
- **React / Vite** (pre-built bundle in `website-globe/` and root `index.html`) — MapLibre Globe viewer (built artifacts only, source not in repo).

## Tools & CLI
- **FFmpeg 5.1.9** — video encoding (`libx264`, CRF 17, 1 fps) for timesteps and Reels.
- **GitHub Actions** (`.github/workflows/deploy-pages.yml`) — CI/CD pipeline deploying `website-globe/` to GitHub Pages.
- **Git** — version control (remote: `github.com:ratitu/mapbiomas-fogo-amazonia-legal`).
