// folio-slider/core.js
var mod = (n, l) => (n % l + l) % l;
var offset = (i, c, l) => mod(i - c + l / 2, l) - l / 2;
function make(tag, cls = "", str = "") {
  const e = document.createElement(tag);
  e.className = cls;
  e.textContent = str;
  return e;
}
function media(item) {
  const i = make("img");
  i.src = item.poster || item.src;
  i.alt = item.alt || "";
  i.draggable = false;
  i.decoding = "async";
  return i;
}
function create(host, name, css) {
  const wrap = make("div");
  host.replaceChildren(wrap);
  const root = wrap.attachShadow({ mode: "open" });
  const style = make("style", "", ":host{display:block;color:#242822;font-family:system-ui,sans-serif;container-type:inline-size}*,*::before,*::after{box-sizing:border-box}button{font:inherit;color:inherit;cursor:pointer}button:focus-visible{outline:2px solid #b33a26;outline-offset:3px}button:disabled{opacity:.4;cursor:default}.shell{position:relative;min-width:0;width:100%;overflow:hidden}.stage{position:relative;touch-action:pan-y;user-select:none}.stage img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}.bar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 0}.bar button{min-width:44px;min-height:44px;border:1px solid currentColor;background:transparent;border-radius:50%}.title{flex:1;font-size:.85rem;padding-inline:10px}.nav{display:flex;gap:6px}@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}" + css);
  const shell = make("section", "shell");
  shell.setAttribute("aria-label", name);
  root.append(style, shell);
  return { wrap, root, shell, destroy: () => wrap.remove() };
}
function controls(shell, step, role = "Selected item") {
  const bar = make("div", "bar"), title = make("span", "title"), nav = make("div", "nav");
  title.setAttribute("aria-live", "polite");
  title.setAttribute("aria-label", role);
  for (const [n, label, sign] of [[-1, "Previous image", "\u2190"], [1, "Next image", "\u2192"]]) {
    const b = make("button", "", sign);
    b.type = "button";
    b.setAttribute("aria-label", label);
    b.addEventListener("click", () => step(n));
    nav.append(b);
  }
  bar.append(title, nav);
  shell.append(bar);
  return title;
}
function gestures(stage, step, { move, done, wheel = true, enabled = () => true } = {}) {
  let p, suppressed = 0, roll = 0;
  stage.tabIndex = 0;
  stage.addEventListener("keydown", (e) => {
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      step(e.key === "ArrowLeft" ? -1 : 1);
    }
  });
  if (wheel) stage.addEventListener("wheel", (e) => {
    if (Math.abs(e.deltaX) < Math.abs(e.deltaY) || Math.abs(e.deltaX) < 10) return;
    e.preventDefault();
    if (performance.now() - roll > 220) {
      roll = performance.now();
      step(Math.sign(e.deltaX));
    }
  }, { passive: false });
  stage.addEventListener("pointerdown", (e) => {
    if (enabled() && e.button === 0 && e.isPrimary) p = { id: e.pointerId, x: e.clientX, y: e.clientY, drag: false };
  });
  stage.addEventListener("pointermove", (e) => {
    if (!p || p.id !== e.pointerId) return;
    const d = e.clientX - p.x;
    if (!p.drag) {
      if (Math.abs(d) < 8 || Math.abs(e.clientY - p.y) > Math.abs(d)) return;
      p.drag = true;
      stage.setPointerCapture(e.pointerId);
    }
    move?.(d);
  });
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) stage.addEventListener(event, (e) => {
    if (!p || p.id !== e.pointerId || event === "lostpointercapture" && e.target !== stage) return;
    const last = p;
    p = null;
    if (last.drag) {
      suppressed = performance.now() + 320;
      const d = e.clientX - last.x;
      done?.(d);
      if (event === "pointerup" && Math.abs(d) > 25) step(d < 0 ? 1 : -1);
    }
  });
  return (e) => e.detail !== 0 && performance.now() < suppressed;
}
function viewer(shell, items, initial) {
  const dlg = make("dialog"), h = make("div", "head"), caption = make("b"), close = make("button", "", "\xD7"), surface = make("div", "surface");
  const style = make("style", "", "dialog{border:0;background:#faf9f4;color:#252822;width:min(680px,94%);max-height:90vh;padding:14px}dialog::backdrop{background:#282922a1}dialog .surface{height:min(56vh,550px)}dialog .surface img,dialog video{object-fit:contain;height:100%;width:100%;display:block}dialog .head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-bottom:8px}dialog .head button{font-size:1.5rem;background:transparent;border:0;min-width:44px;min-height:44px}");
  close.type = "button";
  close.setAttribute("aria-label", "Close preview");
  h.append(caption, close);
  dlg.append(style, h, surface);
  shell.append(dlg);
  let idx = initial;
  function render() {
    const x = items[idx];
    caption.textContent = x.title || "";
    const visual = x.type === "video" ? make("video") : media(x);
    if (x.type === "video") {
      visual.src = x.src;
      visual.poster = x.poster || "";
      visual.controls = true;
      visual.playsInline = true;
    }
    surface.replaceChildren(visual);
  }
  controls(dlg, (n) => {
    idx = mod(idx + n, items.length);
    render();
  });
  dlg.addEventListener("keydown", (e) => {
    if (e.target.matches("video")) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      idx = mod(idx + (e.key === "ArrowRight" ? 1 : -1), items.length);
      render();
    }
  });
  close.addEventListener("click", () => dlg.close());
  dlg.addEventListener("close", () => dlg.remove(), { once: true });
  render();
  dlg.showModal();
  return dlg;
}
function tiles(items, stage, fn) {
  return items.map((x, i) => {
    const b = make("button", "tile");
    b.type = "button";
    b.setAttribute("aria-label", x.title || `Image ${i + 1}`);
    b.append(media(x));
    b.addEventListener("click", (e) => fn(i, b, e));
    stage.append(b);
    return b;
  });
}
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

// folio-slider/plane.js
function plane(host, items, spec) {
  const css = `
 .shell{background:${spec.paper};color:${spec.ink};padding:14px}
 .stage{height:clamp(250px,47vw,480px);perspective:950px;overflow:hidden;isolation:isolate}
 .tile{position:absolute;background:#c5c6b7;left:50%;top:50%;width:${spec.width};height:${spec.height};border:0;padding:0;overflow:hidden;border-radius:${spec.radius};box-shadow:0 10px 28px #0002;transition:transform .47s cubic-bezier(.2,.65,.19,1),opacity .47s,filter .48s}
 .stage.dragging .tile{transition:none}
 ` + (spec.css || "");
  const { shell, destroy } = create(host, spec.name, css);
  const stage = make("div", "stage");
  shell.append(stage);
  if (!items.length) return destroy;
  let cur = 0, pos = 0, travel = 0;
  const count = items.length;
  const update = (n, temporary = false) => {
    if (!temporary) {
      cur = mod(n, count);
      pos = cur;
      title.textContent = `${String(cur + 1).padStart(2, "0")} / ${count}  \xB7  ${items[cur].title || ""}`;
    }
    return cards.forEach((b, i) => {
      const d = offset(i, n, count), state = spec.pose(d, stage.clientWidth, spec);
      b.style.transform = `translate(-50%,-50%) ${state.transform}`;
      b.style.opacity = String(state.opacity);
      b.style.filter = state.filter || "";
      b.style.zIndex = String(state.z ?? 100 - Math.floor(Math.abs(d) * 12));
      b.style.pointerEvents = state.opacity < 0.12 ? "none" : "auto";
      b.tabIndex = i === cur ? 0 : -1;
      b.setAttribute("aria-current", String(i === cur));
    });
  };
  let stop;
  const drag = gestures(stage, (n) => update(cur + n), { move: (d) => {
    stage.classList.add("dragging");
    travel = d;
    update(pos - d / Math.min(270, Math.max(80, stage.clientWidth * 0.24)), true);
  }, done: () => {
    stage.classList.remove("dragging");
    if (Math.abs(travel) < 26) update(cur);
    travel = 0;
  } });
  const cards = tiles(items, stage, (i, b, e) => {
    if (drag(e)) return;
    if (i === cur) viewer(shell, items, i);
    else update(i);
  });
  if (spec.decorate) cards.forEach((b, i) => spec.decorate(b, items[i]));
  const title = controls(shell, (n) => update(cur + n));
  const play = make("button");
  play.type = "button";
  play.textContent = "Play";
  play.setAttribute("aria-label", "Auto advance");
  if (spec.autoplay) {
    shell.querySelector(".nav").prepend(play);
    stop = demoMotion(stage, () => update(cur + 1), { button: play, allowed: () => count > 1 && !shell.querySelector("dialog") });
  }
  const ro = new ResizeObserver(() => update(cur));
  ro.observe(stage);
  update(0);
  return () => {
    ro.disconnect();
    stop?.();
    destroy();
  };
}

// motion-carousel/index.js
function mount(host, items) {
  return plane(host, items, {
    name: "Motion Carousel",
    paper: "#181a21",
    ink: "#ffeedb",
    width: "min(30%,265px)",
    height: "76%",
    radius: "4px",
    autoplay: true,
    pose(d, w) {
      const a = Math.abs(d);
      return { transform: `translate3d(${d * w * 0.218}px,${Math.sin(d * 0.92) * 14 + Math.max(0, a - 0.6) ** 1.5 * 12}px,${-a * a * 44}px) rotateY(${Math.sin(d * 0.65) * 34}deg) rotateZ(${d * 3}deg) skewY(${d * -5}deg)`, opacity: a > 3 ? 0 : Math.max(0.1, 1 - a * 0.16), filter: `saturate(${1 - a * 0.09})` };
    },
    decorate(b) {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.setProperty("--glint", String(Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100))) + "%");
      });
    },
    css: '.shell::after{content:"";position:absolute;inset:67% 0 15%;z-index:0;pointer-events:none;background:repeating-linear-gradient(90deg,transparent 0 38px,#a19c8933 39px 40px);transform:perspective(300px) rotateX(58deg);opacity:.32}.tile::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at var(--glint,50%) 50%,#ffda8c45,transparent 65%);opacity:0;pointer-events:none;transition:opacity .25s}.tile:hover::after{opacity:1}'
  });
}
export {
  mount
};
