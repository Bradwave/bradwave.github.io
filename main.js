const STRINGS = {
  en: {
    "nav.active": "active",
    "nav.preai": "pre-AI",
    "nav.suites": "suites",
    "nav.school": "school",
    "nav.personal": "personal",
    "nav.academic": "academic",
    "hero.bio": "Maths and physics teacher and University of Turin collaborator. Online I go by bradwave, and I like to build educational web apps about maths and physics.",
    "filter.all": "All",
    "filter.tools": "Interactive tools",
    "filter.maths": "Maths",
    "filter.physics": "Physics",
    "filter.music": "Music",
    "filter.school": "School",
    "sec.active": "Active",
    "sec.preai": "Pre-AI standalone apps",
    "sec.preai_note": "Older apps written by hand before I started using AI tools.",
    "sec.suites": "Suites",
    "sec.school": "Tools for school",
    "sec.personal": "Personal projects and experiments",
    "sec.academic": "Academic and university work",
    "hero.portrait": "Another way to draw me",
    "range.key": "A peak for each project: more commits, more altitude",
    "range.commits": "commits",
    "item.matephis": "High-school maths and physics notes, exercises, interactive plots and diagrams; what I use day to day when teaching.",
    "item.labs": "Interactive 2D and WebXR maths and physics labs.",
    "item.freehandfourier": "Draw a closed curve and watch a Fourier series recreate it.",
    "item.inertia": "Motion physics simulation and kinematics plotter.",
    "item.complexp": "Taylor expansion of the complex exponential function.",
    "item.trigonopoly": "Trigonometric polynomial representation with epicycles.",
    "item.emwave": "Electromagnetic wave radiated by an accelerating charge.",
    "item.reactiontime": "Minimal browser app to measure reaction times.",
    "item.juliaset": "Julia and Mandelbrot set visualizer.",
    "item.chaosgame": "Chaos game fractal generator.",
    "item.pianofreq": "Piano tuning app for comparing temperaments.",
    "item.kleinint": "Klein's geometric interpretation of continued fractions.",
    "item.diopheq": "Geometric view of ax + by = c and integer solutions.",
    "item.fourier": "Signal and Fourier analysis apps.",
    "item.motus": "1D and 2D kinematics, embodied.",
    "item.fancytests": "LaTeX package for writing school exams.",
    "item.obfusca": "Browser tool to redact student names from PDF exams.",
    "item.drawingfourier": "Step-by-step activities on drawing with Fourier series, in Desmos and p5.js (Italian).",
    "item.spaziotempo": "Problems about space and time, scattered across an illustrated map (Italian).",
    "item.musiclab": "Pixel-art Web Audio instruments and grooveboxes.",
    "item.stuff": "A box of random stuff.",
    "item.dynagraph": "A dynagraph app made for the University of Turin.",
    "item.master": "Master's thesis presentation (Italian) and companion Gabor transform app.",
    "item.turing": "Interactive dissertation on Turing patterns and morphogenesis.",
    "item.musefraction": "Interactive exploration of music systems and tuning methods.",
    "item.bachelor": "Bachelor's thesis presentation and final report on Fourier series and graphics.",
    "act.visit": "visit",
    "act.open": "open",
    "act.app": "app",
    "act.code_title": "Source on GitHub",
    "act.slides": "slides",
    "act.report": "report",
    "act.read": "read",
    "count.suffix": "items",
    "theme.to_dark": "Switch to dark theme",
    "theme.to_light": "Switch to light theme"
  },
  it: {
    "nav.active": "attivi",
    "nav.preai": "pre-AI",
    "nav.suites": "raccolte",
    "nav.school": "scuola",
    "nav.personal": "personali",
    "nav.academic": "università",
    "hero.bio": "Insegnante di matematica e fisica e collaboratore all'Università di Torino. Online uso il nick bradwave, e mi piace creare web app didattiche di matematica e fisica.",
    "filter.all": "Tutti",
    "filter.tools": "Strumenti interattivi",
    "filter.maths": "Matematica",
    "filter.physics": "Fisica",
    "filter.music": "Musica",
    "filter.school": "Scuola",
    "sec.active": "Attivi",
    "sec.preai": "App scritte a mano (pre-AI)",
    "sec.preai_note": "App più vecchie scritte a mano prima di iniziare a usare strumenti AI.",
    "sec.suites": "Raccolte",
    "sec.school": "Strumenti per la scuola",
    "sec.personal": "Progetti personali ed esperimenti",
    "sec.academic": "Lavori accademici e universitari",
    "hero.portrait": "Un altro modo di disegnarmi",
    "range.key": "Una cima per ogni progetto: più commit, più quota",
    "range.commits": "commit",
    "item.matephis": "Appunti, esercizi, grafici e diagrammi interattivi di matematica e fisica per le superiori; quello che uso ogni giorno a lezione.",
    "item.labs": "Laboratori interattivi 2D e WebXR di matematica e fisica.",
    "item.freehandfourier": "Disegna una curva chiusa e guarda la serie di Fourier ricostruirla.",
    "item.inertia": "Simulazione cinematica e plotter del moto.",
    "item.complexp": "Sviluppo di Taylor della funzione esponenziale complessa.",
    "item.trigonopoly": "Rappresentazione di polinomi trigonometrici con epicicli.",
    "item.emwave": "Onda elettromagnetica irradiata da una carica accelerata.",
    "item.reactiontime": "Piccola app nel browser per misurare i tempi di reazione.",
    "item.juliaset": "Visualizzatore di insiemi di Julia e Mandelbrot.",
    "item.chaosgame": "Generatore di frattali con il gioco del caos.",
    "item.pianofreq": "App di accordatura per confrontare temperamenti musicali.",
    "item.kleinint": "Interpretazione geometrica di Klein delle frazioni continue.",
    "item.diopheq": "Visualizzazione geometrica di ax + by = c e soluzioni intere.",
    "item.fourier": "App di analisi di Fourier e segnali.",
    "item.motus": "Cinematica 1D e 2D, dal vivo.",
    "item.fancytests": "Pacchetto LaTeX per scrivere verifiche scolastiche.",
    "item.obfusca": "Strumento nel browser per oscurare i nomi dai PDF delle verifiche.",
    "item.drawingfourier": "Attività guidate per disegnare con le serie di Fourier, in Desmos e p5.js.",
    "item.spaziotempo": "Problemi sullo spazio e sul tempo, sparsi su una mappa illustrata.",
    "item.musiclab": "Strumenti Web Audio e groovebox in pixel art.",
    "item.stuff": "Una scatola di cose varie.",
    "item.dynagraph": "Un'app di dinagrafi realizzata per l'Università di Torino.",
    "item.master": "Presentazione della tesi magistrale e app sulla trasformata di Gabor.",
    "item.turing": "Dissertazione interattiva su pattern di Turing e morfogenesi.",
    "item.musefraction": "Esplorazione interattiva di sistemi musicali e accordature.",
    "item.bachelor": "Presentazione e relazione della tesi triennale su serie di Fourier e grafica.",
    "act.visit": "visita",
    "act.open": "apri",
    "act.app": "app",
    "act.code_title": "Codice su GitHub",
    "act.slides": "slide",
    "act.report": "relazione",
    "act.read": "leggi",
    "count.suffix": "voci",
    "theme.to_dark": "Passa al tema scuro",
    "theme.to_light": "Passa al tema chiaro"
  }
};

const THEME_KEY = "bradwave-theme";
const VALID_FILTERS = new Set(["all", "tools", "maths", "physics", "music", "school"]);
const sections = Array.from(document.querySelectorAll("section[data-layer]"));
const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
const countEl = document.getElementById("visible-count");
const themeBtn = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");
const themeColorMeta = document.querySelector('meta[name="theme-color"]');
const darkQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

let currentLang = "en";
let currentFilter = "all";

function getInitialLang() {
  try {
    const saved = localStorage.getItem("bradwave-lang");
    if (saved === "en" || saved === "it") return saved;
  } catch (e) {}
  return (navigator.language || "").toLowerCase().startsWith("it") ? "it" : "en";
}

function getInitialFilter() {
  const params = new URLSearchParams(window.location.search);
  const q = (params.get("filter") || "").toLowerCase();
  if (VALID_FILTERS.has(q)) return q;
  const h = window.location.hash.replace(/^#/, "").toLowerCase();
  if (VALID_FILTERS.has(h)) return h;
  return "all";
}

function isDarkActive() {
  const explicit = document.documentElement.getAttribute("data-theme");
  if (explicit === "dark") return true;
  if (explicit === "light") return false;
  return Boolean(darkQuery && darkQuery.matches);
}

function syncThemeUI() {
  const dark = isDarkActive();
  themeIcon.setAttribute("href", dark ? "#ic-sun" : "#ic-moon");
  const label = STRINGS[currentLang][dark ? "theme.to_light" : "theme.to_dark"];
  themeBtn.setAttribute("title", label);
  themeBtn.setAttribute("aria-label", label);
  if (themeColorMeta) {
    themeColorMeta.setAttribute("content", dark ? "#111315" : "#FFFFFF");
  }
  document.dispatchEvent(new Event("themechange"));
}

function applyTheme(theme, persist = false) {
  if (theme === "light" || theme === "dark") {
    document.documentElement.setAttribute("data-theme", theme);
  } else {
    document.documentElement.removeAttribute("data-theme");
  }
  if (persist) {
    try {
      if (theme === "light" || theme === "dark") localStorage.setItem(THEME_KEY, theme);
      else localStorage.removeItem(THEME_KEY);
    } catch (e) {}
  }
  syncThemeUI();
}

function toggleTheme() {
  applyTheme(isDarkActive() ? "light" : "dark", true);
}

function setVisible(el, visible) {
  el.hidden = !visible;
  el.classList.toggle("hidden", !visible);
}

function applyFilter(filter, updateUrl = false) {
  currentFilter = VALID_FILTERS.has(filter) ? filter : "all";
  let visibleEntries = 0;

  sections.forEach(sec => {
    const entries = Array.from(sec.querySelectorAll("[data-entry]"));
    let secVisible = 0;

    if (currentFilter === "all") {
      entries.forEach(el => setVisible(el, true));
      setVisible(sec, true);
      secVisible = entries.length;
    } else {
      entries.forEach(el => {
        const tags = (el.dataset.tags || "").split(/\s+/);
        const show = tags.includes(currentFilter);
        setVisible(el, show);
        if (show) secVisible++;
      });
      setVisible(sec, secVisible > 0);
    }

    visibleEntries += secVisible;
  });

  filterButtons.forEach(btn => {
    btn.setAttribute("aria-pressed", String(btn.dataset.filter === currentFilter));
  });

  document.dispatchEvent(new Event("filterchange"));
  countEl.textContent = `${String(visibleEntries).padStart(2, "0")} ${STRINGS[currentLang]["count.suffix"]}`;

  if (updateUrl && window.history && window.history.replaceState) {
    const url = new URL(window.location.href);
    if (currentFilter === "all") url.searchParams.delete("filter");
    else url.searchParams.set("filter", currentFilter);
    if (VALID_FILTERS.has(url.hash.replace(/^#/, "").toLowerCase())) url.hash = "";
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  }
}

function applyLang(lang, persist = false) {
  currentLang = lang === "it" ? "it" : "en";
  document.documentElement.lang = currentLang;
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;
    if (STRINGS[currentLang][key]) el.textContent = STRINGS[currentLang][key];
  });
  document.querySelectorAll("[data-i18n-title]").forEach(el => {
    const key = el.dataset.i18nTitle;
    if (STRINGS[currentLang][key]) {
      el.setAttribute("title", STRINGS[currentLang][key]);
      el.setAttribute("aria-label", STRINGS[currentLang][key]);
    }
  });
  document.getElementById("lang-en").setAttribute("aria-pressed", String(currentLang === "en"));
  document.getElementById("lang-it").setAttribute("aria-pressed", String(currentLang === "it"));
  if (persist) {
    try { localStorage.setItem("bradwave-lang", currentLang); } catch (e) {}
  }
  syncThemeUI();
  applyFilter(currentFilter, false);
}

filterButtons.forEach(btn => {
  btn.addEventListener("click", () => applyFilter(btn.dataset.filter, true));
});
document.getElementById("lang-en").addEventListener("click", () => applyLang("en", true));
document.getElementById("lang-it").addEventListener("click", () => applyLang("it", true));
themeBtn.addEventListener("click", toggleTheme);

if (darkQuery) {
  const onSystemThemeChange = () => {
    if (!document.documentElement.hasAttribute("data-theme")) syncThemeUI();
  };
  if (darkQuery.addEventListener) darkQuery.addEventListener("change", onSystemThemeChange);
  else if (darkQuery.addListener) darkQuery.addListener(onSystemThemeChange);
}

window.addEventListener("storage", (e) => {
  if (e.key === THEME_KEY || e.key === null) applyTheme(e.newValue, false);
});

window.addEventListener("hashchange", () => {
  const h = window.location.hash.replace(/^#/, "").toLowerCase();
  if (VALID_FILTERS.has(h)) applyFilter(h, false);
});

applyLang(getInitialLang(), false);
applyFilter(getInitialFilter(), false);
