# Architecture — mapbiomas_Fogo_API

## Overview
This repository is a **multi-product hub** for analyzing and visualizing fire data in the Legal Amazon (Amazônia Legal), combining static data scripts, interactive web maps, automated video generation, and social media carousels.

## Key Architectural Relationships

1. **Design System & Video Renderers (`design/` → `timelapse/`)**
   - [`design/deckmap.py`](file:///home/ratitu/Documents/claude/mapbiomas_Fogo_API/design/deckmap.py) is the **single source of truth** for visual style (tokens, typography, satellite treatment, layer compositing, chrome, and watermark).
   - Products (`timelapse/render_timelapse.py`, `design/exemplo.py`) provide data, projection, and layout `Spec`, importing the module rather than duplicating rendering geometry.

2. **Data Flow & Hardcoding (`fetch_burned_area_legal_amazon.py` → `website/js/app.js`)**
   - The Python script queries the MapBiomas Fogo API live.
   - The exact numerical hectares resulting from the script are **hardcoded** in `website/js/app.js` (`PERIODS` constant) to ensure instantaneous site loading without API aggregation latency on startup.

3. **MapLibre Layer Ordering (`website/js/app.js`)**
   - Map layers: `esri-sat` (raster basemap) → `boundary-fill` (Amazon polygon fill) → `boundary-line` (Amazon boundary stroke).
   - Monthly fire rasters are dynamically inserted *before* `boundary-fill` (`map.addLayer(layer, "boundary-fill")`) so the fire scars appear underneath the national/regional boundary outline.

4. **Two Formats, Two Independent Grids**
   - Portrait (1080×1920) and Landscape (1920×1080) have independent layout specifications in `deckmap.py`. They are never derived from one another by simple scaling.
