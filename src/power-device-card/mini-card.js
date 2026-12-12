// ── Mini card ────────────────────────────────────────────────────────────────
// The appliance on its banner: the state as the status pill after the title, the power and today's energy as chips
// under it; the zoom button opens the full card in place.
import { PD_SVG, pdIcon, pdPower } from "./illustration.js";
import { rcCall, rcEsc } from "../shared/helpers.js";
import { PowerDeviceCard } from "./card.js";
import { PD_HELPERS, pdSchema } from "./editor.js";
import { rcMorph } from "../shared/in-place-redraw.js";

export class PowerDeviceMiniCard extends rcMini(PowerDeviceCard, "power-device-mini-card", ".r { --t: var(--c); } .r.dim { --t: var(--rc-idle); }") {
  // The plug's power button in the compact view: off by default (the zoomed-in card always has it).
  static defaults = { ...super.defaults, show_power: false };

  getCardSize() {
    return this._zoomed ? super.getCardSize() : 1;
  }

  _drawMini(m) {
    const banner = this._config.illustration !== false;
    const night = banner && this._night();
    const minute = Math.floor(Date.now() / 60000);
    if (!this._changed(["mini", m.timer?.state, m.timer && Math.ceil((m.timer.left || 0) / 60000), m.state, m.alert, m.phase, m.model, m.temp?.v, m.target, m.humid?.v, m.rhTarget, m.watts, m.today, m.kind, m.name, m.sub, m.switchId, m.switchOn, this._config.show_power, banner, night, this._dark(), minute])) return;
    this._holdHeight();
    const chip = (text, dim) => `<button class="r pill${dim ? " dim" : ""}" data-id="${rcEsc(m.id || "")}" title="${rcEsc(text)}"><span>${rcEsc(text)}</span></button>`;
    // A dehumidifier's room humidity and its target (68 % → 55 %), like a fridge's temperature.
    const power = m.humid
      ? `${this._rh(m.humid.v, m.humid.unit)} ${this._t("to_target", { t: this._rh(m.rhTarget, m.humid.unit) })}`
      : m.temp && !m.building
      ? `${this._fmt(m.temp.v, (m.warm || Math.abs(m.temp.v) < 10) && m.temp.v % 1 ? 1 : 0)} ${m.temp.unit}${m.target != null ? ` ${this._t("to_target", { t: `${this._fmt(m.target, m.target % 1 ? 1 : 0)}°` })}` : ""}`
      : m.watts != null && (m.state === "running" || m.state === "standby" || m.state === "cooling" || m.state === "heating" || m.state === "holding")
        ? pdPower(m.watts, this._lang())
        : null;
    const counting = m.timer && m.timer.state !== "idle";
    const line = ["running", "done", "cooling", "heating", "holding", "alert"].includes(m.state) || m.cold || m.dry || counting ? this._line(m) : null;
    // An outbuilding's temperature, beside what it draws.
    const inside = m.building && m.temp ? `${this._fmt(m.temp.v, m.temp.v % 1 ? 1 : 0)} ${m.temp.unit}` : null;
    const today = m.today != null ? `${this._t("t_today")} ${this._kwh(m.today)} kWh` : null;
    // A radiator's target with no room temperature to show it beside.
    const aim = m.target != null && !m.temp ? this._t("to_target", { t: `${this._fmt(m.target, m.target % 1 ? 1 : 0)}°` }) : null;
    const rest = [power, inside, aim, line, today].filter(Boolean);
    const act = this._miniPower(m);
    if (banner) {
      const c = this._config;
      rcMorph(this.shadowRoot, `<style>${RC_BASE_STYLES}${this.constructor.styles}</style>
        <ha-card class="lvl-${this._lvl(m)} bn">${this._banner(m, rest.length ? `<div class="rs">${rest.map((t) => chip(t, true)).join("")}</div>` : "", night, m.none ? "" : this._label(m), act)}</ha-card>`);
      this._rewire();
      const root = this.shadowRoot;
      if (c.navigation_path) rcBindNav(root.querySelector(".head"), c.navigation_path, this._on);
      for (const el of root.querySelectorAll(".r")) el.addEventListener("click", () => rcMoreInfo(this, el.dataset.id), this._on);
      this._bindMiniPower(m);
      this._fitPill();
      return;
    }
    const chips = [this._label(m), ...rest].map((t, i) => chip(t, i > 0)).join("");
    this._paintMini({ level: this._lvl(m), icon: this._icon(m), status: "", chips, action: act });
    this._bindMiniPower(m);
    const title = this.shadowRoot.querySelector(".mini .title");
    if (title) title.textContent = m.name;
  }

  // `show_power`: the plug's switch as a round button, also in the compact view (`show_controls: false` still removes it).
  _miniPower(m) {
    const c = this._config;
    if (!c.show_power || c.show_controls === false || !m.switchId || m.none) return "";
    const label = rcEsc(this._t(m.switchOn ? "turn_off" : "turn_on"));
    return `<button class="pw sm${m.switchOn ? " on" : ""}" data-k="power" aria-pressed="${!!m.switchOn}" aria-label="${label}" title="${label}">${pdIcon(PD_SVG.power)}</button>`;
  }

  // Its click (and Enter / Space) neither opens the navigation path of the title nor folds the card.
  _bindMiniPower(m) {
    const btn = this.shadowRoot.querySelector(".pw.sm");
    if (!btn) return;
    btn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      rcCall(this._hass, m.switchId.split(".")[0], m.switchOn ? "turn_off" : "turn_on", { entity_id: m.switchId });
    }, this._on);
    btn.addEventListener("keydown", (ev) => ev.stopPropagation(), this._on);
  }
}

export const PowerDeviceMiniCardEditor = rcEditor({
  card: PowerDeviceMiniCard,
  helpers: PD_HELPERS,
  schema: pdSchema(["show_title", "illustration", "show_power", "show_graph", "animations", "show_controls", "zoom"]),
});

rcRegister(
  PowerDeviceMiniCard,
  PowerDeviceMiniCardEditor,
  "Power Device Mini Card",
  "The appliance on its illustrated banner: its state, power and today's energy, with a zoom to the full card",
);
