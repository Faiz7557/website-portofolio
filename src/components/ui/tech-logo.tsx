import { cn } from "@/lib/utils";

export interface TechIconMeta {
  src: string;
  label: string;
  darkClassName?: string;
}

export const TECH_ICONS = {
  python: { src: "/icons/tech/python.svg", label: "Python" },
  pytorch: { src: "/icons/tech/pytorch.svg", label: "PyTorch" },
  timm: { src: "/icons/tech/timm.svg", label: "timm" },
  sb3: { src: "/icons/tech/sb3.svg", label: "Stable-Baselines3" },
  scikitlearn: { src: "/icons/tech/scikitlearn.svg", label: "Scikit-learn" },
  xgboost: { src: "/icons/tech/xgboost.svg", label: "XGBoost" },
  lightgbm: { src: "/icons/tech/lightgbm.svg", label: "LightGBM" },
  catboost: { src: "/icons/tech/catboost.svg", label: "CatBoost" },
  shap: { src: "/icons/tech/shap.svg", label: "SHAP" },
  onnx: { src: "/icons/tech/onnx.svg", label: "ONNX Runtime" },
  numpy: { src: "/icons/tech/numpy.svg", label: "NumPy" },
  pandas: {
    src: "/icons/tech/pandas.svg",
    label: "Pandas",
    darkClassName: "dark:invert dark:hue-rotate-180",
  },
  scipy: { src: "/icons/tech/scipy.svg", label: "SciPy" },
  pysal: { src: "/icons/tech/pysal.svg", label: "PySAL" },
  modis: { src: "/icons/tech/modis.svg", label: "MODIS" },
  moranslisa: { src: "/icons/tech/moranslisa.svg", label: "Moran's I & LISA" },
  statsmodels: {
    src: "/icons/tech/statsmodels.svg",
    label: "statsmodels",
    darkClassName: "dark:brightness-125",
  },
  indobert: { src: "/icons/tech/indobert.svg", label: "IndoBERT" },
  verapdf: { src: "/icons/tech/verapdf.svg", label: "veraPDF" },
  walkforwardcv: {
    src: "/icons/tech/walkforwardcv.svg",
    label: "Walk-Forward CV",
  },
  recharts: {
    src: "/icons/tech/recharts.svg",
    label: "Recharts",
    darkClassName: "dark:brightness-125",
  },
  huggingface: { src: "/icons/tech/huggingface.svg", label: "Hugging Face" },
  streamlit: { src: "/icons/tech/streamlit.svg", label: "Streamlit" },
  gradio: { src: "/icons/tech/gradio.svg", label: "Gradio" },
  networkx: { src: "/icons/tech/networkx.svg", label: "NetworkX" },
  geopandas: { src: "/icons/tech/geopandas.svg", label: "GeoPandas" },
  optuna: {
    src: "/icons/tech/optuna.svg",
    label: "Optuna",
    darkClassName: "dark:invert dark:hue-rotate-180",
  },
  r: { src: "/icons/tech/r.svg", label: "R" },
  rmarkdown: { src: "/icons/tech/rmarkdown.webp", label: "RMarkdown" },
  maplibre: { src: "/icons/tech/maplibre.svg", label: "MapLibre" },
  leaflet: { src: "/icons/tech/leaflet.svg", label: "Leaflet" },
  nextjs: {
    src: "/icons/tech/nextjs.svg",
    label: "Next.js",
    darkClassName: "dark:invert",
  },
  react: { src: "/icons/tech/react.svg", label: "React" },
  typescript: { src: "/icons/tech/typescript.svg", label: "TypeScript" },
  tailwindcss: { src: "/icons/tech/tailwindcss.svg", label: "Tailwind CSS" },
  fastapi: { src: "/icons/tech/fastapi.svg", label: "FastAPI" },
  laravel: { src: "/icons/tech/laravel.svg", label: "Laravel" },
  filament: { src: "/icons/tech/filament.svg", label: "Filament" },
  php: { src: "/icons/tech/php.svg", label: "PHP" },
  nodejs: { src: "/icons/tech/nodejs.svg", label: "Node.js" },
  vite: { src: "/icons/tech/vite.svg", label: "Vite" },
  capacitor: { src: "/icons/tech/capacitor.svg", label: "Capacitor" },
  html5: { src: "/icons/tech/html5.svg", label: "HTML5" },
  css3: { src: "/icons/tech/css3.svg", label: "CSS3" },
  d3: { src: "/icons/tech/d3.svg", label: "D3.js" },
  chartjs: { src: "/icons/tech/chartjs.svg", label: "Chart.js" },
  sqlite: {
    src: "/icons/tech/sqlite.svg",
    label: "SQLite",
    darkClassName: "dark:brightness-125",
  },
  postgresql: { src: "/icons/tech/postgresql.svg", label: "PostgreSQL" },
  mysql: {
    src: "/icons/tech/mysql.svg",
    label: "MySQL",
    darkClassName: "dark:brightness-150",
  },
  supabase: { src: "/icons/tech/supabase.svg", label: "Supabase" },
  vercel: {
    src: "/icons/tech/vercel.svg",
    label: "Vercel",
    darkClassName: "dark:invert",
  },
  cloudflare: { src: "/icons/tech/cloudflare.svg", label: "Cloudflare" },
  pytest: { src: "/icons/tech/pytest.svg", label: "Pytest" },
  vitest: { src: "/icons/tech/vitest.svg", label: "Vitest" },
  playwright: { src: "/icons/tech/playwright.svg", label: "Playwright" },
  git: { src: "/icons/tech/git.svg", label: "Git" },
  github: {
    src: "/icons/tech/github.svg",
    label: "GitHub",
    darkClassName: "dark:invert",
  },
  githubactions: {
    src: "/icons/tech/githubactions.svg",
    label: "GitHub Actions",
  },
  tableau: { src: "/icons/tech/tableau.svg", label: "Tableau" },
  figma: { src: "/icons/tech/figma.svg", label: "Figma" },
  w3c: {
    src: "/icons/tech/w3c.svg",
    label: "W3C WCAG",
    darkClassName: "dark:invert dark:hue-rotate-180",
  },
  claude: { src: "/icons/tech/claude.svg", label: "Claude" },
  linkedin: { src: "/icons/tech/linkedin.svg", label: "LinkedIn" },
  kaggle: { src: "/icons/tech/kaggle.svg", label: "Kaggle" },
  whatsapp: { src: "/icons/tech/whatsapp.svg", label: "WhatsApp" },
  instagram: { src: "/icons/tech/instagram.svg", label: "Instagram" },
} as const satisfies Record<string, TechIconMeta>;

export type TechIconId = keyof typeof TECH_ICONS;

interface MatchRule {
  id: TechIconId;
  test: RegExp;
  strip?: RegExp;
}

/**
 * Ordered matching rules. More specific compound names strip matched substrings
 * so generic sub-tokens (e.g. `git` inside `github actions`, `pandas` inside `geopandas`,
 * `css` inside `tailwind css`) never double-match.
 */
const MATCH_RULES: MatchRule[] = [
  { id: "githubactions", test: /\bgithub\s*actions\b/i, strip: /\bgithub\s*actions\b/gi },
  { id: "github", test: /\bgithub\b/i, strip: /\bgithub\b/gi },
  { id: "git", test: /\bgit\b/i },
  { id: "geopandas", test: /\bgeopandas\b/i, strip: /\bgeopandas\b/gi },
  { id: "pandas", test: /\bpandas\b/i },
  { id: "rmarkdown", test: /\brmarkdown\b/i, strip: /\brmarkdown\b/gi },
  { id: "r", test: /(?:^|[\s/&(])R(?:$|[\s/&)])/ },
  { id: "tailwindcss", test: /\btailwind(?:\s*css)?\b/i, strip: /\btailwind(?:\s*css)?\b/gi },
  { id: "css3", test: /\bcss(?:3)?\b/i },
  { id: "html5", test: /\bhtml(?:5)?\b/i },
  { id: "nextjs", test: /\bnext\.?js\b/i },
  { id: "recharts", test: /\brecharts\b/i, strip: /\brecharts\b/gi },
  { id: "react", test: /\breact\b/i },
  { id: "typescript", test: /\btypescript\b/i },
  { id: "python", test: /\bpython\b/i },
  { id: "pytorch", test: /\bpytorch\b/i },
  { id: "timm", test: /\btimm\b/i },
  { id: "sb3", test: /\bstable-baselines3\b|\bsb3\b/i },
  { id: "scikitlearn", test: /\bscikit-learn\b|\bsklearn\b/i },
  { id: "xgboost", test: /\bxgboost\b/i },
  { id: "lightgbm", test: /\blightgbm\b|\blgbm\b/i },
  { id: "catboost", test: /\bcatboost\b/i },
  { id: "shap", test: /\bshap\b/i },
  { id: "optuna", test: /\boptuna\b/i },
  { id: "onnx", test: /\bonnx\b/i },
  { id: "numpy", test: /\bnumpy\b/i },
  { id: "scipy", test: /\bscipy\b/i },
  { id: "pysal", test: /\bpysal\b|\bspreg\b|\bmgwr\b/i },
  { id: "modis", test: /\bmodis\b/i },
  { id: "moranslisa", test: /moran'?s\s*i|\blisa\b|toroidal\s*perm/i },
  { id: "statsmodels", test: /\bstatsmodels\b|\bsarimax\b/i },
  { id: "indobert", test: /\bindobert\b|\bindotweet\b/i },
  { id: "verapdf", test: /\bverapdf\b|pdf\/ua/i },
  { id: "walkforwardcv", test: /walk-forward\s*cv|leakage-free/i },
  { id: "huggingface", test: /\bhugging\s*face\b/i },
  { id: "streamlit", test: /\bstreamlit\b/i },
  { id: "gradio", test: /\bgradio\b/i },
  { id: "networkx", test: /\bnetworkx\b/i },
  { id: "maplibre", test: /\bmaplibre\b/i },
  { id: "leaflet", test: /\bleaflet\b/i },
  { id: "fastapi", test: /\bfastapi\b/i },
  { id: "laravel", test: /\blaravel\b/i },
  { id: "filament", test: /\bfilament\b/i },
  { id: "php", test: /\bphp\b/i },
  { id: "nodejs", test: /\bnode\.?js\b/i },
  { id: "vite", test: /\bvite\b/i },
  { id: "capacitor", test: /\bcapacitor\b/i },
  { id: "d3", test: /\bd3(?:\.js)?\b/i },
  { id: "chartjs", test: /\bchart\.?js\b/i },
  { id: "sqlite", test: /\bsqlite\b/i },
  { id: "postgresql", test: /\bpostgres(?:ql)?\b/i },
  { id: "mysql", test: /\bmysql\b/i },
  { id: "supabase", test: /\bsupabase\b/i },
  { id: "vercel", test: /\bvercel\b/i },
  { id: "cloudflare", test: /\bcloudflare\b/i },
  { id: "pytest", test: /\bpytest\b/i },
  { id: "vitest", test: /\bvitest\b/i },
  { id: "playwright", test: /\bplaywright\b/i },
  { id: "tableau", test: /\btableau\b/i },
  { id: "figma", test: /\bfigma\b/i },
  { id: "w3c", test: /\bwcag\b|\bw3c\b/i },
  { id: "claude", test: /\bclaude\b/i },
  { id: "linkedin", test: /\blinkedin\b/i },
  { id: "kaggle", test: /\bkaggle\b/i },
  { id: "whatsapp", test: /\bwhatsapp\b/i },
  { id: "instagram", test: /\binstagram\b/i },
];

export function resolveTechIcons(text: string): TechIconId[] {
  let remaining = text;
  const found: TechIconId[] = [];

  for (const rule of MATCH_RULES) {
    if (rule.test.test(remaining)) {
      if (!found.includes(rule.id)) {
        found.push(rule.id);
      }
      if (rule.strip) {
        remaining = remaining.replace(rule.strip, " ");
      }
    }
  }

  return found;
}

export function TechLogo({
  id,
  size = 16,
  className,
}: {
  id: TechIconId;
  size?: number;
  className?: string;
}) {
  const meta: TechIconMeta = TECH_ICONS[id];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={meta.src}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={cn("object-contain shrink-0 select-none", meta.darkClassName, className)}
    />
  );
}

export function TechLogoGroup({
  text,
  size = 15,
  max = 3,
  className,
}: {
  text: string;
  size?: number;
  max?: number;
  className?: string;
}) {
  const ids = resolveTechIcons(text).slice(0, max);
  if (ids.length === 0) return null;

  return (
    <span className={cn("inline-flex items-center gap-1 shrink-0", className)}>
      {ids.map((id) => (
        <TechLogo key={id} id={id} size={size} />
      ))}
    </span>
  );
}
