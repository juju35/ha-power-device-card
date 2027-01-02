// ── Overview ─────────────────────────────────────────────────────────────────
// The appliances on the smart plugs of a room, or of the home, one tile each: what each one draws and its share of the
// total, its plug's button, and the full card unfolded by a tap.
import { PowerDeviceCard } from "./card.js";
import { PD_ACCENTS, PD_MODEL_LABELS, pdColor } from "./core.js";
import { pdPowerMode } from "./editor.js";
import { PD_SVG, pdArt, pdIcon, pdPower } from "./illustration.js";

// Never turned off with the others: what keeps food cold, and what the home relies on.
const PD_KEEP_ON = new Set(["fridge", "freezer", "homelab", "network_switch"]);
// A second tap turns everything off, within this time (ms).
const PD_SURE_MS = 5000;
// But not the second click of a double click.
const PD_GUARD_MS = 400;
// The name on a tile, without the room's in front of it: the header says it.
const pdShort = (name, area) => {
  const rest = area && name.toLowerCase().startsWith(`${area.toLowerCase()} `) ? name.slice(area.length + 1).trim() : "";
  return rest ? rest[0].toUpperCase() + rest.slice(1) : name;
};

export class PowerDeviceOverviewCard extends rcOverview(PowerDeviceCard) {
  static tag = "power-device-overview-card";
  static defaults = { illustration: true, illustration_theme: "auto", columns: 2, animations: true, power_button_mode: "immediate" };
  static styles = `${PowerDeviceCard.styles}${OV_STYLES}
    /* A plate behind the drawing: a dark appliance still shows on a dark card. */
    .ovpic { flex: none; box-sizing: border-box; width: 60px; height: 52px; padding: 3px; border-radius: 10px; background: color-mix(in srgb, var(--primary-text-color, #212121) 9%, transparent); }
    .ovpic svg { display: block; width: 100%; height: 100%; }
    /* The question of a tile stands on it. */
    ha-card.ov > .tpop { top: var(--at, 8px); }
    .ovall.sure { color: var(--error-color, #db4437); border-color: currentColor; }
    .banner .ovall.sure { color: #fff; background: var(--error-color, #db4437); }`;

  // For a page that builds this card for a room and lets the picture of each plug be chosen: every kind, then its other
  // models, as the `kind` and `model` of its entry, named in `language` and drawn.
  static pictures({ language = "en", night = false } = {}) {
    const draw = (kind, model, label) => ({ kind, ...(model && { model }), label, art: pdArt({ state: "standby", kind, model: model || pdModelOf(kind, "auto", ""), night, uid: `p${kind}${model || ""}` }) });
    return PD_KINDS.flatMap((kind) => {
      const name = rcT(PD_I18N, language, `k_${kind}`);
      return [draw(kind, "", name), ...(PD_MODELS[kind] || []).filter(([v]) => v !== pdModelOf(kind, "auto", "")).map(([v]) => draw(kind, v, `${name} · ${rcT(PD_I18N, language, `m_${v}`)}`))];
    });
  }

  static getStubConfig() {
    return {};
  }

  _cols() {
    return Math.min(4, Math.max(1, Math.round(Number(this._config.columns)) || 2));
  }

  setConfig(config) {
    // Each appliance keeps its own readings (its history, its week): dropped with the configuration.
    this._selves = {};
    super.setConfig(config);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearTimeout(this._sureTimer);
    this._sure = false;
  }

  // The power sensors of the smart plugs, of `area` when there is one: a meter with no switch is added by hand.
  _entryIds() {
    const h = this._hass;
    const area = this._config.area;
    return rcMemo((this._memo ||= {}), "found", [h.entities, h.devices, area, Object.keys(h.states).length], () => pdDevices(h).filter((id) => pdFind(h, id).switch && (!area || this._areaOf(id) === area)));
  }

  // The appliance as the full card reads it, with its own options and its own history.
  _model(conf) {
    const { name, hidden, ...own } = conf;
    let self = this._selves[conf.entity];
    if (!self) {
      self = this._selves[conf.entity] = Object.create(this);
      self._memo = {};
      // Its history just came: the overview is drawn again.
      self._render = () => {
        this._sig = null;
        this._render();
      };
    }
    self._config = { ...PowerDeviceCard.defaults, power_max_age: this._config.power_max_age, ...own, title: name };
    self._ownThreshold = own.threshold != null && own.threshold !== "";
    self._active = pdColor(own.active_color);
    return PowerDeviceCard.prototype._collect.call(self);
  }

  _item(conf) {
    const m = this._model(conf);
    const self = this._selves[conf.entity];
    const area = this._hass.areas?.[this._areaOf(conf.entity)];
    const level = this._lvl(m);
    const on = ["running", "cooling", "heating", "alert"].includes(m.state) || (m.bare && m.switchOn);
    const draws = m.watts != null && m.watts > 0 && m.state !== "alert";
    const scene = { ...self._sceneOf(m), night: this._dark(), uid: `o${this._id()}${conf.entity.replace(/\W/g, "")}` };
    const label = self._label(m);
    return {
      id: conf.entity,
      conf,
      m,
      scene,
      name: conf.name || m.name,
      area,
      label,
      on,
      na: m.state === "offline",
      kindName: this._t(PD_MODEL_LABELS.has(m.model) ? `m_${m.model}` : `k_${m.kind}`),
      pic: pdArt(scene),
      state: draws ? (on ? pdPower(m.watts, this._lang()) : `${label} · ${pdPower(m.watts, this._lang())}`) : label,
      tone: (on && self._active) || (level === "idle" || level === "offline" ? "var(--rc-idle)" : PD_ACCENTS[level]),
      watts: m.watts || 0,
      level: null,
    };
  }

  _collect() {
    const items = super._collect();
    const total = items.reduce((s, x) => s + x.watts, 0);
    const room = this._sharedArea(items);
    for (const x of items) {
      if (room && !x.conf.name) x.name = pdShort(x.name, room.name);
      x.share = total ? x.watts / total : 0;
      x.art = `<span class="ovpic">${x.pic}</span>`;
      x.button = this._button(x);
      x.sig = [x.name, x.area?.name, x.state, x.label, x.tone, x.pic, Math.round(x.share * 100), Math.round(x.watts), x.m.today == null ? null : this._todayText(x.m.today, x.m.todayEst), x.m.switchOn, x.m.switchId];
    }
    return items;
  }

  // A fridge has none: turned off by mistake, it would spoil what it holds. Its full card has one.
  _button(x, cls = "pw") {
    const m = x.m;
    if (!m.switchId || PD_COLD.has(m.kind)) return "";
    const verb = rcEsc(`${this._t(m.switchOn ? "turn_off" : "turn_on")} · ${x.name}`);
    return `<button class="ova ${cls}${m.switchOn ? " on" : ""}" data-k="a-${rcEsc(x.id)}" aria-pressed="${m.switchOn}" title="${verb}" aria-label="${verb}">${pdIcon(PD_SVG.power)}</button>`;
  }

  _look() {
    return [this._night(), this._dark(), this._sure, this._pwPopup()];
  }

  _icon(m) {
    return m.overview ? "mdi:power-socket-eu" : super._icon(m);
  }

  // The room the appliances share, if they do.
  _sharedArea(items) {
    const first = items[0]?.area;
    return first && items.every((x) => x.area === first) ? first : null;
  }

  _title(items) {
    const c = this._config;
    return c.title || (c.area && this._hass.areas?.[c.area]?.name) || this._sharedArea(items)?.name || this._t("ov_title");
  }

  // What the header's button turns off.
  _offs(items) {
    return items.filter((x) => x.m.switchOn && x.m.switchId && !x.conf.always_on && !PD_KEEP_ON.has(x.m.kind)).map((x) => x.m.switchId);
  }

  // The header: the appliance that draws the most stands in its room.
  _header(items, chevron = "") {
    const live = items.filter((x) => x.on);
    const watts = items.reduce((s, x) => s + x.watts, 0);
    const measured = items.some((x) => !x.m.bare);
    const known = items.filter((x) => x.m.today != null);
    const today = known.length ? this._todayText(known.reduce((s, x) => s + x.m.today, 0), known.some((x) => x.m.todayEst)) : "";
    const one = items.length === 1 && items[0];
    // A list of one: its state and its name, its button being on its tile
    const sub = [one && one.name, !one && measured && pdPower(watts, this._lang()), today].filter(Boolean).join(" · ");
    const status = one ? one.state : live.length ? this._t("ov_running", { n: live.length, t: items.length }) : this._t("st_idle");
    const alert = items.find((x) => x.m.state === "alert");
    const top = alert || [...items].sort((a, b) => b.watts - a.watts)[0];
    const say = rcEsc(this._t(this._sure ? "ov_sure" : "turn_all_off"));
    const off = !one && this._offs(items).length ? `<button class="ovall${this._sure ? " sure" : ""}" data-k="all" title="${say}" aria-label="${say}">${pdIcon(PD_SVG.power)}<span>${say}</span></button>` : "";
    return this._top({ ...top.m, watts: null, raw: "", overview: true, none: false, name: this._title(items), sub: "" }, sub, alert ? alert.label : status, off + chevron);
  }

  // The illustrated header, or the plain one, with its button.
  _top(m, sub, status, button = "") {
    const line = sub ? `<div class="subt">${this._aboutHtml(sub)}</div>` : "";
    if (this._config.illustration !== false) return this._banner(m, line, this._night(), status).replace('<div class="ground">', () => `${button}<div class="ground">`);
    return `<div class="head"><div class="badge"><ha-icon icon="${this._icon(m)}"></ha-icon></div>
      <div class="tt"><div class="trow"><div class="title">${rcEsc(m.name)}</div>${status ? `<span class="pill" title="${rcEsc(status)}" aria-label="${rcEsc(status)}"><span class="pt">${rcEsc(status)}</span></span>` : ""}</div>${line}</div>${button}</div>`;
  }

  _none() {
    return `${this._top({ overview: true, none: true, name: this._title([]), kind: "plug", state: "idle" }, "", "")}<div class="none">${rcEsc(this._t("no_device"))}</div>`;
  }

  // One appliance: its own header, with its plug's button.
  _single(x) {
    const m = { ...x.m, name: x.conf.name || x.m.name, sub: "" };
    const today = m.today != null ? this._todayText(m.today, m.todayEst) : "";
    const sub = [x.area?.name, today].filter(Boolean).join(" · ");
    const hit = `<button class="hit" data-k="o-${rcEsc(x.id)}" aria-expanded="${this._opened === x.id}" aria-label="${rcEsc(`${x.name} · ${x.state}`)}"></button>`;
    const wrap = (html) => `<div class="lone" data-id="${rcEsc(x.id)}" style="--t:${rcEsc(x.tone)}">${html}</div>`;
    if (this._config.illustration !== false) return wrap(this._top(m, sub, x.label, hit + this._button(x, "ovall")));
    const pill = `<span class="pill" title="${rcEsc(x.state)}" aria-label="${rcEsc(x.state)}"><span class="pt">${rcEsc(x.state)}</span></span>`;
    return wrap(`${hit}<div class="ovr">${x.art}<span class="ovx"><span class="trow"><span class="title">${rcEsc(x.name)}</span>${pill}</span>${sub ? `<span class="subt">${this._aboutHtml(sub)}</span>` : ""}</span>${this._button(x)}</div>`);
  }

  // The question of a tile's button or of the header's, or what was just sent. It goes once answered otherwise: the plug
  // switched meanwhile, nothing left to turn off.
  _pwPopup() {
    const ask = this._pwAsk;
    const items = this._items || [];
    const x = ask && !ask.all && items.find((i) => i.m.switchId === ask.id);
    if (ask && (ask.all ? !this._offs(items).length : !x || ask.service !== (x.m.switchOn ? "turn_off" : "turn_on"))) this._pwAsk = null;
    return this._pwDialog(ask?.all ? this._title(items) : x?.name, ask && this._t(ask.all ? "turn_all_off" : ask.service));
  }

  _moves() {
    return this._config.power_max_age != null || (Array.isArray(this._items) && this._items.some((x) => x.conf.power_max_age != null));
  }

  _bindAfter(root) {
    super._bindAfter(root);
    this._bindPwPopup(root);
  }

  // The popup on the tile it is about, whole in the card: at its top, it would be out of sight in a long list.
  _pwPlace() {
    const box = this.shadowRoot.querySelector("ha-card");
    const pop = box?.querySelector?.(".tpop");
    if (!pop?.getBoundingClientRect) return;
    const tile = this._pwAt && [...box.querySelectorAll(".ovt")].find((el) => el.dataset.id === this._pwAt);
    const card = box.getBoundingClientRect();
    const top = tile ? tile.getBoundingClientRect().top - card.top : 8;
    pop.style.setProperty("--at", `${Math.max(8, Math.min(top, card.height - pop.offsetHeight - 8))}px`);
  }

  // The card's colour: the lone appliance's, else running, or an alert's.
  _paint(level, head, ...rest) {
    const items = this._items;
    const alert = items.some((x) => x.m.state === "alert");
    super._paint(items.length === 1 ? this._lvl(items[0].m) : alert ? "alert" : level === "on" ? "running" : "idle", head + this._pwPopup(), ...rest);
    this._pwPlace();
  }

  _full({ conf, name }) {
    const { hidden, name: own, ...rest } = conf;
    const { language, animations, power_button_mode, power_max_age } = this._config;
    return ["power-device-card", { image: "auto", ...(power_button_mode !== "immediate" ? { power_button_mode } : {}), ...(power_max_age != null ? { power_max_age } : {}), ...rest, title: own || name, illustration: false, animations, ...(language ? { language } : {}) }];
  }

  _act({ id, name, conf, m }) {
    const service = m.switchOn ? "turn_off" : "turn_on";
    const mode = conf.power_button_mode || this._config.power_button_mode;
    this._pwAt = id;
    if (mode === "confirm") this._pwQuestion({ id: m.switchId, service, key: `a-${id}` });
    else if (mode === "inform") this._pwInform(m.switchId, service, name);
    else this._pwSend(m.switchId, service);
  }

  // The answer to the header's question turns off what is on by then.
  _pwSend(id, service) {
    if (id) return super._pwSend(id, service);
    const ids = this._offs(this._items);
    return ids.length ? rcCall(this._hass, "homeassistant", "turn_off", { entity_id: ids }) : undefined;
  }

  // Everything off takes two taps, or an answer with `power_button_mode: confirm`: a computer or a screen may be among
  // them.
  _all() {
    if (this._config.power_button_mode === "confirm") {
      this._pwAt = null;
      this._pwQuestion({ all: true, key: "all" });
      return;
    }
    if (this._sure && Date.now() - this._sureAt < PD_GUARD_MS) return;
    clearTimeout(this._sureTimer);
    if (this._sure) {
      this._pwSend();
    } else {
      this._sureAt = Date.now();
      this._sureTimer = setTimeout(() => {
        this._sure = false;
        this._render();
      }, PD_SURE_MS);
    }
    this._sure = !this._sure;
    this._render();
  }
}

const choice = (lang, values, prefix) => ({ select: { mode: "dropdown", options: values.map((value) => ({ value, label: rcT(PD_I18N, lang, `${prefix}${value}`) })) } });

export const PowerDeviceOverviewCardEditor = rcOverviewEditor({
  card: PowerDeviceOverviewCard,
  helpers: ["area", "power_max_age", "language"],
  domains: ["sensor", "switch", "input_boolean"],
  options: ["kind", "model"],
  // The kinds, then the models of the one shown.
  choices: (_card, { m, scene }, lang) => {
    const draw = (option, value, kind, model) => ({ option, value, label: rcT(PD_I18N, lang, `${option === "kind" ? "k" : "m"}_${value}`), art: pdArt({ ...scene, kind, model, uid: `p${option}${value}` }) });
    const models = (PD_MODELS[m.kind] || []).map(([v]) => draw("model", v, m.kind, v));
    return [...models, ...PD_KINDS.map((v) => draw("kind", v, v, pdModelOf(v, "auto", "")))];
  },
  fields: (lang) => [
    { name: "title", selector: { text: {} } },
    { name: "area", selector: { area: {} } },
    { name: "sort", selector: choice(lang, ["power", "config", "name", "state"], "sort_") },
    { name: "columns", selector: { number: { min: 1, max: 4, mode: "slider" } } },
    { type: "grid", name: "", schema: ["illustration", "animations"].map((name) => ({ name, selector: { boolean: {} } })) },
    pdPowerMode(lang),
    { name: "power_max_age", selector: { number: { min: 0, max: 86400, step: 1, mode: "box", unit_of_measurement: "s" } } },
    { name: "illustration_theme", selector: choice(lang, ["auto", "day", "night"], "ed_theme_") },
    ...rcAdvanced(PD_I18N, lang, "language"),
  ],
});

rcRegister(
  PowerDeviceOverviewCard,
  PowerDeviceOverviewCardEditor,
  "Power Device Overview",
  "The appliances on the smart plugs of a room or of the home, one illustrated tile each: what they draw, their button, unfolded into their full card",
);
