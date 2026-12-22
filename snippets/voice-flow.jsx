// The voice agent diagram of the Welcome page ("How a voice agent works").
// The customer and Pearl talk over the phone line. During the call, Pearl can
// transfer the call to your team and exchanges requests with your systems;
// after it, Pearl produces the results and webhooks send them to your systems.
// Two drawings of the same picture: a wide one (640 × 296, shown 14 % larger)
// and a tall one (320 × 470) for narrow columns. css/custom.css shows the one that fits, with
// a container query on .vflow. Links and nodes are SVG; names and link labels
// are HTML on top, so each pill sizes to its text. A link fades out under its
// pill (an SVG mask).
// The shimmer tells the call in order, then rests: the customer and Pearl
// talk (both ways), Pearl transfers and sends requests (the response comes
// back), then after the call the results go out by webhook. A sweep is a
// light that runs along its link at a steady speed: overlapping dashes of
// rising length, softened by a blur, so the light fades out on both sides,
// and a short bright core. Driven by requestAnimationFrame while the diagram
// is on screen; nothing moves when the reader asks for reduced motion.
export const VoiceFlow = () => {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    const SPEED = 210; // px per second
    const PAD = 50; // the light starts and ends this far outside its link
    const CYCLE = 6.8; // seconds, rest included

    const sweeps = [...root.querySelectorAll(".vflow-sweep")].map((group) => ({
      group,
      layers: [...group.querySelectorAll("path")],
      start: Number(group.dataset.start),
      back: group.dataset.back === "1",
      length: 0,
    }));

    // A drawing hidden by the container query has no length yet: measured
    // once it shows. The gap keeps a single dash on the link.
    const measure = (sweep) => {
      sweep.length = sweep.layers[0].getTotalLength();
      sweep.layers.forEach((path) => {
        path.style.strokeDasharray = `${path.dataset.dash} ${sweep.length * 3 + 400}`;
      });
    };

    let frame = 0;
    let running = false;
    let origin = 0;

    const tick = (now) => {
      const t = ((now - origin) / 1000) % CYCLE;
      for (const sweep of sweeps) {
        if (!sweep.length) measure(sweep);
        const travelled = (t - sweep.start) * SPEED;
        const on = sweep.length > 0 && travelled >= 0 && travelled <= sweep.length + PAD * 2;
        sweep.group.style.visibility = on ? "visible" : "hidden";
        if (!on) continue;
        const centre = sweep.back ? sweep.length + PAD - travelled : travelled - PAD;
        sweep.layers.forEach((path) => {
          path.style.strokeDashoffset = `${Number(path.dataset.dash) / 2 - centre}`;
        });
      }
      frame = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !running) {
        running = true;
        origin = performance.now();
        frame = requestAnimationFrame(tick);
      } else if (!entry.isIntersecting && running) {
        running = false;
        cancelAnimationFrame(frame);
      }
    });
    observer.observe(root);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  const ICONS = {
    user: ["M12 11.5a3.5 3.5 0 1 0 0-7a3.5 3.5 0 0 0 0 7Z", "M5 19.5c.8-3.2 3.6-5 7-5s6.2 1.8 7 5"],
    users: [
      "M9 11.5a3.2 3.2 0 1 0 0-6.4a3.2 3.2 0 0 0 0 6.4Z",
      "M3.5 19.5c.6-2.9 2.8-4.6 5.5-4.6s4.9 1.7 5.5 4.6",
      "M15.5 5.3a3.2 3.2 0 0 1 0 6",
      "M17.5 15.2c1.5.7 2.6 2.2 3 4.3",
    ],
    code: ["M8.5 8 4.5 12l4 4", "m15.5 8 4 4-4 4", "m13.5 5.5-3 13"],
    file: [
      "M14 3.5H7.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8z",
      "M14 3.5V8h4.5",
      "M9 12.5h6M9 16h4",
    ],
    phone: [
      "M6.5 3.5h2.6l1.6 4.2-2 1.3a10.5 10.5 0 0 0 6.3 6.3l1.3-2 4.2 1.6v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z",
    ],
  };

  // The layers of a sweep, in px: the soft body (blurred) and the core.
  const GLOW = [
    { dash: 12, width: 2, opacity: 0.22 },
    { dash: 26, width: 2, opacity: 0.2 },
    { dash: 42, width: 2, opacity: 0.18 },
    { dash: 62, width: 2, opacity: 0.16 },
    { dash: 86, width: 2, opacity: 0.14 },
    { dash: 50, width: 7, opacity: 0.08 },
  ];
  const CORE = { dash: 10, width: 1.6, opacity: 0.95 };

  // A pill sits on a straight line (default), on an upright line (upright) or
  // on a curve (slant); the fade around it is shaped to match.
  // Coordinates are drawn at scale 1; `scale` enlarges a whole drawing (the
  // wide one fills the 730 px column; its text sizes are in css/custom.css).
  const LAYOUTS = [
    {
      key: "wide",
      scale: 1.14,
      width: 640,
      height: 296,
      pearl: [320, 125],
      nodes: [
        { at: [70, 125], icon: "user" },
        { at: [510, 50], icon: "users" },
        { at: [510, 175], icon: "code" },
        { at: [320, 235], icon: "file" },
      ],
      links: [
        { d: "M92 125H293", at: 0, backAt: 0.9 },
        { d: "M345 115C420 115 430 50 488 50", at: 1.9 },
        { d: "M345 135C420 135 430 175 488 175", at: 1.9, backAt: 2.8 },
        { d: "M320 152V213", at: 3.8 },
        { d: "M342 235H495Q510 235 510 220V197", at: 4.4 },
      ],
      pills: [
        { at: [190, 125], text: "Phone call", width: 92, phone: true },
        { at: [424, 82], text: "Transfer", width: 64, slant: true },
        { at: [424, 155], text: "Requests", width: 68, slant: true },
        { at: [320, 185], text: "After the call", width: 86, upright: true },
        { at: [420, 235], text: "Webhooks", width: 74 },
      ],
      names: [
        { at: [70, 160], text: "Customer" },
        { at: [320, 85], text: "Pearl" },
        { at: [538, 50], text: "Your team", left: true },
        { at: [538, 175], text: "Your systems", left: true },
        { at: [320, 268], text: "Results" },
      ],
    },
    {
      key: "tall",
      scale: 1,
      width: 320,
      height: 470,
      pearl: [160, 170],
      nodes: [
        { at: [160, 36], icon: "user" },
        { at: [75, 300], icon: "users" },
        { at: [245, 300], icon: "code" },
        { at: [160, 420], icon: "file" },
      ],
      links: [
        { d: "M160 58V143", at: 0, backAt: 0.9 },
        { d: "M145 190C112 232 75 242 75 278", at: 1.9 },
        { d: "M175 190C208 232 245 242 245 278", at: 1.9, backAt: 2.8 },
        { d: "M160 197V398", at: 3.8 },
        { d: "M182 420H283Q298 420 298 405V315Q298 300 283 300H267", at: 4.9 },
      ],
      pills: [
        { at: [160, 98], text: "Phone call", width: 92, phone: true, upright: true },
        { at: [97, 236], text: "Transfer", width: 64, slant: true },
        { at: [223, 236], text: "Requests", width: 68, slant: true },
        { at: [160, 300], text: "After the call", width: 86, upright: true },
        { at: [232, 420], text: "Webhooks", width: 74 },
      ],
      names: [
        { at: [188, 36], text: "Customer", left: true },
        { at: [195, 170], text: "Pearl", left: true },
        { at: [75, 334], text: "Your team" },
        { at: [245, 334], text: "Your systems" },
        { at: [160, 454], text: "Results" },
      ],
    },
  ];

  const icon = (name) => ICONS[name].map((d) => <path key={d} d={d} />);

  const fade = (key, pill) => {
    const half = pill.width / 2;
    const [rx, ry] = pill.upright ? [half + 6, 34] : pill.slant ? [half + 18, 32] : [half + 26, 24];
    return <ellipse key={pill.text} cx={pill.at[0]} cy={pill.at[1]} rx={rx} ry={ry} fill={`url(#vflow-fade-${key})`} />;
  };

  const layer = (link, part, className) => (
    <path
      key={`${part.dash}-${part.width}`}
      className={className}
      d={link.d}
      data-dash={part.dash}
      strokeWidth={part.width}
      strokeOpacity={part.opacity}
    />
  );

  const sweep = (key, link, back) => (
    <g
      key={`${link.d}-${back ? "back" : "on"}`}
      className="vflow-sweep"
      data-start={back ? link.backAt : link.at}
      data-back={back ? "1" : "0"}
      style={{ visibility: "hidden" }}
    >
      <g filter={`url(#vflow-soft-${key})`}>{GLOW.map((part) => layer(link, part, "vflow-glow"))}</g>
      {layer(link, CORE, "vflow-core")}
    </g>
  );

  const drawing = (layout) => {
    const { key, width, height, pearl, scale } = layout;
    // The SVG keeps the scale-1 coordinates in its viewBox; the HTML labels
    // are placed in scaled px.
    const place = (at) => ({ left: Math.round(at[0] * scale), top: Math.round(at[1] * scale) });
    return (
      <div key={key} className={`vflow-${key}`} aria-hidden="true">
        <div className="vflow-stage" style={{ width: Math.round(width * scale), height: Math.round(height * scale) }}>
          <svg width={Math.round(width * scale)} height={Math.round(height * scale)} viewBox={`0 0 ${width} ${height}`}>
            <defs>
              <radialGradient id={`vflow-fade-${key}`}>
                <stop offset="0" stopColor="#000" />
                <stop offset="0.5" stopColor="#000" />
                <stop offset="1" stopColor="#fff" />
              </radialGradient>
              <mask id={`vflow-mask-${key}`} maskUnits="userSpaceOnUse" x="0" y="0" width={width} height={height}>
                <rect width={width} height={height} fill="#fff" />
                {layout.pills.map((pill) => fade(key, pill))}
              </mask>
              <filter id={`vflow-soft-${key}`} filterUnits="userSpaceOnUse" x="-20" y="-20" width={width + 40} height={height + 40}>
                <feGaussianBlur stdDeviation="1.4" />
              </filter>
            </defs>
            <g mask={`url(#vflow-mask-${key})`}>
              {layout.links.map((link) => (
                <path key={link.d} className="vflow-line" d={link.d} />
              ))}
              {layout.links.map((link) => sweep(key, link, false))}
              {layout.links.map((link) => (link.backAt === undefined ? null : sweep(key, link, true)))}
            </g>
            {layout.nodes.map((node) => (
              <g key={node.icon}>
                <circle className="vflow-node" cx={node.at[0]} cy={node.at[1]} r="20" />
                <svg className="vflow-icon" x={node.at[0] - 9} y={node.at[1] - 9} width="18" height="18" viewBox="0 0 24 24">
                  {icon(node.icon)}
                </svg>
              </g>
            ))}
            <circle className="vflow-pearl" cx={pearl[0]} cy={pearl[1]} r="25" />
            <image className="vflow-mark" href="/logo/logo-pearl-mark-black-128.png" x={pearl[0] - 11} y={pearl[1] - 11} width="22" height="22" />
          </svg>
          {layout.names.map((name) => (
            <span key={name.text} className={`vflow-name${name.left ? " vflow-name-left" : ""}`} style={place(name.at)}>
              {name.text}
            </span>
          ))}
          {layout.pills.map((pill) => (
            <span key={pill.text} className="vflow-pill" style={place(pill.at)}>
              {pill.phone ? <svg viewBox="0 0 24 24">{icon("phone")}</svg> : null}
              {pill.text}
            </span>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div
      ref={rootRef}
      className="vflow not-prose"
      role="img"
      aria-label="How a voice agent works. The customer, on an inbound or an outbound call, and Pearl talk both ways over the phone line: an NLPearl number, Twilio or Custom VoIP. Pearl, your voice agent, is made of a voice engine, a flow and a knowledge base. During the call, Pearl can transfer the call to your team, where a human agent takes over, and it sends requests to your systems (APIs, CRM, calendar), which send responses back. After the call, Pearl produces the results (summary, transcript, recording), and webhooks deliver them to your systems."
    >
      {LAYOUTS.map(drawing)}
    </div>
  );
};
