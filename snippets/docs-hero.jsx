// Hero of the Welcome page (Noam 21/12): the website's product hero, on the
// platform's particles.
//  - The title arrives word by word, each word rising out of a blur: the
//    website's entrance (d_website: TitreMotAMot.tsx, `nl-entree` in
//    index.css), same step, same timings.
//  - The second line holds a slot that cycles through the channels, as on the
//    website's Pearl Text hero (d_website: MotTournant.tsx,
//    pearl-text-hero.ds.scss): its width is measured and set in pixels, since
//    a width given by its content cannot be transitioned and the centred line
//    would jump at each change.
//  - Behind it, the platform's particles (client: ds/particle-soundwave, the
//    dashboard's): the same density field, shaders, colours and pointer
//    physics, drawn with plain WebGL instead of three.js, which a snippet
//    cannot import. They fade in when the last word lands.
// The styles are in css/custom.css, under "Welcome hero".
export const DocsHero = () => {
  // The website's timings (ms): first word, step between two words, pause
  // between the lines, time for a word to land; then how long the first
  // channel stays before the slot starts turning, and how long each stays.
  const TITLE_START = 150;
  const WORD_STEP = 80;
  const LINE_GAP = 350;
  const WORD_LANDS = 450;
  const CHANNEL_HOLD = 900;
  const CHANNEL_STAY = 2300;

  // The title tells the product (Noam 21/12, over "Welcome to NLPearl. Build
  // agents for…"): you describe an agent, and it answers on a channel. The
  // two lines about as long as each other (Noam: the first was too short).
  const FIRST = ["From", "one", "prompt", "to", "an", "agent"];
  const SECOND = ["that", "answers", "on"];
  const CHANNELS = [
    { text: "the phone", glyph: "/icons/hugeicons/call-02.svg" },
    { text: "WhatsApp", logo: "/images/channels/whatsapp.svg" },
    { text: "SMS", glyph: "/icons/hugeicons/message-01.svg" },
    { text: "Telegram", logo: "/images/channels/telegram.svg" },
    { text: "your website", glyph: "/icons/hugeicons/globe-02.svg" },
  ];

  const secondStart = TITLE_START + (FIRST.length - 1) * WORD_STEP + WORD_STEP + LINE_GAP;
  const slotAt = secondStart + SECOND.length * WORD_STEP;
  const dotAt = slotAt + WORD_STEP;
  const wakeAt = dotAt + WORD_LANDS;

  const hostRef = useRef(null);
  const fieldRef = useRef(null);
  const wordRefs = useRef([]);
  const [active, setActive] = useState(0);
  const [slotWidth, setSlotWidth] = useState(null);
  const [awake, setAwake] = useState(false);

  // Wakes the particles when the last word lands, then turns the slot.
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setAwake(true);
      return undefined;
    }
    let loop = 0;
    const wake = window.setTimeout(() => setAwake(true), wakeAt);
    const first = window.setTimeout(() => {
      setActive((i) => (i + 1) % CHANNELS.length);
      loop = window.setInterval(() => setActive((i) => (i + 1) % CHANNELS.length), CHANNEL_STAY);
    }, wakeAt + CHANNEL_HOLD);
    return () => {
      window.clearTimeout(wake);
      window.clearTimeout(first);
      window.clearInterval(loop);
    };
  }, []);

  // The slot takes the width of the word it shows; measured again once the
  // title's font has loaded (the fallback is narrower) and on resize.
  useEffect(() => {
    let alive = true;
    const measure = () => {
      const el = wordRefs.current[active];
      if (alive && el) setSlotWidth(el.getBoundingClientRect().width);
    };
    measure();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => {
      alive = false;
      window.removeEventListener("resize", measure);
    };
  }, [active]);

  // The particles.
  useEffect(() => {
    const host = fieldRef.current;
    if (!host) return undefined;

    const hash = (x, y) => {
      let h = (x * 374761393 + y * 668265263) | 0;
      h = ((h ^ (h >> 13)) * 1274126177) | 0;
      return ((h ^ (h >> 16)) >>> 0) / 0xffffffff;
    };
    const smoothNoise = (x, y) => {
      const ix = Math.floor(x);
      const iy = Math.floor(y);
      const fx = x - ix;
      const fy = y - iy;
      const sx = fx * fx * (3 - 2 * fx);
      const sy = fy * fy * (3 - 2 * fy);
      const a = hash(ix, iy);
      const b = hash(ix + 1, iy);
      const c = hash(ix, iy + 1);
      const d = hash(ix + 1, iy + 1);
      return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
    };
    const fbm = (x, y, oct) => {
      let v = 0;
      let amp = 1;
      let f = 1;
      let t = 0;
      for (let i = 0; i < oct; i++) {
        v += smoothNoise(x * f, y * f) * amp;
        t += amp;
        amp *= 0.5;
        f *= 2.0;
      }
      return v / t;
    };

    // The platform's frozen parameters.
    const P = {
      particleSize: 0.004,
      particleSpacing: 0.004,
      displaceStrength: 1.3,
      displaceRadius: 0.15,
      returnSpeed: 0.16,
      flowScale: 4.9,
      warpStrength: 0.8,
      bandCount: 5,
      bandThickness: 0.1,
      densityBoost: 1.3,
      seed: Math.random() * 1000,
    };
    const MAX_REF_DIMENSION = 1440;
    // The dots' size, spacing and the pointer's reach are worked out from
    // the box on the platform, which fills the dashboard's screen. Here the
    // box is a band of the page: measured on it, the dots came out three
    // times finer than the dashboard's. They are measured on the window, so
    // they are the dashboard's dots.
    const refDimension = () =>
      Math.min(Math.max(window.innerWidth, window.innerHeight, W, H), MAX_REF_DIMENSION);

    const getDensity = (nx, ny) => {
      const ws = P.warpStrength;
      const warpX = nx + (fbm(nx * 3 + P.seed + 70, ny * 3 + P.seed + 80, 4) - 0.5) * ws;
      const warpY = ny + (fbm(nx * 3 + P.seed + 90, ny * 3 + P.seed + 100, 4) - 0.5) * ws;
      const mainFlow = fbm(warpX * P.flowScale + P.seed + 110, warpY * P.flowScale + P.seed + 120, 6);
      let density = 0;
      for (let b = 0; b < P.bandCount; b++) {
        const center = 0.15 + (b / Math.max(1, P.bandCount - 1)) * 0.65;
        const thick = P.bandThickness * (0.6 + hash(b * 37, b * 53) * 0.8);
        const weight = 0.5 + hash(b * 71, b * 91) * 0.5;
        density += Math.max(0, 1.0 - Math.abs(mainFlow - center) / thick) * weight;
      }
      const n2 = fbm(nx * 6 + P.seed + 20, ny * 6 + P.seed + 30, 4);
      const n3 = fbm(nx * 14 + P.seed + 50, ny * 14 + P.seed + 60, 4);
      density *= (0.3 + n2 * 0.9) * (0.5 + n3 * 0.7) * P.densityBoost;
      return Math.min(1.2, density);
    };

    const canvas = document.createElement("canvas");
    host.appendChild(canvas);
    const gl = canvas.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) {
      canvas.remove();
      return undefined;
    }

    // The platform's shaders; the orthographic camera (-W/2..W/2, H/2..-H/2)
    // becomes a division by the half size.
    const VERTEX = `
      attribute vec2 aPos;
      attribute float aSize;
      attribute float aAlpha;
      uniform vec2 uHalf;
      varying float vAlpha;
      varying float vSize;
      void main() {
        vAlpha = aAlpha;
        vSize = aSize;
        gl_PointSize = aSize;
        gl_Position = vec4(aPos / uHalf, 0.0, 1.0);
      }
    `;
    const FRAGMENT = `
      precision mediump float;
      uniform vec3 uColor;
      uniform float uAlphaBoost;
      varying float vAlpha;
      varying float vSize;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        float edgeSoft = vSize > 6.0 ? 0.2 : 0.28;
        float core = 1.0 - smoothstep(edgeSoft, 0.5, d);
        float glow = vSize > 5.0 ? exp(-d*d*4.0)*0.15 : 0.0;
        float a = (core + glow) * vAlpha * uAlphaBoost;
        if (a < 0.005) discard;
        gl_FragColor = vec4(uColor, min(a, 1.0));
      }
    `;
    const compile = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return shader;
    };
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      canvas.remove();
      return undefined;
    }
    gl.useProgram(program);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.clearColor(0, 0, 0, 0);

    const loc = {
      pos: gl.getAttribLocation(program, "aPos"),
      size: gl.getAttribLocation(program, "aSize"),
      alpha: gl.getAttribLocation(program, "aAlpha"),
      half: gl.getUniformLocation(program, "uHalf"),
      color: gl.getUniformLocation(program, "uColor"),
      boost: gl.getUniformLocation(program, "uAlphaBoost"),
    };
    const buffers = { pos: gl.createBuffer(), size: gl.createBuffer(), alpha: gl.createBuffer() };
    const bind = (buffer, location, components) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, components, gl.FLOAT, false, 0, 0);
    };
    bind(buffers.pos, loc.pos, 2);
    bind(buffers.size, loc.size, 1);
    bind(buffers.alpha, loc.alpha, 1);

    // The platform's colour for the default "grey" preset and the neutral
    // palette: in dark the dots' light adds up, in light they are drawn
    // normally with twice the alpha. In dark, a quarter darker than the
    // platform's #BCBCBC (Noam 21/12): under a 64px title they took too much
    // of the eye.
    const isDark = () => document.documentElement.classList.contains("dark");
    const applyColor = () => {
      const dark = isDark();
      const hex = dark ? "#8D8D8D" : "#DAD9D7";
      const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
      gl.uniform3f(loc.color, rgb[0], rgb[1], rgb[2]);
      gl.uniform1f(loc.boost, dark ? 1.0 : 2.0);
      if (dark) gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      else gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      dirty = true;
    };

    let W = 0;
    let H = 0;
    let count = 0;
    let homeNX = new Float32Array(0);
    let homeNY = new Float32Array(0);
    let homeX = new Float32Array(0);
    let homeY = new Float32Array(0);
    let offX = new Float32Array(0);
    let offY = new Float32Array(0);
    let baseSizes = new Float32Array(0);
    let baseAlphas = new Float32Array(0);
    let positions = new Float32Array(0);
    let sizes = new Float32Array(0);
    let alphas = new Float32Array(0);
    let dirty = true;

    const build = () => {
      count = 0;
      if (W <= 0 || H <= 0) return;
      const refDim = refDimension();
      const spacingPx = Math.max(3, P.particleSpacing * refDim);
      const cols = Math.ceil(W / spacingPx) + 2;
      const rows = Math.ceil(H / spacingPx) + 2;
      const all = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const nx = c / (cols - 1);
          const ny = r / (rows - 1);
          const density = getDensity(nx, ny);
          if (density < 0.1) continue;
          const sRand = hash(c * 13 + 7, r * 17 + 3);
          const baseUnit = P.particleSize * refDim;
          let size;
          if (density > 0.6 && sRand > 0.88) size = baseUnit * (1.8 + sRand * 2);
          else if (density > 0.35 && sRand > 0.65) size = baseUnit * (0.8 + density * 1.5);
          else if (density > 0.2) size = baseUnit * (0.3 + density * 1.2);
          else size = baseUnit * (0.15 + density * 0.8);
          const normalized = (density - 0.1) / 1.1;
          all.push(nx, ny, size, Math.min(0.8, 0.4 + normalized * 0.4));
        }
      }
      count = all.length / 4;
      homeNX = new Float32Array(count);
      homeNY = new Float32Array(count);
      homeX = new Float32Array(count);
      homeY = new Float32Array(count);
      offX = new Float32Array(count);
      offY = new Float32Array(count);
      baseSizes = new Float32Array(count);
      baseAlphas = new Float32Array(count);
      positions = new Float32Array(count * 2);
      sizes = new Float32Array(count);
      alphas = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        homeNX[i] = all[i * 4];
        homeNY[i] = all[i * 4 + 1];
        homeX[i] = (homeNX[i] - 0.5) * W;
        homeY[i] = (0.5 - homeNY[i]) * H;
        positions[i * 2] = homeX[i];
        positions[i * 2 + 1] = homeY[i];
        baseSizes[i] = sizes[i] = all[i * 4 + 2];
        baseAlphas[i] = alphas[i] = all[i * 4 + 3];
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers.pos);
      gl.bufferData(gl.ARRAY_BUFFER, positions, gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers.size);
      gl.bufferData(gl.ARRAY_BUFFER, sizes, gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers.alpha);
      gl.bufferData(gl.ARRAY_BUFFER, alphas, gl.DYNAMIC_DRAW);
      dirty = true;
    };

    let rebuildTimer = 0;
    const resize = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (width === W && height === H) return;
      const first = count === 0;
      W = width;
      H = height;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * ratio);
      canvas.height = Math.round(H * ratio);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(loc.half, W / 2, H / 2);
      if (first) {
        build();
        return;
      }
      for (let i = 0; i < count; i++) {
        homeX[i] = (homeNX[i] - 0.5) * W;
        homeY[i] = (0.5 - homeNY[i]) * H;
      }
      dirty = true;
      window.clearTimeout(rebuildTimer);
      rebuildTimer = window.setTimeout(build, 200);
    };

    // The pointer, smoothed as on the platform; the dots only move while it
    // moves fast enough.
    const raw = { x: -9999, y: -9999 };
    const smooth = { x: -9999, y: -9999 };
    const prev = { x: -9999, y: -9999 };
    let inside = false;
    const onMove = (event) => {
      const rect = host.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (x < 0 || x > rect.width || y < 0 || y > rect.height) {
        inside = false;
        return;
      }
      if (!inside || raw.x <= -9000) {
        smooth.x = prev.x = x;
        smooth.y = prev.y = y;
      }
      raw.x = x;
      raw.y = y;
      inside = true;
    };
    const onLeave = () => {
      inside = false;
    };

    let frame = 0;
    let visible = true;
    const animate = () => {
      frame = window.requestAnimationFrame(animate);
      if (!visible || count === 0) return;
      if (inside) {
        smooth.x += (raw.x - smooth.x) * 0.14;
        smooth.y += (raw.y - smooth.y) * 0.14;
      }
      const vx = smooth.x - prev.x;
      const vy = smooth.y - prev.y;
      prev.x = smooth.x;
      prev.y = smooth.y;
      const speed = Math.sqrt(vx * vx + vy * vy);
      const wmx = smooth.x - W / 2;
      const wmy = -(smooth.y - H / 2);
      const radius = P.displaceRadius * refDimension();
      const strength = P.displaceStrength * 100;
      const pushing = inside && speed > 0.3;
      let moving = false;
      for (let i = 0; i < count; i++) {
        const hx = homeX[i];
        const hy = homeY[i];
        if (pushing) {
          const dx = hx - wmx;
          const dy = hy - wmy;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < radius) {
            const f = 1 - dist / radius;
            const str = f * f * strength;
            const scale = f * 2.5;
            offX[i] += (dx / (dist + 0.01)) * str * scale * 0.04;
            offY[i] += (dy / (dist + 0.01)) * str * scale * 0.04;
          }
        }
        const amount = Math.sqrt(offX[i] * offX[i] + offY[i] * offY[i]);
        if (amount > 0.01) {
          const ease = P.returnSpeed * (0.3 + 0.7 * Math.min(amount / 30, 1));
          offX[i] *= 1 - ease;
          offY[i] *= 1 - ease;
          moving = true;
        } else {
          offX[i] = 0;
          offY[i] = 0;
        }
        positions[i * 2] = hx + offX[i];
        positions[i * 2 + 1] = hy + offY[i];
        sizes[i] = baseSizes[i] + amount * 0.08;
        alphas[i] = Math.min(1, baseAlphas[i] + amount * 0.004);
      }
      if (!moving && !dirty) return;
      dirty = false;
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers.pos);
      gl.bufferData(gl.ARRAY_BUFFER, positions, gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers.size);
      gl.bufferData(gl.ARRAY_BUFFER, sizes, gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers.alpha);
      gl.bufferData(gl.ARRAY_BUFFER, alphas, gl.DYNAMIC_DRAW);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, count);
    };

    applyColor();
    resize();
    animate();

    window.addEventListener("mousemove", onMove);
    document.addEventListener("mouseleave", onLeave);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    const themeObserver = new MutationObserver(applyColor);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      dirty = true;
    });
    visibility.observe(host);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(rebuildTimer);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      visibility.disconnect();
      const lose = gl.getExtension("WEBGL_lose_context");
      if (lose) lose.loseContext();
      canvas.remove();
    };
  }, []);

  const word = (text, delay, key) => (
    <span key={key}>
      {key > 0 && " "}
      <span className="nl-mot" style={{ animationDelay: `${delay}ms` }}>
        {text}
      </span>
    </span>
  );

  return (
    <div className="nl-hero not-prose" ref={hostRef}>
      <div className="nl-hero-field" ref={fieldRef} data-awake={awake || undefined} aria-hidden="true" />
      <h1 className="nl-hero-title" aria-label="From one prompt to an agent that answers on any channel.">
        <span className="nl-hero-line" aria-hidden="true">
          {FIRST.map((text, i) => word(text, TITLE_START + i * WORD_STEP, i))}
        </span>
        <span className="nl-hero-line" aria-hidden="true">
          {SECOND.map((text, i) => word(text, secondStart + i * WORD_STEP, i))}{" "}
          <span
            className="nl-hero-slot"
            style={{ ...(slotWidth ? { width: `${slotWidth}px` } : {}), animationDelay: `${slotAt}ms` }}
          >
            {CHANNELS.map((channel, i) => (
              <span
                key={channel.text}
                ref={(el) => {
                  wordRefs.current[i] = el;
                }}
                className="nl-hero-slot-word"
                data-active={i === active || undefined}
              >
                <span className="nl-hero-slot-mark">
                  {channel.logo ? (
                    <img src={channel.logo} alt="" />
                  ) : (
                    <span className="nl-hero-slot-glyph">
                      <span style={{ maskImage: `url(${channel.glyph})`, WebkitMaskImage: `url(${channel.glyph})` }} />
                    </span>
                  )}
                </span>
                {channel.text}
              </span>
            ))}
          </span>
          <span className="nl-mot" style={{ animationDelay: `${dotAt}ms` }}>
            .
          </span>
        </span>
      </h1>
    </div>
  );
};
