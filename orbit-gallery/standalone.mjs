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

// orbit-gallery/index.js
function mount(host, items = []) {
  const { shell, destroy } = create(host, "Orbit Gallery", `
 .shell{background:#e8e9e2;padding:12px;--tile:clamp(72px,18%,185px)}
 .top{display:flex;gap:6px;justify-content:center}.top button{padding:7px 14px;min-height:44px;border:1px solid #272e24;background:transparent}.top button[aria-pressed=true]{background:#272e24;color:#fefdf6}
 .stage{height:clamp(265px,48vw,460px);overflow:hidden;perspective:900px}
 .tile{position:absolute;width:var(--tile);height:44%;top:50%;left:50%;padding:0;border:0;background:#bdc1b7;box-shadow:0 9px 20px #161c182d;transition:transform .48s ease,opacity .35s}
 .stage.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(27%,130px),1fr));align-content:center;gap:7px;padding:5px;height:auto;min-height:220px}.stage.grid .tile{position:relative;width:100%;height:clamp(90px,16vw,160px);top:auto;left:auto;box-shadow:none}.stage.grid .tile.picked{outline:2px solid #a73926;outline-offset:2px}
 .tile img:not([src]){visibility:hidden}
 `);
  if (!items.length) return destroy;
  const top = make("div", "top"), stage = make("div", "stage");
  shell.append(top, stage);
  let current = 0, grid = false, moving = null, pointerOrigin = null, reordered = false, angle = 0;
  const order = items.map((_, i) => i);
  const drag = gestures(stage, (n) => {
    if (!grid) {
      current = mod(current + n, items.length);
      position();
    }
  }, { enabled: () => !grid, move: (d) => {
    if (!grid) {
      angle = -d / 210;
      position();
    }
  }, done: () => {
    angle = 0;
    position();
  } });
  const cards = tiles(items, stage, (i, b, e) => {
    if (drag(e) || reordered) return;
    if (grid || i === current) viewer(shell, items, i);
    else {
      current = i;
      position();
    }
  });
  cards.forEach((b, i) => {
    b.addEventListener("pointerdown", (e) => {
      if (grid && e.isPrimary) {
        pointerOrigin = { x: e.clientX, y: e.clientY };
        moving = i;
        reordered = false;
      }
    });
    stage.addEventListener("pointerup", (e) => {
      if (!grid || moving !== i || !pointerOrigin) return;
      const distance = Math.hypot(e.clientX - pointerOrigin.x, e.clientY - pointerOrigin.y);
      const t = b.getRootNode().elementFromPoint(e.clientX, e.clientY)?.closest(".tile");
      const dest = cards.indexOf(t);
      if (distance > 10 && dest >= 0 && dest !== moving) {
        reordered = true;
        const from = order.indexOf(moving), to = order.indexOf(dest);
        order.splice(from, 1);
        order.splice(to, 0, moving);
        position();
        queueMicrotask(() => setTimeout(() => reordered = false, 0));
      }
      moving = null;
      pointerOrigin = null;
    });
    b.addEventListener("keydown", (e) => {
      if (!grid || !e.shiftKey || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
      e.preventDefault();
      e.stopPropagation();
      const n = order.indexOf(i), j = mod(n + (e.key === "ArrowLeft" ? -1 : 1), order.length);
      order.splice(n, 1);
      order.splice(j, 0, i);
      position();
      b.focus();
    });
  });
  const title = controls(shell, (n) => {
    current = mod(current + n, items.length);
    position();
  });
  for (const [value, name] of [[false, "Orbit"], [true, "Grid"]]) {
    const b = make("button", "", name);
    b.type = "button";
    b.addEventListener("click", () => {
      grid = value;
      stage.classList.toggle("grid", grid);
      [...top.children].forEach((k, i) => k.setAttribute("aria-pressed", String(i === Number(grid))));
      position();
    });
    b.setAttribute("aria-pressed", String(!value));
    top.append(b);
  }
  function position() {
    const w = stage.clientWidth, h = stage.clientHeight;
    title.textContent = grid ? "Drag cards to rearrange \xB7 Shift + arrow on a card" : items[current]?.title || "";
    cards.forEach((b, i) => {
      b.setAttribute("aria-current", String(i === current));
      if (grid) {
        b.style.order = order.indexOf(i);
        b.style.transform = "";
        b.style.opacity = 1;
        b.style.zIndex = "";
        b.style.pointerEvents = "";
        b.tabIndex = 0;
        return;
      }
      const a = (i - current) * Math.PI * 2 / cards.length + angle, c = Math.cos(a);
      b.style.transform = `translate(-50%,-50%) translate3d(${Math.sin(a) * w * 0.33}px,${-c * h * 0.11}px,${(c - 1) * 195}px) scale(${0.78 + c * 0.22}) rotateY(${Math.sin(a) * -22}deg)`;
      b.style.opacity = 0.57 + c * 0.43;
      b.style.zIndex = Math.round(60 + c * 45);
      b.style.pointerEvents = "auto";
      b.tabIndex = i === current ? 0 : -1;
    });
  }
  const pause = make("button");
  pause.type = "button";
  shell.querySelector(".nav").prepend(pause);
  const stop = demoMotion(stage, () => {
    current = mod(current + 1, items.length);
    position();
  }, { button: pause, allowed: () => !grid && items.length > 1 && !shell.querySelector("dialog") });
  const watch = new ResizeObserver(position);
  watch.observe(stage);
  position();
  return () => {
    watch.disconnect();
    stop();
    destroy();
  };
}
export {
  mount
};
