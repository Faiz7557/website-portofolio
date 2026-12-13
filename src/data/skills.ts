import type { SkillGroup } from "./types";

export const SKILL_GROUPS: SkillGroup[] = [
  {
    title: "Machine Learning & Reinforcement Learning",
    description: "Tabular ensembles, clinical & edge inference, deep RL control, and attribution.",
    items: [
      { name: "Python", detail: "Primary ML & simulation runtime" },
      { name: "PyTorch & timm", detail: "CNNs, ViT, ConvNeXt, Swin" },
      { name: "Stable-Baselines3", detail: "MaskablePPO for logistics thesis" },
      { name: "Scikit-learn & Optuna", detail: "Pipelines & HPO pruning" },
      { name: "XGBoost / LightGBM / CatBoost", detail: "Multi-output & NNLS blending" },
      { name: "SHAP", detail: "Clinical & model explainability" },
      { name: "ONNX Runtime", detail: "Portable model export" },
    ],
  },
  {
    title: "Geospatial & Statistical Econometrics",
    description: "Spatial heterogeneity modeling, cluster validation, and time-series forecasting.",
    items: [
      { name: "PySAL / spreg / mgwr", detail: "OLS, SAR, SEM, SDM, GWR" },
      { name: "GeoPandas & MODIS", detail: "500m raster & peatland masking" },
      { name: "Moran's I, LISA & Toroidal Perm.", detail: "Autocorrelation-safe inference" },
      { name: "statsmodels (SARIMAX)", detail: "Walk-forward CV forecasting" },
      { name: "MapLibre & Leaflet", detail: "Choropleth & hotspot UIs" },
      { name: "R & RMarkdown", detail: "Statistical computing labs" },
    ],
  },
  {
    title: "Full-Stack AI & Decision Systems",
    description: "Interactive analytics interfaces, simulation sandboxes, and enterprise reporting.",
    items: [
      { name: "Next.js 16 & React 19", detail: "App Router, RSC, TypeScript" },
      { name: "Tailwind CSS v4", detail: "Responsive design systems" },
      { name: "FastAPI", detail: "Deterministic gates & ML APIs" },
      { name: "Laravel 12 & Filament v3", detail: "Enterprise analytics & PDF/Excel" },
      { name: "Recharts & D3/Chart.js", detail: "Forecast fans & diagnostics" },
      { name: "SQLite / PostgreSQL / MySQL", detail: "OLTP & analytical stores" },
    ],
  },
  {
    title: "NLP, Graph Analytics & Document Verification",
    description: "Social network analysis, transformer embeddings, and deterministic compliance gates.",
    items: [
      { name: "IndoBERT & IndoTweet", detail: "Indonesian aspect sentiment" },
      { name: "NetworkX (Louvain SNA)", detail: "Community & centrality graphs" },
      { name: "veraPDF / PDF/UA-1", detail: "Document accessibility validation" },
      { name: "WCAG 2.2 AA", detail: "Screen-reader & audit pipelines" },
    ],
  },
  {
    title: "Evaluation Discipline & Tooling",
    description: "Reproducibility harnesses, adversarial leak audits, and automated verification.",
    items: [
      { name: "Leakage-Free Walk-Forward CV", detail: "Temporal & spatial splits" },
      { name: "Pytest / Vitest / Playwright", detail: "Unit, API & responsive audits" },
      { name: "Git & GitHub Actions", detail: "CI checks & weekly data jobs" },
      { name: "Tableau / Figma", detail: "Executive visual storytelling" },
    ],
  },
];
