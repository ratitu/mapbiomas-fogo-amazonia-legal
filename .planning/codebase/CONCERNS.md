# Concerns & Gotchas — mapbiomas_Fogo_API

## Critical (Silent Failures / Bugs)
1. **GEE Tile URL Expiration**: Google Earth Engine map IDs expire quickly. Never cache tile URLs; always fetch live at runtime.
2. **Hardcoded Period Totals**: `website/js/app.js` stores burned area numbers statically. If the API data updates, failure to update `app.js` leads to silent data drift between script and website.
3. **Variable Scope Bug History (`srcId`/`layerId`)**: In `website/js/app.js` (`loadPeriod`), loop variables must be scoped correctly at the top of the `forEach` callback before any `if` block to avoid `ReferenceError`.

## Important (Visible Issues / Misconfigurations)
4. **Folder Naming Inversion**: In `timelapse/`, `timelapse/frames/` holds the horizontal (1920×1080) frames, while `timelapse/frames_1920x1080/` holds the vertical (1080×1920) frames. Do not confuse their orientations.
5. **HTTP Server Requirement**: Opening `index.html` via `file://` breaks GeoJSON fetching and tile loading due to CORS restrictions. The site must be served via HTTP (`python3 -m http.server`).
6. **Heavy Raw GeoJSON**: `Limites_Amazonia_Legal_2024.geojson` is 9.5 MB (~330k coordinates). Do not load it into browser memory; the website uses the simplified 197 KB version in `website/data/`.
7. **PIL RGBA Blending**: `ImageDraw.Draw(img, "RGBA")` does not perform alpha blending when drawing directly; translucent layers (scrims/panels) must be drawn on separate transparent image buffers and composited via `Image.alpha_composite`.
8. **Unversioned Source React Code**: `website-globe/` contains only built Vite/React artifacts. The source code for the globe app is not present in the repository.
