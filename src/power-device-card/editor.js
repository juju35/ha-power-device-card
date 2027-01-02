// ── Editor ───────────────────────────────────────────────────────────────────
import { PowerDeviceCard } from "./card.js";

export const pdPowerMode = (lang) => ({ name: "power_button_mode", selector: { select: { mode: "dropdown", options: ["immediate", "confirm", "inform"].map((value) => ({ value, label: rcT(PD_I18N, lang, `power_mode_${value}`) })) } } });

export const pdSchema = (booleans) => (lang, _hass, config) => [
  { name: "entity", selector: { entity: { domain: ["sensor", "switch", "input_boolean"] } } },
  { name: "title", selector: { text: {} } },
  { name: "navigation_path", selector: { navigation: {} } },
  { name: "kind", selector: { select: { mode: "dropdown", options: ["auto", ...PD_KINDS].map((value) => ({ value, label: rcT(PD_I18N, lang, `k_${value}`) })) } } },
  {
    name: "model",
    selector: {
      select: {
        mode: "dropdown",
        options: ["auto", ...Object.values(PD_MODELS).flatMap((list) => list.map(([m]) => m))].map((value) => ({ value, label: rcT(PD_I18N, lang, `m_${value}`) })),
      },
    },
  },
  { name: "image", selector: { text: {} } },
  { name: "switch", selector: { entity: { domain: ["switch", "input_boolean"] } } },
  { name: "energy", selector: { entity: { domain: "sensor", device_class: "energy" } } },
  // Told from the sensor's name unless set: true or false (rcEditor's `bools`).
  { name: "energy_daily", selector: { select: { mode: "dropdown", options: [["auto", "ed_auto"], ["true", "energy_daily_true"], ["false", "energy_daily_false"]].map(([value, key]) => ({ value, label: rcT(PD_I18N, lang, key) })) } } },
  { name: "timer", selector: { entity: { domain: "timer" } } },
  { name: "threshold", selector: { number: { min: 0, max: 5000, step: 1, mode: "box", unit_of_measurement: "W" } } },
  { name: "standby", selector: { number: { min: 0, max: 500, step: 0.1, mode: "box", unit_of_measurement: "W" } } },
  { name: "power_max_age", selector: { number: { min: 0, max: 86400, step: 1, mode: "box", unit_of_measurement: "s" } } },
  // A price typed by hand (a sensor id in `price`, from before `price_entity`, keeps its text field).
  typeof config?.price === "string" && /^[a-z_]+\.\w+$/.test(config.price.trim())
    ? { name: "price", selector: { text: {} } }
    : { name: "price", selector: { number: { min: 0, step: "any", mode: "box" } } },
  { name: "price_entity", selector: { entity: { domain: ["sensor", "input_number"] } } },
  { name: "temperature", selector: { entity: { domain: "sensor", device_class: "temperature" } } },
  { name: "freezer_temperature", selector: { entity: { domain: "sensor", device_class: "temperature" } } },
  { name: "max_temp", selector: { number: { min: -40, max: 30, step: 1, mode: "box" } } },
  { name: "alert_when_off", selector: { boolean: {} } },
  { name: "door", selector: { entity: { domain: "binary_sensor" } } },
  { name: "climate", selector: { entity: { domain: ["climate", "select", "input_select"] } } },
  { name: "window", selector: { entity: { domain: "binary_sensor" } } },
  { name: "min_temp", selector: { number: { min: -10, max: 30, step: 0.5, mode: "box" } } },
  { name: "quiet_hours", selector: { text: {} } },
  { name: "always_on", selector: { boolean: {} } },
  // A water heater's off-peak hours as text ("22:00-06:00", or an on/off entity's id); a list stays in YAML.
  ...(Array.isArray(config?.off_peak) ? [] : [{ name: "off_peak", selector: { text: {} } }]),
  { name: "no_heat_alert", selector: { boolean: {} } },
  // A rice cooker cooks above it, keeps warm below.
  { name: "cook_power", selector: { number: { min: 1, max: 5000, step: 1, mode: "box", unit_of_measurement: "W" } } },
  { name: "bake_power", selector: { number: { min: 1, max: 3000, step: 10, mode: "box", unit_of_measurement: "W" } } },
  // A cooktop's drawing (its zones) and its rated power, for the level 1–9.
  { name: "zones", selector: { number: { min: 1, max: 4, step: 1, mode: "box" } } },
  { name: "max_power", selector: { number: { min: 1000, max: 15000, step: 100, mode: "box", unit_of_measurement: "W" } } },
  // A dehumidifier's room humidity and its target, for the big reading and its "Tank full?" alert.
  { name: "humidity", selector: { entity: { domain: "sensor", device_class: "humidity" } } },
  { name: "target_humidity", selector: { number: { min: 20, max: 90, step: 1, mode: "box", unit_of_measurement: "%" } } },
  ...rcBooleans(...booleans),
  pdPowerMode(lang),
  { name: "active_color", selector: { ui_color: {} } },
  {
    name: "illustration_theme",
    selector: { select: { mode: "dropdown", options: ["auto", "day", "night"].map((value) => ({ value, label: rcT(PD_I18N, lang, `ed_theme_${value}`) })) } },
  },
  ...rcAdvanced(PD_I18N, lang, "language"),
];

export const PD_HELPERS = ["entity", "title", "switch", "energy", "energy_daily", "timer", "model", "image", "threshold", "standby", "power_max_age", "price", "price_entity", "temperature", "freezer_temperature", "max_temp", "alert_when_off", "door", "climate", "window", "min_temp", "quiet_hours", "always_on", "off_peak", "no_heat_alert", "cook_power", "bake_power", "zones", "max_power", "humidity", "target_humidity", "zoom", "language", "active_color"];

export const PowerDeviceCardEditor = rcEditor({
  card: PowerDeviceCard,
  helpers: PD_HELPERS,
  bools: ["energy_daily"],
  schema: pdSchema(["show_title", "illustration", "show_graph", "animations", "show_controls"]),
});

rcRegister(
  PowerDeviceCard,
  PowerDeviceCardEditor,
  "Power Device Card",
  "Any appliance on a smart plug or a power meter, illustrated: its power, whether it runs and for how long, its 24-hour curve, cycles, energy and cost",
);
