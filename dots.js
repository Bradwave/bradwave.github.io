// The dots of this page: hero.js draws with them, and the page arrives in them.
//
//   Loading    while hero.js prints the portrait and the mountains, the words beside them are printed too; then what is
//              under them, in the order in which it is read. No fades and no movement: everything is already in its place.
//              What is hidden until then is in style.css, under .loading

const Dots = (() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  // In which order the 64 cells of a block of 8 × 8 change: each as far as it can be from the ones before
  const ORDER = Array.from({ length: 64 }, (_, i) => {
    const x = i & 7, y = i >> 3;
    let v = 0;
    for (let b = 0; b < 3; b++) v = v << 2 | ((x ^ y) >> b & 1) << 1 | y >> b & 1;
    return (v + 0.5) / 64;
  });
  const order = (x, y) => ORDER[(y & 7) << 3 | x & 7];

  // Where an element has words or icons, in its own pixels
  function inked(element, edge) {
    const places = [...element.querySelectorAll("svg, button")].map(part => part.getBoundingClientRect());
    const texts = document.createTreeWalker(element, NodeFilter.SHOW_TEXT), words = document.createRange();
    while (texts.nextNode()) {
      words.selectNodeContents(texts.currentNode);
      places.push(...words.getClientRects());
    }
    return places.map(p => [p.left - edge.left, p.top - edge.top, p.width, p.height]);
  }

  // Covers an element and opens it from the top down: first dots of ink where there is something, then the dots open
  const CELL = 2, SPREAD = 0.4; // SPREAD: how much of the way is between paper and ink, and then between ink and open
  const print = (element, time) => new Promise(done => {
    const edge = element.getBoundingClientRect(), cols = Math.ceil(edge.width / CELL), rows = Math.ceil(edge.height / CELL);
    if (!cols || !rows) return done();
    const cover = Object.assign(document.createElement("canvas"), { className: "dots", width: cols, height: rows });
    const ctx = cover.getContext("2d"), css = getComputedStyle(document.documentElement);
    const [paper, ink] = ["--bg", "--muted"].map(name => css.getPropertyValue(name));
    const full = new Uint8Array(cols * rows);
    for (const [x, y, w, h] of inked(element, edge)) {
      for (let r = Math.max(0, Math.floor(y / CELL)); r < Math.min(rows, (y + h) / CELL); r++) {
        full.fill(1, r * cols + Math.max(0, Math.floor(x / CELL)), r * cols + Math.min(cols, Math.ceil((x + w) / CELL)));
      }
    }

    function step(t) {
      const front = t * (1 + 2 * SPREAD);
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, cols, rows);
      ctx.fillStyle = ink;
      for (let y = 0; y < rows; y++) {
        const here = (front - y / rows) / SPREAD;
        if (here <= 0) break;
        for (let x = 0; x < cols; x++) {
          if (here - 1 > order(x, y)) ctx.clearRect(x, y, 1, 1);
          else if (full[y * cols + x] && Math.min(1, here) * 0.4 > order(x, y)) ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    let first = 0;
    const next = now => {
      const t = (now - (first ||= now)) / time;
      if (t >= 1 || !cover.isConnected) {
        cover.remove();
        return done();
      }
      step(t);
      requestAnimationFrame(next);
    };
    step(0);
    element.append(cover);
    requestAnimationFrame(next);
  });

  /* ---- Loading ---- */

  const TOP = 800;            // ms for the portrait, the mountains and the words beside them
  const STEP = 90, EACH = 420; // ms from a part of the page to the next, and for each of them
  const wait = ms => new Promise(done => setTimeout(done, ms));

  async function load() {
    const root = document.documentElement;
    if (!root.classList.contains("loading")) return;
    await Promise.race([document.fonts.ready, wait(1500)]); // so the words do not change shape under the eyes
    const open = part => part.classList.add("ready");
    const parts = [...document.querySelectorAll("h1, .bio, .meta-links, .reading, .filters, .sec-head, .sec-note, .card")].filter(part => {
      const { top, bottom, height } = part.getBoundingClientRect(), seen = height && bottom > 0 && top < innerHeight;
      if (!seen) open(part); // no one waits for what is out of sight
      return seen;
    });
    const words = parts.filter(part => part.closest(".masthead")), all = words.reduce((sum, part) => sum + part.offsetHeight, 0);
    for (const part of words) {
      open(part);
      await print(part, TOP * part.offsetHeight / all);
    }
    const prints = [];
    for (const part of parts.filter(part => !words.includes(part))) {
      open(part);
      prints.push(print(part, EACH));
      await wait(STEP);
    }
    await Promise.all(prints);
    root.classList.remove("loading");
    for (const part of document.querySelectorAll(".ready")) part.classList.remove("ready");
  }
  document.addEventListener("DOMContentLoaded", load);

  return { TOP, calm, order };
})();
