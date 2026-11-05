# Conventions — mapbiomas_Fogo_API

## Language Rules
- **User Interface & Documentation**: `pt-BR` (Portuguese).
- **Code Identifiers & Comments**: English (matching existing file conventions).

## JavaScript Conventions
- Vanilla ES2017+ (`async/await`, `Promise.allSettled`).
- No bundler, no framework, no ES modules (`import`/`export` are avoided; global script execution).
- Formatting: 2-space indentation, double quotes, semicolons.
- CSS: BEM naming convention (`block__element--modifier`), CSS custom properties in `:root`.

## Python Conventions
- Python 3.12, executing via `qgis_env` interpreter when geospatial/rendering libraries (`geopandas`, `cairosvg`, `PIL`) are needed.
- Clear modular separation: reusable design primitives live in `design/deckmap.py`, while product scripts handle data loading and execution.

## Data Consistency
- Hardcoded totals in `website/js/app.js` (`PERIODS`) must exactly mirror the execution output of `fetch_burned_area_legal_amazon.py`. Updating data requires updating both.
