// The top of the page: a portrait and a range of mountains, both in dots. The pointer is the sun.
//
//   Range      every mountain is a card of the page: its place is the order in which the projects were born, its height
//              the number of commits (logarithmic). To update them: data-since and data-commits of the card in index.html
//   Portrait   portrait.webp, in dots or, after a click, in contour lines

(() => {
  // In which order the 64 cells of a block of 8 × 8 get their ink: each as far as it can be from the ones before
  const ORDER = Array.from({ length: 64 }, (_, i) => {
    const x = i & 7, y = i >> 3;
    let v = 0;
    for (let b = 0; b < 3; b++) v = v << 2 | ((x ^ y) >> b & 1) << 1 | y >> b & 1;
    return (v + 0.5) / 64;
  });
  const order = (x, y) => ORDER[(y & 7) << 3 | x & 7];
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const phone = matchMedia("(max-width: 639px)");

  const portrait = document.getElementById("portrait"), face = portrait.firstElementChild;
  const range = document.getElementById("range"), land = range.querySelector("canvas"), years = range.querySelector(".years");
  const reading = document.getElementById("reading");

  /* ---- Colours, sizes, light ---- */

  const OUTLINE = 1.25;
  // The side of a dot, the same in both drawings: a whole number of pixels of the screen
  function dotSize() {
    const pixel = devicePixelRatio || 1;
    return Math.round((phone.matches ? 1.5 : 2) * pixel) / pixel;
  }

  let C = {};
  function readColours() {
    const css = getComputedStyle(document.documentElement);
    for (const name of ["bg", "border", "muted", "ink", "red"]) C[name] = css.getPropertyValue("--" + name).trim();
    C.dark = isDarkActive();
    C.dots = C.dark ? C.muted : C.ink;
  }

  function fit(canvas) {
    const w = canvas.clientWidth, h = canvas.clientHeight, scale = devicePixelRatio || 1;
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    return { ctx, w, h };
  }

  // Where the sun is on the page: at the pointer or, until it moves, where the hour says
  let pointer = null;
  function sunPlace() {
    if (pointer) return pointer;
    const box = land.getBoundingClientRect(), now = new Date(), hour = now.getHours() + now.getMinutes() / 60;
    const day = C.dark ? ((hour + 6) % 24 - 1) / 12 : (hour - 6) / 13; // 0 rises, 1 sets
    const t = clamp(day, 0.12, 0.88);
    return { x: box.left + scrollX + t * box.width, y: box.top + scrollY + box.height * (0.62 - 0.5 * Math.sin(Math.PI * t)) };
  }

  function moveSun(e) {
    pointer = { x: e.pageX, y: e.pageY };
    redraw();
  }

  /* ---- The range ---- */

  const YEAR_GAP = 0.9; // between one year and the next, in mountains
  const cards = [...document.querySelectorAll("[data-entry]")];
  const peaks = cards.map(card => ({
    card,
    link: card.querySelector(".cover"),
    name: card.querySelector(".name").textContent,
    about: card.querySelector(".desc"),
    since: card.dataset.since,
    commits: +card.dataset.commits,
  })).sort((a, b) => a.since < b.since ? -1 : a.since > b.since ? 1 : 0);
  const most = Math.max(...peaks.map(p => p.commits));
  let chosen = peaks.find(p => p.commits === most), printed = 0, turned = 1; // how far the first drawing is, and the passage to another topic
  let view, cells;

  // The profile of a mountain: a peak with a broken line on both sides, always the same for the same mountain
  const rough = (x, seed) => Math.sin(x * 0.31 + seed) + 0.7 * Math.sin(x * 0.83 + 2 * seed) + 0.45 * Math.sin(x * 1.9 + 3 * seed);
  function height(p, x) {
    const far = Math.abs(x - p.x) / p.half;
    return far >= 1 ? 0 : Math.max(0, p.h * (1 - far ** 0.88) + rough(x, p.seed) * p.h * 0.03 * Math.min(1, far * 5));
  }

  function shapeRange() {
    view = fit(land);
    const { w, h } = view, year = p => p.since.slice(0, 4);
    const first = peaks.filter((p, i) => !i || year(peaks[i - 1]) !== year(p)); // of each year
    const sky = phone.matches ? 64 : 22; // on a phone the head is there
    const step = w / (peaks.length + YEAR_GAP * (first.length - 1));
    peaks.forEach((p, i) => {
      p.x = (i + 0.5 + YEAR_GAP * (first.filter(f => peaks.indexOf(f) <= i).length - 1)) * step;
      p.h = (0.16 + 0.84 * Math.log(p.commits / 4) / Math.log(most / 4)) * (h - sky);
      p.half = step * 0.8 + p.h * 0.5;
      p.seed = i * 1.7;
      p.line = [[p.x, h - p.h]];
      for (let x = Math.max(0, p.x - p.half); x < Math.min(w, p.x + p.half); x += 2.5) p.line.push([x, h - height(p, x)]);
      p.line.sort((a, b) => a[0] - b[0]);
    });

    // Which mountain is seen in each cell, on which side of its crest, and how far down
    const size = dotSize(), cols = Math.ceil(w / size), rows = Math.ceil(h / size);
    cells = { size, cols, rows, owner: new Int8Array(cols * rows).fill(-1), left: new Uint8Array(cols * rows), low: new Float32Array(cols * rows) };
    cells.sheet = Object.assign(document.createElement("canvas"), { width: cols, height: rows });
    fillCells();

    years.textContent = "";
    for (const p of first) {
      const label = years.appendChild(document.createElement("span"));
      label.textContent = year(p).slice(phone.matches ? 2 : 0);
      label.style.left = p.x - step / 2 + "px";
    }
  }

  const shown = p => !p.card.hidden;
  const depth = (which = shown) => peaks.filter(which).sort((a, b) => b.h - a.h); // the highest are the farthest

  function fillCells() {
    const { size, cols, rows, owner, left, low } = cells, { h } = view;
    owner.fill(-1);
    for (const p of [...depth(p => !shown(p)), ...depth()]) {
      const k = shown(p) ? peaks.indexOf(p) : -1;
      for (let c = Math.max(0, Math.floor((p.x - p.half) / size)); c < Math.min(cols, (p.x + p.half) / size); c++) {
        const x = (c + 0.5) * size, top = h - height(p, x);
        for (let r = Math.max(0, Math.ceil(top / size)); r < rows; r++) {
          const i = r * cols + c, y = (r + 0.5) * size, down = y - (h - p.h);
          owner[i] = k;
          left[i] = x < p.x + down * (0.12 * Math.sin(p.seed * 2.3) + 0.09 * Math.sin(down * 0.13 + p.seed)) ? 1 : 0;
          low[i] = down / p.h;
        }
      }
    }
  }

  const rgb = colour => [1, 3, 5].map(i => parseInt(colour.slice(i, i + 2), 16));

  function drawRange() {
    const { ctx, w, h } = view, { size, cols, rows, owner, left, low, sheet } = cells;
    const box = land.getBoundingClientRect(), sun = sunPlace(), x = sun.x - box.left - scrollX, y = sun.y - box.top - scrollY;
    ctx.clearRect(0, 0, w, h);
    drawSun(ctx, x, y);
    if (light) { // it goes behind the head
      const head = face.getBoundingClientRect();
      ctx.globalCompositeOperation = "destination-out";
      ctx.drawImage(picture, head.left - box.left, head.top - box.top, head.width, head.height);
      ctx.globalCompositeOperation = "source-over";
    }

    for (const p of depth(p => !shown(p))) outline(ctx, p, C.border);
    for (const p of depth()) outline(ctx, p, p === chosen ? C.red : C.ink);

    // The two sides of each mountain: how much sun they get
    const sides = peaks.map(p => {
      const dx = x - p.x, dy = h - p.h * 0.6 - y, far = Math.hypot(dx, dy) || 1;
      return [1, -1].map(side => clamp((0.72 * side * dx + 0.69 * dy) / far, 0, 1));
    });
    const image = sheet.getContext("2d").createImageData(cols, rows), d = image.data, dots = rgb(C.dots), red = rgb(C.red);
    const front = printed * 1.4, k = peaks.indexOf(chosen);
    for (let r = 0, i = 0; r < rows; r++) for (let c = 0; c < cols; c++, i++) {
      if (owner[i] < 0) continue;
      const lit = sides[owner[i]][left[i]];
      const tone = (C.dark ? 0.04 + 0.8 * lit : 0.8 - 0.78 * lit) * (1 - 0.8 * low[i]) * Math.min(1, (front - c / cols) / 0.4);
      if (tone <= order(c, r)) continue;
      d.set(owner[i] === k ? red : dots, 4 * i);
      d[4 * i + 3] = 255;
    }
    // From one topic to the next the dots change a few at a time, in their order
    if (turned < 1) for (let r = 0, i = 0; r < rows; r++) for (let c = 0; c < cols; c++, i++) {
      if (order(c, r) >= turned) d.set(cells.before.subarray(4 * i, 4 * i + 4), 4 * i);
    }
    cells.drawn = d;
    sheet.getContext("2d").putImageData(image, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sheet, 0, 0, cols * size, rows * size);

    ctx.fillStyle = C.red;
    ctx.beginPath();
    ctx.moveTo(chosen.x, h - chosen.h - 9);
    ctx.lineTo(chosen.x + 4.5, h - chosen.h - 1);
    ctx.lineTo(chosen.x - 4.5, h - chosen.h - 1);
    if (printed === 1) ctx.fill();
  }

  // A mountain hides what is behind it
  function outline(ctx, p, colour) {
    const seen = p.line.filter(([x]) => x <= printed * view.w), profile = new Path2D();
    if (!seen.length) return;
    for (const [x, y] of seen) profile.lineTo(x, y);
    const body = new Path2D(profile);
    body.lineTo(seen.at(-1)[0], view.h);
    body.lineTo(seen[0][0], view.h);
    ctx.fillStyle = C.bg;
    ctx.fill(body);
    ctx.strokeStyle = colour;
    ctx.lineWidth = OUTLINE;
    ctx.lineJoin = "round";
    ctx.stroke(profile);
  }

  // By day a disc, by night a crescent
  function drawSun(ctx, x, y) {
    const r = 9;
    if (y < r) return; // above the range there is only its light
    ctx.beginPath();
    if (C.dark) {
      ctx.arc(x, y, r, 0.35 * Math.PI, 1.65 * Math.PI);
      ctx.arc(x + 0.62 * r, y, 0.92 * r, 1.42 * Math.PI, 0.58 * Math.PI, true);
      ctx.fillStyle = C.ink;
    } else {
      ctx.arc(x, y, r, 0, 2 * Math.PI);
      ctx.fillStyle = C.red;
    }
    ctx.fill();
  }

  /* ---- The project under the pointer ---- */

  const number = n => n < 50 ? n : Math.floor(n / 10) * 10 + "+"; // the large ones keep growing
  function read() {
    const [name, facts, about] = reading.children;
    const date = new Date(chosen.since + "-02").toLocaleDateString(currentLang, { month: "short", year: "numeric" });
    reading.href = chosen.link.href;
    name.textContent = chosen.name;
    facts.textContent = `${date} · ${number(chosen.commits)} ${STRINGS[currentLang]["range.commits"]}`;
    about.textContent = chosen.about.textContent.split(";")[0]; // the rest is in the card
  }

  function choose(p) {
    if (!p || p === chosen) return;
    chosen.card.classList.remove("lit");
    chosen = p;
    read();
    redraw();
  }

  const nearest = x => peaks.filter(shown).reduce((a, b) => !a || Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a, null);
  const pick = e => {
    choose(nearest(e.clientX - land.getBoundingClientRect().left));
    chosen.card.classList.add("lit");
  };
  let finger = false; // Safari does not say it in the click
  land.addEventListener("pointerdown", e => {
    finger = e.pointerType === "touch";
    moveSun(e); // a tap does not move the pointer
    pick(e);
  });
  land.addEventListener("pointermove", pick);
  land.addEventListener("pointerleave", () => chosen.card.classList.remove("lit"));
  land.addEventListener("click", () => {
    if (!finger) reading.click(); // a finger chooses; the line under the range opens
  });
  for (const p of peaks) {
    p.card.addEventListener("pointerenter", () => choose(p));
    p.card.addEventListener("focusin", () => choose(p));
  }

  /* ---- The portrait ---- */

  const N = 230;
  // Traced on the original picture, 460 × 460
  const FEATURES = new Path2D(
    "M340 160L322 143L313 154L309 128L280 122L262 112L222 106L200 118L209 130L206 146L198 152L194 174" + // hair
    "M187 191L186 200L180 216L179 234L175 253L145 227" +
    "C138 212 130 205 118 205C104 206 94 218 94 234C94 250 103 258 113 264C120 276 156 282 166 272C172 264 172 257 166 248" + // ear
    "M110 220C120 211 134 216 143 228C132 232 126 238 125 248" +
    "M277 190C286 181 299 183 308 195M285 197C283 205 289 212 294 206" + // eye
    "M301 244C298 249 298 256 304 260L334 261L343 265L354 262M318 250C322 243 330 243 334 249M341 252L344 258" + // nose
    "M286 289L302 293L322 293L339 302M283 316C296 325 318 326 332 320" + // mouth
    "M173 282C177 306 186 322 200 328C236 342 272 343 303 361"); // jaw
  const GLASSES = new Path2D(
    "M188 189L232 175C250 164 285 162 305 177C320 188 329 200 326 211C321 231 311 238 300 237C281 233 270 216 267 200C265 185 266 179 256 174" +
    "M326 210L342 217C355 207 370 209 379 223C385 233 388 241 391 241L355 250M391 241C383 252 375 262 368 266L350 262");
  // Down to the hairline and around the ear; outwards it goes past the head
  const HAIR = new Path2D(
    "M375 185L357 181L352 160L345 146L340 160L322 143L313 154L309 128L280 122L262 112L222 106L200 118L209 130L206 146L198 152L194 174" +
    "L187 191L186 200L180 216L179 234L175 253L145 227C138 212 130 205 118 205C104 206 94 218 94 234C94 250 103 258 113 264" +
    "L128 287L134 303L142 330L144 354L50 354V50H375Z");
  let lines = false, light, inside, hair, wig, edge; // how light each point of the picture is, and what it is part of

  const picture = new Image();
  picture.onload = () => {
    const ctx = Object.assign(document.createElement("canvas"), { width: N, height: N }).getContext("2d");
    ctx.drawImage(picture, 0, 0, N, N);
    const d = ctx.getImageData(0, 0, N, N).data;
    light = Float32Array.from({ length: N * N }, (_, i) => clamp((d[4 * i] / 255 - 0.1) / 0.68, 0, 1)); // more contrast
    inside = Uint8Array.from({ length: N * N }, (_, i) => d[4 * i + 3] > 127);
    ctx.clearRect(0, 0, N, N);
    ctx.scale(N / 460, N / 460);
    ctx.fill(HAIR);
    const h = ctx.getImageData(0, 0, N, N).data;
    hair = inside.map((v, i) => v && h[4 * i + 3] > 127);
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(picture, 0, 0, 460, 460);
    ctx.globalCompositeOperation = "source-in";
    wig = ctx; // the hair alone
    edge = contour(soften(Float32Array.from(inside)), N, 0.5);
    redraw();
  };
  picture.src = "portrait.webp";

  // The head as a ball in front of the sun: how light the picture is around the point u, v, or -1 outside the head
  function shine() {
    const box = face.getBoundingClientRect(), size = box.width, sun = sunPlace();
    const x = (sun.x - scrollX - box.left - size / 2) / size, y = (sun.y - scrollY - box.top - size / 2) / size, z = 0.7;
    const far = Math.hypot(x, y, z);
    return (u, v) => {
      const a = (u / N - 0.47) / 0.42, b = (v / N - 0.53) / 0.46, c = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      const sunny = Math.max(0, (a * x + b * y + c * z) / far), i = Math.floor(v) * N + Math.floor(u);
      if (!inside[i]) return -1;
      if (hair[i]) return C.dark ? Math.max(0, 1.6 * light[i] - 0.08) : 0; // black, at night with some light on the strands
      return C.dark ? Math.max(0, light[i] * (0.48 + 0.66 * sunny) + 0.17 * sunny - 0.36) : clamp(light[i] * (0.66 + 0.5 * sunny), 0, 1);
    };
  }

  function drawPortrait() {
    if (!light) return;
    const { ctx, w } = fit(face), at = shine(), front = printed * 1.4;
    ctx.fillStyle = C.dots;
    ctx.strokeStyle = C.ink;
    const size = dotSize(), n = Math.floor(w / size), k = N / n;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const u = (c + 0.5) * k, v = (r + 0.5) * k, black = !C.dark && hair[Math.floor(v) * N + Math.floor(u)];
      const shade = lines && !black ? -1 : at(u, v);
      if (shade < 0) continue;
      const tone = (black ? 1 : C.dark ? shade : 0.88 * (1 - shade)) * Math.min(1, (front - c / n) / 0.4);
      if (tone > order(c, r)) ctx.fillRect(c * size, r * size, size, size);
    }
    if (lines) {
      const step = 2, n = N / step;
      const field = Float32Array.from({ length: n * n }, (_, i) => {
        const u = (i % n) * step, v = Math.floor(i / n) * step;
        return hair[v * N + u] ? 0 : at(u, v);
      });
      for (const level of [0.28, 0.44, 0.6, 0.76]) drawPath(ctx, contour(field, n, level), w / n, 0.7);
    }
    if (printed === 1 && !C.dark) { // no gaps between the dots of the hair and its outline
      wig.fillStyle = C.ink;
      wig.fillRect(0, 0, 460, 460);
      ctx.drawImage(wig.canvas, 0, 0, w, w);
    }
    drawPath(ctx, edge, w / N, OUTLINE);
    const fine = phone.matches ? 0.75 : 1; // the head is smaller there
    drawPath(ctx, FEATURES, w / 460, OUTLINE * fine);
    const frame = 6.5 * w / 460; // as thick as in the picture
    if (C.dark) { // dark too, with a light edge
      drawPath(ctx, GLASSES, w / 460, frame + 1.5 * OUTLINE * fine);
      ctx.strokeStyle = C.bg;
    }
    drawPath(ctx, GLASSES, w / 460, frame);
  }

  // Each value becomes the mean of those around it
  const soften = field => field.map((v, i) => {
    let sum = 0;
    for (let r = -1; r <= 1; r++) for (let c = -1; c <= 1; c++) sum += field[i + r * N + c] || 0;
    return sum / 9;
  });

  // The line where a field of n × n values has a certain level, as the altitude on a map
  function contour(field, n, level) {
    const path = new Path2D();
    for (let r = 0; r < n - 1; r++) for (let c = 0; c < n - 1; c++) {
      const i = r * n + c, q = [field[i], field[i + 1], field[i + n + 1], field[i + n]].map(v => v - level), p = [];
      if (q[0] * q[1] < 0) p.push([c + q[0] / (q[0] - q[1]), r]);
      if (q[1] * q[2] < 0) p.push([c + 1, r + q[1] / (q[1] - q[2])]);
      if (q[2] * q[3] < 0) p.push([c + 1 - q[2] / (q[2] - q[3]), r + 1]);
      if (q[3] * q[0] < 0) p.push([c, r + 1 - q[3] / (q[3] - q[0])]);
      for (let j = 0; j + 1 < p.length; j += 2) {
        path.moveTo(p[j][0], p[j][1]);
        path.lineTo(p[j + 1][0], p[j + 1][1]);
      }
    }
    return path;
  }

  function drawPath(ctx, path, scale, width) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, printed * face.clientWidth, face.clientHeight);
    ctx.clip();
    ctx.scale(scale, scale);
    ctx.lineWidth = width / scale;
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.stroke(path);
    ctx.restore();
  }

  // The wave above the head, as in the original picture: it never stops, and it is as high as the mountain that is being
  // looked at
  const thought = portrait.querySelector("path");
  let tall = 0.35, seen = true, thinking = false;
  function think(now) {
    const aim = 0.35 + 0.9 * chosen.h / view.h, points = [];
    tall += (aim - tall) * (calm.matches ? 1 : 0.07);
    for (let t = 0; t <= 1; t += 0.01) {
      const packet = Math.sin(Math.PI * t) ** 1.5 * (0.85 + 0.15 * Math.sin(now / 700));
      points.push(`${(178 + 108 * t).toFixed(1)} ${(38 - 21 * tall * packet * Math.sin(13 * Math.PI * t - now / 150)).toFixed(1)}`);
    }
    thought.setAttribute("d", "M" + points.join("L"));
    thinking = seen && !calm.matches;
    if (thinking) requestAnimationFrame(think);
  }
  new IntersectionObserver(entries => {
    seen = entries.at(-1).isIntersecting;
    if (seen && !thinking) think(performance.now());
  }).observe(portrait);

  portrait.addEventListener("click", () => {
    lines = !lines;
    redraw();
  });

  /* ---- When to draw ---- */

  let waiting = false;
  function redraw() {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => {
      waiting = false;
      drawRange();
      drawPortrait();
      if (calm.matches) think(0);
    });
  }

  // From left to right, as the plots of the other sites
  function print() {
    const start = performance.now();
    const next = now => {
      printed = calm.matches ? 1 : clamp((now - start) / 800, 0, 1);
      drawRange();
      drawPortrait();
      if (printed < 1) requestAnimationFrame(next);
    };
    next(start);
  }

  // Only the dots of the mountains change
  let turning;
  function turn() {
    const start = performance.now();
    cancelAnimationFrame(turning);
    cells.before = cells.drawn;
    const next = now => {
      turned = calm.matches || !cells.before ? 1 : clamp((now - start) / 360, 0, 1);
      drawRange();
      if (turned < 1) turning = requestAnimationFrame(next);
    };
    next(start);
  }

  addEventListener("pointermove", e => {
    if (e.pointerType === "touch" && e.target !== land) return;
    if (e.clientY > land.getBoundingClientRect().bottom) return;
    moveSun(e);
  });

  document.addEventListener("themechange", () => {
    readColours();
    read();
    redraw();
  });
  document.addEventListener("filterchange", () => {
    if (!shown(chosen)) chosen = depth()[0];
    fillCells();
    read();
    turn();
  });
  new ResizeObserver(() => {
    if (view && view.w === land.clientWidth) return;
    shapeRange();
    redraw();
  }).observe(land);

  readColours();
  shapeRange();
  read();
  print();
})();
