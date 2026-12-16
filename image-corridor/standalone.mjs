// image-corridor/index.js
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
  const { stage, destroy } = setup(host, items, "Image Corridor", `
 .stage{min-height:400px;height:min(76vh,700px);position:relative;background:#10141b;color:#f1ede3;overflow:hidden;touch-action:pan-y;isolation:isolate;perspective:650px}.stage::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,#9cb6ce12 0 1px,transparent 1px 42px),radial-gradient(ellipse at center,#293648,#10141b 75%);pointer-events:none}
 .tile{position:absolute;top:50%;left:50%;width:clamp(108px,23vw,330px);height:clamp(110px,32vh,280px);border:1px solid #c2cdd266;background:#313742;padding:0;overflow:hidden;box-shadow:0 3px 14px #0009;will-change:transform;transform-origin:center}
 header,footer{position:absolute;left:12px;right:12px;display:flex;justify-content:space-between;align-items:center;z-index:201;pointer-events:none}header{top:14px;letter-spacing:.23em;font:12px monospace}footer{bottom:12px}footer button{pointer-events:auto;background:#10141b;color:#fff;border:1px solid #f1ede377;padding:8px 12px}
 `);
  if (!items.length) return destroy;
  let pos = 0, paused = false, visible = false, last = 0, raf;
  const cards = items.map((x, k) => {
    const tile = el("figure");
    tile.className = "tile";
    tile.setAttribute("aria-label", x.title ?? "Media " + (k + 1));
    if (x.type === "video" && x.src) {
      const clip = el("video");
      clip.muted = true;
      clip.loop = true;
      clip.playsInline = true;
      clip.preload = "metadata";
      if (x.poster) clip.poster = x.poster;
      clip.src = x.src;
      clip.setAttribute("aria-hidden", "true");
      tile.append(clip);
    } else tile.append(photo(x));
    return tile;
  });
  const head = el("header", "IMAGE CORRIDOR"), foot = el("footer"), speed = el("span", "01 / DEPTH STUDY");
  const toggle = btn("Pause", () => {
    paused = !paused;
    toggle.textContent = paused ? "Play" : "Pause";
    toggle.setAttribute("aria-pressed", String(paused));
    playback();
  }, "Toggle corridor motion");
  const step = (d) => {
    pos += d;
    paint();
  };
  foot.append(btn("\u2190", () => step(-1), "Move back"), speed, toggle, btn("\u2192", () => step(1), "Move forward"));
  stage.append(...cards, head, foot);
  function paint() {
    const w = stage.clientWidth;
    cards.forEach((tile, k) => {
      const a = mod(k - pos, items.length) / items.length, scale = 0.24 + 1.28 * a, side = k % 2 === 0 ? -1 : 1;
      const travel = side * (w * 0.06 + w * 0.5 * a * a);
      tile.style.transform = "translate(-50%,-50%) translate(" + travel + "px," + (k % 3 - 1) * a * 81 + "px) scale(" + scale + ") rotateY(" + -side * 27 * a + "deg) rotateZ(" + side * 13 * a + "deg)";
      tile.style.zIndex = Math.floor(a * 100);
      tile.style.opacity = Math.max(0, Math.min(1, a * 6, (1 - a) * 11));
    });
  }
  function playback() {
    for (const v of stage.querySelectorAll("video")) {
      if (visible && !stage.ownerDocument.hidden && !paused && !reduce()) v.play().catch(() => {
      });
      else v.pause();
    }
  }
  const loop = (t) => {
    if (last && visible && !stage.ownerDocument.hidden && !paused && !reduce()) {
      pos += Math.min(t - last, 40) * 77e-5;
      paint();
    }
    last = t;
    raf = requestAnimationFrame(loop);
  };
  const mq = matchMedia("(prefers-reduced-motion: reduce)");
  const motionUi = () => {
    toggle.hidden = mq.matches;
    playback();
  };
  motionUi();
  mq.addEventListener("change", motionUi);
  const io = new IntersectionObserver((e) => {
    visible = e[0].isIntersecting;
    playback();
  });
  io.observe(stage);
  const ro = new ResizeObserver(paint);
  ro.observe(stage);
  stage.ownerDocument.addEventListener("visibilitychange", playback);
  keys(stage, step);
  swipe(stage, () => {
  }, (x) => {
    if (Math.abs(x) > 22) step(-Math.sign(x));
  });
  paint();
  raf = requestAnimationFrame(loop);
  return () => {
    cancelAnimationFrame(raf);
    paused = true;
    playback();
    io.disconnect();
    ro.disconnect();
    mq.removeEventListener("change", motionUi);
    stage.ownerDocument.removeEventListener("visibilitychange", playback);
    destroy();
  };
}
export {
  mount
};
