const STRINGS = {
  en: {
    "top.sub": "repository index",
    "nav.active": "Active",
    "nav.classics": "Classics",
    "nav.academic": "Academic",
    "nav.suites": "Suites",
    "hero.kicker": "Mathematics · Physics · Interactive Teaching",
    "hero.bio": "Maths and Physics teacher and University of Turin collaborator. This page maps my GitHub repositories across active platforms, pre-AI hand-crafted apps, academic work, and personal projects.",
    "meta.handle": "GitHub",
    "meta.blog": "Notes",
    "meta.labs": "Labs",
    "meta.place": "Location",
    "meta.city": "Turin, IT",
    "filter.all": "All",
    "filter.tools": "Interactive Tools",
    "filter.active": "Active",
    "filter.classics": "Pre-AI Classics",
    "filter.academic": "Academic",
    "filter.suites": "Suites & Personal",
    "sec1.title": "Active Platforms & Tools",
    "sec1.sub": "Actively maintained · Core teaching stack",
    "sec2.title": "Hand-Crafted Classics",
    "sec2.sub": "2020–2025 · Written by hand · Preserved as-is",
    "sec2.desc": "Standalone apps written before my AI-assisted workflow. Several have newer versions inside Labs, while these original repositories remain online and intact.",
    "sec3.title": "Academic & University Work",
    "sec3.sub": "University of Turin · Preserved & live",
    "sec4.title": "Suites & Personal",
    "sec4.sub": "Bundled tools · Side projects",
    "item.matephis": "Notes, exercises, and exam simulations for Italian high-school maths and physics, with custom interactive SVG plotting and physics diagram engines.",
    "item.labs": "Monorepo of 48 interactive 2D and WebXR mathematics and physics laboratories. Zero build step, bilingual IT/EN, offline PWAs, and a 3D landing room.",
    "item.fancytests": "LaTeX package for writing Italian school exams (verifiche) with DSA options, auto-scoring, shuffled MCQs, and answer grids.",
    "item.obfusca": "Client-side browser tool to redact student names from PDF exams and anonymize them for AI-assisted grading.",
    "item.inertia": "Real-time kinematics simulation and motion plotter for position, velocity, and acceleration.",
    "item.freehandfourier": "Draw a closed curve freehand and watch a Fourier series reconstruct it with rotating epicycles.",
    "item.complexp": "Visual representation of the Taylor expansion for the complex exponential function.",
    "item.trigonopoly": "Interactive representation of trigonometric polynomials and complex harmonics.",
    "item.emwave": "Real-time simulation of electromagnetic wave propagation caused by an accelerating charge.",
    "item.reactiontime": "Minimal browser app for measuring human reaction times.",
    "item.juliaset": "Interactive Julia and Mandelbrot set visualizer.",
    "item.chaosgame": "Chaos game fractal generator with configurable polygons, ratios, and vertex rules.",
    "item.pianofreq": "Educational piano tuning application for comparing musical temperaments and intervals.",
    "item.musefraction": "Interactive presentation on music, musical intervals, continued fractions, and mathematics.",
    "item.kleinint": "Graphical interpretation of continued fraction approximations of square roots, as imagined by Felix Klein.",
    "item.diopheq": "Interactive geometric visualization of the Diophantine equation ax + by = c and its integer solutions.",
    "item.master": "Master's thesis presentation on time–frequency analysis (Italian), paired with its companion interactive Gabor transform tool.",
    "item.bachelor": "Bachelor's thesis presentation (Reveal.js) and final Bookdown/LaTeX report: \"The Fourier Series and An Application to Graphics\".",
    "item.dynagraph": "University project for exploring functions through parallel coordinate mappings (dynagraphs) and Cartesian plots.",
    "item.turing": "Interactive dissertation (Italian) on reaction–diffusion systems, Turing patterns, and morphogenesis.",
    "item.musiclab": "Personal collection of minimal pixel-art Web Audio instruments and grooveboxes (SOL-16, 3AM, DUST, PRISM).",
    "item.fourier": "Four Fourier and signal-analysis web tools (timefreq, fourier3d, ftfilter, drawxy) bundled in one repository.",
    "item.motus": "Real-time 1D and 2D motion recording and kinematics analysis tools bundled in a single repository.",
    "item.spaziotempo": "Interactive illustrated map of space and time problems (Italian).",
    "act.visit": "Visit",
    "act.open": "Open",
    "act.app": "App",
    "act.code_title": "Source code on GitHub",
    "act.slides": "Slides",
    "act.report": "Report",
    "act.read": "Read",
    "footer.colophon": "Static HTML · No trackers",
    "count.suffix": "entries",
    "theme.toggle": "Switch light / dark theme"
  },
  it: {
    "top.sub": "indice dei repository",
    "nav.active": "Attivi",
    "nav.classics": "Classici",
    "nav.academic": "Accademici",
    "nav.suites": "Raccolte",
    "hero.kicker": "Matematica · Fisica · Didattica interattiva",
    "hero.bio": "Docente di Matematica e Fisica e collaboratore dell'Università di Torino. Questa pagina organizza i miei repository GitHub tra piattaforme didattiche attive, app scritte a mano pre-AI, lavori accademici e progetti personali.",
    "meta.handle": "GitHub",
    "meta.blog": "Appunti",
    "meta.labs": "Laboratori",
    "meta.place": "Sede",
    "meta.city": "Torino, IT",
    "filter.all": "Tutti",
    "filter.tools": "Strumenti interattivi",
    "filter.active": "Attivi",
    "filter.classics": "Classici pre-AI",
    "filter.academic": "Accademici",
    "filter.suites": "Raccolte e personali",
    "sec1.title": "Piattaforme e strumenti attivi",
    "sec1.sub": "Sviluppo attivo · Stack didattico principale",
    "sec2.title": "Classici scritti a mano",
    "sec2.sub": "2020–2025 · Pre-AI · Codice preservato",
    "sec2.desc": "Applicazioni scritte prima del mio flusso di lavoro assistito da AI. Alcune hanno versioni nuove in Labs, ma questi repository originali restano online e intatti.",
    "sec3.title": "Lavori accademici e universitari",
    "sec3.sub": "Università di Torino · Preservati e online",
    "sec4.title": "Raccolte e progetti personali",
    "sec4.sub": "Strumenti riuniti · Progetti personali",
    "item.matephis": "Appunti, esercizi e simulazioni di verifica di matematica e fisica per le superiori, con motori SVG interattivi per grafici e diagrammi.",
    "item.labs": "Monorepo di 48 laboratori interattivi 2D e WebXR di matematica e fisica. Senza build, bilingue IT/EN, PWA offline e sala 3D.",
    "item.fancytests": "Pacchetto LaTeX per verifiche scolastiche con opzioni DSA, punteggi automatici, quesiti a scelta multipla mescolati e griglie di risposta.",
    "item.obfusca": "Strumento locale nel browser per oscurare i nomi degli studenti dai PDF delle verifiche prima della correzione assistita da AI.",
    "item.inertia": "Simulazione cinematica in tempo reale e plotter per posizione, velocità e accelerazione.",
    "item.freehandfourier": "Disegna a mano libera una curva chiusa e osserva la serie di Fourier ricostruirla tramite epicicli rotanti.",
    "item.complexp": "Rappresentazione visiva dello sviluppo di Taylor per la funzione esponenziale complessa.",
    "item.trigonopoly": "Rappresentazione interattiva di polinomi trigonometrici e armoniche complesse.",
    "item.emwave": "Simulazione in tempo reale della propagazione di un'onda elettromagnetica emessa da una carica accelerata.",
    "item.reactiontime": "Piccola app nel browser per misurare i tempi di reazione.",
    "item.juliaset": "Visualizzatore interattivo di insiemi di Julia e Mandelbrot.",
    "item.chaosgame": "Generatore di frattali basato sul gioco del caos con poligoni, rapporti e regole configurabili.",
    "item.pianofreq": "Applicazione didattica sull'accordatura del pianoforte per confrontare temperamenti e intervalli.",
    "item.musefraction": "Presentazione interattiva su musica, intervalli musicali, frazioni continue e matematica.",
    "item.kleinint": "Interpretazione grafica delle approssimazioni con frazioni continue delle radici quadrate, secondo Felix Klein.",
    "item.diopheq": "Visualizzazione geometrica interattiva dell'equazione diofantea ax + by = c e delle sue soluzioni intere.",
    "item.master": "Presentazione della tesi magistrale sull'analisi tempo–frequenza, affiancata dall'app interattiva sulla trasformata di Gabor.",
    "item.bachelor": "Presentazione della tesi triennale (Reveal.js) e relazione finale Bookdown/LaTeX: \"The Fourier Series and An Application to Graphics\".",
    "item.dynagraph": "Progetto universitario per esplorare le funzioni tramite assi paralleli (dinagrafi) e grafici cartesiani.",
    "item.turing": "Dissertazione interattiva sui sistemi di reazione–diffusione, i pattern di Turing e la morfogenesi.",
    "item.musiclab": "Collezione personale di strumenti Web Audio e groovebox minimali in pixel art (SOL-16, 3AM, DUST, PRISM).",
    "item.fourier": "Quattro strumenti web su Fourier e analisi dei segnali (timefreq, fourier3d, ftfilter, drawxy) riuniti in un unico repository.",
    "item.motus": "Strumenti di registrazione e analisi cinematica 1D e 2D in tempo reale riuniti in un unico repository.",
    "item.spaziotempo": "Mappa illustrata interattiva di problemi sullo spazio e sul tempo.",
    "act.visit": "Visita",
    "act.open": "Apri",
    "act.app": "App",
    "act.code_title": "Codice sorgente su GitHub",
    "act.slides": "Slide",
    "act.report": "Relazione",
    "act.read": "Leggi",
    "footer.colophon": "HTML statico · Nessun tracker",
    "count.suffix": "voci",
    "theme.toggle": "Cambia tema chiaro / scuro"
  }
};

const VALID_FILTERS = new Set(["all", "tools", "active", "classics", "academic", "suites"]);
const sections = Array.from(document.querySelectorAll("main > section[data-layer]"));
const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
const countEl = document.getElementById("visible-count");
const themeBtn = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");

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
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function syncThemeIcon() {
  const dark = isDarkActive();
  themeIcon.setAttribute("href", dark ? "#ic-sun" : "#ic-moon");
  const label = STRINGS[currentLang]["theme.toggle"];
  themeBtn.setAttribute("title", label);
  themeBtn.setAttribute("aria-label", label);
}

function toggleTheme() {
  const next = isDarkActive() ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  try { localStorage.setItem("bradwave-theme", next); } catch (e) {}
  syncThemeIcon();
}

function updateCount(visibleEntries) {
  countEl.textContent = `${String(visibleEntries).padStart(2, "0")} ${STRINGS[currentLang]["count.suffix"]}`;
}

function applyFilter(filter, updateUrl = false) {
  currentFilter = VALID_FILTERS.has(filter) ? filter : "all";
  let visibleEntries = 0;

  sections.forEach(sec => {
    const entries = Array.from(sec.querySelectorAll("[data-entry]"));
    let secVisible = 0;

    if (currentFilter === "tools") {
      entries.forEach(el => {
        const show = el.dataset.tool === "true";
        el.classList.toggle("hidden", !show);
        if (show) secVisible++;
      });
      sec.classList.toggle("hidden", secVisible === 0);
    } else {
      const showSec = currentFilter === "all" || sec.dataset.layer === currentFilter;
      entries.forEach(el => el.classList.remove("hidden"));
      sec.classList.toggle("hidden", !showSec);
      if (showSec) secVisible = entries.length;
    }

    visibleEntries += secVisible;
  });

  filterButtons.forEach(btn => {
    btn.setAttribute("aria-pressed", String(btn.dataset.filter === currentFilter));
  });

  updateCount(visibleEntries);

  if (updateUrl && window.history && window.history.replaceState) {
    const url = new URL(window.location.href);
    if (currentFilter === "all") {
      url.searchParams.delete("filter");
    } else {
      url.searchParams.set("filter", currentFilter);
    }
    if (VALID_FILTERS.has(url.hash.replace(/^#/, "").toLowerCase())) {
      url.hash = "";
    }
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
  syncThemeIcon();
  applyFilter(currentFilter, false);
}

filterButtons.forEach(btn => {
  btn.addEventListener("click", () => applyFilter(btn.dataset.filter, true));
});
document.getElementById("lang-en").addEventListener("click", () => applyLang("en", true));
document.getElementById("lang-it").addEventListener("click", () => applyLang("it", true));
themeBtn.addEventListener("click", toggleTheme);

window.addEventListener("hashchange", () => {
  const h = window.location.hash.replace(/^#/, "").toLowerCase();
  if (VALID_FILTERS.has(h)) applyFilter(h, false);
});

applyLang(getInitialLang(), false);
applyFilter(getInitialFilter(), false);
