# Phase 1 Plan: Maintenance & Stabilization

## Goal
Verify code integrity, dependency health, and ensure GitHub Pages deployment workflow is functional.

## Tasks
 - [x] **Task 1**: Run Python check and JS validation (`node --check website/js/app.js`).
 - [x] **Task 2**: Verify GeoJSON simplified integrity (`python3 -c "import json; print(len(json.load(open('website/data/limites_amazonia_legal.geojson'))['features']))"`).
 - [x] **Task 3**: Confirm GitHub Pages actions workflow and deploy status.
