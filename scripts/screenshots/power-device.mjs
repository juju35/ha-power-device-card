// Renders the power device cards with mock appliances and saves the README screenshots.
// Usage: npm install && npm run build && node scripts/screenshots/power-device.mjs
import { pair, shoot } from "./harness.mjs";
import { setup, wsFor } from "./mock.mjs";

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
  "monitor",
  // The TV on in the evening, then on standby (pd-tv, pd-tv-standby; pd-tv.gif in animations.mjs).
  "tv",
  "tv-standby",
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
// The auto-off timer (pd-timer) and its popup open (pd-timer-popup) close the list.
await shoot({
  prefix: "pd",
  tag: "power-device-card",
  shots: [...scenes, ...still("pc-night", { scene: "pc", config: { illustration_theme: "night" } }), ...still("compact", { scene: "airfryer", config: { show_graph: false } }), ...still("timer", { scene: "pc-timer" }), ...still("timer-popup", { scene: "pc-timer", open: ".tmb" })],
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
    // The microwave with its plug's power button on the folded card (show_power, pd-mini-microwave-power).
    ...still("microwave-power", { scene: "microwave", config: { show_power: true } }),
    ...still("zoom", { scene: "airfryer", open: ".zoom" }),
  ],
  setup,
  ws: wsFor,
});
