/**
 * power-device-card / power-device-mini-card: any appliance on a smart plug or a power meter, illustrated. Its power,
 * whether it runs, how long and since when; its last 24 hours as a curve with its cycles; this cycle's and today's
 * energy and cost; the plug's switch.
 * https://github.com/juju35/ha-power-device-card
 */

// Colour of each state: on the badge, the pill, the halo and the curve.
// `active_color` (#69): the colour of a running appliance in place of orange — a Home Assistant colour name (green,
// light-blue…, as the ui_color selector gives it), a CSS colour (#2e9d5a, rgb(…), hsl(…), var(--x)) or [r, g, b].
// Anything else is ignored (empty string), so that nothing foreign reaches the stylesheet or the SVG.
export const PD_THEME_COLORS = ["primary", "accent", "disabled", "red", "pink", "purple", "deep-purple", "indigo", "blue", "light-blue", "cyan", "teal", "green", "light-green", "lime", "yellow", "amber", "orange", "deep-orange", "brown", "light-grey", "grey", "dark-grey", "blue-grey", "black", "white"];
export const pdColor = (v) => {
  if (Array.isArray(v)) return v.length === 3 && v.every((x) => Number.isFinite(Number(x))) ? `rgb(${v.map((x) => Math.max(0, Math.min(255, Math.round(Number(x))))).join(", ")})` : "";
  const s = typeof v === "string" ? v.trim() : "";
  if (!s || s === "state" || s === "none") return "";
  if (PD_THEME_COLORS.includes(s)) return `var(--${s}-color)`;
  return /^(#[0-9a-f]{3,8}|(rgba?|hsla?)\([\d\s.,%/]+\)|var\(--[\w-]+\)|[a-z]+)$/i.test(s) ? s : "";
};

export const PD_ACCENTS = { running: "#f08c00", heating: "#e8590c", holding: "#2e9d5a", cooling: "#1c7ed6", alert: "#e03131", done: "#2e9d5a", standby: "#4f7fd6", on: "#2e9d5a", idle: "#9aa3ae", offline: "#9aa3ae" };
// A radiator's glow and heat by its pilot wire order (or its thermostat's preset): heating orange, eco green, frost blue.
export const PD_PILOT_COLORS = { comfort: "#e8590c", eco: "#2e9d5a", frost: "#2f80ed", off: "#8a94a0" };
export const PD_KIND_ICONS = {
  airfryer: "mdi:pot-steam-outline",
  microwave: "mdi:microwave",
  rice_cooker: "mdi:rice",
  oven: "mdi:stove",
  cooktop: "mdi:induction",
  bread_maker: "mdi:bread-slice-outline",
  kettle: "mdi:kettle-steam-outline",
  radiator: "mdi:radiator",
  toaster: "mdi:toaster",
  coffee: "mdi:coffee-maker-outline",
  fridge: "mdi:fridge-outline",
  freezer: "mdi:snowflake-thermometer",
  beer: "mdi:beer-outline",
  dishwasher: "mdi:dishwasher",
  washer: "mdi:washing-machine",
  dryer: "mdi:tumble-dryer",
  tools: "mdi:toolbox",
  charger: "mdi:cellphone-charging",
  homelab: "mdi:server-network",
  network_switch: "mdi:switch",
  laptop: "mdi:laptop",
  monitor: "mdi:monitor-multiple",
  pc: "mdi:desktop-tower-monitor",
  piano: "mdi:piano",
  tv: "mdi:television",
  fan: "mdi:fan",
  multiplug: "mdi:power-socket-eu",
  plug: "mdi:power-plug-outline",
  outbuilding: "mdi:home-variant-outline",
  tree: "mdi:pine-tree",
  water_heater: "mdi:water-boiler",
  dehumidifier: "mdi:air-humidifier",
  ebike: "mdi:bicycle-electric",
};
// An outbuilding's icon by its model.
export const PD_BUILDING_ICONS = { shed: "mdi:home-variant-outline", workshop: "mdi:garage-variant", studio: "mdi:home-outline", pool_house: "mdi:pool" };
// A model with its own header icon: a wine cooler is no fridge, a portable air conditioner no fan, an e-scooter no bike.
export const PD_MODEL_ICONS = { wine: "mdi:glass-wine", ac: "mdi:air-conditioner", bike: "mdi:bicycle-electric", scooter: "mdi:scooter-electric" };
// Models whose own name says what the appliance is better than its kind's (`m_<model>`): "Towel rail", "Multicooker",
// "Wine cooler", "Portable AC", "E-bike", "E-scooter".
export const PD_MODEL_LABELS = new Set(["towel", "multicooker", "wine", "ac", "bike", "scooter"]);
// A wine cooler keeps its bottles at 10 to 18 °C: too warm above this (°C) by default, a fridge above 8.
export const PD_WINE_MAX_C = 18;
// One loop of the illustrations' animations (s): steam rises, a drum turns, LEDs blink. The GIFs record one loop.
export const PD_LOOP = 2.4;
// A filter coffee maker brews for this long (min), then keeps the jug warm; it turns itself off after `auto_off` (min).
export const PD_BREW_MIN = 10;
export const PD_AUTO_OFF_MIN = 40;
// A rice cooker cooks at or above `cook_power` (W, this by default), then keeps warm once it has cooked PD_COOK_MIN
// minutes in all and stayed below it PD_WARM_AFTER_MIN minutes (a keep-warm pulse of its heater does not cook again).
export const PD_COOK_W = 150;
export const PD_COOK_MIN = 5;
export const PD_WARM_AFTER_MIN = 2;
// A bread maker bakes once its power holds at or above `bake_power` (W) for this long (min); before that, its motor
// kneads and its element warms the dough in short pulses to let it rise.
export const PD_BAKE_W = 300;
export const PD_BAKE_MIN = 3;
// A bread maker is done once its power stays under `bake_power` this long after baking (off, or keeping the loaf warm).
export const PD_BAKED_MS = 5 * 60000;
// A fridge's compressor running longer than this (min) without a pause: its door may be ajar (`long_run`).
export const PD_LONG_RUN_MIN = 120;
// No compressor cycle for this long while plugged in: the fridge gets no power (or has failed).
export const PD_SILENT_MS = 3 * 3600000;
// A cycle that ended less than this ago shows as done.
export const PD_DONE_MS = 15 * 60000;
// The history is fetched again after this long.
export const PD_HISTORY_MS = 5 * 60000;
export const PD_DAY_MS = 24 * 3600000;
// The last seven days' energy (an outbuilding's tile) is fetched again after this long.
export const PD_WEEK_MS = 30 * 60000;
// An outbuilding's frost alert, by default, below this (°C) when it has a temperature sensor.
export const PD_FROST_C = 3;
// An outbuilding that always draws something (`always_on`) with nothing drawn for this long: a power cut.
export const PD_CUT_MS = 5 * 60000;
// A Christmas tree is lit at or above this (W) when `threshold` is not set: a string of LEDs draws a few watts.
export const PD_TREE_W = 3;
// A network switch works at or above this (W) when `threshold` is not set: a small one draws 2 to 5 W.
export const PD_NET_W = 1;
// A dehumidifier dries at or above this (W) when `threshold` is not set: its compressor draws 150 W or more, its fan
// alone (once the room is dry, or defrosting) a few tens of watts.
export const PD_DEHUMID_W = 40;
// A dehumidifier's target humidity (%) when `target_humidity` is not set.
export const PD_TARGET_RH = 55;
// Not drying for longer than this (ms) with the room more than PD_TANK_RH points above its target: its tank may be full.
export const PD_TANK_MS = 10 * 60000;
export const PD_TANK_RH = 5;
// The Christmas season of a tree's calendar, "MM-DD/MM-DD" (`season`): from Advent to Epiphany.
export const PD_SEASON = "12-01/01-06";
// A tree's season, from the recorder's hourly statistics, is fetched again after this long.
export const PD_SEASON_MS = 30 * 60000;
// A cycle's pauses (minutes) by kind: a washing machine soaks, a dishwasher dries, a microwave waits while the food
// is stirred or defrosts, a TV's box restarts, a rice cooker's keep-warm heater pulses now and then, a bread maker
// draws almost nothing while the dough rises, a fan is switched off and on again between speeds, a dehumidifier
// defrosts its coil, an e-bike's charge ends in a long trickle that dips under the threshold, an oven's thermostat cuts
// its elements a few minutes at a time, a cooktop pauses while a pan is moved; a kettle's cycle ends at once.
export const PD_GAPS = { washer: 5, dryer: 5, dishwasher: 10, coffee: 2, airfryer: 2, microwave: 2, rice_cooker: 10, oven: 10, cooktop: 5, bread_maker: 20, homelab: 2, network_switch: 2, pc: 2, water_heater: 2, tv: 2, fan: 2, dehumidifier: 5, ebike: 5 };
// Kinds whose cycles split in phases, drawn as a ribbon under the 24-hour curve (its row kept with no cycle).
export const PD_RIBBON = new Set(["rice_cooker", "oven"]);
// A water heater's heat-up that stops this close (ms) to the end of an off-peak window was cut by the off-peak
// contactor, not by its thermostat.
export const PD_CONTACTOR_MS = 5 * 60000;
// A water heater's heat-up shorter than this is a top-up, left out of its average heat-up.
export const PD_MIN_HEAT_MS = 10 * 60000;
// A water heater with off-peak hours reads this much history, for its alert when it did not heat: the 36 hours
// without a heat-up and the two off-peak windows before them, each wholly covered (whole-day windows too).
export const PD_WATER_HISTORY_MS = 72 * 3600000;

// A timer's auto-off: the presets of its popup (minutes) and the step of its − / + buttons.
export const PD_TIMER_PRESETS = [15, 30, 60, 120];
export const PD_TIMER_STEP_MIN = 15;
// How long the message of the power button stays (`power_button_mode: inform`).
export const PD_NOTE_MS = 5000;
// A Home Assistant duration ("0:30:00", "1 day, 2:00:00") in ms; null when it is none.
export const pdHms = (v) => {
  const m = /^(?:(\d+) days?, )?(\d+):(\d{1,2}):(\d{1,2})/.exec(String(v ?? "").trim());
  return m ? (((Number(m[1] || 0) * 24 + Number(m[2])) * 60 + Number(m[3])) * 60 + Number(m[4])) * 1000 : null;
};
// ms as the "HH:MM:SS" a timer service takes.
export const pdHmsOut = (ms) => {
  const s = Math.max(1, Math.round(ms / 1000));
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, "0")).join(":");
};
