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

// media-carousel/index.js
var el = (tag, text = "") => Object.assign(document.createElement(tag), { textContent: text });
var mod = (x, n) => (x % n + n) % n;
var photo = (x) => {
  const img = el("img");
  img.alt = x.alt ?? x.title ?? "";
  img.draggable = false;
  if (x.poster || x.type !== "video") img.src = x.poster || x.src || "";
  return img;
};
function setup(host, items, name, css) {
  const shell = el("section"), root = shell.attachShadow({ mode: "open" }), style = el("style");
  style.textContent = ":host{display:block}*{box-sizing:border-box}button{cursor:pointer;color:inherit;font:inherit}button:focus-visible{outline:3px solid #e67535;outline-offset:3px}img,video{display:block;width:100%;height:100%;object-fit:cover}button:disabled{opacity:.45}" + css;
  const stage = el("div");
  stage.className = "stage";
  stage.tabIndex = 0;
  stage.setAttribute("role", "region");
  stage.setAttribute("aria-label", name);
  root.append(style, stage);
  host.append(shell);
  if (!items.length) stage.append(el("p", "No media"));
  return { stage, destroy: () => shell.remove() };
}
function btn(text, f, name = text) {
  const b = el("button", text);
  b.type = "button";
  b.setAttribute("aria-label", name);
  b.addEventListener("click", f);
  return b;
}
function keys(stage, f) {
  stage.addEventListener("keydown", (e) => {
    if (["ArrowLeft", "ArrowRight"].includes(e.key) && !e.target.matches("video")) {
      e.preventDefault();
      f(e.key === "ArrowLeft" ? -1 : 1);
    }
  });
}
function swipe(stage, move, release) {
  let x, y, dx = 0, id;
  stage.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || e.target.closest("video")) return;
    x = e.clientX;
    y = e.clientY;
    dx = 0;
    id = e.pointerId;
  });
  stage.addEventListener("pointermove", (e) => {
    if (id !== e.pointerId) return;
    const d = e.clientX - x;
    if (Math.abs(d) > Math.max(8, Math.abs(e.clientY - y)) || dx) {
      if (!dx) stage.setPointerCapture(id);
      dx = d;
      move(dx);
    }
  });
  for (const type of ["pointerup", "pointercancel"]) stage.addEventListener(type, (e) => {
    if (id === e.pointerId) {
      const result = e.type === "pointerup" ? dx : 0;
      id = void 0;
      dx = 0;
      release(result);
    }
  });
}
var reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function mount(host, items) {
  const { stage, destroy } = setup(host, items, "Media Carousel", `
 .stage{background:#faf9f7;color:#202020;padding:clamp(14px,4vw,36px);touch-action:pan-y}.hero{height:clamp(235px,55vh,600px);background:#dedbd4;position:relative;overflow:hidden}.hero video{background:#201f1e;object-fit:contain}.caption{display:flex;justify-content:space-between;align-items:center;gap:12px}.caption p{font:24px Georgia}.nav{display:flex;gap:8px}.nav button{border:1px solid #a09b92;background:none;padding:9px 12px}.repository{display:flex;gap:8px;overflow-x:auto;padding:4px}.repository button{width:82px;height:56px;flex:none;background:#eee;padding:0;border:2px solid transparent}.repository button[aria-pressed=true]{border-color:#9b4b26}
 `);
  if (!items.length) return destroy;
  const hero = el("div");
  hero.className = "hero";
  const band = el("div");
  band.className = "caption";
  const title = el("p");
  title.setAttribute("aria-live", "polite");
  const nav = el("div");
  nav.className = "nav";
  const tray = el("div");
  tray.className = "repository";
  let i = 0;
  function set(j) {
    i = mod(j, items.length);
    const x = items[i];
    let visual;
    if (x.type === "video") {
      visual = el("video");
      visual.controls = true;
      visual.playsInline = true;
      visual.preload = "metadata";
      if (x.poster) visual.poster = x.poster;
      visual.src = x.src;
    } else visual = photo(x);
    hero.replaceChildren(visual);
    if (!reduce()) visual.animate([{ opacity: 0.25, transform: "translateX(16px)" }, { opacity: 1, transform: "translateX(0)" }], { duration: 290 });
    title.textContent = x.title ?? "";
    chips.forEach((b, k) => b.setAttribute("aria-pressed", String(i === k)));
  }
  const chips = items.map((x, k) => {
    const b = btn("", () => set(k), x.title ?? "Media " + (k + 1));
    b.append(photo(x));
    return b;
  });
  tray.append(...chips);
  const step = (d) => set(i + d);
  nav.append(btn("\u2190", () => step(-1), "Previous media"), btn("\u2192", () => step(1), "Next media"));
  band.append(title, nav);
  stage.append(hero, band, tray);
  set(0);
  keys(stage, step);
  swipe(stage, () => {
  }, (x) => {
    if (Math.abs(x) > 25) step(-Math.sign(x));
  });
  const toggle = btn("Pause motion", () => {
  });
  nav.append(toggle);
  const stop = demoMotion(stage, step, { button: toggle, allowed: () => items.length > 1 });
  return () => {
    stop();
    destroy();
  };
}
export {
  mount
};
