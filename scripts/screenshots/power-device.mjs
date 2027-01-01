// Renders the power device cards with mock appliances and saves the README screenshots.
// Usage: npm install && npm run build && node scripts/screenshots/power-device.mjs
import { pair, shoot } from "./harness.mjs";
import { setup, setupRoom, wsFor, wsForRoom } from "./mock.mjs";

// Stills: animations: false draws the steam, drums and LEDs at a fixed moment, so a capture only changes when the card does.
const still = (file, s) => pair(file, { ...s, config: { animations: false, ...s.config } });
const scenes = [
  "airfryer",
  "washer",
  "pc",
  "kettle",
  // The microwave heating a dish (pd-microwave; pd-microwave.gif in animations.mjs).
  "microwave",
  // The rice cooker cooking, then keeping warm (its bands on the curve, how long it took), and the multicooker keeping
  // warm, L and the time on its display (pd-rice-cooker, pd-rice-cooker-warm, pd-multicooker-warm; their GIFs in
  // animations.mjs, pd-mini-rice-cooker-warm below).
  "rice-cooker",
  "rice-cooker-warm",
  "multicooker-warm",
  // The bread maker baking, then kneading and rising (pd-bread-maker, pd-bread-maker-rising; their GIFs in
  // animations.mjs).
  "bread-maker",
  "bread-maker-rising",
  // The oven baking on its thermostat, its phases banded on the curve, then the freestanding cooker keeping warm
  // (pd-oven, pd-oven-warm; their GIFs in animations.mjs, pd-mini-oven below, preheating); the induction cooktop on two
  // zones, then in boost on a single zone (pd-cooktop, pd-cooktop-boost; their GIFs in animations.mjs,
  // pd-mini-cooktop-boost below).
  "oven",
  "oven-warm",
  "cooktop",
  "cooktop-boost",
  "monitor",
  // The TV on in the evening, then on standby (pd-tv, pd-tv-standby; pd-tv.gif in animations.mjs).
  "tv",
  "tv-standby",
  // The network switch, its links lit (pd-network-switch; pd-network-switch.gif in animations.mjs).
  "network-switch",
  "offline",
  "fridge",
  "fridge-combi",
  "fridge-american",
  "fridge-door",
  // The wine cooler cooling at 12 °C (pd-fridge-wine; pd-mini-fridge-wine below, pd-fridge-wine.gif in animations.mjs).
  "fridge-wine",
  "freezer-chest",
  "freezer-drawers",
  "coffee-filter",
  "coffee-filter-warm",
  "radiator",
  "radiator-oil",
  "radiator-towel",
  "radiator-climate",
  "radiator-window",
  "outbuilding",
  "outbuilding-workshop",
  "outbuilding-studio",
  "outbuilding-pool",
  "outbuilding-door",
  "outbuilding-frost",
  // The Christmas tree on a December evening, its season's calendar (pd-tree; pd-mini-tree below, pd-tree.gif in
  // animations.mjs).
  "tree",
  // The water heater heating in the off-peak hours, then the horizontal one that did not heat last night (pd-water-heater,
  // pd-water-heater-alert; their GIFs in animations.mjs, pd-mini-water-heater-alert below).
  "water-heater",
  "water-heater-alert",
  // The pedestal fan on its middle speed, then the portable air conditioner cooling (pd-fan, pd-fan-ac; their GIFs in
  // animations.mjs).
  "fan",
  "fan-ac",
  // The dehumidifier drying, then the one whose tank is full (pd-dehumidifier, pd-dehumidifier-full; their GIFs in
  // animations.mjs, pd-mini-dehumidifier-full below).
  "dehumidifier",
  "dehumidifier-full",
  // The e-bike charging, then the e-scooter just charged (pd-ebike, pd-ebike-scooter; pd-ebike.gif in animations.mjs).
  "ebike",
  "ebike-scooter",
].flatMap((scene) => still(scene, { scene }));
// `image`: a picture of the user's own beside the big reading, with the classic header (pd-image) — never in the banner.
// A small drawing of an air fryer stands in for a /local/ picture (a transparent background, like a cut-out PNG).
const OWN_PICTURE = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><ellipse cx="32" cy="61" rx="22" ry="2.5" fill="#000" opacity=".12"/>' +
    '<path d="M14 14q0-8 8-8h20q8 0 8 8v40q0 6-6 6H20q-6 0-6-6z" fill="#2b2f33"/><rect x="20" y="10" width="24" height="9" rx="3" fill="#11161a"/>' +
    '<text x="32" y="17" font-family="Arial" font-size="6" fill="#ff9a3c" text-anchor="middle">180°</text>' +
    '<rect x="16" y="28" width="32" height="26" rx="4" fill="#3a4046"/><rect x="26" y="36" width="12" height="5" rx="2.5" fill="#1d2125"/></svg>',
)}`;
// The auto-off timer (pd-timer), its popup open (pd-timer-popup) and the question of the power button (pd-confirm)
// close the list.
await shoot({
  prefix: "pd",
  tag: "power-device-card",
  shots: [...scenes, ...still("pc-night", { scene: "pc", config: { illustration_theme: "night" } }), ...still("compact", { scene: "airfryer", config: { show_graph: false } }), ...still("image", { scene: "airfryer", config: { illustration: false, image: OWN_PICTURE } }), ...still("timer", { scene: "pc-timer" }), ...still("timer-popup", { scene: "pc-timer", open: ".tmb" }), ...still("confirm", { scene: "fridge", config: { power_button_mode: "confirm" }, open: ".pw" })],
  setup,
  ws: wsFor,
});
await shoot({
  prefix: "pd-mini",
  tag: "power-device-mini-card",
  shots: [
    ...still("airfryer", { scene: "airfryer" }),
    ...still("washer", { scene: "washer" }),
    ...still("fridge-door", { scene: "fridge-door" }),
    ...still("fridge-wine", { scene: "fridge-wine" }),
    ...still("freezer-chest", { scene: "freezer-chest" }),
    ...still("coffee-filter", { scene: "coffee-filter" }),
    ...still("radiator-climate", { scene: "radiator-climate" }),
    ...still("outbuilding", { scene: "outbuilding" }),
    ...still("tree", { scene: "tree" }),
    ...still("rice-cooker-warm", { scene: "rice-cooker-warm" }),
    ...still("water-heater-alert", { scene: "water-heater-alert" }),
    ...still("dehumidifier-full", { scene: "dehumidifier-full" }),
    ...still("oven", { scene: "oven-preheat" }),
    ...still("cooktop-boost", { scene: "cooktop-boost" }),
    // `image` without the banner: the round icon kept, the picture at the right of the row (pd-mini-image, #65, #67).
    ...still("image", { scene: "airfryer", config: { illustration: false, image: OWN_PICTURE } }),
    // The microwave with its plug: the power button under the banner, beside the readings (pd-mini-microwave-power).
    ...still("microwave-power", { scene: "microwave" }),
    ...still("zoom", { scene: "airfryer", open: ".zoom" }),
  ],
  setup,
  ws: wsFor,
});
// The overview: a room (pd-overview-room), its plain header (pd-overview-plain), an appliance unfolded (pd-overview-open),
// the question of a button (pd-overview-confirm),
// a room with a single one (pd-overview-single, pd-overview-single-plain).
const ROOM = { scenes: ["radiator", "tv", "fridge", "tree", "kettle", "pc"], off: { kettle: "off" } };
await shoot({
  prefix: "pd-overview",
  tag: "power-device-overview-card",
  shots: [
    ...still("room", ROOM),
    ...still("plain", { ...ROOM, config: { illustration: false } }),
    ...still("open", { ...ROOM, open: '[data-k="o-sensor.tv_power"]' }),
    ...still("confirm", { ...ROOM, config: { power_button_mode: "confirm" }, open: '[data-k="a-sensor.tv_power"]' }),
    ...still("single", { scenes: ["tv"] }),
    ...still("single-plain", { scenes: ["tv"], config: { illustration: false } }),
  ],
  setup: setupRoom,
  ws: wsForRoom,
});
