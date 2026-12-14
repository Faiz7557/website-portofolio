import type { SkillGroup } from "./types";

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: "ml-rl",
    title: "Machine Learning & Reinforcement Learning",
    description:
      "Tabular ensembles, clinical & edge inference, deep RL control, and attribution.",
    countLabel: "22 ML + 1 DRL",
    summaryMetric: "AUROC 0.9345 · +14.3% DRL rev · 73-model ensemble",
    domainTag: "Applied ML",
    items: [
      {
        name: "Python",
        metric: "38 projects",
        tier: "core",
        detail: "Primary ML, GeoAI & simulation runtime",
      },
      {
        name: "PyTorch & timm",
        metric: "7 projects",
        tier: "core",
        detail: "CNNs, ViT, ConvNeXt, DeiT & Swin",
      },
      {
        name: "Stable-Baselines3",
        metric: "+14.3% rev",
        tier: "production",
        detail: "MaskablePPO thesis (IDR 1,593.6M, 200 seeds)",
      },
      {
        name: "Scikit-learn & Optuna",
        metric: "9 projects",
        tier: "core",
        detail: "Pipelines & 12-trial MedianPruner HPO",
      },
      {
        name: "XGBoost / LightGBM / CatBoost",
        metric: "8 projects",
        tier: "core",
        detail: "Up to 73-model GBDT + NNLS blend (429k rows)",
      },
      {
        name: "SHAP",
        metric: "AUROC 0.935",
        tier: "applied",
        detail: "12-lead clinical ECG & tree explainability",
      },
      {
        name: "ONNX Runtime",
        metric: "Edge export",
        tier: "applied",
        detail: "Portable cross-runtime inference packaging",
      },
    ],
  },
  {
    id: "geo-econ",
    title: "Geospatial & Statistical Econometrics",
    description:
      "Spatial heterogeneity modeling, cluster validation, and time-series forecasting.",
    countLabel: "13 GeoAI",
    summaryMetric: "SAR R² 0.958 · 38 provinces · 500m MODIS",
    domainTag: "GeoAI & Spatial",
    items: [
      {
        name: "PySAL / spreg / mgwr",
        metric: "13 projects",
        tier: "core",
        detail: "OLS, SAR (R² 0.958), SEM, SDM & GWR",
      },
      {
        name: "GeoPandas & MODIS",
        metric: "500m raster",
        tier: "core",
        detail: "Peatland burn-block masking & spatial joins",
      },
      {
        name: "Moran's I, LISA & Toroidal Perm.",
        metric: "p = 0.011",
        tier: "applied",
        detail: "Autocorrelation-safe cluster inference",
      },
      {
        name: "statsmodels (SARIMAX)",
        metric: "Walk-fwd CV",
        tier: "applied",
        detail: "Time-series forecasting & diagnostics",
      },
      {
        name: "MapLibre & Leaflet",
        metric: "3 web maps",
        tier: "production",
        detail: "Interactive choropleth & hotspot UIs",
      },
      {
        name: "R & RMarkdown",
        metric: "FTMM lab",
        tier: "applied",
        detail: "Statistical Computing TA labs (OLS vs MLE)",
      },
    ],
  },
  {
    id: "fullstack-ai",
    title: "Full-Stack AI & Decision Systems",
    description:
      "Interactive analytics interfaces, simulation sandboxes, and enterprise reporting.",
    countLabel: "21 Systems",
    summaryMetric: "9 live apps · 60-player SSE · 1 hr → 1 min",
    domainTag: "Interactive Systems",
    items: [
      {
        name: "Next.js 16 & React 19",
        metric: "16 projects",
        tier: "production",
        detail: "App Router, RSC, TypeScript & 9 live apps",
      },
      {
        name: "Tailwind CSS v4",
        metric: "Design sys",
        tier: "production",
        detail: "Responsive Light/Dark token architectures",
      },
      {
        name: "FastAPI",
        metric: "ML & gates",
        tier: "production",
        detail: "Deterministic compliance & model APIs",
      },
      {
        name: "Laravel 12 & Filament v3",
        metric: "8 ICAO ops",
        tier: "production",
        detail: "AirNav Airsight (1 hr → <1 min reports)",
      },
      {
        name: "Recharts & D3/Chart.js",
        metric: "6+ charts",
        tier: "applied",
        detail: "Forecast fans, telemetry & diagnostics",
      },
      {
        name: "SQLite / PostgreSQL / MySQL",
        metric: "3+ stores",
        tier: "applied",
        detail: "OLTP operational & analytical schemas",
      },
    ],
  },
  {
    id: "nlp-graph",
    title: "NLP, Graph Analytics & Document Verification",
    description:
      "Social network analysis, transformer embeddings, and deterministic compliance gates.",
    countLabel: "6 NLP & Doc",
    summaryMetric: "PDF/UA-1 · WCAG 2.2 AA · Louvain SNA",
    domainTag: "NLP & Graph",
    items: [
      {
        name: "IndoBERT & IndoTweet",
        metric: "2 NLP",
        tier: "applied",
        detail: "Indonesian aspect sentiment & Maduranese NMT",
      },
      {
        name: "NetworkX (Louvain SNA)",
        metric: "2 graphs",
        tier: "applied",
        detail: "Community detection & centrality graphs",
      },
      {
        name: "veraPDF / PDF/UA-1",
        metric: "Compliance",
        tier: "production",
        detail: "Deterministic PDF accessibility validator",
      },
      {
        name: "WCAG 2.2 AA",
        metric: "ULD audit",
        tier: "production",
        detail: "Screen-reader & accessible HTML pipelines",
      },
    ],
  },
  {
    id: "eval-tooling",
    title: "Evaluation Discipline & Tooling",
    description:
      "Reproducibility harnesses, adversarial leak audits, and automated verification.",
    countLabel: "74+ Tests",
    summaryMetric: "96.8% leak closed · 34 repos · 16 stories",
    domainTag: "Data Storytelling",
    items: [
      {
        name: "Leakage-Free Walk-Forward CV",
        metric: "5+ audits",
        tier: "core",
        detail: "Closed 96.8% leak; strict temporal/patient splits",
      },
      {
        name: "Pytest / Vitest / Playwright",
        metric: "74+ tests",
        tier: "production",
        detail: "Automated unit, simulator & responsive audits",
      },
      {
        name: "Git & GitHub Actions",
        metric: "34 repos",
        tier: "production",
        detail: "Versioned CI checks & reproducible jobs",
      },
      {
        name: "Tableau / Figma",
        metric: "16 stories",
        tier: "core",
        detail: "Winning competition visual storytelling",
      },
    ],
  },
];
