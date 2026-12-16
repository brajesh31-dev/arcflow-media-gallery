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

// liquid-carousel/index.js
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
  const { stage, destroy } = setup(host, items, "Liquid Carousel", `
 .stage{background:#161616;color:#f8f3e9;display:grid;position:relative;grid-template-rows:1fr auto;min-height:min(72vh,650px);padding:clamp(15px,4vw,52px);touch-action:pan-y;isolation:isolate;overflow:hidden}
 .plate{height:clamp(240px,53vh,560px);position:relative;overflow:hidden;border-radius:3px}.plate img{transform:scale(1.10)}
 .lens{position:absolute;left:40%;top:5%;width:34%;height:90%;border-radius:50%;clip-path:ellipse(49% 49%);backdrop-filter:blur(2px) saturate(1.4);pointer-events:none;box-shadow:inset -17px -18px 32px #152622ba,inset 9px 7px 26px #fff9;mix-blend-mode:screen;background:linear-gradient(138deg,#fff6,transparent 72%)}
 footer{display:flex;align-items:center;justify-content:space-between;padding:12px 0}.stage p{margin:0;font:italic clamp(19px,4vw,38px) Georgia}button{border:1px solid #e0dbce77;background:transparent;padding:8px 12px}
 `);
  if (!items.length) return destroy;
  let i = 0, last = 0;
  const plate = el("div");
  plate.className = "plate";
  const lens = el("div");
  lens.className = "lens";
  const foot = el("footer"), title = el("p");
  title.setAttribute("aria-live", "polite");
  const select = (d) => {
    i = mod(i + d, items.length);
    const img = photo(items[i]);
    plate.replaceChildren(img, lens);
    title.textContent = items[i].title ?? "";
    if (!reduce()) {
      img.animate([{ opacity: 0, filter: "blur(16px)", transform: "translateX(" + 12 * Math.sign(d) + "%) scale(1.35)" }, { opacity: 1, filter: "blur(0)", transform: "translateX(0) scale(1.1)" }], { duration: 680, easing: "cubic-bezier(.18,.8,.22,1)" });
      lens.animate([{ transform: "translateX(" + 45 * Math.sign(d) + "%) scaleX(.45)" }, { transform: "translateX(0) scaleX(1)" }], { duration: 850, easing: "cubic-bezier(.18,.8,.22,1)" });
    }
  };
  foot.append(btn("\u2039", () => select(-1), "Previous media"), title, btn("\u203A", () => select(1), "Next media"));
  stage.append(plate, foot);
  select(0);
  keys(stage, select);
  stage.addEventListener("pointermove", (e) => {
    if (reduce() || e.pointerType === "touch") return;
    const r = plate.getBoundingClientRect();
    lens.style.left = Math.max(8, Math.min(62, (e.clientX - r.x) / r.width * 100 - 17)) + "%";
  });
  stage.addEventListener("wheel", (e) => {
    const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(dx) < 12) return;
    e.preventDefault();
    if (performance.now() - last > 290) {
      last = performance.now();
      select(Math.sign(dx));
    }
  }, { passive: false });
  swipe(plate, () => {
  }, (x) => {
    if (Math.abs(x) > 25) select(-Math.sign(x));
  });
  const toggle = btn("Pause motion", () => {
  });
  foot.append(toggle);
  const stop = demoMotion(stage, select, { button: toggle, allowed: () => items.length > 1 });
  return () => {
    stop();
    destroy();
  };
}
export {
  mount
};
