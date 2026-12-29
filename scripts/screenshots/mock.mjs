// The mock home of the screenshots and animations: appliances on smart plugs (a power sensor, the plug's switch and a
// daily energy sensor each), and their power history as Home Assistant's recorder would return it.
const st = (entity_id, state, attributes = {}) => ({ entity_id, state, attributes, last_changed: new Date().toISOString() });
// The screenshots' fixed clock (harness.mjs): a sensor that changed `min` minutes before it.
const FIXED_NOW = Date.parse("2026-11-17T14:30:00+01:00");
const ago = (min) => new Date(FIXED_NOW - min * 60000).toISOString();

// A fridge's or a freezer's compressor over the day: `on` minutes running at `w` watts, `off` resting at 1 W, ending
// with `last` ([minutes from now, watts] steps).
const compressor = (on, off, w, last) => {
  const rows = [[-1440, 1]];
  for (let t = -1430; t < -90; t += on + off) rows.push([t, w], [t + on, 1.1]);
  return [...rows, ...last];
};
// A dehumidifier's compressor on its humidistat since last night: `on` minutes drying at `w` watts, `off` resting on its
// fan's few watts, ending with `last`.
const humidistat = (on, off, w, last) => {
  const rows = [[-1440, 2.4]];
  for (let t = -1410; t < -150; t += on + off) rows.push([t, w], [t + on, 2.6]);
  return [...rows, ...last];
};
const humid = (id, v) => [`sensor.${id}`, String(v), { device_class: "humidity", unit_of_measurement: "%", friendly_name: id }];
const temp = (id, v) => [`sensor.${id}`, String(v), { device_class: "temperature", unit_of_measurement: "°C", friendly_name: id }];

// An oven's thermostat from `t0` to `t1` (minutes from now): `on` minutes at `w` watts, `off` minutes on its fan (38 W).
const thermostat = (t0, t1, on, off, w) => {
  const rows = [];
  for (let t = t0; t < t1; t += on + off) rows.push([t, w], [Math.min(t + on, t1), 38]);
  return rows;
};
// Yesterday's dinner in the oven from `t0`: preheated in 10 minutes, baked for 40, then off.
const ovenDay = (t0) => [[t0, 2900], [t0 + 10, 38], ...thermostat(t0 + 12, t0 + 50, 2, 3, 2900), [t0 + 50, 0]];

// Each scene: the appliance's name, area and model, its power now, today's energy, the card's options, and its history
// as [minutes from now, watts] steps (a plug reports on change).
const SCENES = {
  // An air fryer this morning, then running again for 18 minutes.
  airfryer: {
    name: "Air fryer",
    area: "Kitchen",
    model: "Shelly Plug S",
    watts: 1240,
    today: 0.42,
    config: { price: 0.2516 },
    history: [[-1440, 0.3], [-330, 1380], [-326, 1250], [-318, 1400], [-312, 0.4], [-18, 1350], [-12, 1240], [-6, 1300], [-1, 1240]],
  },
  // A washing machine that finished six minutes ago, after an hour and five minutes with a soak and a spin.
  washer: {
    name: "Washing machine",
    area: "Laundry",
    model: "Shelly Plus Plug S",
    watts: 0.8,
    today: 1.12,
    config: { price: 0.2516 },
    history: [[-1440, 0.6], [-71, 2050], [-58, 160], [-45, 2], [-43, 380], [-20, 520], [-12, 1900], [-6, 0.8]],
  },
  // The same washing machine in the middle of its spin (the animation).
  "washer-running": {
    name: "Washing machine",
    area: "Laundry",
    model: "Shelly Plus Plug S",
    watts: 1900,
    today: 0.86,
    config: { price: 0.2516 },
    history: [[-1440, 0.6], [-52, 2050], [-40, 160], [-28, 380], [-6, 1900]],
  },
  // A desktop PC, on standby all night, in use since lunch.
  pc: {
    name: "Gaming PC",
    area: "Office",
    model: "Tapo P110",
    watts: 186,
    today: 0.94,
    config: { threshold: 30, standby: 2 },
    history: [[-1440, 3.2], [-900, 3.1], [-560, 120], [-470, 3.2], [-200, 150], [-150, 240], [-90, 172], [-30, 205], [-2, 186]],
  },
  // The same PC with an hour's auto-off timer, 23 minutes left.
  "pc-timer": {
    name: "Gaming PC",
    area: "Office",
    model: "Tapo P110",
    watts: 186,
    today: 0.94,
    config: { threshold: 30, standby: 2, timer: "timer.pc_off" },
    extra: [["timer.pc_off", "active", { friendly_name: "PC auto-off", duration: "1:00:00", remaining: "1:00:00", finishes_at: new Date(FIXED_NOW + 23 * 60000).toISOString() }, 37]],
    history: [[-1440, 3.2], [-900, 3.1], [-560, 120], [-470, 3.2], [-200, 150], [-150, 240], [-90, 172], [-30, 205], [-2, 186]],
  },
  // A kettle, boiled twice today, its plug on and drawing nothing now.
  kettle: {
    name: "Kettle",
    area: "Kitchen",
    model: "Shelly Plug S",
    watts: 0,
    today: 0.18,
    config: {},
    history: [[-1440, 0], [-420, 2180], [-417, 0], [-182, 2150], [-180, 0]],
  },
  // A microwave heating a dish for two minutes, after a breakfast reheat and a defrost paused to stir (#42); its clock
  // draws 2 W the rest of the day.
  microwave: {
    name: "Microwave",
    area: "Kitchen",
    model: "Shelly Power Strip 4",
    watts: 1150,
    today: 0.09,
    config: { price: 0.2516 },
    history: [[-1440, 2], [-400, 1180], [-398, 2], [-215, 820], [-209, 2], [-207, 840], [-202, 2], [-2, 1150]],
  },
  // A TV in the evening: the news at lunchtime, a console game this afternoon (its box restarting for a minute), and on
  // since 20:20 for a film.
  tv: {
    name: "TV",
    area: "Living room",
    model: "Shelly Plug S Gen3",
    now: "2026-11-17T21:10:00+01:00",
    watts: 118,
    today: 0.43,
    config: { price: 0.2516 },
    history: [[-1440, 1.2], [-530, 96], [-490, 1.2], [-250, 165], [-212, 1.2], [-211, 158], [-180, 1.2], [-50, 104], [-34, 121], [-12, 112], [-3, 118]],
  },
  // The same TV the next morning, on standby: only its red LED lit.
  "tv-standby": {
    name: "TV",
    area: "Living room",
    model: "Shelly Plug S Gen3",
    watts: 1.2,
    today: 0.06,
    config: { price: 0.2516 },
    history: [[-1440, 104], [-1300, 1.2], [-420, 92], [-385, 1.2]],
  },
  // A rice cooker at dinner time (#47), after the lunchtime rice (cooked, then kept warm for a while): a soak at 95 W,
  // then cooking at 640 W for 12 minutes.
  "rice-cooker": {
    name: "Rice cooker",
    area: "Kitchen",
    model: "Shelly Plug S",
    now: "2026-11-17T19:40:00+01:00",
    watts: 640,
    today: 0.43,
    config: { price: 0.2516 },
    history: [[-1440, 0], [-460, 620], [-430, 38], [-427, 0], [-423, 52], [-420, 0], [-414, 52], [-411, 0], [-405, 52], [-402, 0], [-22, 95], [-12, 640]],
  },
  // The same rice cooker half an hour later: cooked in 32 minutes, kept warm since by short pulses of its heater.
  "rice-cooker-warm": {
    name: "Rice cooker",
    area: "Kitchen",
    model: "Shelly Plug S",
    now: "2026-11-17T20:10:00+01:00",
    watts: 52,
    today: 0.71,
    config: { price: 0.2516 },
    history: [[-1440, 0], [-490, 620], [-460, 38], [-457, 0], [-453, 52], [-450, 0], [-444, 52], [-441, 0], [-435, 52], [-432, 0], [-82, 640], [-50, 38], [-47, 0], [-42, 52], [-39, 0], [-33, 52], [-30, 0], [-24, 52], [-21, 0], [-15, 52], [-12, 0], [-6, 52]],
  },
  // An electric pressure cooker (a multicooker: Cookeo, Instant Pot) cooking a stew for 25 minutes, its display
  // counting since it started; its subtitle says Multicooker.
  multicooker: {
    name: "Pressure cooker",
    area: "Kitchen",
    model: "Shelly Plug S",
    now: "2026-11-17T19:40:00+01:00",
    watts: 900,
    today: 0.38,
    config: { price: 0.2516 },
    history: [[-1440, 0], [-25, 900], [-17, 240], [-16, 900], [-6, 300], [-5, 900]],
  },
  // The same multicooker done cooking after 40 minutes and keeping the stew warm for 35: L0:35 on its display.
  "multicooker-warm": {
    name: "Pressure cooker",
    area: "Kitchen",
    model: "Shelly Plug S",
    now: "2026-11-17T20:20:00+01:00",
    watts: 45,
    today: 0.62,
    config: { price: 0.2516 },
    history: [[-1440, 0], [-75, 900], [-60, 240], [-59, 900], [-35, 0], [-30, 45], [-27, 0], [-20, 45], [-17, 0], [-10, 45], [-7, 0], [-1, 45]],
  },
  // A bread maker baking for 12 minutes, after its first and second kneads and the dough rising (the element warming
  // it in short pulses, the machine almost silent in between).
  "bread-maker": {
    name: "Bread maker",
    area: "Kitchen",
    model: "Tapo P110",
    watts: 580,
    today: 0.29,
    config: { price: 0.2516 },
    history: [[-1440, 0.4], [-95, 110], [-82, 3], [-80, 100], [-72, 45], [-60, 3], [-50, 45], [-40, 3], [-35, 95], [-30, 3], [-12, 560], [-8, 610], [-3, 580]],
  },
  // The same bread maker 48 minutes into its programme: kneading again after the first rise.
  "bread-maker-rising": {
    name: "Bread maker",
    area: "Kitchen",
    model: "Tapo P110",
    watts: 105,
    today: 0.06,
    config: { price: 0.2516 },
    history: [[-1440, 0.4], [-48, 110], [-35, 3], [-33, 95], [-25, 40], [-15, 3], [-6, 40], [-2, 105]],
  },
  // An oven on a CT clamp (no plug: no switch) at 19:40, 70 minutes into a roast: preheated in 11 minutes, then baking
  // on its thermostat (2 minutes on, 3 off), its elements drawing now; yesterday's dinner earlier on the curve.
  oven: {
    name: "Oven",
    area: "Kitchen",
    model: "Shelly Pro EM",
    clamp: true,
    now: "2026-11-17T19:40:00+01:00",
    watts: 2900,
    today: 1.76,
    config: { price: 0.2516 },
    history: [[-1440, 0], ...ovenDay(-1300), [-70, 2900], [-59, 38], ...thermostat(-56, -1, 2, 3, 2900), [-1, 2900]],
  },
  // The same oven six minutes after it was turned on: still on its first stretch at full power.
  "oven-preheat": {
    name: "Oven",
    area: "Kitchen",
    model: "Shelly Pro EM",
    clamp: true,
    now: "2026-11-17T19:40:00+01:00",
    watts: 2900,
    today: 0.31,
    config: { price: 0.2516 },
    history: [[-1440, 0], ...ovenDay(-1300), [-6, 2900]],
  },
  // A freestanding cooker (its name says so) keeping a gratin warm for 50 minutes after baking it, its elements cut.
  "oven-warm": {
    name: "Cooker",
    area: "Kitchen",
    model: "Shelly Pro EM",
    clamp: true,
    now: "2026-11-17T20:30:00+01:00",
    watts: 38,
    today: 2.65,
    config: { price: 0.2516 },
    history: [[-1440, 0], ...ovenDay(-1300), [-150, 2900], [-138, 38], ...thermostat(-135, -50, 2, 3, 2900), ...thermostat(-49, -2, 1, 7, 2900), [-2, 38]],
  },
  // An induction cooktop on its own circuit's clamp, 5.2 kW for 12 minutes: more than one zone can draw, two zones
  // glow; lunch on the curve.
  cooktop: {
    name: "Hob",
    area: "Kitchen",
    model: "Shelly Pro 3EM",
    clamp: true,
    now: "2026-11-17T19:40:00+01:00",
    watts: 5200,
    today: 1.42,
    config: { price: 0.2516 },
    history: [[-1440, 0], [-470, 1400], [-460, 2600], [-452, 900], [-440, 0], [-16, 1800], [-12, 5200]],
  },
  // The same cooktop (3 zones) boiling water: 3.6 kW on a single zone, boost for 3 minutes.
  "cooktop-boost": {
    name: "Hob",
    area: "Kitchen",
    model: "Shelly Pro 3EM",
    clamp: true,
    now: "2026-11-17T19:40:00+01:00",
    watts: 3600,
    today: 0.98,
    config: { price: 0.2516, zones: 3 },
    history: [[-1440, 0], [-470, 1400], [-460, 2600], [-452, 900], [-440, 0], [-8, 1500], [-3, 3600]],
  },
  // A pair of screens on standby, used this morning.
  monitor: {
    name: "Desk screens",
    area: "Office",
    model: "Nous A1T",
    watts: 3.2,
    today: 0.16,
    config: { threshold: 15 },
    history: [[-1440, 3.2], [-330, 46], [-150, 3.2]],
  },
  // A homelab rack humming along (the animation of its LEDs).
  homelab: {
    name: "Homelab rack",
    area: "Office",
    model: "Shelly Pro 1PM",
    watts: 92,
    today: 1.36,
    config: {},
    history: [[-1440, 88], [-900, 95], [-600, 90], [-300, 104], [-120, 92]],
  },
  // A network switch and its few watts, always on (the animation of its links).
  "network-switch": {
    name: "Network switch",
    area: "Office",
    model: "Shelly Plug S",
    watts: 4.6,
    today: 0.07,
    config: {},
    history: [[-1440, 4.3], [-900, 4.8], [-600, 4.4], [-300, 5.1], [-120, 4.6]],
  },
  // A single-door fridge, its compressor running for 6 minutes, 4 °C inside.
  fridge: {
    name: "Kitchen fridge",
    area: "Kitchen",
    model: "Shelly Plug S",
    watts: 86,
    today: 0.52,
    config: { temperature: "sensor.fridge_temp", price: 0.2516 },
    extra: [temp("fridge_temp", 4.2)],
    history: compressor(14, 26, 84, [[-50, 86], [-36, 1.1], [-6, 86]]),
  },
  // A fridge-freezer resting between two cycles, both its temperatures shown.
  "fridge-combi": {
    name: "Fridge-freezer",
    area: "Kitchen",
    model: "Tapo P110",
    watts: 1.1,
    today: 0.61,
    config: { model: "combi", temperature: "sensor.fridge_temp", freezer_temperature: "sensor.freezer_temp" },
    extra: [temp("fridge_temp", 4), temp("freezer_temp", -18)],
    history: compressor(16, 24, 92, [[-40, 92], [-24, 1.1]]),
  },
  // An American fridge cooling.
  "fridge-american": {
    name: "American fridge",
    area: "Kitchen",
    model: "Shelly Plus Plug S",
    watts: 124,
    today: 0.94,
    config: { temperature: "sensor.fridge_temp" },
    extra: [temp("fridge_temp", 3)],
    history: compressor(18, 22, 120, [[-48, 122], [-30, 1.2], [-9, 124]]),
  },
  // A French door fridge whose door was left open 45 seconds ago (the door sensor's alert).
  "fridge-door": {
    name: "French door fridge",
    area: "Kitchen",
    model: "Shelly Plug S",
    watts: 96,
    today: 0.78,
    config: { model: "multi_door", temperature: "sensor.fridge_temp", door: "binary_sensor.fridge_door" },
    extra: [temp("fridge_temp", 6), ["binary_sensor.fridge_door", "on", { device_class: "door", friendly_name: "Fridge door" }, 0.75]],
    history: compressor(15, 25, 92, [[-40, 92], [-25, 1.1], [-3, 96]]),
  },
  // A wine cooler cooling at 12 °C (its compressor runs short and often: a small one, the kitchen warmer than its bottles).
  "fridge-wine": {
    name: "Wine cooler",
    area: "Kitchen",
    model: "Shelly Plug S",
    watts: 58,
    today: 0.34,
    config: { temperature: "sensor.wine_temp", price: 0.2516 },
    extra: [temp("wine_temp", 12.4)],
    history: compressor(10, 30, 56, [[-45, 57], [-35, 1.1], [-4, 58]]),
  },
  // A chest freezer in the garage, cooling, −20 °C.
  "freezer-chest": {
    name: "Chest freezer",
    area: "Garage",
    model: "Nous A1T",
    watts: 72,
    today: 0.48,
    config: { model: "chest", temperature: "sensor.freezer_temp" },
    extra: [temp("freezer_temp", -20)],
    history: compressor(12, 30, 70, [[-46, 70], [-34, 1.1], [-4, 72]]),
  },
  // An upright freezer with drawers, resting.
  "freezer-drawers": {
    name: "Upright freezer",
    area: "Kitchen",
    model: "Shelly Plug S",
    watts: 1.1,
    today: 0.55,
    config: { temperature: "sensor.freezer_temp" },
    extra: [temp("freezer_temp", -18)],
    history: compressor(14, 28, 78, [[-38, 78], [-24, 1.1]]),
  },
  // A filter coffee maker brewing for 4 minutes.
  "coffee-filter": {
    name: "Filter coffee maker",
    area: "Kitchen",
    model: "Shelly Plug S",
    watts: 940,
    today: 0.21,
    config: { price: 0.2516 },
    history: [[-1440, 0], [-420, 950], [-404, 70], [-380, 0], [-4, 940]],
  },
  // The same coffee maker keeping the jug warm, 14 minutes after brewing.
  "coffee-filter-warm": {
    name: "Filter coffee maker",
    area: "Kitchen",
    model: "Shelly Plug S",
    watts: 68,
    today: 0.34,
    config: { price: 0.2516 },
    history: [[-1440, 0], [-420, 950], [-404, 70], [-380, 0], [-24, 940], [-14, 68]],
  },
  // Radiators (issue #12): a thermostat heating in cycles all day.
  radiator: {
    name: "Living room radiator",
    area: "Living room",
    model: "Shelly Plus Plug S",
    watts: 1480,
    today: 6.8,
    config: { temperature: "sensor.radiator_temp", price: 0.2516 },
    extra: [temp("radiator_temp", 19.6)],
    history: compressor(22, 18, 1490, [[-48, 1490], [-30, 0.4], [-9, 1480]]),
  },
  "radiator-oil": {
    name: "Oil-filled radiator",
    area: "Bedroom",
    model: "Tapo P110",
    watts: 0.3,
    today: 3.1,
    config: { model: "oil", temperature: "sensor.radiator_temp", price: 0.2516 },
    extra: [temp("radiator_temp", 18.2)],
    history: compressor(14, 34, 1190, [[-62, 1190], [-48, 0.3]]),
  },
  "radiator-towel": {
    name: "Towel rail",
    area: "Bathroom",
    model: "Nous A1T",
    watts: 495,
    today: 1.4,
    config: { price: 0.2516 },
    history: [[-1440, 0], [-1080, 500], [-1020, 0], [-35, 495]],
  },
  "radiator-climate": {
    name: "Office radiator",
    area: "Office",
    model: "Shelly Plus Plug S",
    watts: 980,
    today: 4.2,
    config: { climate: "climate.office", price: 0.2516 },
    extra: [["climate.office", "heat", { friendly_name: "Office", current_temperature: 18.4, temperature: 19, preset_mode: "eco", hvac_action: "heating" }]],
    history: compressor(16, 30, 990, [[-44, 990], [-28, 0.4], [-6, 980]]),
  },
  "radiator-window": {
    name: "Bedroom radiator",
    area: "Bedroom",
    model: "Shelly Plus Plug S",
    watts: 1495,
    today: 5.6,
    config: { climate: "climate.bedroom", window: "binary_sensor.bedroom_window", price: 0.2516 },
    extra: [
      ["climate.bedroom", "heat", { friendly_name: "Bedroom", current_temperature: 16.1, temperature: 20, preset_mode: "comfort" }],
      ["binary_sensor.bedroom_window", "on", { device_class: "window", friendly_name: "Bedroom window" }, 12],
    ],
    history: compressor(20, 20, 1490, [[-40, 1490], [-25, 0.4], [-14, 1495]]),
  },
  // A smart plug that stopped answering.
  // An outbuilding at the bottom of the garden (a CT clamp on its circuit): a garden shed in use, 12 °C inside.
  outbuilding: {
    name: "Garden shed",
    area: "Garden",
    model: "Zigbee CT clamp",
    watts: 640,
    today: 2.36,
    config: { kind: "outbuilding", threshold: 100, temperature: "sensor.outbuilding_temp", price: 0.2516 },
    extra: [temp("outbuilding_temp", 12.4)],
    stats: [62, 48, 71, 55, 90, 66],
    history: [[-1440, 18], [-1080, 18], [-560, 420], [-470, 22], [-200, 610], [-120, 18], [-45, 640], [-12, 655], [-2, 640]],
  },
  // A workshop with its vent running.
  "outbuilding-workshop": {
    name: "Workshop",
    area: "Garden",
    model: "Shelly Pro EM",
    watts: 1180,
    today: 3.4,
    config: { kind: "outbuilding", threshold: 100, price: 0.2516 },
    stats: [120, 80, 140, 95, 60, 110],
    history: [[-1440, 6], [-600, 900], [-540, 6], [-90, 1200], [-30, 1180]],
  },
  // A lived-in annex, its stove on, the window open for 8 minutes.
  "outbuilding-studio": {
    name: "Garden studio",
    area: "Garden",
    model: "Shelly Pro EM",
    watts: 1450,
    today: 7.9,
    config: { kind: "outbuilding", threshold: 100, window: "binary_sensor.studio_window", temperature: "sensor.outbuilding_temp", price: 0.2516 },
    extra: [temp("outbuilding_temp", 19.2), ["binary_sensor.studio_window", "on", { device_class: "window", friendly_name: "Studio window" }, 8]],
    stats: [260, 300, 240, 310, 280, 290],
    history: [[-1440, 40], [-700, 1300], [-500, 40], [-120, 1450]],
  },
  // A pool house, its pump running.
  "outbuilding-pool": {
    name: "Pool house",
    area: "Garden",
    model: "Shelly Pro 1PM",
    watts: 760,
    today: 4.6,
    config: { kind: "outbuilding", threshold: 100, model: "pool_house", price: 0.2516 },
    stats: [190, 200, 210, 180, 195, 205],
    history: [[-1440, 4], [-720, 760], [-480, 4], [-180, 760]],
  },
  // A garden shed whose door was left open three minutes ago.
  "outbuilding-door": {
    name: "Garden shed",
    area: "Garden",
    model: "Zigbee CT clamp",
    watts: 18,
    today: 0.62,
    config: { kind: "outbuilding", threshold: 100, door: "binary_sensor.shed_door", price: 0.2516 },
    extra: [["binary_sensor.shed_door", "on", { device_class: "door", friendly_name: "Shed door" }, 3]],
    stats: [30, 28, 35, 26, 31, 29],
    history: [[-1440, 18], [-300, 420], [-280, 18]],
  },
  // A workshop with nothing on, 1 °C inside: frost.
  "outbuilding-frost": {
    name: "Workshop",
    area: "Garden",
    model: "Shelly Pro EM",
    watts: 0,
    today: 0.12,
    config: { kind: "outbuilding", threshold: 100, temperature: "sensor.outbuilding_temp" },
    extra: [temp("outbuilding_temp", 1)],
    stats: [10, 12, 8, 11, 9, 10],
    history: [[-1440, 0], [-400, 600], [-380, 0]],
  },
  // A Christmas tree on a smart plug, on a December evening: lit this morning and since 17:30, its season so far drawn
  // from the recorder's hourly statistics (each past evening's hours lit, `season`).
  tree: {
    name: "Christmas tree",
    area: "Living room",
    model: "Tapo P110",
    now: "2026-12-12T19:10:00+01:00",
    watts: 48,
    today: 0.14,
    config: { price: 0.2516 },
    season: { first: "2026-12-01", watts: 48, evenings: [[17, 22], [17, 23], [17.5, 22.5], [18, 21], [17, 23.5], [16.5, 23], [17, 22], null, [17.5, 22], [17, 22.5], [17, 23.5]] },
    history: [[-1440, 48], [-1180, 0], [-730, 48], [-655, 0], [-100, 48]],
  },
  // An electric water heater on a Zigbee plug (#44), late in the evening: heating since the off-peak hours began at
  // 22:30, after last night's heat-up and a top-up at lunchtime.
  "water-heater": {
    name: "Water heater",
    area: "Laundry",
    model: "Zigbee smart plug",
    now: "2026-11-17T23:55:00+01:00",
    watts: 2140,
    today: 5.35,
    config: { price: 0.2068, off_peak: "22:30-06:30" },
    history: [[-1440, 2150], [-1310, 0], [-675, 2140], [-610, 0], [-85, 2140], [-1, 2140]],
  },
  // A horizontal water heater the morning after a second night it did not heat (its off-peak contactor failed): two
  // days of history, its last heat-up two mornings ago.
  "water-heater-alert": {
    name: "Water heater",
    area: "Laundry",
    model: "Zigbee smart plug",
    now: "2026-11-18T07:10:00+01:00",
    watts: 0,
    today: 0,
    config: { model: "horizontal", price: 0.2068, off_peak: "22:30-06:30" },
    history: [[-2880, 0], [-2860, 2100], [-2740, 0]],
  },
  // A pedestal fan on a summer afternoon: an hour on its lowest speed this morning, on since 13:10, turned down from its
  // top speed an hour ago (its middle speed now).
  fan: {
    name: "Living room fan",
    area: "Living room",
    model: "Tapo P110",
    now: "2026-07-18T15:40:00+02:00",
    watts: 30,
    today: 0.12,
    config: { price: 0.2516 },
    history: [[-1440, 0], [-410, 22], [-350, 0.3], [-150, 41], [-60, 30]],
  },
  // A portable air conditioner cooling a bedroom, its compressor resting now and then (its fan alone draws 50 W).
  "fan-ac": {
    name: "Portable AC",
    area: "Bedroom",
    model: "Shelly Plus Plug S",
    now: "2026-07-18T16:20:00+02:00",
    watts: 820,
    today: 1.3,
    config: { price: 0.2516 },
    history: [[-1440, 0], [-95, 860], [-70, 48], [-62, 850], [-30, 50], [-24, 820]],
  },
  // A dehumidifier in the laundry drying for 24 minutes, the room at 63 % for a 55 % target.
  dehumidifier: {
    name: "Dehumidifier",
    area: "Laundry",
    model: "Shelly Plug S",
    watts: 228,
    today: 1.94,
    config: { humidity: "sensor.dehumidifier_humidity", price: 0.2516 },
    extra: [humid("dehumidifier_humidity", 63)],
    history: humidistat(35, 25, 224, [[-90, 226], [-58, 2.6], [-24, 228]]),
  },
  // The same dehumidifier, stopped 50 minutes ago with the room at 71 %: its tank is full.
  "dehumidifier-full": {
    name: "Dehumidifier",
    area: "Laundry",
    model: "Shelly Plug S",
    watts: 2.4,
    today: 1.62,
    config: { humidity: "sensor.dehumidifier_humidity", price: 0.2516 },
    extra: [humid("dehumidifier_humidity", 71)],
    history: humidistat(35, 25, 224, [[-95, 226], [-50, 2.4]]),
  },
  // An e-bike charging in the garage since the afternoon ride: its charger at about 180 W, tapering off.
  ebike: {
    name: "E-bike",
    area: "Garage",
    model: "Shelly Plug S",
    watts: 164,
    today: 0.42,
    config: { price: 0.2516 },
    history: [[-1440, 0.4], [-130, 184], [-90, 181], [-50, 176], [-20, 170], [-4, 164]],
  },
  // An e-scooter charged 12 minutes ago, its charge trickling off at the end; its charger draws 1.8 W since.
  "ebike-scooter": {
    name: "Scooter",
    area: "Garage",
    model: "Tapo P110",
    watts: 1.8,
    today: 0.38,
    config: { price: 0.2516 },
    history: [[-1440, 0.3], [-265, 96], [-120, 92], [-55, 48], [-30, 14], [-21, 9], [-17, 11], [-12, 1.8]],
  },
  offline: {
    name: "Garage plug",
    area: "Garage",
    model: "Tapo P110",
    watts: null,
    today: null,
    config: { kind: "tools" },
    history: [],
  },
};

const slug = (s) => s.replace(/-.*/, "");

export const setup = (s) => {
  const v = SCENES[s.scene];
  const id = slug(s.scene);
  const states = {
    [`sensor.${id}_power`]: st(`sensor.${id}_power`, v.watts == null ? "unavailable" : String(v.watts), { device_class: "power", unit_of_measurement: "W", friendly_name: `${v.name} Power` }),
    // A CT clamp on a circuit (`clamp`) has no switch.
    ...(v.clamp ? {} : { [`switch.${id}`]: st(`switch.${id}`, v.watts == null ? "unavailable" : "on", { friendly_name: v.name }) }),
    [`sensor.${id}_energy_today`]: st(`sensor.${id}_energy_today`, v.today == null ? "unavailable" : String(v.today), { device_class: "energy", unit_of_measurement: "kWh", friendly_name: `${v.name} Energy today` }),
  };
  // A fridge's thermometer, its door sensor (changed `min` minutes ago): beside the plug, not on its device.
  const others = Object.fromEntries((v.extra || []).map(([eid, state, attributes, min]) => [eid, { ...st(eid, state, attributes), last_changed: ago(min ?? 30) }]));
  const entities = Object.fromEntries(Object.keys(states).map((k) => [k, { entity_id: k, device_id: id, platform: "shelly" }]));
  return {
    hass: {
      language: "en",
      locale: { language: "en" },
      config: { currency: "EUR", unit_system: { temperature: "°C" } },
      themes: { darkMode: s.theme === "dark" },
      areas: { [id]: { area_id: id, name: v.area } },
      devices: { [id]: { area_id: id, name: v.name, model: v.model } },
      entities,
      states: { ...states, ...others },
    },
    config: { entity: `sensor.${id}_power`, ...v.config, ...s.config },
    open: s.open,
    now: v.now ? Date.parse(v.now) : undefined,
  };
};

// The overview: the appliances of `scenes`, in one room.
export const setupRoom = (s) => {
  const parts = s.scenes.map((scene) => setup({ ...s, scene, config: {} }).hass);
  const merge = (key) => Object.assign({}, ...parts.map((h) => h[key]));
  const devices = Object.fromEntries(Object.entries(merge("devices")).map(([id, d]) => [id, { ...d, area_id: "room" }]));
  const states = merge("states");
  for (const [scene, state] of Object.entries(s.off || {})) {
    states[`switch.${slug(scene)}`].state = state;
    states[`sensor.${slug(scene)}_power`].state = "0";
  }
  return {
    hass: { ...parts[0], areas: { room: { area_id: "room", name: s.room || "Living room" } }, devices, entities: merge("entities"), states },
    config: { ...s.config },
    open: s.open,
  };
};
export const wsForRoom = (s) => `window.__ws = async (msg) => {
  const now = Date.now();
  const all = ${JSON.stringify(Object.fromEntries(s.scenes.map((scene) => [`sensor.${slug(scene)}_power`, SCENES[scene].history])))};
  return msg.type === "history/history_during_period" ? Object.fromEntries(msg.entity_ids.filter((id) => all[id]).map((id) => [id, all[id].map(([m, w]) => ({ s: String(w), lu: (now + m * 60000) / 1000 }))])) : {};
};`;

// A season's hourly mean statistics (W), as the recorder returns them: each evening lit from its first hour to its last
// (fractions of an hour give a partial mean), at Paris time.
const seasonRows = (season) => {
  const rows = [];
  if (!season) return rows;
  season.evenings.forEach((ev, i) => {
    const date = new Date(Date.parse(`${season.first}T12:00:00Z`) + i * 86400000).toISOString().slice(0, 10);
    for (let h = 0; h < 24; h++) {
      const lit = ev ? Math.max(0, Math.min(h + 1, ev[1]) - Math.max(h, ev[0])) : 0;
      rows.push({ start: Date.parse(`${date}T${String(h).padStart(2, "0")}:00:00+01:00`), mean: Math.round(lit * season.watts * 10) / 10 });
    }
  });
  return rows;
};

// The recorder's answer for the shot's scene (minimal response), relative to the page's (fixed) clock.
export const wsFor = (s) => `window.__ws = async (msg) => {
  const now = Date.now();
  const rows = ${JSON.stringify(SCENES[s.scene].history)}.map(([m, w]) => ({ s: String(w), lu: (now + m * 60000) / 1000 }));
  const stats = ${JSON.stringify(SCENES[s.scene].stats || [])}.map((mean) => ({ mean }));
  const hourly = ${JSON.stringify(seasonRows(SCENES[s.scene].season))};
  if (msg.type === "recorder/statistics_during_period" && msg.period === "hour") return hourly.length ? { [msg.statistic_ids[0]]: hourly } : {};
  if (msg.type === "recorder/statistics_during_period") return stats.length ? { [msg.statistic_ids.at(-1)]: stats } : {};
  return msg.type === "history/history_during_period" ? { [msg.entity_ids[0]]: rows } : {};
};`;
