// A card like Mintlify's <Card> (same classes, so the same frame and hover),
// with a small animated dot-matrix scene in place of the icon, in the style of
// the Welcome page cover: grey rest dots, lit dots in white or brand green.
// scene: "vibe" | "voice" | "text" | "realtime" | "tts" | "api".
// Scenes are drawn on a grid of dots, u across (0 in the middle) and v down
// (-5 to 5). The rest dots are painted once; each frame only draws the lit
// ones. A card only animates while on screen, at 30 fps, and stands still on
// one frame when the reader asks for reduced motion.
export const ParticleCard = ({ title, href, scene = "vibe", children }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas && canvas.getContext("2d");
    if (!context) return undefined;

    const PITCH = 7;
    const HEIGHT = 84;
    const ROWS = 11;
    const REST_RADIUS = 0.95;
    const STEPS = 12;
    const FRAME_MS = 1000 / 30;
    const TAU = Math.PI * 2;
    // The lit dots end on the platform's brand green (client: --color-brand,
    // #9bc15e, the same in dark and light), not on a paler or darker tint
    // of it (Noam 21/12: "not our brand green"). The neutral lit dots peak
    // at neutralPeak opacity, the green ones at full: a fully opaque white
    // stood out of the grid (piste C, Noam 21/12).
    const PALETTES = {
      dark: { rest: [255, 255, 255], restAlpha: 0.09, neutral: [236, 236, 236], neutralPeak: 0.55, mid: [155, 193, 94], hot: [155, 193, 94] },
      light: { rest: [0, 0, 0], restAlpha: 0.09, neutral: [45, 45, 45], neutralPeak: 0.55, mid: [155, 193, 94], hot: [155, 193, 94] },
    };

    const clamp = (x, low = 0, high = 1) => Math.min(high, Math.max(low, x));
    const smooth = (a, b, x) => {
      const t = clamp((x - a) / (b - a));
      return t * t * (3 - 2 * t);
    };
    // 0 before a, rising to 1 over `rise`, falling back to 0 over `fall` before b.
    const during = (x, a, b, rise, fall) => smooth(a, a + rise, x) * (1 - smooth(b - fall, b, x));
    const ease = (x) => 1 - Math.pow(1 - clamp(x), 3);
    const hash = (x, y) => {
      const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
      return s - Math.floor(s);
    };
    const noise = (x, seed) => {
      const i = Math.floor(x);
      const f = x - i;
      const s = f * f * (3 - 2 * f);
      return hash(i, seed) + (hash(i + 1, seed) - hash(i, seed)) * s;
    };
    // 1 inside the box (half sizes hu, hv), fading to 0 over `soft` dots outside.
    const box = (u, v, cu, cv, hu, hv, soft = 0.6) =>
      1 - smooth(0, soft, Math.max(Math.abs(u - cu) - hu, Math.abs(v - cv) - hv));
    // Grid cells of an axis-aligned polyline, in order.
    const trace = (points) => {
      const cells = [];
      for (let k = 1; k < points.length; k += 1) {
        const [u0, v0] = points[k - 1];
        const [u1, v1] = points[k];
        const steps = Math.max(Math.abs(u1 - u0), Math.abs(v1 - v0));
        for (let s = k === 1 ? 0 : 1; s <= steps; s += 1) {
          cells.push([u0 + Math.sign(u1 - u0) * s, v0 + Math.sign(v1 - v0) * s]);
        }
      }
      return cells;
    };
    const key = (u, v) => `${u},${v}`;

    // Each scene: prepare(dots, columns) annotates the dots once per layout
    // (dot.idle: never lit) and gets the u of each column; frame(t) works out
    // what is shared by the whole frame; shade(dot, px) sets px.i (how lit,
    // 0-1) and px.g (how green, 0-1).
    const SCENES = {
      // PearlVibe: the builder. Sparks gather and a flow builds itself, node
      // by node and link by link, then a test pulse runs through it.
      vibe: {
        period: 7,
        still: 3.2,
        prepare(dots) {
          const nodes = [
            { u: -18, v: 0, at: 0.2, d: 0 },
            { u: -6, v: 0, at: 1.0, d: 12 },
            { u: 6, v: -3, at: 1.9, d: 27 },
            { u: 6, v: 3, at: 1.9, d: 27 },
            { u: 18, v: 0, at: 2.8, d: 42 },
          ];
          const links = [
            { at: 0.6, d0: 3, cells: trace([[-15, 0], [-9, 0]]) },
            { at: 1.4, d0: 15, cells: trace([[-3, 0], [0, 0], [0, -3], [3, -3]]) },
            { at: 1.4, d0: 15, cells: trace([[-3, 0], [0, 0], [0, 3], [3, 3]]) },
            { at: 2.3, d0: 30, cells: trace([[9, -3], [12, -3], [12, 0], [15, 0]]) },
            { at: 2.3, d0: 30, cells: trace([[9, 3], [12, 3], [12, 0], [15, 0]]) },
          ];
          const onLink = new Map();
          links.forEach((link, index) =>
            link.cells.forEach(([u, v], i) => {
              if (!onLink.has(key(u, v))) onLink.set(key(u, v), { index, i, n: link.cells.length, d: link.d0 + i });
            }),
          );
          for (const dot of dots) {
            dot.node = nodes.findIndex((n) => Math.abs(dot.u - n.u) <= 2 && Math.abs(dot.v - n.v) <= 1);
            dot.ring = nodes.findIndex((n) => {
              const e = Math.max(Math.abs(dot.u - n.u) - 2, Math.abs(dot.v - n.v) - 1);
              return e >= 1 && e <= 3;
            });
            dot.link = onLink.get(key(dot.u, dot.v)) || null;
            dot.d = dot.node >= 0 ? nodes[dot.node].d : dot.link ? dot.link.d : null;
            dot.idle = dot.node < 0 && dot.ring < 0 && !dot.link;
          }
          this.nodes = nodes;
          this.links = links;
        },
        frame(t) {
          const tau = t % this.period;
          this.nodeLevel = this.nodes.map((n) => 0.5 * smooth(n.at, n.at + 0.35, tau));
          this.sparks = this.nodes.map((n) => during(tau, n.at - 0.6, n.at + 0.15, 0.2, 0.15));
          this.flicker = Math.floor(tau * 14);
          this.reach = this.links.map((link) => (tau - link.at) / 0.4);
          this.pulse = tau > 3.3 ? ((tau - 3.3) / 2.2) * 50 - 4 : null;
          this.fade = 1 - smooth(6.0, 6.6, tau);
        },
        shade(dot, px) {
          let i = 0;
          let g = 0;
          if (dot.node >= 0) i = this.nodeLevel[dot.node];
          else if (dot.ring >= 0) {
            const w = this.sparks[dot.ring];
            if (w > 0 && hash(dot.u * 3.1 + this.flicker, dot.v * 1.7) > 0.72) {
              i = 0.85 * w;
              g = 1;
            }
          }
          if (dot.link && this.reach[dot.link.index] * dot.link.n >= dot.link.i) i = Math.max(i, 0.28);
          if (dot.d !== null && this.pulse !== null) {
            const k = Math.exp(-((dot.d - this.pulse) ** 2) / 6);
            if (k > 0.05) {
              i = Math.max(i, 0.35 + 0.65 * k);
              g = Math.max(g, k);
            }
          }
          px.i = i * this.fade;
          px.g = g;
        },
      },

      // Voice agents: a phone conversation. The caller speaks in white waves,
      // then the Pearl answers in green ones.
      voice: {
        period: 6.2,
        still: 1.3,
        prepare(dots) {
          this.speakers = [
            { u: -17, from: 0.2, to: 2.6, rings: [], level: 0 },
            { u: 17, from: 3.2, to: 5.6, rings: [], level: 0 },
          ];
          for (const dot of dots) {
            dot.dist = this.speakers.map((s) => Math.hypot(dot.u - s.u, dot.v));
            // Waves only travel towards the other side.
            dot.behind = this.speakers.map((s) => Math.sign(-s.u) * (dot.u - s.u) < -0.5);
          }
        },
        frame(t) {
          const tau = t % this.period;
          for (const s of this.speakers) {
            const speaking = during(tau, s.from, s.to, 0.2, 0.3);
            s.level = 0.45 + 0.45 * speaking * (0.5 + 0.5 * Math.sin(tau * 14));
            s.rings.length = 0;
            for (let j = 0; j < 7; j += 1) {
              const born = s.from + j * 0.38;
              if (tau < born || born > s.to - 0.1) continue;
              const r = (tau - born) * 9 + 1.5;
              if (r <= 26) s.rings.push(r, 0.9 * (1 - r / 26));
            }
          }
        },
        shade(dot, px) {
          let i = 0;
          let g = 0;
          for (let k = 0; k < 2; k += 1) {
            const s = this.speakers[k];
            const d = dot.dist[k];
            if (d <= 1.3 && s.level > i) {
              i = s.level;
              g = k;
            }
            if (dot.behind[k]) continue;
            for (let r = 0; r < s.rings.length; r += 2) {
              const x = d - s.rings[r];
              if (x > 2.5 || x < -2.5) continue;
              const a = s.rings[r + 1] * Math.exp(-(x * x) / 0.6);
              if (a > i) {
                i = a;
                g = k;
              }
            }
          }
          px.i = i;
          px.g = g;
        },
      },

      // Text agents: a chat. Messages come in on the left, the Pearl types
      // and answers on the right, in green.
      text: {
        period: 2.2,
        still: 0.25,
        prepare(dots) {
          this.bubbles = [];
          for (const dot of dots) dot.idle = Math.abs(dot.u) > 21;
        },
        frame(t) {
          const time = t + 8.8;
          const cycle = Math.floor(time / this.period);
          const tau = time - cycle * this.period;
          const scroll = 3 * ease(tau / 0.5);
          const bubbles = this.bubbles;
          bubbles.length = 0;
          const add = (m, cv, alpha) => {
            const side = m % 2;
            const half = (8 + Math.floor(hash(m, 7.3) * 9)) / 2;
            bubbles.push({ cu: side ? 21 - half : -21 + half, cv, half, level: (side ? 0.5 : 0.4) * alpha, g: side });
          };
          for (let k = 0; k < 4; k += 1) add(cycle - 1 - k, 2.5 - 3 * k - scroll, 1);
          const arriving = smooth(1.2, 1.5, tau);
          if (arriving > 0) add(cycle, 2.5 + 0.6 * (1 - arriving), arriving);
          this.typing = tau > 0.5 && tau < 1.25 ? { side: cycle % 2, tau } : null;
        },
        shade(dot, px) {
          let i = 0;
          let g = 0;
          for (const b of this.bubbles) {
            if (Math.abs(dot.v - b.cv) > 1.25) continue;
            const level = b.level * box(dot.u, dot.v, b.cu, b.cv, b.half - 0.5, 0.5, 0.7);
            if (level > i) {
              i = level;
              g = b.g;
            }
          }
          if (this.typing && dot.v === 3) {
            const side = this.typing.side;
            const j = side ? (dot.u - 15) / 2 : (dot.u + 19) / 2;
            if (j === 0 || j === 1 || j === 2) {
              i = 0.25 + 0.6 * Math.max(0, Math.sin(TAU * (this.typing.tau * 1.6 - j * 0.22)));
              g = side;
            }
          }
          px.i = i;
          px.g = g;
        },
      },

      // Realtime Speech-to-Speech API: a live stream. The user's voice flows
      // in from the left, through the engine, and the Pearl's flows out in green.
      realtime: {
        period: 1000,
        still: 2,
        prepare(dots, columns) {
          this.columns = columns;
          this.amplitude = new Float32Array(columns.length);
          for (const dot of dots) dot.fall = Math.exp(-(dot.v * dot.v) / 10);
        },
        frame(t) {
          this.columns.forEach((u, c) => {
            const x = u - 7 * t;
            const seed = u < 0 ? 1 : 2;
            this.amplitude[c] = (0.15 + 0.85 * noise(x * 0.22, seed)) * (0.35 + 0.65 * noise(x * 0.07, seed + 5)) * 5;
          });
          this.engine = 0.55 + 0.35 * Math.sin(t * 5);
        },
        shade(dot, px) {
          const amplitude = this.amplitude[dot.col];
          let i = (1 - smooth(amplitude - 0.4, amplitude + 0.6, Math.abs(dot.v))) * (dot.u < 0 ? 0.42 : 0.6);
          let g = dot.u > 0 ? 1 : 0;
          if (Math.abs(dot.u) <= 1) {
            i = Math.max(i, this.engine * dot.fall);
            g = 1;
          }
          px.i = i;
          px.g = g;
        },
      },

      // Text to Speech: lines of text are read word by word, the words flow
      // across, and a voice waveform speaks them in green.
      tts: {
        period: 5.2,
        still: 2.2,
        prepare(dots, columns) {
          const lines = [-3, 0, 3];
          const cells = new Map();
          this.wordOfOrder = [];
          this.lineOf = [];
          let order = 0;
          let word = 0;
          lines.forEach((v, line) => {
            let u = -21;
            let w = 0;
            while (u <= -7) {
              const length = Math.min(2 + Math.floor(hash(line * 13 + w, 4.2) * 4), -6 - u);
              for (let k = 0; k < length; k += 1) {
                cells.set(key(u + k, v), { order, word });
                this.wordOfOrder[order] = word;
                order += 1;
              }
              this.lineOf[word] = line;
              u += length + 1;
              word += 1;
              w += 1;
            }
          });
          this.total = order;
          this.lines = lines;
          this.columns = columns;
          this.flow = new Float32Array(columns.length);
          this.wave = new Float32Array(columns.length);
          for (const dot of dots) {
            dot.text = cells.get(key(dot.u, dot.v)) || null;
            const flowing = dot.u >= -4 && dot.u <= 3 && lines.includes(dot.v);
            dot.idle = !dot.text && !flowing && !(dot.u >= 5 && dot.u <= 21);
          }
        },
        frame(t) {
          const tau = t % this.period;
          this.reading = tau < 3.7;
          this.at = Math.min(this.total - 1, Math.floor(clamp(tau / 3.6) * this.total));
          this.word = this.wordOfOrder[this.at];
          this.line = this.lines[this.lineOf[this.word]];
          this.fade = 1 - smooth(4.6, 5.1, tau);
          this.active = during(tau, 0.1, 3.9, 0.3, 0.4);
          this.columns.forEach((u, c) => {
            if (u >= -4 && u <= 3) {
              let f = 0;
              for (let k = 0; k < 3; k += 1) {
                const p = -4 + ((t * 8 + k * 2.5) % 7.5);
                f = Math.max(f, 0.8 * Math.exp(-((u - p) ** 2) / 0.35));
              }
              this.flow[c] = f;
            } else if (u >= 5 && u <= 21) {
              this.wave[c] = 0.4 + this.active * 4.4 * noise(u * 0.7 + t * 5, 9) * (0.4 + 0.6 * noise(u * 0.2 - t * 2, 3));
            }
          });
        },
        shade(dot, px) {
          const { u, v } = dot;
          if (dot.text) {
            const done = dot.text.order < this.at;
            const now = dot.text.word === this.word;
            let i = done ? 0.42 : 0.3;
            if (this.reading && now) {
              i = 0.95;
              px.g = 1;
            }
            px.i = Math.max(0.3, i * (done || now ? this.fade : 1));
            return;
          }
          if (u >= -4 && u <= 3) {
            if (this.reading && v === this.line) {
              px.i = this.flow[dot.col];
              px.g = 1;
            }
            return;
          }
          const h = this.wave[dot.col];
          px.i = (1 - smooth(h - 0.4, h + 0.6, Math.abs(v))) * (0.25 + 0.5 * this.active);
          px.g = 1;
        },
      },

      // API: a terminal. A request is typed after the prompt, a spinner
      // waits, and the JSON response comes back line by line.
      api: {
        period: 6.6,
        still: 3.6,
        prepare(dots) {
          this.loop = null;
          for (const dot of dots) {
            dot.prompt = (dot.u === -21 && (dot.v === -5 || dot.v === -3)) || (dot.u === -20 && dot.v === -4);
            dot.idle = dot.v >= 4 || dot.u > 8;
          }
        },
        frame(t) {
          const loop = Math.floor(t / this.period);
          this.tau = t - loop * this.period;
          this.fade = 1 - smooth(5.9, 6.5, this.tau);
          if (loop !== this.loop) {
            this.loop = loop;
            // The command: a verb, then words of random length.
            const parts = [4, 2 + Math.floor(hash(loop, 1) * 3), 4 + Math.floor(hash(loop, 2) * 4), 3 + Math.floor(hash(loop, 3) * 3)];
            this.command = [];
            let start = 0;
            parts.forEach((length, k) => {
              for (let s = 0; s < length; s += 1) this.command[start + s] = k;
              start += length + 1;
            });
            this.cells = start - 1;
            // The response: "key": value, on three lines between braces.
            this.response = [1, 2, 3].map((line) => ({
              key: 3 + Math.floor(hash(loop * 7 + line, 5) * 4),
              value: 3 + Math.floor(hash(loop * 7 + line, 6) * 8),
            }));
          }
          this.typed = Math.floor(clamp((this.tau - 0.3) / 1.3) * this.cells);
          this.cursor = this.tau < 1.6 || Math.floor(this.tau * 3) % 2 === 0;
        },
        shade(dot, px) {
          const { u, v } = dot;
          const tau = this.tau;
          if (dot.prompt) {
            px.i = 0.6;
            px.g = 1;
            return;
          }
          if (v === -4) {
            const p = u + 17;
            if (p >= 0 && p < this.typed && this.command[p] !== undefined) {
              const verb = this.command[p] === 0;
              px.i = (verb ? 0.65 : 0.45) * this.fade;
              px.g = verb ? 1 : 0;
            }
            if (p === this.typed && this.cursor) px.i = 0.8 * this.fade;
            return;
          }
          if (v === -1 && tau > 1.75 && tau < 2.3) {
            const j = (u + 17) / 2;
            if (j === 0 || j === 1 || j === 2) {
              px.i = 0.3 + 0.6 * Math.max(0, Math.sin(TAU * (tau * 2 - j * 0.2)));
              return;
            }
          }
          const line = v + 1;
          if (line < 0 || line > 4 || tau <= 2.3 + line * 0.16) return;
          if (line === 0 || line === 4) {
            if (u === -17) px.i = 0.45 * this.fade;
            return;
          }
          const { key: keyLength, value } = this.response[line - 1];
          const p = u + 15;
          if (p >= 0 && p < keyLength) px.i = 0.45 * this.fade;
          else if (p > keyLength && p <= keyLength + value) {
            px.i = 0.6 * this.fade;
            px.g = 1;
          }
        },
      },
    };

    const current = SCENES[scene] || SCENES.vibe;
    const isDark = () => document.documentElement.classList.contains("dark");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const restLayer = document.createElement("canvas");
    const buckets = Array.from({ length: (STEPS + 1) * 3 }, () => []);
    const px = { i: 0, g: 0 };
    let colors = [];
    let dots = [];
    let width = 0;
    let ratio = 1;
    let animationFrame = null;
    let lastDraw = 0;
    let onScreen = false;

    const applyTheme = () => {
      const { rest, restAlpha, neutral, neutralPeak, mid, hot } = PALETTES[isDark() ? "dark" : "light"];
      const mix = (a, b, t) => a + (b - a) * t;
      colors = [];
      for (let step = 0; step <= STEPS; step += 1) {
        const level = step / STEPS;
        const green = level < 0.75 ? mid : mid.map((value, k) => mix(value, hot[k], (level - 0.75) / 0.25));
        const row = [];
        for (let shade = 0; shade <= 2; shade += 1) {
          const target = neutral.map((value, k) => mix(value, green[k], shade / 2));
          const [red, gr, blue] = rest.map((value, k) => Math.round(mix(value, target[k], level)));
          const peak = mix(neutralPeak, 1, shade / 2);
          const alpha = mix(restAlpha, peak, Math.min(1, level * 1.6));
          row.push(`rgba(${red}, ${gr}, ${blue}, ${alpha.toFixed(3)})`);
        }
        colors.push(row);
      }
    };

    // The grid of rest dots, painted once per layout and theme.
    const paintRest = () => {
      restLayer.width = canvas.width;
      restLayer.height = canvas.height;
      const rest = restLayer.getContext("2d");
      if (!rest) return;
      rest.setTransform(ratio, 0, 0, ratio, 0, 0);
      rest.fillStyle = colors[0][0];
      rest.beginPath();
      for (const dot of dots) {
        rest.moveTo(dot.x + REST_RADIUS, dot.y);
        rest.arc(dot.x, dot.y, REST_RADIUS, 0, TAU);
      }
      rest.fill();
    };

    const layout = () => {
      const rect = canvas.getBoundingClientRect();
      const nextRatio = Math.min(window.devicePixelRatio || 1, 2);
      if (!rect.width || (rect.width === width && nextRatio === ratio)) return false;
      width = rect.width;
      ratio = nextRatio;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(HEIGHT * ratio);
      let cols = Math.floor((width - 8) / PITCH) + 1;
      if (cols % 2 === 0) cols -= 1;
      const x0 = (width - (cols - 1) * PITCH) / 2;
      const y0 = (HEIGHT - (ROWS - 1) * PITCH) / 2;
      const columns = Array.from({ length: cols }, (_, col) => col - (cols - 1) / 2);
      dots = [];
      for (let row = 0; row < ROWS; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          dots.push({ x: x0 + col * PITCH, y: y0 + row * PITCH, u: columns[col], v: row - (ROWS - 1) / 2, col, idle: false });
        }
      }
      current.prepare(dots, columns);
      paintRest();
      return true;
    };

    const draw = (t) => {
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
      if (restLayer.width) context.drawImage(restLayer, 0, 0);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      for (const bucket of buckets) bucket.length = 0;
      current.frame(t);
      for (const dot of dots) {
        if (dot.idle) continue;
        px.i = 0;
        px.g = 0;
        current.shade(dot, px);
        const step = Math.round(clamp(px.i) * STEPS);
        if (step) buckets[step * 3 + Math.round(clamp(px.g) * 2)].push(dot);
      }
      for (let index = 3; index < buckets.length; index += 1) {
        const bucket = buckets[index];
        if (!bucket.length) continue;
        const step = Math.floor(index / 3);
        // A lit dot keeps the size of the grid's (piste C, Noam 21/12): when
        // it swelled, the rows and columns lost their line where it moved.
        context.fillStyle = colors[step][index % 3];
        context.beginPath();
        for (const dot of bucket) {
          context.moveTo(dot.x + REST_RADIUS, dot.y);
          context.arc(dot.x, dot.y, REST_RADIUS, 0, TAU);
        }
        context.fill();
      }
    };

    const clock = () => performance.now() / 1000;
    const loop = (timestamp) => {
      animationFrame = requestAnimationFrame(loop);
      if (timestamp - lastDraw < FRAME_MS) return;
      lastDraw = timestamp;
      draw(clock());
    };
    const stop = () => {
      if (animationFrame !== null) cancelAnimationFrame(animationFrame);
      animationFrame = null;
    };
    const sync = () => {
      if (reducedMotion.matches) {
        stop();
        draw(current.still);
        return;
      }
      if (onScreen && !document.hidden) {
        if (animationFrame === null) animationFrame = requestAnimationFrame(loop);
      } else {
        stop();
      }
    };
    const redraw = () => draw(reducedMotion.matches ? current.still : clock());

    const resizeObserver = new ResizeObserver(() => {
      if (layout()) redraw();
    });
    const intersectionObserver = new IntersectionObserver((entries) => {
      onScreen = entries.some((entry) => entry.isIntersecting);
      sync();
    });
    const themeObserver = new MutationObserver(() => {
      applyTheme();
      paintRest();
      redraw();
    });

    applyTheme();
    layout();
    redraw();
    resizeObserver.observe(canvas);
    intersectionObserver.observe(canvas);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    document.addEventListener("visibilitychange", sync);
    reducedMotion.addEventListener("change", sync);

    return () => {
      stop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reducedMotion.removeEventListener("change", sync);
    };
  }, [scene]);

  const fade =
    "linear-gradient(to right, transparent, #000 10%, #000 90%, transparent), " +
    "linear-gradient(to bottom, transparent, #000 8%, #000 88%, transparent)";

  return (
    <a href={href} className="nl-particle-card not-prose">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          display: "block",
          width: "100%",
          height: 84,
          marginTop: 8,
          WebkitMaskImage: fade,
          maskImage: fade,
          WebkitMaskComposite: "source-in",
          maskComposite: "intersect",
        }}
      />
      <div className="nl-particle-card-body">
        <h3 className="nl-particle-card-title">{title}</h3>
        <div className="nl-particle-card-text">{children}</div>
      </div>
    </a>
  );
};
