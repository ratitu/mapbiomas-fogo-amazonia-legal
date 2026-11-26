/* ==========================================================================
 * Lógica do Painel de Análises (website/js/app_analises.js)
 * MapLibre GL JS + Chart.js
 * ========================================================================== */

const BOUNDARY_URL = "data/timeseries_boundary.geojson";
const INDEX_URL = "data/timeseries_index.json";
const SUMMARY_URL = "data/analytics_summary.json";

let map;
let timeseriesIndex = [];
let summaryData = null;

// Paleta visual (alinhada com design/deckmap.py)
const THEME = {
  accent: "#ffb22c",
  hot: "#ff4830",
  orange: "#ff8c42",
  yellow: "#ffea00",
  muted: "#aaaaa5",
  text: "#f2efe9",
  panel: "rgba(15, 18, 24, 0.85)",
  border: "rgba(255, 255, 255, 0.12)"
};

// Configurações globais padrão do Chart.js para modo escuro
Chart.defaults.color = THEME.muted;
Chart.defaults.font.family = "'Inter', sans-serif";
Chart.defaults.plugins.tooltip.backgroundColor = "rgba(7, 9, 12, 0.95)";
Chart.defaults.plugins.tooltip.borderColor = THEME.border;
Chart.defaults.plugins.tooltip.borderWidth = 1;
Chart.defaults.plugins.tooltip.padding = 10;
Chart.defaults.plugins.tooltip.titleColor = THEME.text;
Chart.defaults.plugins.tooltip.bodyColor = THEME.muted;

async function init() {
  await loadData();
  renderCharts();
  initMap();
}

async function loadData() {
  try {
    const [indexRes, summaryRes] = await Promise.all([
      fetch(INDEX_URL),
      fetch(SUMMARY_URL)
    ]);
    timeseriesIndex = await indexRes.json();
    summaryData = await summaryRes.json();
    populateWeekSelect();
  } catch (err) {
    console.error("Erro ao carregar dados analíticos:", err);
  }
}

function populateWeekSelect() {
  const select = document.getElementById("map-week-select");
  if (!select) return;

  select.innerHTML = "";

  // Adicionar cada semana disponível
  timeseriesIndex.forEach((item, idx) => {
    const opt = document.createElement("option");
    opt.value = idx;
    opt.textContent = `${item.label} (${item.count.toLocaleString("pt-BR")} focos)`;
    select.appendChild(opt);
  });

  // Selecionar a semana de pico por padrão ou a mais recente
  // Semana de 2026-10-19 foi o pico com 6.199 focos
  const peakIdx = timeseriesIndex.findIndex(w => w.week === "2026-10-19");
  select.value = peakIdx >= 0 ? peakIdx : timeseriesIndex.length - 1;

  select.addEventListener("change", (e) => {
    loadMapWeek(parseInt(e.target.value, 10));
  });
}

function renderCharts() {
  if (!timeseriesIndex || !summaryData) return;

  // 1. Gráfico de Linha do Tempo (Evolução Semanal)
  const ctxTimeline = document.getElementById("chart-timeline").getContext("2d");
  const labelsTimeline = timeseriesIndex.map(item => {
    // Formatar data YYYY-MM-DD para DD/MM
    const parts = item.week.split("-");
    return `${parts[2]}/${parts[1]}`;
  });
  const dataTimeline = timeseriesIndex.map(item => item.count);

  new Chart(ctxTimeline, {
    type: "bar",
    data: {
      labels: labelsTimeline,
      datasets: [
        {
          label: "Focos na Semana",
          data: dataTimeline,
          backgroundColor: dataTimeline.map(val => (val > 5000 ? THEME.hot : THEME.accent)),
          borderRadius: 4,
          borderSkipped: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            title: (items) => {
              const idx = items[0].dataIndex;
              return timeseriesIndex[idx].label;
            },
            label: (item) => ` ${item.raw.toLocaleString("pt-BR")} focos detectados`
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { size: 10 }, maxRotation: 45 }
        },
        y: {
          grid: { color: "rgba(255, 255, 255, 0.05)" },
          ticks: {
            callback: (val) => val >= 1000 ? `${val / 1000}k` : val
          }
        }
      }
    }
  });

  // 2. Gráfico por Estado (Ranking Horizontal)
  const ctxEstados = document.getElementById("chart-estados").getContext("2d");
  const estadosData = summaryData.por_estado;

  new Chart(ctxEstados, {
    type: "bar",
    data: {
      labels: estadosData.map(e => `${e.estado} (${e.sigla})`),
      datasets: [
        {
          data: estadosData.map(e => e.focos),
          backgroundColor: [
            "#ff4830", "#ff6030", "#ff8c42", "#ffb22c",
            "#ffd166", "#06d6a0", "#118ab2", "#073b4c"
          ],
          borderRadius: 4
        }
      ]
    },
    options: {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (item) => {
              const uf = estadosData[item.dataIndex];
              return ` ${uf.focos.toLocaleString("pt-BR")} focos (${uf.pct}% do total)`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { color: "rgba(255, 255, 255, 0.05)" },
          ticks: {
            callback: (val) => val >= 1000 ? `${val / 1000}k` : val
          }
        },
        y: {
          grid: { display: false },
          ticks: { font: { size: 11 } }
        }
      }
    }
  });

  // 3. Gráfico de Biomas (Donut)
  const ctxBiomas = document.getElementById("chart-biomas").getContext("2d");
  const biomasData = summaryData.por_bioma;

  new Chart(ctxBiomas, {
    type: "doughnut",
    data: {
      labels: biomasData.map(b => b.bioma),
      datasets: [
        {
          data: biomasData.map(b => b.focos),
          backgroundColor: ["#2d6a4f", "#e76f51", "#2a9d8f"],
          borderColor: "#07090c",
          borderWidth: 2
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "65%",
      plugins: {
        legend: {
          position: "right",
          labels: { boxWidth: 12, padding: 14 }
        },
        tooltip: {
          callbacks: {
            label: (item) => {
              const b = biomasData[item.dataIndex];
              return ` ${b.focos.toLocaleString("pt-BR")} (${b.pct}%)`;
            }
          }
        }
      }
    }
  });

  // 4. Gráfico de FRP (Potência Radiativa do Fogo)
  const ctxFrp = document.getElementById("chart-frp").getContext("2d");
  const frpData = summaryData.por_frp;

  new Chart(ctxFrp, {
    type: "doughnut",
    data: {
      labels: frpData.map(f => f.classe),
      datasets: [
        {
          data: frpData.map(f => f.focos),
          backgroundColor: ["#ffb22c", "#ff6030", "#ff4830"],
          borderColor: "#07090c",
          borderWidth: 2
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "65%",
      plugins: {
        legend: {
          position: "right",
          labels: { boxWidth: 12, padding: 14 }
        },
        tooltip: {
          callbacks: {
            label: (item) => {
              const f = frpData[item.dataIndex];
              return ` ${f.focos.toLocaleString("pt-BR")} (${f.pct}%)`;
            }
          }
        }
      }
    }
  });
}

function initMap() {
  map = new maplibregl.Map({
    container: "analytics-map",
    style: {
      version: 8,
      sources: {
        "esri-sat": {
          type: "raster",
          tiles: [
            "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          ],
          tileSize: 256,
          attribution: "Esri, Maxar, Earthstar Geographics"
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
    center: [-58.0, -4.5],
    zoom: 4.6
  });

  map.addControl(new maplibregl.NavigationControl(), "top-right");

  map.on("load", async () => {
    // Adicionar contorno da Amazônia Legal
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
          "fill-opacity": 0.02
        }
      });

      map.addLayer({
        id: "boundary-line",
        type: "line",
        source: "boundary",
        paint: {
          "line-color": THEME.accent,
          "line-width": 1.5,
          "line-opacity": 0.85
        }
      });

      map.fitBounds([[-74.0, -18.1], [-44.0, 5.3]], { padding: 30 });
    } catch (e) {
      console.warn("Falha ao carregar contorno no mapa:", e);
    }

    // Adicionar camada de pontos vazia
    map.addSource("analytics-fire-points", {
      type: "geojson",
      data: { type: "FeatureCollection", features: [] }
    });

    map.addLayer({
      id: "analytics-fire-circles",
      type: "circle",
      source: "analytics-fire-points",
      paint: {
        "circle-radius": [
          "interpolate",
          ["linear"],
          ["get", "FRP"],
          0, 2.5,
          100, 4.5,
          500, 8
        ],
        "circle-color": [
          "interpolate",
          ["linear"],
          ["get", "FRP"],
          0, THEME.accent,
          150, THEME.hot,
          400, THEME.yellow
        ],
        "circle-opacity": 0.85,
        "circle-stroke-width": 0.5,
        "circle-stroke-color": "#ffffff"
      }
    });

    // Carregar a semana inicialmente selecionada no dropdown
    const select = document.getElementById("map-week-select");
    if (select && select.value !== "") {
      loadMapWeek(parseInt(select.value, 10));
    }
  });
}

async function loadMapWeek(index) {
  if (!timeseriesIndex || index < 0 || index >= timeseriesIndex.length) return;

  const item = timeseriesIndex[index];
  const countBadge = document.getElementById("map-week-count");
  if (countBadge) {
    countBadge.textContent = `${item.count.toLocaleString("pt-BR")} focos`;
  }

  try {
    const res = await fetch(`data/${item.file}`);
    const geojson = await res.json();
    const source = map.getSource("analytics-fire-points");
    if (source) {
      source.setData(geojson);
    }
  } catch (err) {
    console.error(`Erro ao carregar dados do mapa (${item.file}):`, err);
  }
}

// Iniciar ao carregar o DOM
document.addEventListener("DOMContentLoaded", init);
