// folio-slider/core.js
function demoMotion(stage, advance, { button, interval = 4300, allowed = () => true } = {}) {
  const doc = stage.ownerDocument, win = doc.defaultView;
  const preference = win.matchMedia("(prefers-reduced-motion: reduce)");
  let inView = false, enabled = true, id, hold = 0;
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    reset();
  }, { threshold: 0.18 });
  const guard = () => inView && enabled && !preference.matches && !doc.hidden;
  const label = () => {
    if (button) {
      button.textContent = enabled ? "Pause motion" : "Resume motion";
      button.hidden = preference.matches;
      button.setAttribute("aria-label", button.textContent);
    }
  };
  const reset = () => {
    clearInterval(id);
    id = void 0;
    label();
    if (guard()) id = setInterval(() => {
      if (guard() && performance.now() > hold && !stage.matches(":hover,:focus-within") && allowed()) advance(1);
    }, interval);
  };
  const toggle = () => {
    enabled = !enabled;
    reset();
  };
  const pauseBriefly = () => {
    hold = performance.now() + interval;
  };
  stage.addEventListener("pointerdown", pauseBriefly);
  button?.addEventListener("click", toggle);
  doc.addEventListener("visibilitychange", reset);
  preference.addEventListener("change", reset);
  label();
  observer.observe(stage);
  return () => {
    clearInterval(id);
    observer.disconnect();
    doc.removeEventListener("visibilitychange", reset);
    preference.removeEventListener("change", reset);
    stage.removeEventListener("pointerdown", pauseBriefly);
    button?.removeEventListener("click", toggle);
  };
}

// slider-studio/rail.js
var wrap = (n, l) => (n % l + l) % l;
var delta = (i, x, n) => wrap(i - x + n / 2, n) - n / 2;
function rail(host, items, config) {
  if (!items?.length) {
    host.textContent = "No media available";
    return () => {
    };
  }
  const doc = host.ownerDocument, root = doc.createElement("div");
  host.append(root);
  const shadow = root.attachShadow({ mode: "open" }), style = doc.createElement("style");
  style.textContent = `
 :host{display:block;color:#15302c;font:14px/1.35 system-ui;background:#e9eee9;--c:#163f3b}
 *{box-sizing:border-box}button,select{font:inherit}button{cursor:pointer}
 .stage{height:clamp(310px,58vh,580px);overflow:hidden;perspective:950px;position:relative;touch-action:pan-y;outline:none;isolation:isolate}
 .stage:focus-visible{outline:3px solid var(--c);outline-offset:-3px}
 .card{--r:8px;position:absolute;top:50%;left:50%;width:var(--w,44%);height:var(--h,78%);padding:0;border:0;border-radius:var(--r);overflow:hidden;background:#b2bcb2;color:white;will-change:transform;backface-visibility:hidden;box-shadow:0 14px 40px #102c2335}
 .card:focus-visible{outline:3px solid white;outline-offset:-7px}
 .card img,.card video{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}
 .card span{position:absolute;left:8px;bottom:8px;max-width:calc(100% - 16px);border-radius:4px;padding:5px 8px;background:#0a2825d9;text-align:left;opacity:0}
 .card:hover span,.card:focus-visible span{opacity:1}
 .bar{display:flex;gap:9px;align-items:center;padding:12px 14px;min-height:62px;border-top:1px solid #12413436}.title{margin-right:auto;font-weight:650;min-width:0}
 .bar button,.bar select{min-height:42px;border:1px solid #173c36;border-radius:5px;background:transparent;color:inherit;padding:6px 12px}
 .bar button:focus-visible,.bar select:focus-visible{outline:2px solid var(--c);outline-offset:2px}
 .banner{position:absolute;inset:50% 0 auto;transform:translateY(-50%);margin:0;text-align:center;font:clamp(30px,7vw,95px)/.95 Georgia,serif;letter-spacing:-.06em;color:#17443c;pointer-events:none}
 .ambient{position:absolute;inset:20% -30%;background:radial-gradient(ellipse,#abdbb5,transparent 65%);pointer-events:none;filter:blur(33px)}
 @media(max-width:550px){.bar{padding:8px;gap:4px}.bar button,.bar select{padding:4px 8px}.stage{height:clamp(275px,55vh,450px)}}
 ` + config.css;
  const stage = doc.createElement("div");
  stage.className = "stage";
  stage.tabIndex = 0;
  stage.setAttribute("role", "region");
  stage.setAttribute("aria-label", config.name);
  const bar = doc.createElement("div");
  bar.className = "bar";
  const label = doc.createElement("span");
  label.className = "title";
  label.setAttribute("aria-live", "polite");
  const button = (label2, fn) => {
    const b = doc.createElement("button");
    b.type = "button";
    b.textContent = label2;
    b.addEventListener("click", fn);
    return b;
  };
  let position = 0, target = 0, mode = config.modes?.[0] ?? "", last = 0, raf = 0, drag = null, visited = true, playing = Boolean(config.drift), wheelAt = 0, suppress = 0;
  const mq = matchMedia("(prefers-reduced-motion:reduce)"), n = items.length;
  const rows = config.double ? 2 : 1;
  const move = (k) => {
    target = Math.round(target) + k;
    announce();
  };
  const announce = () => {
    const j = wrap(Math.round(target), n);
    label.textContent = items[j].title ?? "Slide " + (j + 1);
    cards.forEach(({ el, i, row }) => {
      el.tabIndex = i === j && row === 0 ? 0 : -1;
      el.setAttribute("aria-current", i === j && row === 0 ? "true" : "false");
    });
  };
  const prev = button("Previous", () => move(-1)), next = button("Next", () => move(1));
  bar.append(label, prev, next);
  if (config.modes) {
    const select = doc.createElement("select");
    select.setAttribute("aria-label", "Transition");
    for (const m of config.modes) {
      const opt = doc.createElement("option");
      opt.value = opt.textContent = m;
      select.append(opt);
    }
    select.addEventListener("change", () => {
      mode = select.value;
    });
    bar.append(select);
  }
  let pause;
  if (config.drift) {
    pause = button(mq.matches ? "Play" : "Pause", () => {
      playing = !playing;
      pause.textContent = playing ? "Pause" : "Play";
      if (playing && mq.matches) move(1);
    });
    if (mq.matches) playing = false;
    bar.append(pause);
  }
  if (config.heading) {
    const h = doc.createElement("h2");
    h.className = "banner";
    h.textContent = config.heading;
    stage.append(h);
  }
  if (config.ambient) {
    const a = doc.createElement("div");
    a.className = "ambient";
    stage.prepend(a);
  }
  const cards = [];
  for (let row = 0; row < rows; row++) items.forEach((item, i) => {
    const b = doc.createElement("button");
    b.className = "card";
    b.type = "button";
    b.setAttribute("aria-label", item.title ?? "Slide " + (i + 1));
    const v = item.type === "video" && config.video && !item.poster;
    const m = doc.createElement(v ? "video" : "img");
    m.src = item.poster || item.src || "";
    if (v) {
      m.muted = true;
      m.playsInline = true;
      m.preload = "metadata";
    } else {
      m.alt = item.alt || "";
      m.draggable = false;
    }
    const caption = doc.createElement("span");
    caption.textContent = item.title || "";
    b.append(m, caption);
    if (row > 0) {
      b.setAttribute("aria-hidden", "true");
    }
    b.addEventListener("click", () => {
      if (performance.now() < suppress) return;
      const at = wrap(Math.round(target), n);
      if (i !== at) {
        target += delta(i, target, n);
        target = Math.round(target);
        announce();
      } else if (v) {
        if (m.paused) m.play().catch(() => {
        });
        else m.pause();
      }
    });
    stage.append(b);
    cards.push({ el: b, i, row, media: m });
  });
  shadow.append(style, stage, bar);
  announce();
  function draw(t = performance.now()) {
    raf = 0;
    if (!visited || doc.hidden) {
      last = 0;
      return;
    }
    const dt = last ? Math.min(40, t - last) : 16;
    last = t;
    if (playing && visited && !doc.hidden && !drag && !mq.matches && !stage.matches(":hover,:focus-within")) target += dt * config.drift;
    if (!drag) position = mq.matches ? target : position + (target - position) * (1 - Math.exp(-dt / 82));
    const w = stage.clientWidth || 600, h = stage.clientHeight || 340;
    for (const { el, i, row, media } of cards) {
      const d = delta(i, config.double && row ? -position + 0.33 : position, n);
      const p = config.layout(d, { w, h, i, row, n, t, mode, reduced: mq.matches });
      el.style.transform = "translate(-50%, -50%) " + p.transform;
      el.style.opacity = p.opacity ?? 1;
      el.style.zIndex = p.z ?? Math.round(100 - Math.abs(d) * 10);
      el.style.visibility = (p.opacity ?? 1) < 0.015 ? "hidden" : "visible";
      media.style.transform = p.inner || "";
      el.style.filter = p.filter || "";
    }
    raf = requestAnimationFrame(draw);
  }
  const stopDrag = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    if (drag.moved) {
      suppress = performance.now() + 220;
      target = Math.round(position + (mq.matches || e.type !== "pointerup" ? 0 : Math.max(-1, Math.min(1, drag.v * 110))));
      announce();
    }
    drag = null;
  };
  stage.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, p: position, last: e.clientX, t: performance.now(), moved: false, v: 0 };
  });
  stage.addEventListener("pointermove", (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy))) return;
    if (!drag.moved) {
      drag.moved = true;
      stage.setPointerCapture(e.pointerId);
    }
    const div = Math.max(120, stage.clientWidth * 0.24);
    const t = performance.now();
    drag.v = (drag.last - e.clientX) / div / Math.max(1, t - drag.t);
    drag.last = e.clientX;
    drag.t = t;
    position = target = drag.p - dx / div;
  });
  stage.addEventListener("pointerup", stopDrag);
  stage.addEventListener("pointercancel", stopDrag);
  stage.addEventListener("lostpointercapture", (e) => {
    if (e.target === stage) stopDrag(e);
  });
  stage.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      move(e.key === "ArrowLeft" ? -1 : 1);
    }
  });
  stage.addEventListener("wheel", (e) => {
    const amount = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
    if (!amount) return;
    e.preventDefault();
    if (performance.now() - wheelAt > 210) {
      wheelAt = performance.now();
      move(Math.sign(amount));
    }
  }, { passive: false });
  let stop;
  if (!config.drift) {
    const toggle = button("Pause motion", () => {
    });
    bar.append(toggle);
    stop = demoMotion(stage, move, { button: toggle, allowed: () => items.length > 1 });
  }
  const wake = () => {
    if (visited && !doc.hidden && !raf) raf = requestAnimationFrame(draw);
  };
  const io = typeof IntersectionObserver === "function" ? new IntersectionObserver((e) => {
    visited = e.at(-1)?.isIntersecting ?? true;
    wake();
  }) : null;
  io?.observe(stage);
  doc.addEventListener("visibilitychange", wake);
  wake();
  return () => {
    cancelAnimationFrame(raf);
    io?.disconnect();
    stop?.();
    doc.removeEventListener("visibilitychange", wake);
    root.remove();
  };
}

// slider-studio/index.js
var modes = ["Slide", "Fade", "Parallax", "Zoom", "Stack", "Cards", "Flip"];
var mount = (host, items) => rail(host, items, { name: "Slider Studio", video: true, modes, css: ":host{background:#eeebe2;color:#2e302a}.stage{--w:69%;--h:86%;background:linear-gradient(125deg,#d0d5c9,#eee9db)}.card{--r:4px;border:1px solid #777e72}", layout(d, { w, mode }) {
  const a = Math.abs(d), o = Math.max(0, 1 - a);
  const effects = {
    Slide: ["translateX(" + d * w * 0.715 + "px)", a < 1.65 ? 1 : 0],
    Fade: ["translateZ(" + -a * 2 + "px)", o],
    Parallax: ["translateX(" + d * w * 0.715 + "px)", a < 1.65 ? 1 : 0, "translateX(" + -d * 6 + "%) scale(1.2)"],
    Zoom: ["scale(" + (1 + a * 0.48) + ")", o, "translateX(" + -d * 4 + "%) scale(1.15)"],
    Stack: ["translateX(" + d * w * 0.14 + "px) translateY(" + d * 10 + "px) rotate(" + d * 4 + "deg) scale(" + Math.max(0.6, 1 - a * 0.14) + ")", Math.max(0, 1 - a * 0.28)],
    Cards: ["translateX(" + d * w * 0.25 + "px) translateY(" + a * 19 + "px) rotate(" + d * 11 + "deg) scale(" + Math.max(0.55, 1 - a * 0.14) + ")", Math.max(0, 1 - a * 0.25)],
    Flip: ["translateX(" + d * w * 0.25 + "px) rotateY(" + d * 75 + "deg)", a < 1 ? o : 0]
  };
  const [transform, opacity, inner] = effects[mode] || effects.Slide;
  return { transform, opacity, inner };
} });
export {
  mount
};
