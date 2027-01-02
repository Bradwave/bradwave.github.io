// The top of the page: a portrait and a range of mountains, both in dots. The pointer is the sun.
//
//   Range      every mountain is a card of the page: its place is the order in which the projects were born, its height
//              the number of commits (logarithmic). To update them: data-since and data-commits of the card in index.html
//   Portrait   portrait.webp, in dots or, after a click, in contour lines. It turns to the chosen mountain and shoots its
//              thought at it through the glasses
//   Thought    what is inside the project, in the sky over its mountain while it is hit: see thoughts.js
//   Hiker      always on the way to the chosen mountain, to plant a flag on it

(() => {
  const { calm, order } = Dots;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const phone = matchMedia("(max-width: 639px)");

  const portrait = document.getElementById("portrait"), face = portrait.firstElementChild;
  const range = document.getElementById("range"), land = range.querySelector(".land"), air = range.querySelector(".beam"), years = range.querySelector(".years");
  const stage = range.parentElement, reading = document.getElementById("reading"), about = document.getElementById("about");

  /* ---- The rhythm: all the times, in ms ---- */

  const TIME = {
    burst: [3000, 4500], // how long it shoots, from and to
    pause: [2400, 4000], // and how long it does not
    stare: 7000,         // how long it looks at a mountain that a finger chose
    reach: 170,          // from the glasses to the mountain
    back: 110,
    paint: 260,          // the mountain becomes red
    think: 1800,         // the thought is built
    forget: 350,
    cheer: 1400,         // the hiker on the summit
    topic: 360,          // from the mountains of a topic to those of another
  };
  const between = ([from, to]) => from + (to - from) * Math.random();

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

  // Where the sun is on the screen: at the pointer or, until it moves, where the hour says
  let pointer = null;
  function sunPlace() {
    if (pointer) return pointer;
    const box = land.getBoundingClientRect(), now = new Date(), hour = now.getHours() + now.getMinutes() / 60;
    const day = C.dark ? ((hour + 6) % 24 - 1) / 12 : (hour - 6) / 13; // 0 rises, 1 sets
    const t = clamp(day, 0.12, 0.88);
    return { x: box.left + t * box.width, y: box.top + roof + (box.height - roof) * (0.62 - 0.5 * Math.sin(Math.PI * t)) };
  }

  function moveSun(e) {
    pointer = { x: e.clientX, y: e.clientY };
    redraw();
  }

  /* ---- The range ---- */

  const YEAR_GAP = 0.9; // between one year and the next, in mountains
  const cards = [...document.querySelectorAll("[data-entry]")];
  const peaks = cards.map(card => ({
    card,
    link: card.querySelector(".cover"),
    thought: thoughtOf(card),
    name: card.querySelector(".name").textContent,
    about: card.querySelector(".desc"),
    since: card.dataset.since,
    commits: +card.dataset.commits,
  })).sort((a, b) => a.since < b.since ? -1 : a.since > b.since ? 1 : 0);
  const most = Math.max(...peaks.map(p => p.commits));

  // As in the Alps, the highest summits have a cross, and a few of the others
  [...peaks].sort((a, b) => b.commits - a.commits).forEach((p, i) => { p.cross = [0, 1, 2, 5, 9, 14].includes(i); });

  // What changes, from 0 to 1 where it says how far something is
  let view, cells, hiker;
  let roof = 0, deepest = 0, inset = 0, top = 0;                // how much of the range is above the screen, and at most
  let chosen = peaks.find(p => p.commits === most);
  let printed = 0, turned = 1;                                  // the first drawing, and the passage to another topic
  let angle = 0, tilt = 0, left = false, spins = 0, edgeOn = 0; // the head, and where a turn shows its other side
  let held = false, stare = 0;                                  // a pointer is on the range, or a finger was: until when
  let finger = false;                                           // Safari does not say it in the click
  let until = 0, next = 0, blinks = Infinity, shut = 0;         // when it shoots, shoots again and blinks; its eyelids
  let reach = 0, target = null, sparks = [];                    // the wave, and where it goes
  let painted = 1, shaking = 0;                                 // the mountain that is hit
  let idea = 0, place = null, began = 0;                        // the thought, where it is and since when
  let living = false, moving = false, stale = false, before = 0;

  // The profile of a mountain: a peak with a broken line on both sides, always the same for the same mountain
  const rough = (x, seed) => Math.sin(x * 0.31 + seed) + 0.7 * Math.sin(x * 0.83 + 2 * seed) + 0.45 * Math.sin(x * 1.9 + 3 * seed);
  function height(p, x) {
    const far = Math.abs(x - p.x) / p.half;
    return far >= 1 ? 0 : Math.max(0, p.h * (1 - far ** 0.88) + rough(x, p.seed) * p.h * 0.03 * Math.min(1, far * 5) + ripple(p, x));
  }

  // The wave that hits a mountain goes on down its sides, and dies out as in a string
  let ringing = null, ring = 0, beat = 0;
  function ripple(p, x) {
    if (p !== ringing) return 0;
    const off = Math.abs(x - p.x);
    return ring * (2.5 + 0.03 * p.h) * Math.sin(off / 4.2 - beat) * Math.min(1, 3 * (1 - off / p.half));
  }

  function trace(p) {
    const { w, h } = view;
    p.line = [[p.x, h - height(p, p.x)]];
    for (let x = Math.max(0, p.x - p.half); x < Math.min(w, p.x + p.half); x += 2.5) p.line.push([x, h - height(p, x)]);
    p.line.sort((a, b) => a[0] - b[0]);
  }

  function shake(strength, now) {
    if (!strength && !ringing) return;
    const last = ringing;
    ringing = strength ? chosen : null;
    ring = strength;
    beat = now / 45;
    if (last && last !== ringing) trace(last);
    if (ringing) trace(ringing);
    fillCells();
  }

  const year = p => p.since.slice(0, 4);
  const first = peaks.filter((p, i) => !i || year(peaks[i - 1]) !== year(p)); // of each year
  const places = peaks.length + YEAR_GAP * (first.length - 1);
  peaks.forEach((p, i) => {
    p.at = (i + 0.5 + YEAR_GAP * (first.filter(f => peaks.indexOf(f) <= i).length - 1)) / places;
    p.seed = i * 1.7;
  });

  function shapeRange() {
    view = fit(land);
    const { w, h } = view, size = dotSize(), cols = Math.ceil(w / size), rows = Math.ceil(h / size);
    // Which mountain is seen in each cell, on which side of its crest, and how far down
    cells = { size, cols, rows, owner: new Int8Array(cols * rows).fill(-1), left: new Uint8Array(cols * rows), low: new Float32Array(cols * rows), sky: new Float32Array(cols) };
    cells.sheet = Object.assign(document.createElement("canvas"), { width: cols, height: rows });
    deepest = -parseFloat(getComputedStyle(stage).top) || 0;
    fold();
    settle();

    years.textContent = "";
    for (const p of first) {
      const label = years.appendChild(document.createElement("span"));
      label.textContent = year(p).slice(phone.matches ? 2 : 0);
      label.style.left = 100 * (p.at - 0.5 / places) + "%";
    }
  }

  // The mountains in the part of the range that is on the screen: the less there is, the lower and closer they are
  function fold() {
    const { w, h } = view;
    top = land.getBoundingClientRect().top;
    roof = clamp(-top, 0, deepest);
    const far = deepest && roof / deepest, sky = (phone.matches ? 64 : 22) * (1 - far) + 20 * far; // on a phone the head is there
    inset = far * w * (phone.matches ? 0.06 : 0.11);
    stage.style.setProperty("--fold", far);
    stage.style.setProperty("--inset", inset + "px");
    for (const p of peaks) {
      p.x = inset + p.at * (w - 2 * inset);
      p.h = (0.16 + 0.84 * Math.log(Math.max(4, p.commits) / 4) / Math.log(most / 4)) * (h - roof - sky);
      p.half = (w - 2 * inset) / places * 0.8 + p.h * 0.5;
      trace(p);
    }
    fillCells();
  }

  // The page moves under the sun and, until the range stops, the mountains fold. Who is on them goes with them
  function scroll() {
    const last = top, { x, h } = chosen, along = (hiker.x - inset) / (view.w - 2 * inset);
    if (land.getBoundingClientRect().top === last) return;
    const before = roof;
    fold();
    if (finger && pointer) pointer.y += top - last; // no one holds it there
    if (roof !== before) {
      hiker.x = inset + along * (view.w - 2 * inset);
      hiker.y = ground(hiker.x);
      if (place && idea) {
        place.x += chosen.x - x;
        place.y += h - chosen.h;
        if (place.y < -top) place = findPlace(face.getBoundingClientRect(), land.getBoundingClientRect());
      }
    }
    redraw();
  }

  const shown = p => !p.card.hidden;
  const depth = (which = shown) => peaks.filter(which).sort((a, b) => b.h - a.h); // the highest are the farthest

  function fillCells() {
    const { size, cols, rows, owner, left, low, sky } = cells, { h } = view;
    owner.fill(-1);
    sky.fill(h);
    for (const p of [...depth(p => !shown(p)), ...depth()]) {
      const k = shown(p) ? peaks.indexOf(p) : -1;
      for (let c = Math.max(0, Math.floor((p.x - p.half) / size)); c < Math.min(cols, (p.x + p.half) / size); c++) {
        const x = (c + 0.5) * size, top = h - height(p, x), wave = ripple(p, x);
        sky[c] = Math.min(sky[c], top);
        for (let r = Math.max(0, Math.ceil(top / size)); r < rows; r++) {
          const i = r * cols + c, y = (r + 0.5) * size, down = y + wave - (h - p.h);
          owner[i] = k;
          left[i] = x < p.x + down * (0.12 * Math.sin(p.seed * 2.3) + 0.09 * Math.sin(down * 0.13 + p.seed)) + 1.5 * wave ? 1 : 0;
          low[i] = down / p.h;
        }
      }
    }
  }

  const rgb = colour => [1, 3, 5].map(i => parseInt(colour.slice(i, i + 2), 16));

  function drawRange() {
    const { ctx, w, h } = view, { size, cols, rows, owner, left, low, sheet } = cells;
    const box = land.getBoundingClientRect(), sun = sunPlace(), x = sun.x - box.left, y = sun.y - box.top;
    const mouse = held && !finger;
    ctx.clearRect(0, 0, w, h);
    drawSun(ctx, x, mouse ? Math.max(y, roof + SUN) : y); // under the pointer it is whole, up to the edge
    if (light) { // it goes behind the head
      const head = face.getBoundingClientRect();
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.translate(head.left - box.left, head.top - box.top);
      ctx.scale(head.width / 460, head.width / 460);
      const { a, b, c, d, e, f } = pose();
      ctx.transform(a, b, c, d, e, f);
      ctx.drawImage(picture, 0, 0, 460, 460);
      ctx.restore();
    }

    for (const p of depth(p => !shown(p))) outline(ctx, p, C.border);
    for (const p of depth()) {
      outline(ctx, p, p === chosen ? C.red : C.ink);
      if (p.cross) drawCross(ctx, p); // what is nearer hides it
    }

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
      d.set(owner[i] === k && low[i] <= painted ? red : dots, 4 * i);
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

    if (printed === 1) drawSummit(ctx);
    if (mouse && peaks.some(p => height(p, x) > h - y)) drawLaser(ctx, x, y);
  }

  // Where the pointer is, when the sun is out of sight
  function drawLaser(ctx, x, y) {
    for (const [r, colour] of [[7.5, C.bg], [3.5, C.red]]) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 2 * Math.PI);
      ctx.fillStyle = colour;
      ctx.fill();
    }
  }

  const CROSS = ["..#..", "..#..", "#####", "..#..", "..#..", "..#..", "..#.."];
  function drawCross(ctx, p) {
    if (p.x > printed * view.w) return;
    const { size } = cells, rows = p === chosen ? CROSS.map(row => row.replaceAll("#", "r")) : CROSS;
    sprite(ctx, rows, Math.round(p.x / size) - 2, Math.round((view.h - height(p, p.x)) / size), size, false);
  }

  // A red triangle, until the hiker brings the flag. Where there is a cross, it is the cross that turns red
  function drawSummit(ctx) {
    const { x } = chosen, top = view.h - height(chosen, x);
    if (hiker.flag !== chosen && !chosen.cross) {
      ctx.fillStyle = C.red;
      ctx.beginPath();
      ctx.moveTo(x, top - 9);
      ctx.lineTo(x + 4.5, top - 1);
      ctx.lineTo(x - 4.5, top - 1);
      ctx.fill();
    }
    drawHiker(ctx, Math.round(top / cells.size));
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
  const SUN = 9;
  function drawSun(ctx, x, y) {
    const r = SUN;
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

  /* ---- The hiker ---- */

  // One letter for each dot: r is red, o an eye
  const CAP = ["...####....", "..######...", "..#########"]; // the visor goes beyond the nose
  const HEAD = ["..###o#o#", "..######."];
  const CROWN = "..######.", WIDE = 9; // the body, in dots
  const CLIMB = [["##.###...", "######...", "##.###...", "..#...#..", ".##...##."], ["##.###...", "######...", "##.###...", "...#.#...", "...#.##.."]];
  const CHEER = [".#.###.#.", ".#######.", "...###...", "...#.#...", "..##.##.."];
  const FLAGS = [["#rrr..", "#rrrrr", "#rrrr.", "#.....", "#.....", "#.....", "#.....", "#.....", "#....."], ["#rr.r.", "#rrrrr", "#.rrr.", "#.....", "#.....", "#.....", "#.....", "#.....", "#....."]];

  function sprite(ctx, rows, x, y, size, mirrored, edges = [0], wide = rows[0].length) {
    const dots = rows.flatMap((row, j) => [...row].map((dot, i) => [dot, x + (mirrored ? wide - 1 - i : i), y - rows.length + j]));
    for (const edge of edges) for (const [dot, c, r] of dots) {
      if (dot === ".") continue;
      ctx.fillStyle = edge || dot === "o" ? C.bg : dot === "r" ? C.red : C.ink;
      ctx.fillRect((c - edge) * size, (r - edge) * size, (1 + 2 * edge) * size, (1 + 2 * edge) * size);
    }
  }

  function drawHiker(ctx, summit) {
    const { size } = cells, now = performance.now(), c = Math.round(hiker.x / size);
    if (hiker.flag === chosen && !chosen.cross) { // it waves away from the hiker, and has a clear edge
      const away = hiker.side > 0, wave = hiker.glad > now ? Math.floor(now / 160) % 2 : 0;
      sprite(ctx, FLAGS[wave], Math.round(chosen.x / size) - (away ? 5 : 0), summit, size, away, [1, 0]);
    }
    const y = Math.round((hiker.y - hiker.jump) / size);
    const glad = hiker.glad > now, step = hiker.going ? Math.floor(hiker.x / (3 * size)) & 1 : 1;
    const body = [...HEAD, ...(glad ? CHEER : CLIMB[step])], x = clamp(c - 4, 0, cells.cols - WIDE);
    const off = glad ? 2 + Math.round(4 * Math.abs(Math.sin(now / 200))) : Math.round(0.7 * hiker.jump / size); // the cap flies off
    if (off > 1) sprite(ctx, CAP, x, y - body.length - off, size, hiker.side > 0, [0], WIDE);
    sprite(ctx, off > 1 ? [CROWN, ...body] : [...CAP, ...body], x, y, size, hiker.side > 0, [0], WIDE);
  }

  // Already on the summit
  function settle() {
    hiker = { x: chosen.x - 6 * cells.size, side: -1, flag: chosen, glad: 0, going: false, jump: 0 };
    hiker.y = ground(hiker.x);
  }

  // The path is the skyline, and comes down on the chosen mountain when there is a higher one behind
  function ground(x) {
    const near = clamp((50 - Math.abs(x - chosen.x)) / 30, 0, 1), sky = cells.sky[clamp(Math.round(x / cells.size), 0, cells.cols - 1)];
    return sky + near * (view.h - height(chosen, x) - sky);
  }

  // Towards the summit but, while it is being hit, only until a little further down. Says if there is still something to draw
  function hike(now, dt, hit) {
    const near = (hit ? 14 : 6) * cells.size, goal = clamp(chosen.x + hiker.side * near, 3 * cells.size, view.w - 3 * cells.size);
    if (Math.abs(hiker.x - chosen.x) > 14 * cells.size) hiker.side = hiker.x < chosen.x ? -1 : 1;
    const far = goal - hiker.x, step = clamp(Math.abs(far) * 0.5, 45, 230) * dt / 1000;
    hiker.going = Math.abs(far) > 1;
    hiker.x = hiker.going ? hiker.x + Math.sign(far) * Math.min(step, Math.abs(far)) : goal;
    const fall = ground(hiker.x) - hiker.y, landed = Math.abs(fall) < 0.3;
    hiker.y += landed ? fall : fall * (1 - Math.exp(-dt / 60));
    if (!hiker.going && !hit && hiker.flag !== chosen) {
      hiker.flag = chosen;
      hiker.glad = now + TIME.cheer;
    }
    const scared = shaking > 0.3 && Math.abs(hiker.x - chosen.x) < 0.6 * chosen.half;
    hiker.jump = scared ? 7 * cells.size * Math.abs(Math.sin(now / 110)) * shaking * 0.5 : 0;
    return hiker.going || !landed || scared || hiker.glad > now || hiker.flag !== chosen;
  }

  /* ---- The project under the pointer ---- */

  const number = n => n < 50 ? n : Math.floor(n / 10) * 10 + "+"; // the large ones keep growing
  function read() {
    const [name, facts] = reading.children;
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
    painted = calm.matches ? 1 : 0;
    shaking = idea = 0;
    if (calm.matches) settle();
    read();
    redraw();
    shoot(TIME.burst[held ? 1 : 0]);
  }

  const nearest = x => peaks.filter(shown).reduce((a, b) => !a || Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a, null);
  // There is no pointer that stays there
  function stareAt(p) {
    choose(p);
    chosen.card.classList.add("lit");
    stare = performance.now() + TIME.stare;
    shoot(TIME.burst[1]);
  }
  const pick = e => {
    held = true;
    choose(nearest(e.clientX - land.getBoundingClientRect().left));
    chosen.card.classList.add("lit");
    wake();
  };
  addEventListener("pointerdown", e => { finger = e.pointerType === "touch"; }, true);
  land.addEventListener("pointerdown", e => {
    moveSun(e); // a tap does not move the pointer
    pick(e);
    if (finger) stareAt(chosen);
  });
  land.addEventListener("pointermove", e => {
    pick(e);
    const { left, right, bottom } = face.getBoundingClientRect(); // the head covers the sun: there, the usual pointer
    land.style.cursor = e.clientX > left && e.clientX < right && e.clientY < bottom ? "pointer" : "";
  });
  land.addEventListener("pointerleave", () => {
    held = false;
    redraw();
    if (!finger) {
      chosen.card.classList.remove("lit");
      until = Math.min(until, performance.now() + 400);
    }
    wake();
  });
  land.addEventListener("click", () => {
    if (!finger) reading.click(); // a finger chooses; the line under the range opens
  });
  about.addEventListener("click", () => reading.click());
  for (const p of peaks) {
    p.card.addEventListener("pointerenter", e => {
      if (e.pointerType !== "touch") choose(p); // a finger may be there only to scroll
    });
    p.card.addEventListener("click", () => {
      if (finger) stareAt(p);
    });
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
  const LENSES = new Path2D(
    "M256 174C266 179 265 185 267 200C270 216 281 233 300 237C311 238 321 231 326 211C329 200 320 188 305 177C290 168 270 169 256 174Z" +
    "M342 217C355 207 370 209 379 223C385 233 388 241 391 241C383 252 375 262 368 266L350 262L356 240Z");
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

  // The head as a ball in front of the sun: how light the point u, v of the picture is, or -1 outside the head, when it is
  // drawn at the point s, t
  function shine() {
    const box = face.getBoundingClientRect(), size = box.width, sun = sunPlace();
    const x = (sun.x - box.left - size / 2) / size, y = (sun.y - box.top - size / 2) / size, z = 0.7;
    const far = Math.hypot(x, y, z);
    return (u, v, s, t) => {
      if (u < 0 || v < 0 || u >= N || v >= N) return -1;
      const a = (s / N - 0.47) / 0.42, b = (t / N - 0.53) / 0.46, c = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      const sunny = Math.max(0, (a * x + b * y + c * z) / far), i = Math.floor(v) * N + Math.floor(u);
      if (!inside[i]) return -1;
      if (hair[i]) return C.dark ? Math.max(0, 1.6 * light[i] - 0.08) : 0; // black, at night with some light on the strands
      return C.dark ? Math.max(0, light[i] * (0.48 + 0.66 * sunny) + 0.17 * sunny - 0.36) : clamp(light[i] * (0.66 + 0.5 * sunny), 0, 1);
    };
  }

  function drawPortrait() {
    if (!light || face.getBoundingClientRect().bottom < 0) return;
    const { ctx, w } = fit(face), at = shine(), front = printed * 1.4, now = pose(), back = now.inverse();
    ctx.fillStyle = C.dots;
    ctx.strokeStyle = C.ink;
    const size = dotSize(), n = Math.floor(w / size), k = N / n;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const s = (c + 0.5) * k, t = (r + 0.5) * k; // on the page, and in the picture before it turned
      const u = back.a * s + back.c * t + back.e / 2, v = back.b * s + back.d * t + back.f / 2;
      const shade = at(u, v, s, t);
      if (shade < 0) continue;
      const black = !C.dark && hair[Math.floor(v) * N + Math.floor(u)];
      if (lines && !black) continue;
      const tone = (black ? 1 : C.dark ? shade : 0.88 * (1 - shade)) * Math.min(1, (front - c / n) / 0.4);
      if (tone > order(c, r)) ctx.fillRect(c * size, r * size, size, size);
    }
    if (lines) {
      const step = 2, n = N / step;
      const field = Float32Array.from({ length: n * n }, (_, i) => {
        const u = (i % n) * step, v = Math.floor(i / n) * step;
        const s = now.a * u + now.c * v + now.e / 2, t = now.b * u + now.d * v + now.f / 2;
        return hair[v * N + u] ? 0 : at(u, v, s, t);
      });
      for (const level of [0.28, 0.44, 0.6, 0.76]) drawPath(ctx, contour(field, n, level), w / n, 0.7);
    }
    if (printed === 1 && !C.dark) { // no gaps between the dots of the hair and its outline
      wig.fillStyle = C.ink;
      wig.fillRect(0, 0, 460, 460);
      ctx.save();
      ctx.scale(w / 460, w / 460);
      ctx.transform(now.a, now.b, now.c, now.d, now.e, now.f);
      ctx.drawImage(wig.canvas, 0, 0, 460, 460);
      ctx.restore();
    }
    drawPath(ctx, edge, w / N, OUTLINE);
    const fine = phone.matches ? 0.75 : 1; // the head is smaller there
    drawPath(ctx, FEATURES, w / 460, OUTLINE * fine);
    if (reach > 0 || shut) { // red when it shoots, behind the eyelids when it blinks
      ctx.save();
      ctx.scale(w / 460, w / 460);
      ctx.transform(now.a, now.b, now.c, now.d, now.e, now.f);
      ctx.fillStyle = reach > 0 ? C.red : C.dark ? C.bg : C.ink;
      ctx.clip(LENSES);
      const low = reach > 0 ? 110 : 75 * shut;
      ctx.beginPath();
      for (const [x, y] of [[240, 100], [400, 100], [400, 203], [240, 152]]) ctx.lineTo(x, y > 100 ? y + low : y);
      ctx.fill();
      ctx.restore();
    }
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
    const turnedPath = new Path2D(), k = scale * 460 / face.clientWidth; // of the picture of 460 × 460
    turnedPath.addPath(path, new DOMMatrix().scaleSelf(face.clientWidth / 460).multiplySelf(pose()).scaleSelf(k));
    ctx.lineWidth = width;
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.stroke(turnedPath);
    ctx.restore();
  }

  // The wave above the head, as in the original picture: it never stops, and it is as high as the mountain that is being
  // looked at
  const thought = portrait.querySelector("path");
  let tall = 0.35, seen = true, thinking = false;
  function think(now) {
    const aim = reach > 0 ? 0 : 0.35 + 0.9 * chosen.h / view.h, points = []; // the thought leaves through the glasses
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

  // A whole turn, and it comes back in the other drawing
  portrait.addEventListener("click", () => {
    if (calm.matches || edgeOn) lines = !lines;
    if (calm.matches) return redraw();
    spins++;
    edgeOn = (Math.floor(angle / Math.PI + 0.5) + 0.5) * Math.PI;
    wake();
  });

  /* ---- The head turns and shoots ---- */

  // The head is a sheet of paper: it turns around its height and tilts towards what it looks at. In the coordinates of the
  // picture, 460 × 460
  function pose() {
    const side = Math.cos(angle), thin = Math.abs(side) < 0.03 ? 0.03 : side;
    return new DOMMatrix().translateSelf(228, 250).rotateSelf(tilt * side).scaleSelf(thin, 1).translateSelf(-228, -250);
  }

  // A burst for each mountain and then, while it goes on looking at it, others now and then. Between two of them it may blink
  function shoot(time) {
    const pause = between(TIME.pause);
    until = performance.now() + time;
    next = until + pause;
    blinks = Math.random() < 0.75 ? until + pause * (0.35 + 0.25 * Math.random()) : Infinity;
    wake();
  }

  // How far down the eyelids are: quickly closed, slowly open
  const lids = t => t < 0 || t > 360 ? 0 : t < 100 ? t / 100 : t < 160 ? 1 : (360 - t) / 200;

  function wake() {
    if (living || calm.matches) return;
    living = true;
    before = performance.now();
    requestAnimationFrame(live);
  }

  // Everything that moves goes on by dt, and is drawn if something is different. It stops when nothing is
  function live(now) {
    const dt = clamp(now - before, 1, 50), staring = held || now < stare, blink = lids(now - blinks);
    before = now;
    if (staring && now > next) shoot(between(TIME.burst));
    const shooting = now < until && printed === 1, looking = staring || now < until + 350;
    const head = face.getBoundingClientRect(), box = land.getBoundingClientRect();
    const goal = { x: chosen.x, y: view.h - chosen.h }; // on the range

    const still = turnHead(dt, looking, goal, head, box);
    const hit = sendWave(dt, shooting, goal);
    if (hit || !shooting) painted = Math.min(1, painted + dt / TIME.paint);
    shaking = hit ? Math.min(1, shaking + dt / 200) : shaking < 0.03 ? 0 : shaking * Math.exp(-dt / 320);
    shake(shaking, now);
    const hiking = hike(now, dt, hit);
    if (hit && !idea) {
      place = findPlace(head, box);
      began = now;
    }
    if (hit) idea = Math.min(1, idea + dt / TIME.think);
    if (!looking) idea = Math.max(0, idea - dt / TIME.forget);

    const busy = shooting || !still || reach > 0 || painted < 1 || shaking > 0 || idea > 0 || hiking || sparks.length > 0;
    if (busy || moving || stale || blink !== shut) {
      shut = blink;
      drawRange();
      drawPortrait();
      drawAir(now, head, box);
    }
    moving = busy; // once more, for the last state
    stale = false;
    living = busy || moving || looking || shut > 0;
    if (living) requestAnimationFrame(live);
  }

  const ease = (dt, ms) => 1 - Math.exp(-dt / ms);

  // Towards the mountain, or back to where it was. Says if it is there
  function turnHead(dt, looking, goal, head, box) {
    const k = head.width / 460, dx = goal.x - (head.left - box.left + 228 * k), dy = goal.y - (head.top - box.top + 215 * k);
    if (!looking) left = false;
    else if (Math.abs(dx) > 0.12 * head.width) left = dx < 0;
    const turn = facing(), lean = looking ? clamp(Math.atan2(dy, Math.abs(dx)) * 45, -12, 38) : 0;
    angle += (turn - angle) * ease(dt, 75);
    tilt += (lean - tilt) * ease(dt, 90);
    if (edgeOn && angle >= edgeOn) {
      lines = !lines;
      edgeOn = 0;
    }
    const still = Math.abs(turn - angle) < 0.01 && Math.abs(lean - tilt) < 0.2;
    if (still) angle = turn, tilt = lean;
    return still;
  }
  const facing = () => (2 * spins + (left ? 1 : 0)) * Math.PI;

  // It leaves when the head is almost there, then follows from one summit to the next. Says if it hits
  function sendWave(dt, shooting, goal) {
    if (reach === 0) target = goal;
    if (shooting && Math.abs(facing() - angle) < 0.5) reach = Math.min(1, reach + dt / TIME.reach);
    if (!shooting) reach = Math.max(0, reach - dt / TIME.back);
    target = { x: target.x + (goal.x - target.x) * ease(dt, 45), y: target.y + (goal.y - target.y) * ease(dt, 45) };
    const hit = reach === 1 && Math.hypot(goal.x - target.x, goal.y - target.y) < 8;
    if (hit) for (let n = dt / 24 + Math.random(); n >= 1; n--) {
      sparks.push({ x: goal.x, y: goal.y, vx: (Math.random() - 0.5) * 0.22, vy: -0.05 - Math.random() * 0.13, age: 0 });
    }
    sparks = sparks.filter(s => (s.age += dt) < 520);
    for (const s of sparks) {
      s.vy += 0.0005 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    }
    return hit;
  }

  /* ---- The thought ---- */

  // Where there is more sky near the summit, over it or beside it: under the text and the head, over the mountains
  function findPlace(head, box) {
    const { size, cols, sky } = cells, busy = [{ left: head.left + 0.06 * head.width, right: head.right - 0.06 * head.width, bottom: head.top + 0.97 * head.height }];
    for (const text of document.querySelectorAll(".masthead h1, .bio, .meta-links a")) {
      const words = document.createRange();
      words.selectNodeContents(text);
      busy.push(...words.getClientRects());
    }
    const most = phone.matches ? 64 : 84, flag = view.h - chosen.h - 11 * size;
    let best = null;
    for (let shift = 0; shift <= 170; shift += 10) for (const side of [-1, 1]) for (let high = most; high >= 36; high -= 8) for (const down of [0, 20, 40]) {
      const wide = 1.7 * high, x = chosen.x + side * shift - wide / 2, floor = flag + down, y = floor - high;
      if (x < 0 || x + wide > view.w || y < -box.top || down && shift < wide / 2 + 8 * size) continue;
      if (busy.some(b => b.left - box.left < x + wide + 4 && b.right - box.left > x - 4 && b.bottom - box.top > y - 4)) continue;
      let hidden = 0;
      for (let c = Math.floor(x / size); c < (x + wide) / size; c++) hidden += clamp((floor - sky[Math.min(c, cols - 1)]) / high, 0, 1) * size / wide;
      const worth = high * (1 - 1.2 * hidden) - 0.22 * shift;
      if (!best || worth > best.worth) best = { worth, x, y, rows: Math.floor(high / size), cols: Math.floor(wide / size) };
    }
    return best;
  }

  const paper = document.createElement("canvas"), pen = paper.getContext("2d", { willReadFrequently: true });
  function drawThought(ctx, now) {
    if (!place) return;
    const { rows, cols } = place, { size, sky } = cells, dot = 2 / rows, x = Math.round(place.x / size), y = Math.round(place.y / size);
    paper.width = cols;
    paper.height = rows;
    pen.setTransform(rows / 2, 0, 0, -rows / 2, cols / 2, rows / 2);
    pen.lineWidth = 1.3 * dot;
    pen.lineCap = pen.lineJoin = "round";
    chosen.thought(pen, (now - began) / 1000, dot);
    const ink = pen.getImageData(0, 0, cols, rows).data;
    ctx.fillStyle = C.dots;
    for (let r = 0, i = 3; r < rows; r++) for (let c = 0; c < cols; c++, i += 4) {
      // It is built from the mountain upwards, and stays behind the others
      if (ink[i] / 222 * clamp((1.4 * idea - 1 + r / rows) / 0.4, 0, 1) <= order(c, r)) continue;
      if ((y + r + 1) * size < sky[clamp(x + c, 0, sky.length - 1)]) ctx.fillRect((x + c) * size, (y + r) * size, size, size);
    }
  }

  /* ---- What is in the air: the thought, the wave, the sparks ---- */

  function drawAir(now, head, box) {
    air.hidden = !reach && !sparks.length && !idea;
    if (air.hidden) return;
    const headVisible = head.bottom > 0;
    const up = headVisible ? Math.max(0, box.top - head.top) : 0, size = dotSize();
    air.style.top = -up + "px";
    air.style.height = up + view.h + "px";
    const { ctx } = fit(air);
    ctx.translate(0, up); // from here on, as on the range
    if (idea) drawThought(ctx, now);
    if (reach && headVisible) drawWave(ctx, now, head, box);
    ctx.fillStyle = C.red;
    for (const s of sparks) ctx.fillRect(Math.round(s.x / size) * size, Math.round(s.y / size) * size, size, size);
  }

  // One from each lens
  function drawWave(ctx, now, head, box) {
    const k = head.width / 460, m = pose(), loud = (phone.matches ? 2.5 : 3.5) + 4 * chosen.h / view.h;
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 1.75;
    ctx.lineJoin = ctx.lineCap = "round";
    for (const [ex, ey, phase] of [[297, 204, 0], [366, 238, Math.PI]]) {
      const x = head.left - box.left + k * (m.a * ex + m.c * ey + m.e), y = head.top - box.top + k * (m.b * ex + m.d * ey + m.f);
      const wx = target.x - x, wy = target.y - y, far = Math.hypot(wx, wy) || 1;
      ctx.beginPath();
      for (let s = 0; s <= far * reach; s += 1.5) {
        const wave = loud * Math.min(1, s / 25, (far - s) / 25) * Math.sin(s / 4.2 - now / 45 + phase);
        ctx.lineTo(x + (wx * s - wy * wave) / far, y + (wy * s + wx * wave) / far);
      }
      ctx.stroke();
    }
  }

  /* ---- When to draw ---- */

  let waiting = false;
  function redraw() {
    stale = true;
    if (waiting || living) return;
    waiting = true;
    requestAnimationFrame(() => {
      waiting = stale = false;
      drawRange();
      drawPortrait();
      if (calm.matches) think(0);
    });
  }

  // From left to right, as the plots of the other sites
  function print() {
    const start = performance.now();
    const next = now => {
      printed = calm.matches ? 1 : clamp((now - start) / Dots.TOP, 0, 1);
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
      turned = calm.matches || !cells.before ? 1 : clamp((now - start) / TIME.topic, 0, 1);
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
    if (!shown(chosen)) {
      chosen.card.classList.remove("lit");
      chosen = depth()[0];
      idea = 0;
      shoot(TIME.burst[0]);
    }
    fillCells();
    read();
    turn();
  });
  addEventListener("scroll", scroll, { passive: true });
  new ResizeObserver(() => {
    if (view.w === land.clientWidth && view.h === land.clientHeight) return;
    shapeRange();
    drawRange(); // now: a new size empties the canvas
    redraw();
  }).observe(land);

  readColours();
  shapeRange();
  read();
  print();
})();
