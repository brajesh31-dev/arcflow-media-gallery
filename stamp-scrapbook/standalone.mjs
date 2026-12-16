// stamp-scrapbook/index.js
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
  const { stage, destroy } = setup(host, items, "Stamp Scrapbook", `
 .stage{height:min(76vh,690px);min-height:390px;overflow:hidden;position:relative;background:#e7d5ad;color:#39241e;touch-action:pan-y;perspective:1000px;background-image:radial-gradient(#663c2422 .8px,transparent .8px);background-size:7px 7px}
 .ring{position:absolute;inset:0;perspective:800px}.stamp{position:absolute;left:50%;top:49%;width:clamp(85px,16vw,180px);height:clamp(110px,20vw,210px);padding:9px 9px 20px;border:0;background:#f9eed5;filter:drop-shadow(0 8px 12px #48301c80);transform-origin:center;font:11px Georgia}.stamp img{border:1px solid #6e5941}.stage footer{position:absolute;inset:auto 12px 12px;display:flex;justify-content:space-between;gap:4px;pointer-events:none}.stage footer button{pointer-events:auto;background:#f8eed8;border:1px solid;padding:7px 11px}
 dialog{background:#f4e6c6;color:#39241e;border:1px solid;max-width:min(90vw,620px);padding:22px}dialog::backdrop{background:#20131088}dialog img{height:min(44vh,310px)}dialog button{padding:7px;margin:5px;background:transparent;border:1px solid}dialog h2{font:30px Georgia}.seal{color:#941f28;font:bold 14px Georgia}.meta{font:italic 17px Georgia}
 `);
  if (!items.length) return destroy;
  const ring = el("div");
  ring.className = "ring";
  let angle = 0, j = 0, drag = false, moved = -Infinity, vel = 0.18, hover = 0, paused = false, visible = false, raf;
  const dialog = el("dialog");
  dialog.setAttribute("aria-label", "Postcard memory");
  const dest = el("div");
  const title = el("h2"), meta = el("p"), seal = el("span", "POST ARCHIVE \xB7 VERIFIED IMPRESSION");
  seal.className = "seal";
  meta.className = "meta";
  function view(k) {
    j = mod(k, items.length);
    const x = items[j];
    dest.replaceChildren(photo(x));
    title.textContent = x.title ?? "";
    meta.textContent = x.detail ?? x.alt ?? "A note from the field.";
    if (!dialog.open) dialog.showModal();
  }
  const cards = items.map((x, k) => {
    const b = btn("", () => {
      if (performance.now() - moved > 240) view(k);
    }, x.title ?? "Read postcard " + (k + 1));
    b.className = "stamp";
    b.append(photo(x), el("span", "FIELD POST / " + String(k + 1).padStart(2, "0")));
    return b;
  });
  ring.append(...cards);
  function render() {
    const radius = Math.min(stage.clientWidth * 0.33, 440);
    cards.forEach((b, k) => {
      const a = (k / items.length * 360 + angle) * Math.PI / 180;
      const front = (1 + Math.cos(a)) / 2;
      b.style.transform = "translate(-50%,-50%) translate(" + Math.sin(a) * radius + "px," + (-20 + front * 50) + "px) scale(" + (0.43 + front * 0.62) + ") rotate(" + Math.sin(a) * 14 + "deg)";
      b.style.zIndex = Math.round(front * 100);
      b.style.opacity = 0.37 + front * 0.63;
    });
  }
  const advance = (d) => {
    angle -= d * 360 / items.length;
    render();
  };
  const stop = btn("Pause", () => {
    paused = !paused;
    stop.textContent = paused ? "Play" : "Pause";
    stop.setAttribute("aria-pressed", String(paused));
  }, "Pause stamp drift");
  dialog.append(btn("Close", () => dialog.close(), "Close postcard"), dest, seal, title, meta, btn("\u2039", () => view(j - 1), "Previous postcard"), btn("\u203A", () => view(j + 1), "Next postcard"));
  const foot = el("footer");
  foot.append(btn("\u2190", () => advance(-1), "Rotate stamps left"), stop, btn("\u2192", () => advance(1), "Rotate stamps right"));
  stage.append(ring, foot, dialog);
  keys(stage, (d) => dialog.open ? view(j + d) : advance(d));
  let d0 = 0;
  swipe(ring, (d) => {
    drag = true;
    angle += (d - d0) * 0.65;
    vel = (d - d0) * 0.12;
    d0 = d;
    render();
  }, (x) => {
    if (x) moved = performance.now();
    drag = false;
    d0 = 0;
  });
  swipe(dialog, () => {
  }, (x) => {
    if (Math.abs(x) > 25) view(j - Math.sign(x));
  });
  ring.addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse") hover = (e.offsetX / stage.clientWidth - 0.5) * 0.4;
  });
  ring.addEventListener("pointerleave", () => {
    hover = 0;
  });
  const mq = matchMedia("(prefers-reduced-motion: reduce)");
  const motionUi = () => {
    stop.hidden = mq.matches;
  };
  motionUi();
  mq.addEventListener("change", motionUi);
  const observer = new IntersectionObserver((e) => {
    visible = e[0].isIntersecting;
  });
  observer.observe(stage);
  const resize = new ResizeObserver(render);
  resize.observe(stage);
  const animate = () => {
    if (visible && !stage.ownerDocument.hidden && !reduce() && !paused && !drag && !dialog.open) {
      vel += (0.19 + hover - vel) * 0.045;
      angle += vel;
      render();
    }
    raf = requestAnimationFrame(animate);
  };
  render();
  animate();
  return () => {
    observer.disconnect();
    resize.disconnect();
    cancelAnimationFrame(raf);
    mq.removeEventListener("change", motionUi);
    destroy();
  };
}
export {
  mount
};
