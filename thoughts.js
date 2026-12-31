// What the head thinks of a project while it shoots at its mountain: hero.js draws it in dots, in the sky.
//
//   Each drawing takes a pen (a canvas context), the seconds since it began and the side of a dot. Its place is 3.4 wide
//   and 2 high, with 0, 0 in the middle and y upwards. A card chooses one with data-thought="…"; without it, the card gets
//   the one of its topic: see TOPIC_THOUGHTS

const TAU = 2 * Math.PI;

function pline(pen, points) {
  pen.beginPath();
  for (const [x, y] of points) pen.lineTo(x, y);
  pen.stroke();
}

function pcircle(pen, x, y, r, full) {
  pen.beginPath();
  pen.arc(x, y, r, 0, TAU);
  if (full) pen.fill();
  else pen.stroke();
}

// The points of y = f(x)
const graph = (f, from = -1.65, to = 1.65) => Array.from({ length: 111 }, (_, i) => from + (to - from) * i / 110).map(x => [x, f(x)]);

const THOUGHTS = {
  // A parabola and its tangent
  plot(pen, t) {
    const f = x => 0.75 * x * x - 0.6, a = 1.1 * Math.sin(t);
    pline(pen, [[-1.6, -0.75], [1.6, -0.75]]);
    pline(pen, [[-1.2, -0.95], [-1.2, 0.95]]);
    pline(pen, graph(f, -1.45, 1.45));
    pline(pen, [-0.6, 0.6].map(d => [a + d, f(a) + 1.5 * a * d]));
    pcircle(pen, a, f(a), 0.11, true);
  },

  // From one lab to the next: a ship around its planet, a pendulum, two carts that collide
  labs(pen, t) {
    const now = 1.6 * t, lab = Math.floor(t / 2.4) % 3;
    if (lab === 0) {
      const at = s => {
        let e = s; // Kepler: the ship is faster near the planet
        for (let i = 0; i < 6; i++) e = s + 0.6 * Math.sin(e);
        return [1.35 * Math.cos(e) + 0.1, 0.85 * Math.sin(e)];
      };
      pcircle(pen, 0.91, 0, 0.24, true);
      pcircle(pen, ...at(1.5 * now), 0.13, true);
      pen.lineWidth *= 0.6;
      pline(pen, Array.from({ length: 91 }, (_, i) => at(i * TAU / 90)));
    } else if (lab === 1) {
      const a = 0.85 * Math.cos(2 * now), x = 1.45 * Math.sin(a), y = 0.88 - 1.45 * Math.cos(a);
      pline(pen, [[-0.5, 0.92], [0.5, 0.92]]);
      pline(pen, [[0, 0.88], [x, y]]);
      pcircle(pen, x, y, 0.19, true);
    } else {
      const apart = 0.3 + 0.85 * Math.abs(Math.cos(now));
      pline(pen, [[-1.65, -0.6], [1.65, -0.6]]);
      for (const side of [-1, 1]) {
        const x = side * apart;
        pen.fillRect(x - 0.28, -0.35, 0.56, side < 0 ? 0.6 : 0.35);
        for (const wheel of [-0.16, 0.16]) pcircle(pen, x + wheel, -0.45, 0.09, true);
      }
    }
  },

  // Eight circles that draw a heart
  epicycles(pen, t) {
    const terms = [[-1, 12.5], [-3, -3], [2, -2.5], [-2, -2.5], [3, 1], [1, 0.5], [4, -0.5], [-4, -0.5]], k = 0.055;
    const tip = (a, each) => terms.reduce(([x, y], [n, c]) => {
      const to = [x - k * c * Math.sin(n * a), y + k * c * Math.cos(n * a)];
      if (each) each(x, y, Math.abs(k * c), to);
      return to;
    }, [0, 0.12]);
    const now = 1.3 * t;
    pline(pen, Array.from({ length: 90 }, (_, i) => tip(now - Math.min(now, TAU) * i / 89)));
    pen.lineWidth *= 0.6;
    tip(now, (x, y, r, to) => {
      if (r > 0.1) pcircle(pen, x, y, r);
      pline(pen, [[x, y], to]);
    });
  },

  // The sums of the series of the exponential, on the way to a point of the circle
  taylor(pen, t) {
    const a = 2.4 - 1.6 * Math.cos(0.8 * t), points = [[0, 0]];
    let x = 1, y = 0;
    for (let n = 1; n < 14; n++) {
      const [px, py] = points.at(-1);
      points.push([px + x, py + y]);
      [x, y] = [-y * a / n, x * a / n];
    }
    const k = 0.5, c = ([u, v]) => [k * u, k * v - 0.25];
    pcircle(pen, 0, -0.25, k);
    pline(pen, points.map(c));
    pcircle(pen, ...c(points.at(-1)), 0.1, true);
  },

  // Harmonics that add up to a square wave
  harmonics(pen, t) {
    const n = 1 + Math.floor(1.4 * t) % 7;
    pline(pen, graph(x => {
      let y = 0;
      for (let k = 1; k <= 2 * n; k += 2) y += Math.sin(k * (4 * x - 1.2 * t)) / k;
      return 0.8 * y;
    }));
  },

  // A wave packet
  packet(pen, t) {
    const around = x => 0.95 * Math.exp(-2.2 * x * x);
    pline(pen, graph(x => around(x) * Math.cos(13 * x - 5 * t)));
    pen.lineWidth *= 0.5;
    pline(pen, graph(around));
    pline(pen, graph(x => -around(x)));
  },

  // A charge that goes up and down, and its waves
  charge(pen, t) {
    pcircle(pen, 0, 0.2 * Math.sin(5 * t), 0.13, true);
    for (let k = 0; k < 4; k++) {
      const r = 1.7 * ((0.45 * t + k / 4) % 1), y = 0.2 * Math.sin(5 * t - 5 * r);
      for (const side of [0, Math.PI]) {
        pen.beginPath();
        pen.arc(0, y, r, side - 0.9, side + 0.9);
        pen.stroke();
      }
    }
  },

  // A ball that bounces
  ball(pen, t) {
    const at = s => [-1.5 + 3 * (s % 3) / 3, -0.7 + (0.45 + 1.05 * (1 - (s % 3) / 3)) * 4 * (s % 1) * (1 - s % 1)], now = 0.9 * t;
    pline(pen, [[-1.65, -0.87], [1.65, -0.87]]);
    pcircle(pen, ...at(now), 0.16, true);
    for (let s = Math.floor(now / 3) * 3; s < now; s += 0.1) pcircle(pen, ...at(s), 0.035, true);
  },

  // A point that is thrown up and down, glides to a stop, and leaves its y-t graph behind
  inertia(pen, t) {
    const stops = [-0.6, 0.65, 0.1, 0.8, -0.35, -0.7, 0.4], y = s => {
      const n = Math.floor(s), from = stops[(n + 6) % 7];
      return from + (stops[n % 7] - from) * (1 - Math.exp(-5 * (s - n)));
    };
    const now = 1.1 * t + 7;
    pline(pen, [[-1.5, 0.92], [-1.5, -0.9], [1.6, -0.9]]);
    pline(pen, Array.from({ length: 141 }, (_, i) => [-1.45 + 2.6 * i / 140, y(now - 2.6 * (1 - i / 140))]));
    pcircle(pen, 1.15, y(now), 0.17, true);
  },

  clock(pen, t) {
    pcircle(pen, 0, -0.12, 0.78);
    pline(pen, [[0, 0.68], [0, 0.9]]);
    pline(pen, [[-0.16, 0.92], [0.16, 0.92]]);
    for (let i = 0; i < 12; i++) pcircle(pen, 0.63 * Math.cos(i * TAU / 12), -0.12 + 0.63 * Math.sin(i * TAU / 12), 0.035, true);
    pline(pen, [[0, -0.12], [0.55 * Math.sin(2 * t), -0.12 + 0.55 * Math.cos(2 * t)]]);
  },

  julia(pen, t, dot) {
    const cx = 0.76 * Math.cos(0.35 * t + 2.3), cy = 0.76 * Math.sin(0.35 * t + 2.3);
    for (let v = -1; v < 1; v += dot) for (let u = -1.6; u < 1.6; u += dot) {
      let x = u, y = v, n = 0;
      while (x * x + y * y < 4 && n < 26) [x, y, n] = [x * x - y * y + cx, 2 * x * y + cy, n + 1];
      pen.globalAlpha = n < 4 ? 0 : n / 26;
      if (n > 3) pen.fillRect(u, v, dot, dot);
    }
  },

  // The chaos game: always half way to a corner chosen at random
  chaos(pen, t, dot) {
    const corners = [[0, 0.95], [-1.1, -0.9], [1.1, -0.9]];
    let x = 0, y = 0, seed = 7;
    for (let n = 0; n < Math.min(1400, 320 * t); n++) {
      seed = seed * 16807 % 2147483647;
      const [a, b] = corners[seed % 3];
      [x, y] = [(x + a) / 2, (y + b) / 2];
      if (n > 6) pen.fillRect(x, y, dot, dot);
    }
  },

  // Integer points, and a line that looks for them
  lattice(pen, t) {
    const a = 0.35 + 0.3 * Math.sin(0.5 * t), s = 0.32;
    pline(pen, [[-1.65, -1.65 * Math.tan(a)], [1.65, 1.65 * Math.tan(a)]]);
    for (let i = -5; i <= 5; i++) for (let j = -2; j <= 2; j++) {
      const near = Math.abs(j * s * Math.cos(a) - i * s * Math.sin(a)) < 0.05;
      pcircle(pen, i * s, j * s, near ? 0.11 : 0.045, true);
    }
  },

  // Two number lines: x on one, f(x) on the other
  dynagraph(pen, t) {
    const x = 1.2 * Math.sin(t), y = x * x - 0.5;
    for (const h of [-0.6, 0.6]) {
      pline(pen, [[-1.6, h], [1.6, h]]);
      for (let i = -4; i <= 4; i++) pline(pen, [[i * 0.36, h - 0.07], [i * 0.36, h + 0.07]]);
    }
    pline(pen, [[x, -0.6], [y, 0.6]]);
    pcircle(pen, x, -0.6, 0.13, true);
    pcircle(pen, y, 0.6, 0.13, true);
  },

  // Spots that grow by themselves
  spots(pen, t, dot) {
    for (let v = -1; v < 1; v += dot) for (let u = -1.6; u < 1.6; u += dot) {
      const x = 8.5 * u + 0.9 * Math.sin(2.1 * v + 0.5 * t), y = 8.5 * v + 0.9 * Math.sin(1.7 * u - 0.4 * t);
      const f = Math.cos(x) + Math.cos(0.5 * x + 0.87 * y) + Math.cos(0.5 * x - 0.87 * y);
      if (f < 0.2 - 0.6 * Math.sin(0.6 * t)) continue;
      pen.globalAlpha = Math.min(1, 0.4 + f / 3);
      pen.fillRect(u, v, dot, dot);
    }
  },

  keys(pen, t) {
    const tune = [0, 2, 4, 7, 5, 4, 2, 6], played = tune[Math.floor(2.5 * t) % 8];
    for (let i = 0; i < 8; i++) {
      const x = -1.4 + 0.35 * i;
      pen.strokeRect(x, -0.8, 0.35, 1.6);
      if (i === played) pen.fillRect(x, -0.8, 0.35, 0.75);
    }
    for (const i of [1, 2, 4, 5, 6]) pen.fillRect(-1.4 + 0.35 * i - 0.1, -0.1, 0.2, 0.9);
  },

  // A step sequencer
  steps(pen, t) {
    const now = Math.floor(5 * t) % 12;
    for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) {
      const on = (i * (j + 2) + j * j) % 5 === 0, x = -1.56 + 0.26 * i, y = -0.88 + 0.3 * j;
      if (on) pen.fillRect(x, y, 0.19, 0.22);
      else if (i === now) pen.fillRect(x + 0.06, y + 0.07, 0.08, 0.08);
      if (on && i === now) pen.strokeRect(x - 0.04, y - 0.04, 0.27, 0.3);
    }
  },

  // Twelve notes, from fifth to fifth
  fifths(pen, t) {
    const at = i => [0.85 * Math.sin(i * TAU / 12), 0.85 * Math.cos(i * TAU / 12)];
    for (let i = 0; i < 12; i++) pcircle(pen, ...at(i), 0.07, true);
    const far = (2.5 * t) % 15, last = Math.min(12, Math.floor(far)), points = [];
    for (let i = 0; i <= last; i++) points.push(at(7 * i));
    pline(pen, points);
  },

  // A test that gets its marks
  exam(pen, t) {
    pen.strokeRect(-0.7, -0.92, 1.4, 1.84);
    for (let i = 0; i < 4; i++) {
      const y = 0.55 - 0.4 * i;
      pline(pen, [[-0.05, y], [0.5, y]]);
      if ((1.6 * t) % 6 > i + 0.5) pline(pen, [[-0.52, y + 0.02], [-0.4, y - 0.12], [-0.2, y + 0.16]]);
    }
  },

  // Names that disappear
  redact(pen, t) {
    pen.strokeRect(-0.7, -0.92, 1.4, 1.84);
    for (let i = 0; i < 5; i++) {
      const y = 0.62 - 0.32 * i, w = i % 2 ? 0.7 : 1, k = Math.max(0, Math.min(1, (1.3 * t) % 7 - i));
      pline(pen, [[-0.5, y], [-0.5 + w, y]]);
      pen.fillRect(-0.52, y - 0.09, k * (w + 0.04), 0.2);
    }
  },

  // The UFO of SpazioTempo at work
  ufo(pen, t) {
    const x = 0.5 * Math.sin(0.9 * t), y = 0.5 + 0.06 * Math.sin(3 * t), up = (0.35 * t) % 1;
    pen.beginPath();
    pen.ellipse(x, y, 0.62, 0.17, 0, 0, TAU);
    pen.fill();
    pen.beginPath();
    pen.arc(x, y + 0.08, 0.27, 0, Math.PI);
    pen.stroke();
    pline(pen, [[x - 0.25, y - 0.2], [x - 0.6, -0.9]]);
    pline(pen, [[x + 0.25, y - 0.2], [x + 0.6, -0.9]]);
    const cow = -0.8 + 0.9 * up;
    pen.fillRect(x - 0.17, cow, 0.3, 0.16);
    pen.fillRect(x + 0.1, cow + 0.1, 0.13, 0.13);
    for (const leg of [-0.16, 0.06]) pen.fillRect(x + leg, cow - 0.1, 0.06, 0.12);
  },

  // A box, and what jumps out of it
  box(pen, t) {
    pline(pen, [[-0.95, 0], [-0.6, -0.12], [-0.6, -0.92], [0.6, -0.92], [0.6, -0.12], [0.95, 0]]);
    for (let i = 0; i < 4; i++) {
      const s = (0.55 * t + i / 4) % 1, x = (i - 1.5) * 0.55 * (0.3 + s), y = -0.55 + 5.4 * s * (1 - s);
      if (y < -0.1) continue;
      if (i === 0) pcircle(pen, x, y, 0.13, true);
      if (i === 1) pen.strokeRect(x - 0.12, y - 0.12, 0.24, 0.24);
      if (i === 2) pline(pen, [[x - 0.15, y - 0.12], [x + 0.15, y - 0.12], [x, y + 0.15], [x - 0.15, y - 0.12]]);
      if (i === 3) pcircle(pen, x, y, 0.13);
    }
  },
};

const TOPIC_THOUGHTS = { music: "keys", physics: "ball", maths: "plot", school: "exam" };

function thoughtOf(card) {
  const topic = Object.keys(TOPIC_THOUGHTS).find(topic => card.dataset.tags.split(" ").includes(topic));
  return THOUGHTS[card.dataset.thought] || THOUGHTS[TOPIC_THOUGHTS[topic]] || THOUGHTS.box;
}
