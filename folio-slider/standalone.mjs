// folio-slider/core.js
var mod = (n, l) => (n % l + l) % l;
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

// folio-slider/index.js
function mount(host, items = []) {
  const { shell, destroy } = create(host, "Folio Slider", `
 .shell{background:#191f1e;color:#f3efe5;padding:clamp(10px,3vw,25px)}
 .stage{height:clamp(220px,48vw,540px);display:flex;gap:6px;overflow:hidden}
 .tile{padding:0;border:0;background:#334139;position:relative;flex:1 1 0;min-width:0;overflow:hidden;transition:flex .54s cubic-bezier(.22,.68,.19,1)}
 .tile.current{flex-grow:6}.tile img{opacity:.72;transition:opacity .35s}.tile.current img{opacity:1}
 .tile span{position:absolute;bottom:0;left:0;padding:14px 10px;background:#111a;color:white;font:600 .85rem monospace;white-space:nowrap}.tile:not(.current) span{font-size:.68rem}
 `);
  const stage = make("div", "stage");
  shell.append(stage);
  if (!items.length) return destroy;
  const list = items.slice(0, 12);
  let cur = 0;
  const mark = (i) => {
    cur = mod(i, list.length);
    cards.forEach((b, j) => {
      b.classList.toggle("current", j === cur);
      b.setAttribute("aria-current", String(j === cur));
    });
    label.textContent = `${String(cur + 1).padStart(2, "0")} / ${list[cur].title || ""}`;
  };
  const drag = gestures(stage, (n) => mark(cur + n));
  const cards = tiles(list, stage, (i, b, e) => {
    if (drag(e)) return;
    if (i === cur) viewer(shell, list, i);
    else mark(i);
  });
  cards.forEach((b, i) => {
    b.append(make("span", "", String(i + 1).padStart(2, "0")));
    b.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse" && !e.buttons) mark(i);
    });
    b.addEventListener("focus", () => mark(i));
  });
  const label = controls(shell, (n) => mark(cur + n));
  const toggle = make("button", "", "Play");
  toggle.type = "button";
  toggle.style.cssText = "min-width:48px;border-radius:0;padding-inline:6px";
  shell.querySelector(".nav").prepend(toggle);
  const stop = demoMotion(stage, () => mark(cur + 1), { button: toggle, allowed: () => list.length > 1 && !shell.querySelector("dialog") });
  mark(0);
  return () => {
    stop();
    destroy();
  };
}
export {
  mount
};
