# Testing & Verification — mapbiomas_Fogo_API

## Automated Tests
- There is **no automated unit/integration test suite** (no pytest, jest, or CI test runners).

## Verification-Without-Eyes (Measurement-Based QA)
Verification is performed through deterministic checks and measurement tools:
1. **JavaScript Syntax**: `node --check website/js/app.js`
2. **GeoJSON Validity**: `python3 -c "import json; d=json.load(open('website/data/limites_amazonia_legal.geojson')); print(len(d['features']))"`
3. **Browser QA (Playwright)**: Serving website locally via `python3 -m http.server` and checking for console errors, active canvas render, and HTTP 200 responses on Esri/GEE tile requests.
4. **Visual Regression (MAE / md5)**: Any change to `design/deckmap.py` requires re-rendering all 25 frames across both formats and verifying a Mean Absolute Error (MAE) of `0.00` and identical aggregate MD5 hashes against approved baselines.
5. **Geometric Verification**: `node carousel/verify.mjs` runs automated layout boundary and overlap checks in headless Chromium.
6. **Video Inspection**: `ffprobe` checks frame rates, resolution, and stream metadata.
