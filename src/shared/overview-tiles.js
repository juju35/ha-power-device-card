// ── Overview: one tile a device ──────────────────────────────────────────────
// What the overviews of the ha-* cards have in common: a tile for each device, one of them unfolded into its full card
// under its row, and nothing but that device when there is only one. `rcOverview(Base)` adds it to a card class; the
// subclass says what a device is:
//   _entryIds()        the entities found when `entities` is not set
//   _item(conf)        a tile: { id, conf, name, state, tone, art, on, na, level, sig… } — `sig` is all that is shown of it
//   _header(items)     the header's markup
//   _single(item)      the header of a lone device
//   _full(item)        the full card of a device: [tag, config]
//   item.button        the button of a tile, if it has one (`ova pw`)
//   _act(item)         what the button of a tile does
import { rcEsc, rcMoreInfo } from "./helpers.js";
import { rcOutside, watchOutside } from "./overviews.js";

export const OV_CLOSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
// The tiles keep their places this long after they moved or the card was touched: never under a finger about to tap again.
const OV_STEADY_MS = 60000;
// The gaps of the grid are never empty: with an odd number of tiles on two columns, the last one takes the row.
export const ovWide = (n, cols) => (cols === 2 && n % 2 ? n - 1 : -1);
// An item of `entities`: an ID, or an object with its own options.
export const ovEntry = (e) => (typeof e === "string" ? { entity: e } : e && typeof e === "object" && e.entity ? e : null);

// `fold`: the card folds on its header, which stays with its buttons. `true` folded, `false` unfolded, `auto` unfolded when
// something in it is `awake` as it is first drawn; then as it was left..
export const ovFoldTaps = (card) =>
  card.addEventListener?.(
    "click",
    (ev) => {
      const button = ev.composedPath?.()[0]?.closest?.(".ovfold");
      if (!button || button.getRootNode() !== card.shadowRoot) return;
      ev.stopPropagation();
      card._folded = !card._folded;
      card.toggleAttribute("folded", card._folded);
      button.setAttribute("aria-expanded", String(!card._folded));
    },
    true,
  );
// The arrows of the mini cards (mdi:arrow-expand, mdi:arrow-collapse), and the chevron a page can ask for instead.
const OV_FOLD_OUT = "M10,21V19H6.41L10.91,14.5L9.5,13.09L5,17.59V14H3V21H10M14.5,10.91L19,6.41V10H21V3H14V5H17.59L13.09,9.5L14.5,10.91Z";
const OV_FOLD_IN = "M19.5,3.09L15,7.59V4H13V11H20V9H16.41L20.91,4.5L19.5,3.09M4,13V15H7.59L3.09,19.5L4.5,20.91L9,16.41V20H11V13H4Z";
// `label`: the title, escaped.
export const ovFold = (card, many, awake, label) => {
  const { fold } = card._config;
  const folds = many && fold != null;
  if (folds) card._folded ??= fold === "auto" ? !awake : fold !== false;
  card.toggleAttribute?.("folded", !!folds && card._folded);
  return folds ? `<button class="ovfold" data-k="fold" aria-expanded="${!card._folded}" aria-label="${label}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="out" d="${OV_FOLD_OUT}"/><path class="in" d="${OV_FOLD_IN}"/></svg><svg class="chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg></button>` : "";
};

export const rcOverview = (Base) =>
  class extends Base {
    // A page that builds this card for a room can pass its devices in `entities`.
    static get takesEntities() {
      return true;
    }

    constructor() {
      super();
      ovFoldTaps(this);
      this._fold = watchOutside(this, (ev) => {
        if (this._opened && rcOutside(this, ev) && this._panelSeen()) this._unfold(null);
      });
      const touched = () => {
        this._settled = Date.now();
      };
      for (const type of ["pointerdown", "pointermove", "keydown"]) this.addEventListener?.(type, touched, { capture: true, passive: true });
    }

    connectedCallback() {
      super.connectedCallback();
      this._fold.on();
    }

    // Left (another view): everything folded back.
    disconnectedCallback() {
      super.disconnectedCallback();
      this._fold.off();
      this._opened = null;
      this._detail?.remove();
      this._detail = null;
      this._sig = this._places = null;
    }

    setConfig(config) {
      if (config.entities != null && !Array.isArray(config.entities)) throw new Error("`entities` must be a list");
      this._opened = this._places = null;
      this._folded = null;
      super.setConfig(config);
    }

    getCardSize() {
      const n = this._items?.length || 1;
      return n === 1 ? 2 : 2 + Math.ceil(n / this._cols()) * 2;
    }

    // The devices in the order of the list (hidden ones left out), else the ones found.
    _entries() {
      const h = this._hass;
      const c = this._config;
      const out = new Set(c.exclude || []);
      const given = c.entities?.length ? c.entities.map(ovEntry).filter((e) => e && !e.hidden) : this._entryIds().map((entity) => ({ entity }));
      return given.filter((e) => h.states[e.entity] && !out.has(e.entity));
    }

    // As told by `sort`, else in the order of the list, else what draws the most first.
    _sort() {
      return this._config.sort || (this._config.entities?.length ? "config" : "power");
    }

    _collect() {
      const items = this._entries().map((conf) => this._item(conf));
      const by = { name: (a, b) => a.name.localeCompare(b.name, this._lang()), state: (a, b) => b.on - a.on, power: (a, b) => (b.watts || 0) - (a.watts || 0) }[this._sort()];
      return by ? items.sort(by) : items;
    }

    _render() {
      if (!this._config || !this._hass || !this.shadowRoot) return;
      this._items = this._steady(this._collect());
      this._draw(this._items);
    }

    // The items in the order they had for a while after a move or a touch, and as long as one is unfolded. Then, or when a
    // device comes or goes, the one worked out from their states.
    _steady(items) {
      const now = Date.now();
      const old = this._places;
      const by = new Map(items.map((x) => [x.id, x]));
      if (old && old.length === items.length && old.every((id) => by.has(id)) && (this._opened || now - this._settled < OV_STEADY_MS)) return old.map((id) => by.get(id));
      const places = items.map((x) => x.id);
      if (old && places.join() !== old.join()) this._settled = now;
      this._places = places;
      return items;
    }

    _ovTile(x, wide, place) {
      const open = this._opened === x.id;
      const label = rcEsc(`${x.name} · ${x.state}`);
      return `<div class="ovt${x.on ? " on" : ""}${x.na ? " na" : ""}${open ? " sel" : ""}${wide ? " wide" : ""}" data-id="${rcEsc(x.id)}" style="--t:${rcEsc(x.tone)};order:${place}">
        <button class="hit" data-k="o-${rcEsc(x.id)}" aria-expanded="${open}" aria-label="${label}" title="${label}"></button>
        <div class="ovr">${x.art}<span class="ovx"><span class="ovn">${rcEsc(x.name)}</span><span class="ovs">${rcEsc(x.state)}</span></span></div>${x.button || ""}${this._ovBar(x)}</div>`;
    }

    // The bar under a tile: a slider when the device has a level to set, else its share of the power.
    _ovBar(x) {
      if (x.level == null) return `<div class="ovb${x.share ? "" : " void"}"><span class="fill" style="width:${Math.round((x.share || 0) * 100)}%"></span></div>`;
      const pct = Math.round(x.level * 100);
      return `<div class="ovb" role="slider" tabindex="0" data-k="b-${rcEsc(x.id)}" aria-label="${rcEsc(`${x.name} · ${x.levelName}`)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><span class="fill" style="width:${pct}%"></span></div>`;
    }

    _draw(items) {
      const cols = this._cols();
      if (this._opened && !items.some((x) => x.id === this._opened)) this._opened = null;
      const parts = [items.map((x) => [x.id, x.sig, x.conf]), this._opened, this._look()];
      if (this._changed(parts)) {
        // With `fold`, a lone device keeps the header of the list: in a room of House Card, all the cards read alike.
        const lone = items.length === 1 && this._config.fold == null;
        const wide = ovWide(items.length, cols);
        const chevron = ovFold(this, items.length > (this._config.fold == null ? 1 : 0), items.some((x) => x.on || x.m?.state === "alert"), rcEsc(this._title(items)));
        const head = !items.length ? this._none() : lone ? this._single(items[0]) : this._header(items, chevron);
        this._paint(items.some((x) => x.on) ? "on" : "off", head, lone ? "" : items.map((x, i) => this._ovTile(x, i === wide, i)).join(""), " ov");
        this._fitPill?.();
      }
      this._fillPanel(items.find((x) => x.id === this._opened));
    }

    // What changes the drawing beside the devices themselves.
    _look() {
      return "";
    }

    // The full card of the open device, made once and kept while it stays open: in-place redraws leave it alone.
    // Right after its tile in the order of the grid, which fills the rest of the tile's row with the next ones.
    _fillPanel(item) {
      const box = this.shadowRoot.querySelector("ha-card");
      if (this._detail && (!item || this._detail._ovKey !== JSON.stringify(item.conf))) {
        this._detail.remove();
        this._detail = null;
      }
      if (!item || !box?.insertBefore) return;
      if (!this._detail) {
        const [tag, config] = this._full(item);
        if (!customElements.get(tag)) return;
        const panel = document.createElement("div");
        panel.className = "ovp";
        panel.setAttribute("data-rc-own", "");
        panel._ovKey = JSON.stringify(item.conf);
        const card = document.createElement(tag);
        card.setConfig({ type: `custom:${tag}`, ...config });
        const close = document.createElement("button");
        close.className = "ovclose";
        close.innerHTML = OV_CLOSE;
        close.setAttribute("aria-label", this._t("ov_close"));
        close.title = this._t("ov_close");
        close.addEventListener("click", () => this._unfold(null));
        panel.append(card, close);
        panel._ovCard = card;
        this._detail = panel;
      }
      this._detail.style.setProperty("--t", item.tone);
      const grid = box.querySelector(":scope > .grid");
      if (this._detail.parentNode !== (grid || box)) (grid || box).append(this._detail);
      const place = grid ? (this._items || []).indexOf(item) : "";
      if (this._detail.style.order !== String(place)) this._detail.style.order = place;
      this._detail._ovCard.hass = this._hass;
    }

    // A click elsewhere leaves a panel scrolled out above alone: folded, it would move what is on screen.
    _panelSeen() {
      return !this._detail?.getBoundingClientRect || this._detail.getBoundingClientRect().bottom > 0;
    }

    // Opens a device, or folds it back; the keyboard goes back to its tile. The page only goes down, for a panel under its end.
    _unfold(id) {
      const from = this._opened;
      this._opened = id;
      this._sig = null;
      this._render();
      // Once drawn: <ha-card> has no height before.
      if (id) globalThis.requestAnimationFrame?.(() => this._detail?.getBoundingClientRect().bottom > window.innerHeight && this._detail.scrollIntoView({ block: "nearest", behavior: this._plStill ? "auto" : "smooth" }));
      else if (from && !this._byPointer) this.shadowRoot.querySelector(`[data-k="o-${CSS.escape(from)}"]`)?.focus({ preventScroll: true });
    }

    _bindAfter(root) {
      const item = (el) => (this._items || []).find((x) => x.id === el.closest("[data-id]")?.dataset.id);
      for (const el of root.querySelectorAll(".hit")) {
        const { id } = item(el);
        const tap = () => this._unfold(this._opened === id ? null : id);
        // A tap is the button's click, which a screen reader sends without any press; the one that ends a hold is not a tap.
        let held = false;
        let pressed = false;
        this._bindPress(el, {
          onTap: () => !pressed && tap(),
          onHold: () => {
            held = true;
            rcMoreInfo(this, id);
          },
        });
        el.addEventListener("pointerdown", () => {
          held = false;
          pressed = true;
        }, this._on);
        el.addEventListener("click", () => {
          pressed = false;
          if (!held) tap();
        }, this._on);
      }
      for (const el of root.querySelectorAll(".ova")) {
        el.addEventListener("click", (ev) => {
          ev.stopPropagation();
          this._act(item(el));
        }, this._on);
      }
      root.querySelector(".ovall")?.addEventListener("click", (ev) => {
        ev.stopPropagation();
        this._all();
      }, this._on);
      for (const el of root.querySelectorAll(".ovb[role]")) this._bindBar(el, item(el));
    }

    // The bar is dragged, or stepped with ← and →: shown at once, sent when released. A tap on it is a tap on the tile,
    // so that a finger scrolling the page never changes anything.
    _bindBar(el, x) {
      let level = x.level;
      let timer = null;
      const show = (v) => {
        level = Math.min(1, Math.max(0.01, v));
        const pct = Math.round(level * 100);
        el.setAttribute("aria-valuenow", String(pct));
        el.querySelector(".fill").style.width = `${pct}%`;
        const text = el.parentElement.querySelector(".ovs");
        if (text) text.textContent = `${pct} %`;
      };
      const send = () => {
        clearTimeout(timer);
        timer = null;
        this._setLevel(x, level);
      };
      const at = (px) => {
        const r = el.getBoundingClientRect();
        return (px - r.left) / Math.max(1, r.width);
      };
      this._bindPress(el, {
        onTap: () => this._unfold(this._opened === x.id ? null : x.id),
        onHold: () => rcMoreInfo(this, x.id),
        drag: {
          move: (px) => show(at(px)),
          end: send,
          step: (d) => {
            show(level + d / 100);
            clearTimeout(timer);
            timer = setTimeout(send, 400);
          },
          flush: () => timer && send(),
        },
      });
    }
  };

export const OV_STYLES = `
  ha-card.ov > .grid { gap: 8px; margin-top: 12px; grid-auto-flow: dense; }
  .ovt { position: relative; min-width: 0; box-sizing: border-box; display: flex; flex-direction: column; justify-content: center; gap: 8px; padding: 10px;
         border-radius: 10px; background: var(--secondary-background-color, rgba(127,127,127,.08)); }
  .ovt.wide { grid-column: 1 / -1; }
  .ovt.sel { box-shadow: inset 0 0 0 2px var(--t); }
  .ovt.na { opacity: .6; }
  .hit { all: unset; position: absolute; inset: 0; border-radius: 10px; cursor: pointer; touch-action: pan-y; -webkit-tap-highlight-color: transparent; }
  .hit:hover { background: color-mix(in srgb, var(--t) 8%, transparent); }
  .hit:focus-visible, .ova:focus-visible, .ovb:focus-visible, .ovclose:focus-visible, .ovall:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
  .ovr { display: flex; align-items: center; gap: 8px; min-width: 0; pointer-events: none; }
  .ovr .ova { pointer-events: auto; }
  .ovx { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .ovn { font-size: 14px; font-weight: 500; line-height: 1.25; color: var(--primary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ovs { font-size: 13px; line-height: 1.3; color: var(--secondary-text-color); overflow-wrap: anywhere; }
  .ovt.on .ovs { color: color-mix(in srgb, var(--t) 55%, var(--primary-text-color, #212121)); }
  .ova { all: unset; box-sizing: border-box; flex: none; position: relative; cursor: pointer; border-radius: 10px; -webkit-tap-highlight-color: transparent; }
  /* The round button of a tile, outlined. On a phone it goes beside the bar: the name keeps the width. */
  .ova.pw { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; color: var(--primary-text-color);
            border: 1px solid color-mix(in srgb, var(--primary-text-color, #212121) 18%, transparent); }
  .ova.pw svg { width: 20px; height: 20px; }
  .ova.pw:hover { background: color-mix(in srgb, var(--t) 8%, transparent); border-color: color-mix(in srgb, var(--t) 40%, transparent); }
  .ova.pw.on { color: color-mix(in srgb, var(--t) 50%, var(--primary-text-color, #212121)); border-color: color-mix(in srgb, var(--t) 75%, transparent); }
  .ovt:has(> .ova) { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-content: center; align-items: center; }
  .ovt > .ova + .ovb { grid-column: 1 / -1; }
  @container (max-width: 420px) {
    .ovt:not(.wide) > .ovr { grid-column: 1 / -1; }
    .ovt:not(.wide) > .ova { grid-area: 2 / 2; }
    .ovt:not(.wide) > .ova + .ovb { grid-area: 2 / 1; }
  }
  /* 24 px to grab, 8 px to see. */
  .ovb { position: relative; height: 8px; border-radius: 4px; background: color-mix(in srgb, var(--primary-text-color, #212121) 14%, transparent); cursor: pointer;
         touch-action: pan-y; user-select: none; -webkit-user-select: none; }
  .ovb[role]::after { content: ""; position: absolute; inset: -8px 0; }
  .ovb .fill { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 4px; background: var(--t); }
  .ovb:not([role]) { cursor: default; pointer-events: none; }
  .ovb.void { opacity: .5; }
  .wide .ovb.void { display: none; }
  /* Under its row; the margin shows its tile above it when the page scrolls to it. */
  .ovp { grid-column: 1 / -1; min-width: 0; scroll-margin: 150px 0 12px; position: relative; border-radius: 12px; box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--t) 60%, transparent);
         --ha-card-background: transparent; --ha-card-box-shadow: none; --ha-card-border-width: 0; --ov-close: 36px; }
  .ovclose { all: unset; box-sizing: border-box; position: absolute; top: 4px; right: 4px; width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center;
             cursor: pointer; color: var(--secondary-text-color); }
  .ovclose svg { width: 20px; height: 20px; }
  .ovclose:hover { color: var(--primary-text-color); background: color-mix(in srgb, var(--primary-text-color, #212121) 8%, transparent); }
  .ovall { all: unset; box-sizing: border-box; flex: none; cursor: pointer; min-height: 40px; padding: 0 14px; border-radius: 999px; display: inline-flex; align-items: center; gap: 6px;
           font-size: 13px; font-weight: 500; white-space: nowrap; color: var(--primary-text-color); border: 1px solid color-mix(in srgb, var(--primary-text-color, #212121) 18%, transparent); }
  .ovall:hover { border-color: color-mix(in srgb, var(--c) 40%, transparent); background: color-mix(in srgb, var(--c) 8%, transparent); }
  .ovall svg { width: 18px; height: 18px; flex: none; }
  @container (max-width: 380px) { .head > .ovall span { display: none; } .head > .ovall { padding: 0; width: 40px; justify-content: center; } }
  /* The banner's round button, where the mini cards have their zoom; 40 px to tap. */
  /* The button that folds the card: the one of the mini cards, in the corner. A page that shows several cards one under
     the other can have a chevron instead, and the whole header for it, by these properties (--fold-…). */
  .ovfold { all: unset; box-sizing: border-box; flex: none; order: 9; cursor: pointer; position: var(--fold-position, relative); width: var(--fold-width, 24px); height: var(--fold-height, 24px); margin: var(--fold-margin, -4px -4px -4px 0);
          align-self: var(--fold-align, flex-start); display: grid; place-items: center; border-radius: 50%; color: var(--secondary-text-color); }
  .ovfold::after { content: ""; position: absolute; inset: var(--fold-area, -8px); border-radius: var(--fold-radius, 50%); }
  .ovfold:hover { background: var(--fold-hover, color-mix(in srgb, var(--secondary-text-color) 16%, transparent)); color: var(--primary-text-color); }
  .ovfold:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 1px; }
  .ovfold svg { width: 16px; height: 16px; fill: currentColor; display: var(--fold-arrows, block); pointer-events: none; }
  .ovfold svg.chevron { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; display: var(--fold-chevron, none); }
  .ovfold[aria-expanded="true"] .chevron { transform: rotate(180deg); }
  .ovfold[aria-expanded="true"] .out, .ovfold[aria-expanded="false"] .in { display: none; }
  .head:has(> .ovfold) { position: relative; }
  .head:has(> .ovfold) > .ovall { position: relative; z-index: 1; }
  .banner .ovfold { position: absolute; z-index: 1; inset: var(--fold-corner, 5px 5px auto auto); width: var(--fold-wide, 24px); height: var(--fold-wide, 24px); margin: 0; padding: var(--fold-padding, 0); place-items: var(--fold-place, center);
          color: #33506b; background: var(--fold-plate, rgba(255,255,255,.55)); box-shadow: var(--fold-plate, inset 0 0 0 1px rgba(255,255,255,.7)); }
  .banner.night .ovfold { color: #fff; background: var(--fold-plate, rgba(255,255,255,.12)); box-shadow: var(--fold-plate, inset 0 0 0 1px rgba(255,255,255,.2)); }
  .banner .ovfold:hover { color: #33506b; background: var(--fold-plate, rgba(255,255,255,.75)); }
  .banner.night .ovfold:hover { color: #fff; background: var(--fold-plate, rgba(255,255,255,.22)); }
  .banner .ovfold svg.chevron { box-sizing: border-box; width: 28px; height: 28px; padding: 5px; border-radius: 50%; background: rgba(255,255,255,.6); }
  .banner.night .ovfold svg.chevron { background: rgba(20,26,38,.45); }
  :host([folded]) .banner:has(.ovfold) { margin-bottom: -12px; }
  .banner:has(.ovfold) .ovall { right: 38px; }
  :host([folded]) ha-card > .grid { display: none; }
  .banner .ovall { position: absolute; z-index: 2; top: 6px; right: 6px; min-height: 0; width: 28px; height: 28px; padding: 0; border: 0; justify-content: center; color: #33506b;
                   background: rgba(255,255,255,.55); box-shadow: inset 0 0 0 1px rgba(255,255,255,.7); }
  .banner.night .ovall { color: #fff; background: rgba(255,255,255,.14); box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
  .banner .ovall::after { content: ""; position: absolute; inset: -6px; }
  .banner .ovall svg { width: 16px; height: 16px; }
  .banner .ovall span { display: none; }
  /* A lone device: its drawing, name and state are the card. */
  .lone { position: relative; display: flex; flex-direction: column; gap: 10px; }
  .lone .ovr { min-height: 60px; gap: 12px; }
  .lone .ovn { font-size: 16px; }
  /* Nothing under it: the card ends on the banner's ground. */
  .lone > .banner:last-child { margin-bottom: -12px; }
  .lone:has(> .banner:last-child) ~ .ovp { margin-top: 12px; }
  .banner .hit { z-index: 1; border-radius: 0; }
  /* Unfolded, it is still the header: the full card under it does without its own. */
  .lone ~ .ovp { box-shadow: none; --ov-head: none; --ov-close: 0; margin-top: 0; }
  .lone ~ .ovp > .ovclose { display: none; }
  .lone:has([aria-expanded="true"]) > .lonebar, .lone:has([aria-expanded="true"]) > .ovb { display: none; }
  .banner + .lonebar { margin-top: 14px; }
  @container (max-width: 260px) { ha-card.ov > .grid { grid-template-columns: minmax(0, 1fr); } }
`;
