/* ==========================================================================
 * Série Temporal de Focos de Calor — MapLibre GL JS
 * ========================================================================== */

const BOUNDARY_URL = "data/timeseries_boundary.geojson";
const INDEX_URL = "data/timeseries_index.json";

let map;
let indexData = [];
let currentIndex = 0;
let isPlaying = false;
let playInterval = null;

const labelEl = document.getElementById("current-week-label");
const countEl = document.getElementById("current-count");
const sliderEl = document.getElementById("time-slider");
const btnPlay = document.getElementById("btn-play");
const btnPrev = document.getElementById("btn-prev");
const btnNext = document.getElementById("btn-next");

async function init() {
  // Inicializar o mapa com Esri World Imagery (mesmo estilo do app principal)
  map = new maplibregl.Map({
    container: "map",
    style: {
      version: 8,
      sources: {
        "esri-sat": {
          type: "raster",
          tiles: [
            "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          ],
          tileSize: 256,
          attribution: "Esri, Maxar, GeoEye, Earthstar Geographics"
        }
      },
      layers: [
        {
          id: "esri-sat",
          type: "raster",
          source: "esri-sat"
        }
      ]
    },
    center: [-58.0, -3.5],
    zoom: 4.8
  });

  map.addControl(new maplibregl.NavigationControl(), "top-right");

  map.on("load", async () => {
    // 1. Carregar contorno da Amazônia Legal
    try {
      const boundaryRes = await fetch(BOUNDARY_URL);
      const boundaryGeoJSON = await boundaryRes.json();

      map.addSource("boundary", {
        type: "geojson",
        data: boundaryGeoJSON
      });

      map.addLayer({
        id: "boundary-fill",
        type: "fill",
        source: "boundary",
        paint: {
          "fill-color": "#ffffff",
          "fill-opacity": 0.03
        }
      });

      map.addLayer({
        id: "boundary-line",
        type: "line",
        source: "boundary",
        paint: {
          "line-color": "#ffb22c",
          "line-width": 1.5,
          "line-opacity": 0.8
        }
      });

      // Ajustar bounds para a Amazônia
      const bounds = new maplibregl.LngLatBounds();
      boundaryGeoJSON.features.forEach(feat => {
        gdalCoords(feat.geometry, bounds);
      });
      // Se não houver bounds explícitos do geojson, usar caixa padrão
      map.fitBounds([[-74.0, -18.1], [-44.0, 5.3]], { padding: 40 });

    } catch (e) {
      console.error("Erro ao carregar limite:", e);
    }

    // 2. Carregar índice das semanas
    try {
      const indexRes = await fetch(INDEX_URL);
      indexData = await indexRes.json();

      sliderEl.max = indexData.length - 1;
      sliderEl.value = 0;

      // Adicionar source vazia para os focos
      map.addSource("fire-points", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] }
      });

      // Adicionar camada de círculos incandescentes para os focos
      map.addLayer({
        id: "fire-circles",
        type: "circle",
        source: "fire-points",
        paint: {
          "circle-radius": [
            "interpolate",
            ["linear"],
            ["get", "FRP"],
            0, 2.5,
            100, 4,
            500, 7
          ],
          "circle-color": [
            "interpolate",
            ["linear"],
            ["get", "FRP"],
            0, "#ffb22c",
            150, "#ff6030",
            400, "#ffea00"
          ],
          "circle-opacity": 0.85,
          "circle-stroke-width": 0.5,
          "circle-stroke-color": "#ffffff"
        }
      });

      // Carregar primeira semana
      loadWeek(0);

      // Eventos de clique e cursor para popup dos focos
      const popup = new maplibregl.Popup({
        closeButton: true,
        closeOnClick: true,
        className: "fire-popup"
      });

      map.on("click", "fire-circles", (e) => {
        if (!e.features || e.features.length === 0) return;
        const feat = e.features[0];
        const props = feat.properties || {};
        const coords = feat.geometry.coordinates.slice();

        const dataHora = props.DataHora || "Não informada";
        const municipio = props.Municipio || "Não informado";
        const estado = props.Estado || "Não informado";
        const frp = props.FRP !== undefined && props.FRP !== null
          ? Number(props.FRP).toFixed(1) + " MW"
          : "N/D";

        const html = `
          <div class="popup-content">
            <div class="popup-header">
              <span class="popup-badge">Foco de Queimada</span>
              <span class="popup-frp">${frp}</span>
            </div>
            <div class="popup-body">
              <p><strong>Município:</strong> ${municipio} - ${estado}</p>
              <p><strong>Data/Hora:</strong> ${dataHora}</p>
              <p><strong>Coordenadas:</strong> ${coords[1].toFixed(4)}°, ${coords[0].toFixed(4)}°</p>
            </div>
          </div>
        `;

        popup.setLngLat(coords).setHTML(html).addTo(map);
      });

      map.on("mouseenter", "fire-circles", () => {
        map.getCanvas().style.cursor = "pointer";
      });

      map.on("mouseleave", "fire-circles", () => {
        map.getCanvas().style.cursor = "";
      });

    } catch (e) {
      console.error("Erro ao carregar índice temporal:", e);
      labelEl.innerText = "Erro ao carregar dados";
    }
  });

  // Event Listeners
  sliderEl.addEventListener("input", (e) => {
    stopPlay();
    loadWeek(parseInt(e.target.value, 10));
  });

  btnPlay.addEventListener("click", togglePlay);
  btnPrev.addEventListener("click", () => {
    stopPlay();
    if (currentIndex > 0) loadWeek(currentIndex - 1);
  });
  btnNext.addEventListener("click", () => {
    stopPlay();
    if (currentIndex < indexData.length - 1) loadWeek(currentIndex + 1);
  });
}

function gdalCoords(geom, bounds) {
  if (geom.type === "Polygon") {
    geom.coordinates.forEach(ring => ring.forEach(coord => bounds.extend(coord)));
  } else if (geom.type === "MultiPolygon") {
    geom.coordinates.forEach(poly => poly.forEach(ring => ring.forEach(coord => bounds.extend(coord))));
  }
}

async function loadWeek(index) {
  if (index < 0 || index >= indexData.length) return;
  currentIndex = index;
  sliderEl.value = currentIndex;

  const item = indexData[currentIndex];
  labelEl.innerText = item.label;
  countEl.innerText = `${item.count.toLocaleString("pt-BR")} focos`;

  try {
    const res = await fetch(`data/${item.file}`);
    const geojson = await res.json();
    const source = map.getSource("fire-points");
    if (source) {
      source.setData(geojson);
    }
  } catch (e) {
    console.error(`Erro ao carregar ${item.file}:`, e);
  }
}

function togglePlay() {
  if (isPlaying) {
    stopPlay();
  } else {
    startPlay();
  }
}

function startPlay() {
  isPlaying = true;
  btnPlay.innerText = "⏸ Pausar";
  btnPlay.classList.add("btn-primary");

  playInterval = setInterval(() => {
    if (currentIndex < indexData.length - 1) {
      loadWeek(currentIndex + 1);
    } else {
      loadWeek(0); // Loop
    }
  }, 900); // 900ms por semana
}

function stopPlay() {
  isPlaying = false;
  btnPlay.innerText = "▶ Reproduzir";
  btnPlay.classList.remove("btn-primary");
  if (playInterval) {
    clearInterval(playInterval);
    playInterval = null;
  }
}

init();
