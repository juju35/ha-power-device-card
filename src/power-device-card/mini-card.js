// ── Mini card ────────────────────────────────────────────────────────────────
// The appliance on its banner: the state as the status pill after the title, the power and today's energy as chips
// under it; the zoom button opens the full card in place.
import { PD_SVG, pdIcon, pdPower } from "./illustration.js";
import { rcEsc } from "../shared/helpers.js";
import { PowerDeviceCard } from "./card.js";
import { PD_HELPERS, pdSchema } from "./editor.js";
import { rcMorph } from "../shared/in-place-redraw.js";

export class PowerDeviceMiniCard extends rcMini(PowerDeviceCard, "power-device-mini-card", ".r { --t: var(--c); } .r.dim { --t: var(--rc-idle); }" +
  // `image` on the compact view without the banner (#65, #67): the picture at the right of the row (before the power
  // button), the round icon kept at the left, like the full card's picture beside its reading; a rounded square in
  // the state's tint, whole and standing on its bottom edge.
  " .mini .pb { flex: none; display: grid; place-items: center; width: 40px; height: 40px; border-radius: 10px; background: color-mix(in srgb, var(--c) 10%, transparent); overflow: hidden; }" +
  " .mini .pb img { display: block; max-width: 34px; max-height: 34px; object-fit: contain; object-position: center bottom; }" +
  " .mini .pb.dim img { opacity: .75; }" +
  // Beside the power button (bottom right, the zoom button alone at the top): on the same line as it.
  " .mini:has(> .pw.sm) > .pb { align-self: flex-end; }") {
  getCardSize() {
    return this._zoomed ? super.getCardSize() : 1;
  }

  _drawMini(m) {
    const banner = this._config.illustration !== false;
    const night = banner && this._night();
    const minute = Math.floor(Date.now() / 60000);
    const popup = this._pwPopup(m);
    if (!this._changed(["mini", popup, m.timer?.state, m.timer && Math.ceil((m.timer.left || 0) / 60000), m.state, m.rest, m.alert, m.phase, m.model, m.temp?.v, m.target, m.humid?.v, m.rhTarget, m.watts, m.today, m.todayEst, m.kind, m.name, m.sub, m.switchId, m.switchOn, banner, night, this._config.image, this._dark(), minute])) return;
    this._holdHeight();
    const chip = (text, dim) => `<button class="r pill${dim ? " dim" : ""}" data-id="${rcEsc(m.id || "")}" title="${rcEsc(text)}"><span>${this._aboutHtml(text)}</span></button>`;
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
    const today = m.today != null ? this._todayText(m.today, m.todayEst) : null;
    // A radiator's target with no room temperature to show it beside.
    const aim = m.target != null && !m.temp ? this._t("to_target", { t: `${this._fmt(m.target, m.target % 1 ? 1 : 0)}°` }) : null;
    const rest = [power, inside, aim, line, today].filter(Boolean);
    const act = this._miniPower(m);
    if (banner) {
      // The illustrated header's pill already carries the live power (#59): the lines under it keep the temperature
      // or humidity, never the power a second time.
      const lead = m.watts != null && !m.none && !m.humid && !(m.temp && !m.building) ? null : power;
      const shown = [lead, inside, aim, line].filter(Boolean);
      const c = this._config;
      // With the plug's power button: the banner keeps the title and the status pill, the readings go to two lines under it (the figures and the state's line, then today's energy)
      // with the button at the right, like the other mini cards (climate-air, smart-appliance). Without it: the banner
      // alone, the readings as chips on its wall.
      const ln = (icon, parts) => (parts.length ? `<div class="ml"><ha-icon icon="${icon}"></ha-icon><span>${this._aboutHtml(parts.join(" · "))}</span></div>` : "");
      const figure = m.humid ? "mdi:water-percent" : m.temp && !m.building ? "mdi:thermometer" : "mdi:flash-outline";
      const body = act
        ? `<div class="mbody"><div class="mlines">${ln(lead ? figure : inside ? "mdi:thermometer" : aim ? "mdi:thermostat" : "mdi:clock-outline", shown)}${ln("mdi:calendar-today-outline", [today].filter(Boolean))}</div>${act}</div>`
        : "";
      const sub = !act && (shown.length || today) ? `<div class="rs">${[...shown, today].filter(Boolean).map((t) => chip(t, true)).join("")}</div>` : "";
      rcMorph(this.shadowRoot, `<style>${RC_BASE_STYLES}${this.constructor.styles}</style>
        <ha-card class="lvl-${this._lvl(m)} bn${act ? " wb" : ""}">${this._banner(m, sub, night, m.none ? "" : this._label(m))}${body}${popup}</ha-card>`);
      this._rewire();
      const root = this.shadowRoot;
      if (c.navigation_path) rcBindNav(root.querySelector(".head"), c.navigation_path, this._on);
      for (const el of root.querySelectorAll(".r")) el.addEventListener("click", () => rcMoreInfo(this, el.dataset.id), this._on);
      this._bindMiniPower(m);
      this._fitPill();
      return;
    }
    const chips = [this._label(m), ...rest].map((t, i) => chip(t, i > 0)).join("");
    // `image`: the user's own picture at the right of the row, the round icon kept at the left, only without the
    // banner (the banner always keeps its drawing), like the full card's picture beside the big reading.
    const img = typeof this._config.image === "string" && this._config.image.trim() !== "auto" ? this._config.image.trim() : "";
    const picture = img
      ? `<div class="pb${m.state === "idle" || m.state === "offline" ? " dim" : ""}" aria-hidden="true"><img src="${rcEsc(img)}" alt=""></div>`
      : "";
    this._paintMini({ level: this._lvl(m), icon: this._icon(m), status: "", chips, action: picture + act + popup });
    this._bindMiniPower(m);
    const title = this.shadowRoot.querySelector(".mini .title");
    if (title) title.textContent = m.name;
  }

  // The plug's switch as a round button, also in the compact view (`show_controls: false` removes it).
  _miniPower(m) {
    const c = this._config;
    if (c.show_controls === false || !m.switchId || m.none) return "";
    const label = rcEsc(this._t(m.switchOn ? "turn_off" : "turn_on"));
    return `<button class="pw sm${m.switchOn ? " on" : ""}" data-k="power" aria-pressed="${!!m.switchOn}" aria-label="${label}" title="${label}">${pdIcon(PD_SVG.power)}</button>`;
  }

  // Its click (and Enter / Space) neither opens the navigation path of the title nor folds the card.
  _bindMiniPower(m) {
    this._bindPwPopup(this.shadowRoot);
    const btn = this.shadowRoot.querySelector(".pw.sm");
    if (!btn) return;
    btn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      this._power(m);
    }, this._on);
    btn.addEventListener("keydown", (ev) => ev.stopPropagation(), this._on);
  }
}

export const PowerDeviceMiniCardEditor = rcEditor({
  card: PowerDeviceMiniCard,
  helpers: PD_HELPERS,
  bools: ["energy_daily"],
  schema: pdSchema(["show_title", "illustration", "show_graph", "animations", "show_controls", "zoom"]),
});

rcRegister(
  PowerDeviceMiniCard,
  PowerDeviceMiniCardEditor,
  "Power Device Mini Card",
  "The appliance on its illustrated banner: its state, power and today's energy, with a zoom to the full card",
);
