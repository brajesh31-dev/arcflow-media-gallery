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

// arc-flow-carousel/index.js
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
  const { stage, destroy } = setup(host, items, "Arc Flow Carousel", `
 .stage{min-height:390px;height:min(72vh,620px);background:#efece3;position:relative;overflow:hidden;color:#292825;touch-action:pan-y}.card{position:absolute;top:22%;left:50%;width:clamp(120px,22vw,290px);height:53%;border:0;border-radius:9px;overflow:hidden;padding:0;box-shadow:0 17px 24px #4b45374d;cursor:grab;transform-origin:center 120%}.card span{position:absolute;inset:auto 0 0;padding:34px 11px 13px;background:linear-gradient(transparent,#17130eea);color:white;font:16px Georgia;opacity:0;transition:opacity .18s}.card:hover span,.card:focus-visible span{opacity:1}.controls{position:absolute;inset:auto 14px 13px;display:flex;gap:4px;align-items:center;justify-content:center}.controls button{padding:7px 11px;background:#f6f3e9;border:1px solid #7b786f}
 `);
  if (!items.length) return destroy;
  let p = 0, target = 0, start = 0, drag = false, raf, last = -Infinity, fling = 0;
  const cards = items.map((x, k) => {
    const b = btn("", () => {
      if (!drag && performance.now() - last > 200) {
        target = Math.round(p) + offset(k, Math.round(p));
        update();
      }
    }, x.title ?? "Show card " + (k + 1));
    b.className = "card";
    b.append(photo(x), el("span", x.title ?? ""));
    return b;
  });
  const controls = el("div");
  controls.className = "controls";
  const current = el("span");
  current.setAttribute("aria-live", "polite");
  const offset = (k, s) => mod(k - s + items.length / 2, items.length) - items.length / 2;
  function paint() {
    const width = cards[0].offsetWidth || 120;
    const step2 = width * 0.72;
    cards.forEach((b, k) => {
      const d = offset(k, p), a = Math.abs(d);
      b.style.transform = "translate(-50%,0) translate(" + d * step2 + "px," + Math.pow(a, 1.7) * 20 + "px) rotate(" + d * 11 + "deg) scale(" + Math.max(0.65, 1 - 0.055 * a) + ")";
      b.style.zIndex = String(100 - Math.round(a * 12));
      b.style.visibility = a > 3.15 ? "hidden" : "visible";
      b.tabIndex = k === mod(Math.round(target), items.length) ? 0 : -1;
    });
  }
  function frame() {
    raf = void 0;
    p += (target - p) * 0.17;
    paint();
    if (Math.abs(target - p) > 2e-3 && !drag) raf = requestAnimationFrame(frame);
    else if (!drag) {
      p = target;
      paint();
    }
  }
  function update() {
    current.textContent = items[mod(Math.round(target), items.length)].title ?? "";
    if (reduce()) {
      p = target;
      paint();
    } else if (raf == null) raf = requestAnimationFrame(frame);
  }
  function step(d) {
    target = Math.round(target) + d;
    update();
  }
  controls.append(btn("\u2190", () => step(-1), "Previous card"), current, btn("\u2192", () => step(1), "Next card"));
  stage.append(...cards, controls);
  keys(stage, step);
  let prior = 0, pt = 0;
  swipe(stage, (dx) => {
    const now = performance.now();
    if (!drag) {
      drag = true;
      start = p;
      prior = dx;
      pt = now;
    }
    fling = -(dx - prior) / Math.max(8, now - pt);
    prior = dx;
    pt = now;
    p = start - dx / Math.max(85, cards[0].offsetWidth * 0.72);
    paint();
  }, (dx) => {
    if (!drag) return;
    drag = false;
    last = performance.now();
    target = Math.round(p + (!reduce() && last - pt < 110 ? Math.max(-1.35, Math.min(1.35, fling * 0.9)) : 0));
    update();
  });
  let wheel = 0;
  stage.addEventListener("wheel", (e) => {
    if (Math.abs(e.deltaX) < 9) return;
    e.preventDefault();
    if (performance.now() - wheel > 180) {
      wheel = performance.now();
      step(Math.sign(e.deltaX));
    }
  }, { passive: false });
  const ro = new ResizeObserver(paint);
  ro.observe(stage);
  update();
  const toggle = btn("Pause motion", () => {
  });
  controls.append(toggle);
  const stop = demoMotion(stage, step, { button: toggle, allowed: () => items.length > 1 });
  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    stop();
    destroy();
  };
}
export {
  mount
};
