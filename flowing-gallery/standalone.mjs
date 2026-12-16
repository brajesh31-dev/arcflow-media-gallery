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

// flowing-gallery/index.js
function mount(host, items = []) {
  const { shell, destroy } = create(host, "Flowing Gallery", `
 .shell{background:#edede6;padding:9px 0}.stage{overflow:hidden}.row{display:flex;width:max-content;gap:8px;margin:8px 0;animation:drift 27s linear infinite}.row:nth-child(2){animation-direction:reverse;animation-duration:32s}
 .row:hover,.row:focus-within,.shell:not(.onscreen) .row,.shell.paused .row,.shell:has(dialog) .row{animation-play-state:paused}
 @keyframes drift{from{margin-left:-210px}to{margin-left:-650px}}
 .tile{border:0;padding:0;flex:0 0 clamp(102px,22vw,230px);height:clamp(115px,19vw,220px);overflow:hidden;background:#d4d5c9;transition:flex-basis .4s ease}.tile:nth-child(3n){flex-basis:clamp(135px,29vw,290px)}.tile.hot,.tile:hover,.tile:focus-visible{flex-basis:clamp(160px,35vw,355px)}
 .pause{display:block;margin:6px auto 2px;padding:6px 12px;min-height:40px;border:1px solid #4d5143;background:#f7f7f0}
 `);
  if (!items.length) return destroy;
  const stage = make("div", "stage");
  shell.append(stage);
  let current = 0, touch = -1, phase = 0;
  const drag = gestures(stage, (n) => {
    phase += n;
    stage.querySelectorAll(".row").forEach((r, i) => r.style.transform = `translateX(${(i % 2 === 0 ? -1 : 1) * Math.max(-5, Math.min(5, phase)) * 45}px)`);
  });
  for (let r = 0; r < 3; r++) {
    const row = make("div", "row");
    stage.append(row);
    const data = Array.from({ length: Math.max(12, items.length) }, (_, i) => items[mod(i + r * 2, items.length)]);
    tiles(data, row, (i, b, e) => {
      if (drag(e)) return;
      current = mod(i + r * 2, items.length);
      if (matchMedia("(pointer:coarse)").matches && touch !== current) {
        shell.querySelectorAll(".hot").forEach((a) => a.classList.remove("hot"));
        b.classList.add("hot");
        touch = current;
        return;
      }
      viewer(shell, items, current);
    });
  }
  const pause = make("button", "pause", "Pause drift");
  pause.type = "button";
  shell.append(pause);
  pause.addEventListener("click", () => {
    const v = shell.classList.toggle("paused");
    pause.textContent = v ? "Resume drift" : "Pause drift";
  });
  const io = new IntersectionObserver(([e]) => shell.classList.toggle("onscreen", e.isIntersecting));
  io.observe(stage);
  const sync = () => {
    shell.classList.toggle("onscreen", !document.hidden && stage.getBoundingClientRect().bottom > 0 && stage.getBoundingClientRect().top < innerHeight);
  };
  document.addEventListener("visibilitychange", sync);
  return () => {
    io.disconnect();
    document.removeEventListener("visibilitychange", sync);
    destroy();
  };
}
export {
  mount
};
