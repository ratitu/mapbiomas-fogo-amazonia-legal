# Integrations — mapbiomas_Fogo_API

## External APIs & Services
1. **MapBiomas Fogo REST API**
   - Base URL: `https://plataforma.monitorfogo.mapbiomas.org/api`
   - Endpoints:
     - `GET /api/statistics/area/{type}/{code}/{grouping}` — annual/monthly burned area statistics in hectares (`areaHa`).
     - `GET /api/maps/fire/monthly` — raster tile URLs powered by **Google Earth Engine (GEE)**.
     - `GET /api/maps/fire/monthly/gif` — dynamic GIF generation endpoints.
   - **Gotcha**: GEE map IDs are short-lived. Never cache tile URLs; always fetch live on load.

2. **Esri World Imagery**
   - Tile source for satellite basemap (`https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}`).

3. **INPE BDQueimadas**
   - Source for active fire point vector data (`bdqueimadas_*.geojson`, 59,709 points).

4. **GitHub Pages & Actions**
   - Target: `https://ratitu.github.io/mapbiomas-fogo-amazonia-legal/`
   - Workflow: `.github/workflows/deploy-pages.yml` (publishes `website-globe/` on push to `main` via Actions v7/v6/v5 pins).
