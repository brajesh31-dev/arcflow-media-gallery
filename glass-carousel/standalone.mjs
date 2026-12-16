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

// glass-carousel/index.js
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
  const { stage, destroy } = setup(host, items, "Glass Carousel", `
 .stage{min-height:min(82vh,690px);display:grid;grid-template-columns:minmax(220px,1fr) 1fr;align-items:center;gap:clamp(18px,5vw,70px);padding:clamp(20px,6vw,90px);background:#e7e9ea;color:#202724;touch-action:pan-y}
 .orb{width:100%;max-width:480px;aspect-ratio:1;border-radius:50%;overflow:hidden;isolation:isolate;position:relative;box-shadow:inset 0 0 37px white,0 24px 45px #21282248}.orb img{transition:transform .65s cubic-bezier(.2,.7,.3,1);transform-origin:center}.orb:after{pointer-events:none;content:"";position:absolute;inset:0;border-radius:inherit;background:radial-gradient(ellipse at 29% 21%,#fff8 0,transparent 32%),radial-gradient(circle,transparent 49%,#15201699 97%);border:1px solid #fff9}
 h2{font:normal clamp(35px,6vw,96px)/.95 Georgia;margin:.4rem 0 1.4rem;letter-spacing:-.08em}.copy p{font:12px monospace;letter-spacing:.2em}.copy button{border:1px solid;background:transparent;padding:10px 14px;margin-right:5px}@media(max-width:580px){.stage{grid-template-columns:1fr}.orb{max-width:340px;margin:auto}}
 @media(prefers-reduced-motion:reduce){.orb img{transition:none}}
 `);
  if (!items.length) return destroy;
  let i = 0, last = 0;
  const orb = el("div");
  orb.className = "orb";
  const copy = el("div");
  copy.className = "copy";
  const note = el("p"), title = el("h2");
  title.setAttribute("aria-live", "polite");
  const select = (d) => {
    i = mod(i + d, items.length);
    const art = photo(items[i]);
    orb.replaceChildren(art);
    note.textContent = "OPTICAL STUDY / " + String(i + 1).padStart(2, "0");
    title.textContent = items[i].title ?? "";
    if (!reduce()) art.animate([{ transform: "perspective(380px) scale(1.35) rotateY(" + -d * 50 + "deg) rotateZ(" + -d * 13 + "deg) translateX(" + -d * 10 + "%)" }, { transform: "perspective(380px) scale(1.08) rotateY(0) rotateZ(0) translateX(0)" }], { duration: 640, easing: "cubic-bezier(.2,.7,.25,1)", fill: "both" });
  };
  copy.append(note, title, btn("\u2190", () => select(-1), "Previous photograph"), btn("\u2192", () => select(1), "Next photograph"));
  stage.append(orb, copy);
  select(0);
  keys(stage, select);
  stage.addEventListener("wheel", (e) => {
    if (Math.abs(e.deltaY) < 7) return;
    e.preventDefault();
    if (performance.now() - last > 320) {
      last = performance.now();
      select(Math.sign(e.deltaY));
    }
  }, { passive: false });
  swipe(stage, () => {
  }, (x) => {
    if (Math.abs(x) > 25) select(-Math.sign(x));
  });
  const toggle = btn("Pause motion", () => {
  });
  copy.append(toggle);
  const stop = demoMotion(stage, select, { button: toggle, allowed: () => items.length > 1 });
  return () => {
    stop();
    destroy();
  };
}
export {
  mount
};
