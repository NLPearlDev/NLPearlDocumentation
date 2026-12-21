// Cover of the Welcome page (badge "documentation") and of the API Quick Start
// (badge "api"): the dotted world map of the original cover, redrawn on a
// canvas over a panel, under the wordmark (white in dark mode, dark in light
// mode) and a badge, which are transparent cut-outs of the original covers.
// Two animations, to compare:
//  - variant "glints" (default): the platform's halftone glints
//    (vibe-halftone-background in NLPearlClient) run over the map;
//  - variant "particles": the platform's particle field (particle-soundwave in
//    NLPearlClient): the mouse pushes the dots away and they ease back home.
//    Nothing is drawn while nothing moves.
// The map string is generated from images/dark_mode/introduction-cover.webp:
// one char per grid cell, '1'-'9' = dot brightness, a lowercase letter = a run
// of empty cells ('a' = 1 ... 'z' = 26), rows joined by '|'. Coordinates are
// the original image's pixels (2000 x 1290); VIEW is the part that is shown.
export const DocsCover = ({ alt = "NLPearl documentation cover", variant = "glints", badge = "documentation" }) => {
  const VIEW = {x:177,y:145,w:1631,h:1011};
  // The wordmark and the badge beside it, centred on the same point: the
  // "Documentation" pill, or the "API" pill at the same height and gap.
  const LAYOUTS = {
    documentation: {
      src: "/images/dark_mode/introduction-cover-badge.png",
      WORDMARK: {x:424,y:605,w:449,h:100},
      BADGE: {x:927,y:603,w:651,h:106},
    },
    api: {
      src: "/images/dark_mode/api-quickstart-cover-badge.svg",
      WORDMARK: { x: 665.5, y: 605, w: 449, h: 100 },
      BADGE: { x: 1168.5, y: 603, w: 168, h: 106 },
    },
  };
  const { src: badgeSrc, WORDMARK, BADGE } = LAYOUTS[badge] || LAYOUTS.documentation;
  const frameRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const MAP = "|||||||||||zc333344333c43334433333444333b333343f2333443334343334343f3333333333333|u3333344444444445445455544555454444443d34444433434444444445445544454444455434554454554434333|q4444444444444544554555555554445555555555444b4444454454554555544445554554444b444445444444555554|q444444454445655544556555555556656556566665544445444555556565555556555555454e45555455556666644|q4454c44455544465556655555556655655666666655544a4c54555555556556565444d5a44444555564666565544|p44c444444444445555665555656666666666666666554a44f4a45545555655565555555554a444a4456665555555554|x5a445555555666666666666666666766666665555454h4a445555555666666655655445566655545555|r444444444555556666676777766666666677666676566665554d44l4555666667766666654l344|p4455456555555556667676777675566666677767767776666555f5564n44545454d445555554b445555655445555433|p4555556666556666667777778766555667777767767777666544f565666566666666666665665544466666666666555b4445555555443333|o45554456666666666666677777677666677777777666777665j4666555544445566666666666666565445555666554e545f3322|o555545566666666667666666666776666667666555556766654b44g4664e5466667666655665555k4|o4556565555555556776666666677777656664f455556654j56665b55667666767666556655|o445566655555455676666656566777765l44a44445k56666667666676666666655544o555544444433|o45655555b4556666665666666777666c454a554o4g5555666766667666677666656n4|n34545554a44566676655656656667665i443c44p4455655666655656676666677655|n4445554b566667655555555556676e45555444446666666565555e4555667665545545566777665667765|p4445b555676664544555666666e4555555445676666556665655454454445a58666566666677666656666766666654d556454a45543|q4c45556665544445555566654c455555555555554b4555554c555556556667766666677666565566456677676665a4555666555555442c211|q4c4566666665545655665554e455565555554q445555667777765777766d44a4556777777666676666665655543|o444444566665666555554665554f45566645654w46666776666678774h45555666667666655454545444422221|o4545566665555555555555555h45566545a45444q44444a45555667767775h45544445666566565f443432221|n45556665555555555545555665f555556654b55554z5666766676i4b5655455666554g44443322|n465555545d4444454555665f44555544b4555c454444444q4667666776h45566654544554f44544333322|o555455444i5445555566665c5554b454f44445454555l455666556776i55556655454b444a44545443333211|o5445454l4g456665f45e4554554455554l55665455657764b4e4a55666644454554454455443332221|n444555454u4566655i5555a4t66655445667765455g45566654454445445545444333221|n45555555544w44i664w4565555566677654a5i55b45454445454545554433121|n4556655555544g5v455y455544566677775b5g55555455454545444545454433221|n3565656655554f4665r4554y4555545666667675544c45566666666555454545355545433a221|n455666666556555e466654e4g56554y46655455566677666665a4566666677776665565555555554433b2|n44545565555555545d56566i4455544z4555444556667777677666677677665556667766656555555433|n455565666656556555554467664g5545554y4565554556667777667777666767777766665656556655565544|n34656666666666666554545666654o44u5564455666677676776766666656666666655655444444444|n45556666667766666654556666667556b4666665445555t454456666666666676666666666665e55|n455565666667767766446666667775776577887776666665s553354675757655566675666576675e44e44|n4566666677767776656667657877978666887788877767761k111d444444567676676667677576755566e43|n5556666777677766656666777787888667887788887777662h1b221c1333334557656766676667577565664e43|n4556666677777676667676878887888676799878868788664h2b232c2333333465676556687766877665465e33|n4656666677777766777668858786999679888777887777655555666653b332c2222223546675666667876666555565e22|n4565666676677767777687866887798788987977777888765665645553b333c2221222556556657688877777655566e21|n4556656666777777667768678776777787878888776888865767677665b454c3111111455676767889976778656565e11|n4566666677677777776778767787887777778887898798888888888766b553c2f446566767779988878564465j655454544442322|n3455667667666666666777788777788888889887886787888888877555b555c3f456566666779878887765555|o456566666666666667667666666677787777787776778778887655444c44c55e556666677788778876666676554d44444444|o4556666666665666666666566666677776767888776778887756555544b5645565d556666667778877877777777766666555555555555454333|o45566666666666666666555666666766766678987777778878666445644a445544e65666776778888888787777788777667777777766666644422a21|o4565565555556565665545555556666666667878887777777655a4555454e4e4556667777889977777777888888777777777776666555432221|o4565554445555555555555556555556666677778877777667555555b4566555g446667777887777777777877787877777777776776664|n445444g45566554555666666656556667667654465654b564c46665544c4c567787777776677777877788777767766777667665|n45555f45455655655556666665654b565555d4544c45555b56555555g57778877777677778877788777777777777788655|n4455654c455445556666566666655544455554g454a55665655b56655h55677777776678888888778888777777777777775|n4445665d544566656765666666555555665g445645566665665b5544d5c555777787777777777787888777877777766667754|o4566655c455656666777888887776665654e456554566666666654a454i56567777777777777767787777777776666667666653|o45456655b4556666676666777778888764e4554d556566666655b54f5555666777777777787778888887777767766666666666543|n34655566654565666776666666777778765b445565b4a45655666666654a35g45545657687767777777787788777766776667666665555442|n455555566666666666666666667777787765555655b44556665677777654b5h55545456777767788777877777777666766766677755554332|n45555555555545544555655566677767776555444b4a556766667767664b4i4444555567766777767777776777677666666666566555432|n55555555554g445666666777778776654e4566666688877554544o456776778877787777777777776666666666666533|n45555444d445544c46666677777877777664c466666677776654444e44l677787777777777777776666666665666565433|o455544f4554c446566767777777776665a466666666666665444f445k567777777778776666666767666666665666653422|o456544f455655666666676777776666765555556545556666654a4e54b45h46667877777776666666666666666666556665544321|p4544d456666766677666666767777676665545544555666666554a44c454b54h456667777766666666666666666565566565555443|p4454445566666656666677666667777666665555b4455666666655556564q5a6666776665655555565666556556556556553332|p55555556655555556565666677677766665565455545555666666566555665r566667776656655566666565555545555654433221|p4456566554545556655455a5656676666665555665555456666676776666666q6666677676666555666655565545454545544433221|p555555655554554k5565456666666666665566666677777777766q466567767665566666665656555545455554443221|p446555544s46566666666666556555556666777778766555o45566766666665665564565555556555444333221|o44555454f444545j666666777666666656666666667666666666664m45566666666666565665565566656565544332221|o4455554e354455554j45556666666556555655554555465666676765l44545666666666666655555556655665554333222|o4455544d5555555554l44545555544455555544345555566666666654j44545666665565666556556555555556544333221|o344444e4445445644zc4b445666555656566555444f444455656665665655655555655565554444322221|o444434e44444544444v34444d455655545556655555443f44445565555555555555555655555555444332322|p4333e3334343444433r4334444433b344544444444454554333c33344444444444454454445444544454444443432222|p3333i333433333p333333333333b33444343344445444434333a33333333333344443444444444443434343333332222|zf333332e3i2233333334333b3333333333334334433333b2233223233333333333334343433333333323332221|zh333f22j2323223322c3233333332333333333323d2233123333333333333233232323232322232a11|zze2b2g22222222222222222221a22i2222222222222212222222222222||||||||||";
    const PITCH_X = 13.015;
    const OFFSET_X = 3.5;
    const PITCH_Y = 12.92;
    const OFFSET_Y = 11;
    const TAU = Math.PI * 2;

    const frame = frameRef.current;
    const canvas = canvasRef.current;
    const context = canvas && canvas.getContext("2d");
    if (!frame || !context) return undefined;

    const hash = (x, y) => {
      const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
      return value - Math.floor(value);
    };

    const dots = [];
    MAP.split("|").forEach((line, row) => {
      let column = 0;
      for (const char of line) {
        const code = char.charCodeAt(0);
        if (code >= 97) {
          column += code - 96;
          continue;
        }
        const level = code - 48;
        dots.push({
          x: OFFSET_X + column * PITCH_X,
          y: OFFSET_Y + row * PITCH_Y,
          level,
          radius: 0.7 + 0.19 * level,
          diagonal: ((column + row) * 10) / Math.SQRT2,
          phase: hash(column + 57.1, row + 29.9) * TAU,
          speed: 0.35 + hash(row * 3 + 29.9, column * 7 + 57.1) * 0.9,
          lit: 0,
          glow: 0,
        });
        column += 1;
      }
    });

    const isDark = () => document.documentElement.classList.contains("dark");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    return variant === "particles" ? runParticles() : runGlints();

    // ---------- glints: the platform's halftone shimmer ----------
    function runGlints() {
      const SPEED = 1.1;
      const FRAME_MS = 1000 / 30;
      // The platform's two halftone palettes; the rest dots are white (dark
      // mode) or black (light mode) at a low opacity, so they sit on any
      // background.
      const PALETTES = {
        dark: { rest: [255, 255, 255], restAlpha: 0.0244, mid: [155, 193, 94], hot: [220, 236, 194] },
        light: { rest: [0, 0, 0], restAlpha: 0.03, mid: [145, 180, 93], hot: [79, 111, 44] },
      };

      const halo = document.createElement("canvas");
      halo.width = 64;
      halo.height = 64;
      const haloContext = halo.getContext("2d");
      let theme = null;
      let colors = [];

      // Colour of a dot by level as the glint lights it (16 steps): rest ->
      // brand green -> the palette's hot green, as in the platform's ramp.
      const applyTheme = () => {
        const next = isDark() ? "dark" : "light";
        if (next === theme) return false;
        theme = next;
        const { rest, restAlpha, mid, hot } = PALETTES[theme];
        const mix = (a, b, t) => a + (b - a) * t;
        colors = [];
        for (let level = 0; level <= 9; level += 1) {
          const alpha = Math.min(1, level * restAlpha);
          const steps = [];
          for (let step = 0; step <= 16; step += 1) {
            const light = step / 16;
            let rgb;
            let a;
            if (light < 0.7) {
              const t = light / 0.7;
              rgb = rest.map((value, index) => mix(value, mid[index], t));
              a = mix(alpha, 1, t);
            } else {
              const t = (light - 0.7) / 0.3;
              rgb = mid.map((value, index) => mix(value, hot[index], t));
              a = 1;
            }
            const [red, green, blue] = rgb.map(Math.round);
            steps.push(`rgba(${red}, ${green}, ${blue}, ${a.toFixed(3)})`);
          }
          colors.push(steps);
        }
        if (haloContext) {
          haloContext.clearRect(0, 0, 64, 64);
          const gradient = haloContext.createRadialGradient(32, 32, 0, 32, 32, 32);
          gradient.addColorStop(0, `rgba(${mid[0]}, ${mid[1]}, ${mid[2]}, 0.55)`);
          gradient.addColorStop(1, `rgba(${mid[0]}, ${mid[1]}, ${mid[2]}, 0)`);
          haloContext.fillStyle = gradient;
          haloContext.fillRect(0, 0, 64, 64);
        }
        return true;
      };

      // Some dots never glint: about 85% right around the wordmark and the badge
      // (an ellipse on their centre, fading out just past them), 20% elsewhere.
      const logoX = (WORDMARK.x + BADGE.x + BADGE.w) / 2;
      const logoY = (Math.min(WORDMARK.y, BADGE.y) + Math.max(WORDMARK.y + WORDMARK.h, BADGE.y + BADGE.h)) / 2;
      const reachX = ((BADGE.x + BADGE.w - WORDMARK.x) / 2) * 0.97;
      const glinting = dots.filter((dot) => {
        const distance = Math.hypot((dot.x - logoX) / reachX, (dot.y - logoY) / 110);
        const t = Math.min(1, Math.max(0, (distance - 0.8) / 0.5));
        const nearLogo = 1 - t * t * (3 - 2 * t);
        return hash(dot.x * 0.37 + 11.3, dot.y * 0.53 + 7.9) >= 0.2 + 0.66 * nearLogo;
      });

      const buckets = Array.from({ length: 10 * 17 }, () => []);
      const glows = [];
      const base = document.createElement("canvas");
      const baseContext = base.getContext("2d");
      let pixelWidth = 0;
      let pixelHeight = 0;
      let animationFrame = null;
      let lastDraw = 0;
      let startedAt = 0;
      let onScreen = false;

      const toView = (target) => {
        const scale = pixelWidth / VIEW.w;
        target.setTransform(scale, 0, 0, scale, -VIEW.x * scale, -VIEW.y * scale);
      };

      const drawBase = () => {
        if (!baseContext) return;
        baseContext.setTransform(1, 0, 0, 1, 0, 0);
        baseContext.clearRect(0, 0, pixelWidth, pixelHeight);
        toView(baseContext);
        for (let level = 1; level <= 9; level += 1) {
          baseContext.fillStyle = colors[level][0];
          baseContext.beginPath();
          for (const dot of dots) {
            if (dot.level !== level) continue;
            baseContext.moveTo(dot.x + dot.radius, dot.y);
            baseContext.arc(dot.x, dot.y, dot.radius, 0, TAU);
          }
          baseContext.fill();
        }
      };

      const resize = () => {
        const { width, height } = frame.getBoundingClientRect();
        if (!width || !height) return false;
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        const nextWidth = Math.round(width * ratio);
        const nextHeight = Math.round(height * ratio);
        if (nextWidth === pixelWidth && nextHeight === pixelHeight) return false;
        pixelWidth = nextWidth;
        pixelHeight = nextHeight;
        canvas.width = base.width = pixelWidth;
        canvas.height = base.height = pixelHeight;
        drawBase();
        return true;
      };

      const draw = (time) => {
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.clearRect(0, 0, pixelWidth, pixelHeight);
        context.drawImage(base, 0, 0);
        if (reducedMotion.matches) return;
        toView(context);
        // Lit dots are grouped by colour so that each colour is one fill. A lit
        // dot is drawn over its rest dot; with translucent rest colours the
        // rest dot shows through a little, which reads as part of the glint.
        for (const bucket of buckets) bucket.length = 0;
        glows.length = 0;
        for (const dot of glinting) {
          const shimmer = 0.5 + 0.5 * Math.sin(time * dot.speed * 1.5 * SPEED + dot.phase);
          if (shimmer <= 0.58) continue;
          const glint = Math.pow((shimmer - 0.58) / 0.42, 2);
          const cluster = 0.5 + 0.5 * Math.sin(dot.diagonal * 0.014 - time * 0.5 * SPEED);
          const light = glint * (0.25 + 0.75 * cluster);
          const step = Math.round(light * 16);
          if (step < 1) continue;
          dot.lit = dot.radius * (1 + 0.45 * light);
          buckets[dot.level * 17 + step].push(dot);
          if (light > 0.55) {
            dot.glow = ((light - 0.55) / 0.45) * 0.5;
            glows.push(dot);
          }
        }
        buckets.forEach((bucket, key) => {
          if (!bucket.length) return;
          context.fillStyle = colors[Math.floor(key / 17)][key % 17];
          context.beginPath();
          for (const dot of bucket) {
            context.moveTo(dot.x + dot.lit, dot.y);
            context.arc(dot.x, dot.y, dot.lit, 0, TAU);
          }
          context.fill();
        });
        for (const dot of glows) {
          context.globalAlpha = dot.glow;
          const size = dot.lit * 5;
          context.drawImage(halo, dot.x - size / 2, dot.y - size / 2, size, size);
        }
        context.globalAlpha = 1;
      };

      const now = () => (startedAt ? (performance.now() - startedAt) / 1000 : 0);

      const loop = (timestamp) => {
        animationFrame = requestAnimationFrame(loop);
        if (timestamp - lastDraw < FRAME_MS) return;
        lastDraw = timestamp;
        draw((timestamp - startedAt) / 1000);
      };

      const stop = () => {
        if (animationFrame !== null) cancelAnimationFrame(animationFrame);
        animationFrame = null;
      };

      const sync = () => {
        const running = onScreen && !document.hidden && !reducedMotion.matches;
        if (!running) {
          stop();
          if (reducedMotion.matches) draw(0);
          return;
        }
        if (animationFrame !== null) return;
        if (!startedAt) startedAt = performance.now();
        animationFrame = requestAnimationFrame(loop);
      };

      const resizeObserver = new ResizeObserver(() => {
        if (resize()) draw(now());
      });
      const intersectionObserver = new IntersectionObserver((entries) => {
        onScreen = entries.some((entry) => entry.isIntersecting);
        sync();
      });
      const themeObserver = new MutationObserver(() => {
        if (!applyTheme()) return;
        drawBase();
        draw(now());
      });

      applyTheme();
      resize();
      draw(0);
      resizeObserver.observe(frame);
      intersectionObserver.observe(frame);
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
    }

    // ---------- particles: the platform's particle field ----------
    function runParticles() {
      // The platform's field parameters (PARAMS in particle-soundwave).
      const DISPLACE_RADIUS = 0.15;
      const DISPLACE_STRENGTH = 1.3;
      const RETURN_SPEED = 0.16;
      const MAX_REF_DIMENSION = 1440;
      // The platform's default particle colour in dark mode ("grey" preset, #C8C8C8);
      // its light-mode colour (#DCDAD7) vanishes on a white page, so a darker grey here.
      const COLORS = { dark: [200, 200, 200], light: [150, 148, 145] };
      const ALPHA_STEPS = 24;

      const count = dots.length;
      const homeX = new Float32Array(count);
      const homeY = new Float32Array(count);
      const offX = new Float32Array(count);
      const offY = new Float32Array(count);
      const baseRadius = new Float32Array(count);
      const baseAlpha = new Float32Array(count);
      const radius = new Float32Array(count);
      const buckets = Array.from({ length: ALPHA_STEPS + 1 }, () => []);
      dots.forEach((dot, index) => {
        baseAlpha[index] = 0.3 + dot.level * 0.055;
      });

      let width = 0;
      let height = 0;
      let ratio = 1;
      let colorStrings = [];
      let animationFrame = null;
      let onScreen = false;
      let listening = false;
      const raw = { x: -1e4, y: -1e4 };
      const smooth = { x: -1e4, y: -1e4 };
      const previous = { x: -1e4, y: -1e4 };
      let mouseActive = false;

      const applyTheme = () => {
        const [red, green, blue] = COLORS[isDark() ? "dark" : "light"];
        colorStrings = Array.from(
          { length: ALPHA_STEPS + 1 },
          (_, step) => `rgba(${red}, ${green}, ${blue}, ${(step / ALPHA_STEPS).toFixed(3)})`,
        );
      };

      const resize = () => {
        const rect = frame.getBoundingClientRect();
        if (!rect.width || !rect.height) return false;
        const nextRatio = Math.min(window.devicePixelRatio || 1, 2);
        if (rect.width === width && rect.height === height && nextRatio === ratio) return false;
        width = rect.width;
        height = rect.height;
        ratio = nextRatio;
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        const scale = width / VIEW.w;
        dots.forEach((dot, index) => {
          homeX[index] = (dot.x - VIEW.x) * scale;
          homeY[index] = (dot.y - VIEW.y) * scale;
          baseRadius[index] = dot.radius * scale;
          offX[index] = 0;
          offY[index] = 0;
        });
        return true;
      };

      // One step of the platform's idle frame: the smoothed mouse pushes the
      // dots in its radius away while it moves; every dot eases back home,
      // growing and brightening with how far it is out. Returns whether
      // anything is still moving.
      const step = () => {
        if (mouseActive) {
          smooth.x += (raw.x - smooth.x) * 0.14;
          smooth.y += (raw.y - smooth.y) * 0.14;
        }
        const velocityX = smooth.x - previous.x;
        const velocityY = smooth.y - previous.y;
        previous.x = smooth.x;
        previous.y = smooth.y;
        const mouseSpeed = Math.sqrt(velocityX * velocityX + velocityY * velocityY);
        const pushing = mouseActive && mouseSpeed > 0.3 && !reducedMotion.matches;
        const reach = DISPLACE_RADIUS * Math.min(Math.max(width, height), MAX_REF_DIMENSION);
        const strength = DISPLACE_STRENGTH * 100;
        let moving = pushing;

        for (const bucket of buckets) bucket.length = 0;
        for (let index = 0; index < count; index += 1) {
          if (pushing) {
            const dx = homeX[index] - smooth.x;
            const dy = homeY[index] - smooth.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance < reach) {
              const falloff = 1 - distance / reach;
              const push = falloff * falloff * strength * falloff * 2.5 * 0.04;
              offX[index] += (dx / (distance + 0.01)) * push;
              offY[index] += (dy / (distance + 0.01)) * push;
            }
          }
          let out = Math.sqrt(offX[index] * offX[index] + offY[index] * offY[index]);
          if (out > 0) {
            const ease = RETURN_SPEED * (0.3 + 0.7 * Math.min(out / 30, 1));
            offX[index] *= 1 - ease;
            offY[index] *= 1 - ease;
            out *= 1 - ease;
            if (out < 0.02) {
              offX[index] = 0;
              offY[index] = 0;
              out = 0;
            } else {
              moving = true;
            }
          }
          radius[index] = baseRadius[index] + out * 0.04;
          const alpha = Math.min(1, baseAlpha[index] + out * 0.004);
          buckets[Math.round(alpha * ALPHA_STEPS)].push(index);
        }
        return moving;
      };

      const draw = () => {
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        buckets.forEach((bucket, alphaStep) => {
          if (!bucket.length) return;
          context.fillStyle = colorStrings[alphaStep];
          context.beginPath();
          for (const index of bucket) {
            const x = homeX[index] + offX[index];
            const y = homeY[index] + offY[index];
            context.moveTo(x + radius[index], y);
            context.arc(x, y, radius[index], 0, TAU);
          }
          context.fill();
        });
      };

      const stop = () => {
        if (animationFrame !== null) cancelAnimationFrame(animationFrame);
        animationFrame = null;
      };

      const loop = () => {
        const moving = step();
        draw();
        animationFrame = moving && onScreen && !document.hidden ? requestAnimationFrame(loop) : null;
      };

      const wake = () => {
        if (animationFrame === null && onScreen && !document.hidden) {
          animationFrame = requestAnimationFrame(loop);
        }
      };

      const onPointerMove = (event) => {
        const rect = frame.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
          mouseActive = false;
          return;
        }
        if (!mouseActive) {
          smooth.x = previous.x = x;
          smooth.y = previous.y = y;
        }
        raw.x = x;
        raw.y = y;
        mouseActive = true;
        wake();
      };
      const onPointerLeave = () => {
        mouseActive = false;
      };

      const listen = (on) => {
        if (on === listening) return;
        listening = on;
        const method = on ? "addEventListener" : "removeEventListener";
        window[method]("pointermove", onPointerMove, { passive: true });
        document.documentElement[method]("pointerleave", onPointerLeave);
      };

      const redraw = () => {
        step();
        draw();
      };

      const resizeObserver = new ResizeObserver(() => {
        if (resize()) redraw();
      });
      const intersectionObserver = new IntersectionObserver((entries) => {
        onScreen = entries.some((entry) => entry.isIntersecting);
        listen(onScreen);
        if (!onScreen) {
          mouseActive = false;
          stop();
        }
      });
      const themeObserver = new MutationObserver(() => {
        applyTheme();
        redraw();
      });
      const onVisibility = () => {
        if (document.hidden) stop();
        else wake();
      };

      applyTheme();
      resize();
      redraw();
      resizeObserver.observe(frame);
      intersectionObserver.observe(frame);
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
      document.addEventListener("visibilitychange", onVisibility);

      return () => {
        stop();
        listen(false);
        resizeObserver.disconnect();
        intersectionObserver.disconnect();
        themeObserver.disconnect();
        document.removeEventListener("visibilitychange", onVisibility);
      };
    }
  }, [variant, badge]);

  const layer = {
    position: "absolute",
    margin: 0,
    padding: 0,
    border: 0,
    borderRadius: 0,
    maxWidth: "none",
    pointerEvents: "none",
    userSelect: "none",
  };
  const place = ({ x, y, w, h }) => ({
    ...layer,
    left: `${((x - VIEW.x) / VIEW.w) * 100}%`,
    top: `${((y - VIEW.y) / VIEW.h) * 100}%`,
    width: `${(w / VIEW.w) * 100}%`,
    height: `${(h / VIEW.h) * 100}%`,
  });
  // The wordmark and the badge, scaled together around their shared centre.
  const MARK_SCALE = 0.85;
  const centreX = (WORDMARK.x + BADGE.x + BADGE.w) / 2;
  const centreY = (Math.min(WORDMARK.y, BADGE.y) + Math.max(WORDMARK.y + WORDMARK.h, BADGE.y + BADGE.h)) / 2;
  const shrink = ({ x, y, w, h }) => ({
    x: centreX + (x - centreX) * MARK_SCALE,
    y: centreY + (y - centreY) * MARK_SCALE,
    w: w * MARK_SCALE,
    h: h * MARK_SCALE,
  });
  // The map fades out softly right at the panel's edges.
  const fade =
    "linear-gradient(to right, transparent, #000 9%, #000 91%, transparent), " +
    "linear-gradient(to bottom, transparent, #000 12%, #000 88%, transparent)";

  // The panel behind the map, cut close around it so the dots reach its
  // edges: a little darker than the original cover's #2A2A2A in dark mode,
  // light grey in light mode.
  const panelFill = { ...layer, inset: 0 };

  return (
    <div
      role="img"
      aria-label={alt}
      className="not-prose"
      style={{
        position: "relative",
        aspectRatio: `${VIEW.w} / ${VIEW.h}`,
        margin: "24px 0",
        borderRadius: 16,
        overflow: "hidden",
      }}
    >
      <div aria-hidden="true" className="block dark:hidden" style={{ ...panelFill, background: "#F3F3F1" }} />
      <div aria-hidden="true" className="hidden dark:block" style={{ ...panelFill, background: "#252524" }} />
      <div ref={frameRef} style={{ position: "absolute", inset: 0 }}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          ...layer,
          display: "block",
          inset: 0,
          width: "100%",
          height: "100%",
          WebkitMaskImage: fade,
          maskImage: fade,
          WebkitMaskComposite: "source-in",
          maskComposite: "intersect",
        }}
      />
      <img src="/images/light_mode/introduction-cover-wordmark.png" alt="" aria-hidden="true" draggable="false" className="block dark:hidden" style={place(shrink(WORDMARK))} />
      <img src="/images/dark_mode/introduction-cover-wordmark.png" alt="" aria-hidden="true" draggable="false" className="hidden dark:block" style={place(shrink(WORDMARK))} />
      <img src={badgeSrc} alt="" aria-hidden="true" draggable="false" style={{ ...place(shrink(BADGE)), display: "block" }} />
      </div>
    </div>
  );
};
