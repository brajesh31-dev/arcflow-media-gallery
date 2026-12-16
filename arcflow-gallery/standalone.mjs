// arcflow-gallery/engine.mjs
var mod = (value, length) => length > 0 ? (value % length + length) % length : 0;
function arcOffset(index, position, length) {
  return length > 0 ? mod(index - position + length / 2, length) - length / 2 : 0;
}
function snap(position, velocity, length, reduced = false) {
  if (length < 2) return 0;
  return Math.round(position + (reduced ? 0 : Math.max(-1.75, Math.min(1.75, velocity * 165))));
}
function safeMediaUrl(value, base, allowBlob = false) {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const u = new URL(value, base);
    return ["http:", "https:", "file:"].includes(u.protocol) || allowBlob && u.protocol === "blob:" ? u.href : "";
  } catch {
    return "";
  }
}

// arcflow-gallery/intro.mjs
var clamp = (v) => Math.min(1, Math.max(0, v));
var ease = (v) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
var INTRO_MS = 4550;
function introPose(elapsed, index, count) {
  const t = clamp(elapsed / INTRO_MS), delay = index / Math.max(1, count - 1) * 0.13;
  const fan = ease((t - delay) / 0.22), fold = ease((t - 0.52 - delay * 0.31) / 0.135);
  const radius = fan * (1 - fold), angle = -Math.PI / 2 + Math.PI * 2 * (index / count) + t * 2.72;
  const opacity = ease((t - delay) / 0.08) * (1 - ease((t - 0.776) / 0.099));
  const spread = ease((t - 0.76) / 0.24);
  return { radius, angle, opacity, spread, spreadY: ease((t - 0.81) / 0.19), mediaOpacity: ease((t - 0.785) / 0.095) };
}

// arcflow-gallery/index.js
var icon = {
  prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 5-7 7 7 7M7 12h14"/></svg>',
  next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 5 7 7-7 7m7-7H3"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>'
};
var tpl = document.createElement("template");
tpl.innerHTML = `<style>
:host{display:block;--stock:var(--arc-paper,#fcfbf8);--ink:var(--arc-ink,#20251f);--accent:#a63623;color:var(--ink);font-family:"Helvetica Neue",Arial,sans-serif;background:var(--stock)}
*{box-sizing:border-box}button{font:inherit;color:inherit;cursor:pointer}[hidden]{display:none!important}
button:focus-visible,a:focus-visible{outline:2px solid var(--accent);outline-offset:3px}button:disabled{opacity:.45;cursor:default}
.stage{--w:22.3%;--gap:clamp(5px,.74vw,12px);position:relative;overflow:hidden;isolation:isolate;height:100vh;height:var(--arc-height,100svh);touch-action:pan-y;user-select:none}
.strip{position:absolute;inset:16% 0 16%;clip-path:url(#arcflow-aperture);overflow:hidden;transform-origin:50% 50%}.intro{position:absolute;inset:0;pointer-events:none}.intro[hidden]{display:none}.intro img{position:absolute;left:50%;top:50%;display:block;width:clamp(52px,7.65vw,138px);aspect-ratio:1.03;object-fit:cover;will-change:transform,opacity}.stage[data-intro] .strip{pointer-events:none}
.aperture{position:absolute;width:0;height:0;overflow:hidden}
.card{position:absolute;left:50%;inset-block:0;width:var(--w);border:0;padding:0;background:#d0d1cc;cursor:grab;will-change:transform}
.card:focus-visible{outline-offset:-4px;z-index:2}
.dragging .card{cursor:grabbing}
.card img,.card video{width:100%;height:100%;display:block;object-fit:cover;background:#d0d1cc;pointer-events:none}
.controls{position:fixed;z-index:3;inset:auto 16px 14px;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border:1px solid #20251f33;background:var(--stock);max-width:610px;margin-inline:auto}
.controls:not(:focus-within){width:1px;height:1px;clip-path:inset(50%);overflow:hidden;white-space:nowrap}
.controls .hint,.controls .count{display:none}
.caption{min-width:0;flex:1}.caption strong{display:block;font:normal 19px Georgia,serif}.detail{display:block;margin-top:3px;font-size:11px}
.navigation{display:flex;gap:4px}.icon,.audio{min-width:44px;min-height:44px;display:grid;place-items:center;border:1px solid var(--ink);background:transparent}.audio{padding:0 8px;font-size:12px}.icon:enabled:hover,.audio:hover,.audio[aria-pressed=true]{background:var(--ink);color:var(--stock)}
svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.5;display:block}
dialog{max-width:none;max-height:none;width:100%;height:100%;inset:0;margin:0;padding:clamp(14px,3vw,36px);border:0;background:var(--stock);color:var(--ink);overflow:auto}dialog:not([open]){display:none}dialog::backdrop{background:#20251f99}
.viewer{height:100%;display:grid;grid-template-rows:auto minmax(180px,1fr) auto;gap:12px}.viewer-head,.viewer-foot{display:flex;justify-content:space-between;align-items:center;gap:12px}.viewer-title{margin:0;font:normal clamp(24px,4vw,48px)/1 Georgia,serif;letter-spacing:-.04em}.viewer-media{min-height:0;display:grid;place-items:center;overflow:hidden}.viewer-media img,.viewer-media video{display:block;width:100%;height:100%;min-height:0;object-fit:contain}.viewer-foot a{color:inherit}
@media(max-width:660px){.stage{--w:46.6%;--gap:6px}.controls{inset-inline:8px}.controls .detail{display:none}}
</style>
<svg class="aperture" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><clipPath id="arcflow-aperture" clipPathUnits="objectBoundingBox"><path d="M0 0 C.16 .126 .335 .204 .5 .204 C.665 .204 .84 .126 1 0 V1 C.84 .874 .665 .796 .5 .796 C.335 .796 .16 .874 0 1 Z"/></clipPath></defs></svg>
<div class="stage" part="stage"><div class="strip" part="strip"></div><div class="intro" aria-hidden="true" hidden></div></div>
<div class="controls" part="controls"><span class="count"></span><div class="caption" aria-live="polite" aria-atomic="true"><strong></strong><span class="detail"></span></div><button class="audio" type="button" data-replay>Replay intro</button><button class="audio" type="button" data-flow aria-pressed="false">Play flow</button><button class="audio" type="button" data-audio aria-pressed="false">Sound off</button><div class="navigation"><button data-prev class="icon" type="button" aria-label="Previous media">${icon.prev}</button><button data-next class="icon" type="button" aria-label="Next media">${icon.next}</button></div></div>
<dialog aria-labelledby="viewer-title"><div class="viewer"><div class="viewer-head"><h2 id="viewer-title" class="viewer-title"></h2><button type="button" class="icon" data-close aria-label="Close media viewer" autofocus>${icon.close}</button></div><div class="viewer-media"></div><div class="viewer-foot"><span class="viewer-detail"></span><a hidden>View project</a><div class="navigation"><button class="icon" type="button" data-prev aria-label="Previous media">${icon.prev}</button><button class="icon" type="button" data-next aria-label="Next media">${icon.next}</button></div></div></div></dialog>`;
var label = (n) => String(n).padStart(2, "0");
var ArcflowGallery = class extends HTMLElement {
  #items = [];
  #cards = [];
  #p = 0;
  #aim = 0;
  #index = 0;
  #raf;
  #drag;
  #noClick = 0;
  #sound = false;
  #ctx;
  #opener;
  #stage;
  #dlg;
  #reduced = matchMedia("(prefers-reduced-motion: reduce)");
  #resize;
  #last = 0;
  #introFrame;
  #flowFrame;
  #flowLast = 0;
  #flowPauseUntil = 0;
  #videoVisibility = /* @__PURE__ */ new WeakMap();
  constructor() {
    super();
    const s = this.attachShadow({ mode: "open" });
    s.append(tpl.content.cloneNode(true));
    this.#stage = s.querySelector(".stage");
    this.#dlg = s.querySelector("dialog");
    this.#resize = new ResizeObserver(() => this.#paint());
    this.#reduced.addEventListener("change", () => {
      this.#stopIntro();
      this.#flowUI();
      this.#flowSchedule();
      this.#paint();
    });
    this.#stage.addEventListener("pointerdown", this.#down);
    this.#stage.addEventListener("pointermove", this.#move);
    for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) this.#stage.addEventListener(event, this.#up);
    s.querySelectorAll("[data-prev],[data-next]").forEach((b) => b.addEventListener("click", () => this.#advance(b.hasAttribute("data-next") ? 1 : -1, "button")));
    s.querySelector("[data-close]").addEventListener("click", () => this.#dlg.close());
    this.#dlg.addEventListener("close", () => {
      this.#dlg.querySelector(".viewer-media").replaceChildren();
      const target = this.#cards[this.#index] ?? this.#opener;
      target?.focus({ preventScroll: true });
      this.#paint();
      this.#holdFlow();
    });
    this.#dlg.addEventListener("keydown", (e) => {
      if (!e.target.matches("video") && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
        this.#advance(e.key === "ArrowRight" ? 1 : -1, "keyboard");
      }
    });
    this.#stage.addEventListener("keydown", (e) => {
      const x = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (x) {
        e.preventDefault();
        this.#advance(x, "keyboard");
        this.#cards[this.#index]?.focus({ preventScroll: true });
      } else if (e.key === "Home" || e.key === "End") {
        e.preventDefault();
        this.selectedIndex = e.key === "Home" ? 0 : this.#items.length - 1;
        this.#cards[this.#index]?.focus({ preventScroll: true });
      }
    });
    s.querySelector("[data-replay]").addEventListener("click", () => this.playIntro());
    s.querySelector("[data-flow]").addEventListener("click", () => this.toggleAttribute("flow"));
    this.#stage.addEventListener("pointerdown", () => this.#stopIntro(), { capture: true });
    this.#stage.addEventListener("focusin", () => this.#stopIntro());
    s.querySelector("[data-audio]").addEventListener("click", (e) => {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      this.#sound = !this.#sound;
      e.currentTarget.textContent = this.#sound ? "Sound on" : "Sound off";
      e.currentTarget.setAttribute("aria-pressed", String(this.#sound));
      if (this.#sound) {
        this.#ctx ??= new Audio();
        this.#ctx.resume().then(() => this.#tick()).catch(() => {
        });
      }
    });
    if (!window.AudioContext && !window.webkitAudioContext) s.querySelector("[data-audio]").hidden = true;
    this.#update();
  }
  static observedAttributes = ["flow", "paused"];
  attributeChangedCallback() {
    if (this.#stage) {
      this.#flowUI();
      this.#flowSchedule();
      this.#paint();
    }
  }
  connectedCallback() {
    this.#resize.observe(this.#stage);
    this.#paint();
    this.#flowUI();
    this.#flowSchedule();
  }
  disconnectedCallback() {
    this.#stopIntro();
    cancelAnimationFrame(this.#flowFrame);
    this.#flowFrame = void 0;
    this.#flowLast = 0;
    this.#stage.querySelectorAll("video").forEach((x) => x.pause());
    this.#resize.disconnect();
    cancelAnimationFrame(this.#raf);
    this.#raf = void 0;
    this.#ctx?.close().catch(() => {
    });
    this.#ctx = void 0;
    this.#drag = void 0;
  }
  get items() {
    return this.#items.map((x) => ({ ...x }));
  }
  set items(value) {
    this.#stopIntro();
    this.#items = (Array.isArray(value) ? value : []).flatMap((item, i) => {
      if (!item || typeof item !== "object") return [];
      const src = safeMediaUrl(item.src, document.baseURI, true);
      if (!src) return [];
      return [{ type: item.type === "video" ? "video" : "image", src, poster: safeMediaUrl(item.poster, document.baseURI, true), href: safeMediaUrl(item.href, document.baseURI), id: String(item.id ?? i), title: String(item.title ?? "Untitled"), detail: String(item.detail ?? ""), category: String(item.category ?? ""), alt: String(item.alt ?? "") }];
    });
    if (this.#dlg.open) this.#dlg.close();
    this.#cards.forEach((x) => x.remove());
    this.#cards = this.#items.map((item, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "card";
      b.setAttribute("aria-label", item.title + " \xB7 " + (i + 1) + " of " + this.#items.length);
      const img = document.createElement("img");
      img.alt = "";
      img.draggable = false;
      img.decoding = "async";
      if (item.type === "image" || item.poster) img.src = item.type === "video" ? item.poster : item.src;
      if (item.type === "video" && this.hasAttribute("inline-video")) {
        const video = document.createElement("video");
        video.muted = true;
        video.defaultMuted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = "metadata";
        video.src = item.src;
        if (item.poster) video.poster = item.poster;
        video.setAttribute("aria-hidden", "true");
        b.append(video);
      } else {
        if (item.type === "video" && !item.poster) img.hidden = true;
        b.append(img);
      }
      b.addEventListener("click", (e) => {
        if (e.detail && performance.now() < this.#noClick) return;
        this.open(i, b);
      });
      this.#stage.querySelector(".strip").append(b);
      return b;
    });
    this.#index = Math.min(this.#index, Math.max(0, this.#items.length - 1));
    this.#p = this.#aim = this.#index;
    this.#paint();
    this.#update();
    this.#flowSchedule();
  }
  get selectedIndex() {
    return this.#index;
  }
  set selectedIndex(i) {
    if (Number.isInteger(i) && i >= 0 && i < this.#items.length) this.#go(Math.round(this.#aim) + arcOffset(i, Math.round(this.#aim), this.#items.length), "api");
  }
  async loadItems(url, { signal } = {}) {
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error("Unable to load gallery data: " + response.status);
    const data = await response.json();
    if (!Array.isArray(data)) throw new TypeError("Expected an array of media items");
    const absolute = (x) => safeMediaUrl(x, response.url);
    this.items = data.filter((x) => x && typeof x === "object").map((x) => ({ ...x, src: absolute(x.src), poster: absolute(x.poster), href: absolute(x.href) }));
    return this.items;
  }
  playIntro() {
    this.#stopIntro();
    if (this.#reduced.matches || !this.isConnected || this.#items.length < 2) return;
    const stage = this.#stage, strip = stage.querySelector(".strip"), intro = stage.querySelector(".intro");
    const top = stage.clientHeight * 0.224;
    const radius = Math.min(stage.clientWidth * 0.255, top);
    const previews = this.#items.slice(0, 12).map((it) => {
      const img = document.createElement("img");
      img.alt = "";
      img.draggable = false;
      const src = it.type === "video" ? it.poster : it.src;
      if (src) img.src = src;
      intro.append(img);
      return img;
    });
    stage.toggleAttribute("data-intro", true);
    intro.hidden = false;
    strip.style.opacity = "0";
    const start = performance.now();
    const draw = (now) => {
      const elapsed = now - start;
      if (elapsed >= INTRO_MS) {
        this.#stopIntro();
        return;
      }
      const { spread, spreadY, mediaOpacity } = introPose(elapsed, 0, previews.length);
      stage.style.backgroundColor = `color-mix(in srgb,#eeefe9 ${Math.round((1 - spread) * 100)}%,var(--stock))`;
      strip.style.opacity = String(mediaOpacity);
      strip.style.transform = `scale(${0.14 + 0.86 * spread},${0.21 + 0.79 * spreadY})`;
      previews.forEach((im, i) => {
        const p = introPose(elapsed, i, previews.length), x = Math.cos(p.angle) * radius * p.radius, y = Math.sin(p.angle) * radius * p.radius;
        im.style.transform = `translate3d(calc(-50% + ${x.toFixed(2)}px),calc(-50% + ${y.toFixed(2)}px),0)`;
        im.style.opacity = String(p.opacity);
        im.style.zIndex = String(i + 1);
      });
      this.#introFrame = requestAnimationFrame(draw);
    };
    this.#introFrame = requestAnimationFrame(draw);
  }
  #stopIntro() {
    if (this.#introFrame !== void 0) cancelAnimationFrame(this.#introFrame);
    this.#introFrame = void 0;
    if (!this.#stage?.hasAttribute("data-intro")) return;
    this.#stage.removeAttribute("data-intro");
    this.#stage.style.backgroundColor = "";
    const strip = this.#stage.querySelector(".strip");
    strip.style.opacity = "";
    strip.style.transform = "";
    const intro = this.#stage.querySelector(".intro");
    intro.replaceChildren();
    intro.hidden = true;
    this.#paint();
  }
  open(index = this.#index, opener) {
    if (!this.#items[index]) return;
    this.#stopIntro();
    this.selectedIndex = index;
    this.#opener = opener ?? this.ownerDocument.activeElement;
    this.#renderViewer();
    if (!this.#dlg.open) this.#dlg.showModal();
    this.#paint();
  }
  #advance(delta, source) {
    if (this.#items.length > 1) this.#go(Math.round(this.#aim) + delta, source);
  }
  #go(aim, source) {
    if (!this.#items.length) return;
    this.#holdFlow();
    this.#aim = aim;
    const selected = mod(aim, this.#items.length);
    if (this.#index !== selected) {
      this.#index = selected;
      this.#update();
      if (this.#dlg.open) this.#renderViewer();
      if (source !== "api") this.#tick();
      this.dispatchEvent(new CustomEvent("arcflowchange", { bubbles: true, composed: true, detail: { index: selected, item: { ...this.#items[selected] }, source } }));
    }
    if (this.#reduced.matches) {
      this.#p = this.#aim;
      this.#paint();
    } else this.#request();
  }
  #update() {
    const s = this.shadowRoot, it = this.#items[this.#index];
    const count = s.querySelector(".count");
    count.replaceChildren();
    const n = document.createElement("strong");
    n.textContent = it ? label(this.#index + 1) : "00";
    count.append(n, " / " + label(this.#items.length));
    s.querySelector(".caption strong").textContent = it?.title ?? "No media";
    s.querySelector(".detail").textContent = [it?.category, it?.detail].filter(Boolean).join("  \xB7  ");
    this.#cards.forEach((c, i) => {
      c.tabIndex = i === this.#index ? 0 : -1;
      c.setAttribute("aria-current", String(i === this.#index));
    });
    s.querySelectorAll("[data-prev],[data-next]").forEach((b) => b.disabled = this.#items.length < 2);
  }
  #renderViewer() {
    const x = this.#items[this.#index];
    if (!x) return;
    const d = this.#dlg;
    d.querySelector("h2").textContent = x.title;
    d.querySelector(".viewer-detail").textContent = [x.category, x.detail].filter(Boolean).join(" \xB7 ");
    const link = d.querySelector("a");
    link.hidden = !x.href;
    if (x.href) link.href = x.href;
    else link.removeAttribute("href");
    const media = document.createElement(x.type === "video" ? "video" : "img");
    media.src = x.src;
    if (x.type === "video") {
      media.controls = true;
      media.preload = "metadata";
      media.playsInline = true;
      if (x.poster) media.poster = x.poster;
      media.setAttribute("aria-label", x.alt || x.title);
    } else media.alt = x.alt;
    d.querySelector(".viewer-media").replaceChildren(media);
  }
  #stride() {
    const sw = this.#stage.clientWidth;
    const gutter = sw <= 660 ? 6 : Math.max(5, Math.min(12, sw * 74e-4));
    return (this.#cards[0]?.offsetWidth ?? 0) + gutter;
  }
  #paint() {
    const w = this.#cards[0]?.offsetWidth ?? 0;
    if (!w) return;
    const stride = this.#stride();
    const half = this.#items.length > 1 ? 0.5 : 0;
    this.#cards.forEach((c, i) => {
      const o = arcOffset(i, this.#p - half, this.#items.length) - half;
      c.style.transform = `translate3d(calc(-50% + ${((o + half) * stride).toFixed(3)}px),0,0)`;
      c.style.visibility = Math.abs(o + half) > 3 ? "hidden" : "visible";
      const video = c.querySelector("video");
      if (video) {
        const show = Math.abs((o + half) * stride) < (this.#stage.clientWidth + w) * 0.52 && !this.#dlg.open && !this.hasAttribute("paused") && !this.ownerDocument.hidden && !this.#stage.hasAttribute("data-intro") && !this.#reduced.matches;
        if (this.#videoVisibility.get(video) !== show) {
          this.#videoVisibility.set(video, show);
          if (show) video.play().catch(() => {
          });
          else video.pause();
        }
      }
    });
  }
  #request() {
    if (this.#raf == null) {
      this.#last = 0;
      this.#raf = requestAnimationFrame(this.#animate);
    }
  }
  #animate = (now) => {
    const dt = this.#last ? Math.min(40, now - this.#last) : 16;
    this.#last = now;
    const gap = this.#aim - this.#p;
    this.#p += gap * (1 - Math.exp(-dt / 77));
    if (Math.abs(gap) < 1e-3) {
      this.#p = this.#aim;
      this.#raf = void 0;
      this.#paint();
      return;
    }
    this.#paint();
    this.#raf = requestAnimationFrame(this.#animate);
  };
  #down = (e) => {
    this.#holdFlow();
    if (e.button !== 0 || !e.isPrimary || this.#items.length < 2) return;
    cancelAnimationFrame(this.#raf);
    this.#raf = void 0;
    this.#drag = { id: e.pointerId, x: e.clientX, y: e.clientY, start: this.#p, last: e.clientX, t: performance.now(), v: 0, moved: false, stride: Math.max(1, this.#stride()) };
  };
  #move = (e) => {
    const d = this.#drag;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (!d.moved) {
      if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(e.clientY - d.y)) return;
      d.moved = true;
      this.#stage.setPointerCapture(e.pointerId);
      this.#stage.classList.add("dragging");
    }
    const now = performance.now(), dt = Math.max(1, now - d.t);
    d.v = d.v * 0.55 + (d.last - e.clientX) / d.stride / dt * 0.45;
    d.last = e.clientX;
    d.t = now;
    this.#p = d.start - dx / d.stride;
    this.#paint();
  };
  #up = (e) => {
    if (e.type === "lostpointercapture" && e.target !== this.#stage) return;
    const d = this.#drag;
    if (!d || d.id !== e.pointerId) return;
    this.#drag = void 0;
    this.#stage.classList.remove("dragging");
    if (d.moved) {
      this.#noClick = performance.now() + 320;
      const v = e.type === "pointerup" && performance.now() - d.t < 100 ? d.v : 0;
      this.#go(snap(this.#p, v, this.#items.length, this.#reduced.matches), "drag");
    } else if (Math.abs(this.#p - this.#aim) > 1e-3) this.#go(this.#aim, "pointer");
  };
  #holdFlow() {
    this.#flowPauseUntil = performance.now() + 1900;
  }
  #flowUI() {
    const button = this.shadowRoot.querySelector("[data-flow]");
    const on = this.hasAttribute("flow");
    button.textContent = on ? "Pause flow" : "Play flow";
    button.setAttribute("aria-pressed", String(on));
    button.hidden = this.#reduced.matches;
  }
  #flowSchedule() {
    if (this.isConnected && this.hasAttribute("flow") && !this.#reduced.matches && this.#flowFrame === void 0 && this.#items.length > 1) {
      this.#flowLast = 0;
      this.#flowFrame = requestAnimationFrame(this.#flowTick);
    }
  }
  #flowTick = (now) => {
    this.#flowFrame = void 0;
    if (!this.isConnected || !this.hasAttribute("flow") || this.#reduced.matches || this.#items.length < 2) return;
    const dt = this.#flowLast ? Math.min(32, now - this.#flowLast) : 0;
    this.#flowLast = now;
    if (!this.ownerDocument.hidden && !this.#stage.hasAttribute("data-intro") && !this.hasAttribute("paused") && !this.#drag && !this.#dlg.open && this.#raf === void 0 && now >= this.#flowPauseUntil && !this.shadowRoot.querySelector(".controls").matches(":focus-within")) {
      this.#p += dt * 69e-6;
      this.#aim = this.#p;
      const i = mod(Math.round(this.#p), this.#items.length);
      if (i !== this.#index) {
        this.#index = i;
        this.#update();
      }
      this.#paint();
    }
    this.#flowFrame = requestAnimationFrame(this.#flowTick);
  };
  #tick() {
    const ctx = this.#ctx;
    if (!this.#sound || !ctx || ctx.state !== "running") return;
    const t = ctx.currentTime;
    for (const [hz, delay, peak] of [[620, 0, 0.055], [370, 0.013, 0.035]]) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(hz, t + delay);
      o.frequency.exponentialRampToValueAtTime(hz * 0.6, t + delay + 0.045);
      g.gain.setValueAtTime(1e-3, t + delay);
      g.gain.exponentialRampToValueAtTime(peak, t + delay + 4e-3);
      g.gain.exponentialRampToValueAtTime(1e-3, t + delay + 0.062);
      o.connect(g).connect(ctx.destination);
      o.start(t + delay);
      o.stop(t + delay + 0.068);
    }
  }
};
if (!customElements.get("arcflow-gallery")) customElements.define("arcflow-gallery", ArcflowGallery);
export {
  ArcflowGallery
};
