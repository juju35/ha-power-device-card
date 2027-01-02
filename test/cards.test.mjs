import assert from "node:assert/strict";
import { test } from "node:test";
import { makeHass, st } from "./hass.mjs";
import { fakeNode, load } from "./load.mjs";

const pd = load();
const { cards } = pd;
const json = (v) => JSON.parse(JSON.stringify(v));
const settle = () => new Promise((r) => setTimeout(r, 0));

// A card whose shadow root answers every selector with nodes recording their click listeners.
const make = (tag, config, hass = makeHass()) => {
  const card = new cards[tag]();
  card.attachShadow();
  const nodes = {};
  card.shadowRoot.querySelector = (s) => (nodes[s] ||= fakeNode());
  card._nodes = nodes;
  card.setConfig({ type: `custom:${tag}`, ...config });
  card.hass = hass;
  return card;
};
const click = (card, sel) => card._nodes[sel].listeners.click({ stopPropagation() {} });
const FRYER = { entity: "sensor.fryer_power" };
// This morning's cycle, then running again for 18 minutes.
const HISTORY = [
  [-1440, 0.3],
  [-330, 1380],
  [-312, 0.4],
  [-18, 1350],
  [-1, 1240],
];

test("both cards are registered, with their editors and a picker entry", () => {
  for (const tag of ["power-device-card", "power-device-mini-card"]) {
    assert.ok(pd.customElements.get(tag), tag);
    assert.ok(pd.customElements.get(`${tag}-editor`), `${tag}-editor`);
  }
  assert.deepEqual(json(pd.window.customCards.map((c) => c.type)), ["power-device-card", "power-device-mini-card", "power-device-overview-card"]);
});

test("discovery: the power sensors of smart plugs first; the switch and the daily energy on the device", () => {
  const h = makeHass();
  const found = json(pd.pdDevices(h));
  assert.equal(found[0], "sensor.fryer_power", "a plug (power + switch) comes first");
  assert.ok(found.includes("sensor.meter_power"), "a kW sensor counts too");
  const r = pd.pdFind(h, "sensor.fryer_power");
  assert.deepEqual([r.power, r.switch, r.energy, r.dailyEnergy], ["sensor.fryer_power", "switch.fryer", "sensor.fryer_energy_today", true]);
  // From the switch, the power sensor is found; a total-increasing energy is not today's.
  assert.equal(pd.pdFind(h, "switch.fryer").power, "sensor.fryer_power");
  const w = pd.pdFind(h, "sensor.washer_power");
  assert.deepEqual([w.switch, w.energy, w.dailyEnergy], [undefined, "sensor.washer_energy", false]);
  assert.equal(pd.pdFind(h, "sensor.fryer_power", { switch: "switch.other" }).switch, "switch.other");
  assert.deepEqual(json(cards["power-device-card"].getStubConfig(h)), FRYER);
});

test("an outlet split into a child device (Home Assistant 2026.12) finds the power of the plug it belongs to", () => {
  const h = makeHass();
  h.devices = { ...h.devices, outlet1: { area_id: null, name: "Air fryer Outlet 1", parent_device_id: "fryer" } };
  h.entities = { ...h.entities, "switch.fryer_outlet_1": { device_id: "outlet1", platform: "matter" } };
  h.states = { ...h.states, "switch.fryer_outlet_1": st("switch.fryer_outlet_1", "on", { friendly_name: "Outlet 1" }) };
  const r = pd.pdFind(h, "switch.fryer_outlet_1");
  assert.deepEqual([r.switch, r.power, r.energy], ["switch.fryer_outlet_1", "sensor.fryer_power", "sensor.fryer_energy_today"]);
  // Its own power sensor wins over the plug's
  h.entities = { ...h.entities, "sensor.outlet_1_power": { device_id: "outlet1", platform: "matter" } };
  h.states = { ...h.states, "sensor.outlet_1_power": st("sensor.outlet_1_power", "12", { device_class: "power", unit_of_measurement: "W" }) };
  assert.equal(pd.pdFind(h, "switch.fryer_outlet_1").power, "sensor.outlet_1_power");
  // From the outlet's power sensor: no switch of its own, and never the plug's (it may turn every outlet off)
  assert.equal(pd.pdFind(h, "sensor.outlet_1_power").switch, "switch.fryer_outlet_1");
  h.entities = { ...h.entities, "sensor.outlet_2_power": { device_id: "outlet2" } };
  h.devices = { ...h.devices, outlet2: { area_id: null, parent_device_id: "fryer" } };
  h.states = { ...h.states, "sensor.outlet_2_power": st("sensor.outlet_2_power", "3", { device_class: "power", unit_of_measurement: "W" }) };
  assert.equal(pd.pdFind(h, "sensor.outlet_2_power").switch, undefined);
});

test("kinds from the name, in several languages; a dishwasher is not a washer", () => {
  const cases = {
    "Air fryer": "airfryer",
    Bouilloire: "kettle",
    "Micro-ondes": "microwave",
    Microwave: "microwave",
    Mikrowelle: "microwave",
    Magnetron: "microwave",
    Microondas: "microwave",
    "Rice cooker": "rice_cooker",
    "Cuiseur à riz": "rice_cooker",
    "Cuiseur de riz": "rice_cooker",
    Reiskocher: "rice_cooker",
    Arrocera: "rice_cooker",
    Cuociriso: "rice_cooker",
    Rijstkoker: "rice_cooker",
    Ryżowar: "rice_cooker",
    Рисоварка: "rice_cooker",
    Rizsfőző: "rice_cooker",
    "Βραστήρας ρυζιού": "rice_cooker",
    Multicuiseur: "rice_cooker",
    "Multi-cooker": "rice_cooker",
    Cookeo: "rice_cooker",
    "Instant Pot Duo": "rice_cooker",
    "Crock-Pot": "rice_cooker",
    "Slow cooker": "rice_cooker",
    Mijoteuse: "rice_cooker",
    Мультиварка: "rice_cooker",
    "Pressure cooker": "rice_cooker",
    "Autocuiseur électrique": "rice_cooker",
    // Not a rice cooker: a kettle, a pressure washer, a cooker hood (a bare "cooker" is a cooking range).
    Wasserkocher: "kettle",
    Βραστήρας: "kettle",
    "Pressure washer": "washer",
    "Cooker hood": "plug",
    "Bread maker": "bread_maker",
    "Bread machine": "bread_maker",
    "Breadmaker": "bread_maker",
    "Machine à pain": "bread_maker",
    "Brotbackautomat": "bread_maker",
    "Brotbackmaschine": "bread_maker",
    "Panificadora": "bread_maker",
    "Macchina del pane": "bread_maker",
    "Broodbakmachine": "bread_maker",
    "Wypiekacz do chleba": "bread_maker",
    "Máquina de pão": "bread_maker",
    "Mașină de pâine": "bread_maker",
    "Bagemaskine": "bread_maker",
    "Bakmaskin": "bread_maker",
    "Хлебопекарна": "bread_maker",
    "Хлебопечка": "bread_maker",
    "Хлібопічка": "bread_maker",
    "Пекач хлеба": "bread_maker",
    "Pekač hleba": "bread_maker",
    "Domáca pekáreň": "bread_maker",
    "Domácí pekárna": "bread_maker",
    "Kenyérsütő": "bread_maker",
    "Kruhomat": "bread_maker",
    "Maizes krāsns": "bread_maker",
    "Αρτοπαρασκευαστής": "bread_maker",
    "Toaster": "toaster",
    "Grille-pain": "toaster",
    "Brødrister": "toaster",
    "Kenyérpirító": "toaster",
    "Lave-vaisselle": "dishwasher",
    Waschmaschine: "washer",
    "Sèche-linge": "dryer",
    "Chargeur téléphone": "charger",
    "PC portable": "laptop",
    "Écrans bureau": "monitor",
    "Gaming PC": "pc",
    "Baie homelab": "homelab",
    "Network switch": "network_switch",
    "Switch réseau": "network_switch",
    "Netzwerk-Switch": "network_switch",
    "Switch de red": "network_switch",
    "Switch di rete": "network_switch",
    "Netwerkswitch": "network_switch",
    "Switch de rede": "network_switch",
    "Switch sieciowy": "network_switch",
    "Мрежни свич": "network_switch",
    "Mrežni svič": "network_switch",
    "Switch de rețea": "network_switch",
    "Netværksswitch": "network_switch",
    "Nätverksswitch": "network_switch",
    "Мрежов суич": "network_switch",
    "Сетевой коммутатор": "network_switch",
    "Мережевий комутатор": "network_switch",
    "Hálózati switch": "network_switch",
    "Sieťový prepínač": "network_switch",
    "Síťový přepínač": "network_switch",
    "Omrežno stikalo": "network_switch",
    "Tīkla komutators": "network_switch",
    "Switch δικτύου": "network_switch",
    "Netgear GS308T": "network_switch",
    "Ethernet switch rack": "network_switch",
    "PoE Switch": "network_switch",
    // Not a bare switch, a console nor a router.
    "Kitchen switch": "plug",
    "Nintendo Switch": "tv",
    "Red switch": "plug",
    "Netgear Orbi": "plug",
    "Piano numérique": "piano",
    Multiprise: "multiplug",
    "Chargeur d'outils Ryobi": "tools",
    PerfectDraft: "beer",
    "Smart plug 3": "plug",
    Frigo: "fridge",
    "Fridge-freezer": "fridge",
    Kühlschrank: "fridge",
    Congélateur: "freezer",
    Gefriertruhe: "freezer",
    "Cafetière filtre": "coffee",
    "Radiateur salon": "radiator",
    "Sèche-serviettes": "radiator",
    Handtuchtrockner: "radiator",
    "Towel dryer": "radiator",
    "Bain d'huile": "radiator",
    Heizkörper: "radiator",
    "Water heater": "water_heater",
    "Chauffe-eau": "water_heater",
    "Cumulus salle de bain": "water_heater",
    Warmwasserspeicher: "water_heater",
    Boiler: "water_heater",
    "Termo eléctrico": "water_heater",
    Termoacumulador: "water_heater",
    Бойлер: "water_heater",
    Warmwasserboiler: "water_heater",
    "Hot water tank": "water_heater",
    Durchlauferhitzer: "water_heater",
    "Calentador de agua": "water_heater",
    Scaldabagno: "water_heater",
    Bojler: "water_heater",
    Θερμοσίφωνας: "water_heater",
    // Not a water heater: a coffee or tea boiler, a gas / combi / pellet / steam boiler, a hot water pump, a bare
    // "termo" (a thermos, an Italian termosifone).
    "Coffee boiler": "coffee",
    "Termo de café": "coffee",
    "Espresso boiler": "coffee",
    Termo: "plug",
    "Termo bagno": "plug",
    "Gas boiler": "plug",
    "Combi boiler": "plug",
    "Pellet boiler": "plug",
    "Boiler (gas)": "plug",
    "Steam boiler": "plug",
    "Tea boiler": "plug",
    Kookboiler: "plug",
    "Hot water circulation pump": "plug",
    "Warmwasser Zirkulationspumpe": "plug",
    Warmwasserpumpe: "plug",
    Termostato: "plug",
    "Four à convection": "oven",
    // A TV and what plays on it, in several languages; none of it a screen, a PC, a charger or a media server.
    "TV salon": "tv",
    "Prise télé": "tv",
    Téléviseur: "tv",
    "Smart TV": "tv",
    "switch.prise_tv_salon": "tv",
    Fernseher: "tv",
    Televisor: "tv",
    Televisore: "tv",
    Telewizor: "tv",
    Televízor: "tv",
    Телевизор: "tv",
    Телевізор: "tv",
    Τηλεόραση: "tv",
    "Meuble multimédia": "tv",
    "Home cinéma": "tv",
    Heimkino: "tv",
    "Barre de son": "tv",
    Soundbar: "tv",
    Vidéoprojecteur: "tv",
    Beamer: "tv",
    "Apple TV": "tv",
    "Freebox Player": "tv",
    "PlayStation 5": "tv",
    PS5: "tv",
    Xbox: "tv",
    "Console de jeux": "tv",
    Spielkonsole: "tv",
    "Game console": "tv",
    "Consola de videojuegos": "tv",
    "Herní konzole": "tv",
    "DVD player": "tv",
    // A record player is no TV, nor a bare console (a console table).
    "Record player": "plug",
    "Vinyl player": "plug",
    Console: "plug",
    "Lampe console": "plug",
    "Écran PC": "monitor",
    Monitor: "monitor",
    "PC gaming": "pc",
    "Chargeur manette PS5": "charger",
    Téléphone: "charger",
    "Media server": "homelab",
    "Projecteur jardin": "plug",
    "Telekom router": "plug",
    "Steve's lamp": "plug",
    // A wine cooler is a fridge (`model: wine`); a bare cellar, a pantry or a fridge in the cellar stay what they are.
    "Cave à vin": "fridge",
    "Wine cellar": "fridge",
    "Wine cooler": "fridge",
    Weinklimaschrank: "fridge",
    Vinoteca: "fridge",
    Cantinetta: "fridge",
    Wijnklimaatkast: "fridge",
    "Chłodziarka do wina": "fridge",
    Garrafeira: "fridge",
    "Răcitor de vin": "fridge",
    Vinkyl: "fridge",
    "Винный шкаф": "fridge",
    "Винна шафа": "fridge",
    "Винарска витрина": "fridge",
    Vinotéka: "fridge",
    "Vīna skapis": "fridge",
    Cave: "plug",
    "Lumière cave": "plug",
    "Frigo cave": "fridge",
    "Congélateur cave": "freezer",
    "Garde-manger": "plug",
    Cantina: "plug",
    Adega: "plug",
    Weinkeller: "plug",
    "Platine vinyle": "plug",
    // A fan or a portable air conditioner — but a fan heater is a radiator, a heat pump is not one, and a PC's or a
    // server's fan stays with them.
    Ventilateur: "fan",
    "Ventilo chambre": "fan",
    "Tower fan": "fan",
    "Desk fan": "fan",
    Standventilator: "fan",
    Ventilador: "fan",
    Ventilatore: "fan",
    Wentylator: "fan",
    Ventilátor: "fan",
    Fläkt: "fan",
    Вентилатор: "fan",
    Вентилятор: "fan",
    Ανεμιστήρας: "fan",
    "Clim mobile": "fan",
    Climatiseur: "fan",
    "Climatiseur portable": "fan",
    "Air conditioner": "fan",
    "Portable AC": "fan",
    "Mobiles Klimagerät": "fan",
    "Aire acondicionado portátil": "fan",
    "Condizionatore portatile": "fan",
    "Mobiele airco": "fan",
    "Klimatyzator przenośny": "fan",
    Климатик: "fan",
    Кондиционер: "fan",
    Кондиціонер: "fan",
    "Mobil klíma": "fan",
    Κλιματιστικό: "fan",
    Heizlüfter: "radiator",
    "Fan heater": "radiator",
    "Ventilateur chauffage": "radiator",
    Convecteur: "radiator",
    "Pompe à chaleur": "plug",
    PAC: "plug",
    "Clim PAC": "plug",
    "Heat pump": "plug",
    Wärmepumpe: "plug",
    "Ventilateur de PC": "pc",
    "PC fan": "pc",
    "Server fan": "homelab",
    "Ventilateur baie serveur": "homelab",
    "Laptop cooling fan": "laptop",
    // A dehumidifier, in the card's languages — before the dryer and the radiator; a humidifier is none.
    Dehumidifier: "dehumidifier",
    "Déshumidificateur buanderie": "dehumidifier",
    Luftentfeuchter: "dehumidifier",
    Deshumidificador: "dehumidifier",
    Deumidificatore: "dehumidifier",
    Luchtontvochtiger: "dehumidifier",
    "Osuszacz powietrza": "dehumidifier",
    Desumidificador: "dehumidifier",
    Dezumidificator: "dehumidifier",
    Affugter: "dehumidifier",
    Avfuktare: "dehumidifier",
    Обезвлажнител: "dehumidifier",
    Осушитель: "dehumidifier",
    Осушувач: "dehumidifier",
    Одвлаживач: "dehumidifier",
    Odvlaživač: "dehumidifier",
    Odvlhčovač: "dehumidifier",
    Páramentesítő: "dehumidifier",
    Razvlažilnik: "dehumidifier",
    "Gaisa sausinātājs": "dehumidifier",
    Αφυγραντήρας: "dehumidifier",
    "Dehumidifier laundry dryer": "dehumidifier",
    Humidifier: "plug",
    Humidificateur: "plug",
    Luftbefeuchter: "plug",
    Humidificador: "plug",
    Umidificatore: "plug",
    Luchtbevochtiger: "plug",
    Nawilżacz: "plug",
    Luftfuktare: "plug",
    Увлажнитель: "plug",
    Zvlhčovač: "plug",
    Υγραντήρας: "plug",
    // An e-bike or an e-scooter, its charger too — before the phone charger and the tools' battery charger.
    "E-bike": "ebike",
    "Vélo électrique": "ebike",
    // An exercise bike is no e-bike.
    "Vélo d'appartement": "plug",
    "Home trainer": "plug",
    "Exercise bike": "plug",
    Heimtrainer: "plug",
    Cyclette: "plug",
    VAE: "ebike",
    Pedelec: "ebike",
    "Chargeur vélo": "ebike",
    "E-bike charger": "ebike",
    "E-Bike Akku-Ladegerät": "ebike",
    "Kerékpár töltő": "ebike",
    "Garage e-bike": "ebike",
    Trottinette: "ebike",
    "E-Scooter": "ebike",
    "E-Roller": "ebike",
    "Patinete eléctrico": "ebike",
    "Bici elettrica": "ebike",
    Monopattino: "ebike",
    "Elektrische fiets": "ebike",
    "E-step": "ebike",
    "Rower elektryczny": "ebike",
    Hulajnoga: "ebike",
    Elcykel: "ebike",
    Elsparkcykel: "ebike",
    Электросамокат: "ebike",
    Електровелосипед: "ebike",
    Тротинетка: "ebike",
    Elektrokolo: "ebike",
    Koloběžka: "ebike",
    Kolobežka: "ebike",
    Skiro: "ebike",
    Elektrovelosipēds: "ebike",
    "Ηλεκτρικό ποδήλατο": "ebike",
    // …and not what only sounds like one.
    "Akku-Ladegerät": "tools",
    "Phone charger": "charger",
    "Roller shutter": "plug",
    Rollladen: "plug",
    "Linksys Velop": "plug",
    Garage: "outbuilding",
  };
  for (const [name, kind] of Object.entries(cases)) assert.equal(pd.pdKindOf(name), kind, name);
  for (const k of pd.PD_KINDS) assert.ok(pd.PD_I18N.en[`k_${k}`], `k_${k}`);
});

test("cycles: stretches above the threshold, short pauses merged, today's energy from midnight", () => {
  const now = Date.UTC(2026, 10, 17, 13, 30);
  const min = 60000;
  const points = [
    { t: now - 120 * min, w: 0 },
    { t: now - 71 * min, w: 2000 },
    { t: now - 45 * min, w: 2 },
    { t: now - 43 * min, w: 500 },
    { t: now - 6 * min, w: 1 },
  ];
  const a = pd.pdAnalyse(points, { now, threshold: 10, gap: 5 * min, midnight: now - 600 * min });
  assert.equal(a.cycles.length, 1, "a 2-minute soak does not split the cycle");
  assert.equal(a.cycles[0].start, now - 71 * min);
  assert.equal(a.cycles[0].end, now - 6 * min);
  assert.equal(Math.round(a.cycles[0].kwh * 100) / 100, 1.18);
  assert.equal(a.peak, 2000);
  const split = pd.pdAnalyse(points, { now, threshold: 10, gap: 1 * min, midnight: now - 600 * min });
  assert.equal(split.cycles.length, 2, "with a 1-minute gap, two cycles");
  // Home Assistant's minimal history: s and lu (seconds), unavailable left out.
  assert.deepEqual(json(pd.pdPoints([{ s: "12.5", lu: 100 }, { s: "unavailable", lu: 101 }, { s: "3", lu: 99 }])), [
    { t: 99000, w: 3 },
    { t: 100000, w: 12.5 },
  ]);
});

test("full card: running, its duration, the curve, three tiles and the plug's switch", async (t) => {
  // "This morning's cycle" is 5 h 30 before now: pin the clock in the afternoon, or the test fails before 05:30.
  const afternoon = new Date().setHours(14, 0, 0, 0);
  const realNow = Date.now;
  const realPdNow = pd.Date.now;
  Date.now = () => afternoon;
  pd.Date.now = () => afternoon;
  t.after(() => {
    Date.now = realNow;
    pd.Date.now = realPdNow;
  });
  const hass = makeHass({ history: HISTORY });
  const card = make("power-device-card", { ...FRYER, price: 0.25 }, hass);
  assert.equal(hass.ws[0].type, "history/history_during_period");
  assert.deepEqual(json(hass.ws[0].entity_ids), ["sensor.fryer_power"]);
  await settle();
  const m = card._items;
  assert.equal(m.state, "running");
  assert.equal(m.kind, "airfryer");
  assert.equal(m.switchId, "switch.fryer");
  assert.equal(m.today, 0.42, "today's energy from the daily sensor");
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /class="banner r-kitchen"/);
  assert.match(html, /<span class="bpt">Running<\/span>/);
  assert.match(html, /<div class="subt">Kitchen<\/div>/, "the subtitle does not repeat the kind already in the name");
  assert.match(html, /<span class="big">1\.2<\/span><span class="u">kW<\/span>/);
  assert.match(html, /Running for 18 min/);
  assert.match(html, /class="cv"/);
  assert.match(html, /on ≥ 10 W/);
  assert.match(html, /This cycle/);
  assert.match(html, /Cost today/);
  assert.match(html, /€0\.11/);
  assert.match(html, /2 cycles today/);
  // The plug's switch turns it off.
  click(card, ".pw");
  assert.deepEqual(json(hass.calls.at(-1)), ["switch", "turn_off", { entity_id: "switch.fryer" }]);
});

test("the curve is drawn to the minute, so an update within the same minute leaves it unchanged (#8)", async () => {
  const card = make("power-device-card", FRYER, makeHass({ history: HISTORY.slice(1) }));
  await settle();
  const m = card._items;
  const realNow = pd.Date.now;
  try {
    const start = Math.floor(realNow() / 60000) * 60000;
    pd.Date.now = () => start + 1000;
    const graph = card._graph(m);
    assert.match(graph, /class="cv"/);
    pd.Date.now = () => start + 59000;
    assert.equal(card._graph(m), graph, "same curve within the minute");
    pd.Date.now = () => start + 61000;
    assert.notEqual(card._graph(m), graph, "moved on the next minute");
  } finally {
    pd.Date.now = realNow;
  }
});

test("states: done after a cycle, standby, idle, offline; a switched-off plug draws nothing", async (t) => {
  // The washer's cycle ran 71 to 6 min before now, counted in today's energy: pin the clock in the afternoon, or the
  // test fails in the first 71 minutes after midnight.
  const afternoon = new Date().setHours(14, 0, 0, 0);
  const realNow = Date.now;
  const realPdNow = pd.Date.now;
  Date.now = () => afternoon;
  pd.Date.now = () => afternoon;
  t.after(() => {
    Date.now = realNow;
    pd.Date.now = realPdNow;
  });
  const done = make("power-device-card", { entity: "sensor.washer_power" }, makeHass({ history: [[-120, 0.5], [-71, 2000], [-6, 0.8]] }));
  await settle();
  assert.equal(done._items.state, "done");
  assert.match(done.shadowRoot.innerHTML, /Done 6 min ago/);
  assert.match(done.shadowRoot.innerHTML, /class="banner r-laundry"/);
  // Today's energy worked out from the power, the total-increasing sensor being no daily one.
  assert.ok(done._items.today > 2 && done._items.today < 2.3, String(done._items.today));
  const standby = make("power-device-card", { entity: "sensor.washer_power" }, makeHass({ washer: "3.2" }));
  assert.equal(standby._items.state, "standby");
  const idle = make("power-device-card", FRYER, makeHass({ watts: "0.2" }));
  assert.equal(idle._items.state, "idle");
  // Its plug on, drawing nothing: "Plug on" in green, the power button lit — not "Off" like a switched-off plug.
  assert.equal(idle._label(idle._items), "Plug on");
  assert.equal(idle._line(idle._items), "Plug on");
  assert.match(idle.shadowRoot.innerHTML, /<ha-card class="lvl-on/);
  assert.match(idle.shadowRoot.innerHTML, /class="pw on"[^>]*aria-pressed="true"/);
  const off = make("power-device-card", FRYER, makeHass({ watts: "1240", sw: "off" }));
  assert.equal(off._items.state, "idle");
  assert.equal(off._items.watts, 0);
  assert.equal(off._label(off._items), "Off");
  assert.match(off.shadowRoot.innerHTML, /<ha-card class="lvl-idle/);
  assert.match(off.shadowRoot.innerHTML, /class="pw"[^>]*aria-pressed="false"/);
  const gone = make("power-device-card", FRYER, makeHass({ watts: "unavailable" }));
  assert.equal(gone._items.state, "offline");
  assert.doesNotMatch(gone.shadowRoot.innerHTML, /class="xt"/, "no tiles when the plug cannot report");
});

test("options: threshold, kind, a picture, the price as a sensor, no graph", async () => {
  const card = make("power-device-card", { ...FRYER, threshold: 2000, kind: "toaster", illustration: false, image: "/local/fryer.png", price: "sensor.price", show_graph: false }, makeHass({ history: HISTORY }));
  await settle();
  const m = card._items;
  assert.equal(m.state, "standby", "1240 W under a 2000 W threshold");
  assert.equal(m.kind, "toaster");
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /<div class="pic" aria-hidden="true"><img src="\/local\/fryer\.png" alt=""><\/div><button class="rv"/);
  assert.doesNotMatch(html, /class="cv"/);
  assert.match(html, /€0\.11/, "0.42 kWh at the sensor's 0.25");
});

test("image: only without the banner — beside the big reading, in the mini card's badge place — never in the banner", async () => {
  const hass = makeHass({ history: HISTORY });
  const cfg = { ...FRYER, image: "/local/fryer.png" };
  // With the illustrated header (the default), the banner keeps its drawn appliance and no picture shows at all.
  const banner = make("power-device-card", cfg, hass);
  await settle();
  banner._render();
  let html = banner.shadowRoot.innerHTML;
  assert.match(html, /<div class="banner/);
  assert.doesNotMatch(html, /fryer\.png/);
  assert.doesNotMatch(html, /<image /);
  // Without the banner: the picture beside the big reading, dimmed when the appliance is off.
  const flat = make("power-device-card", { ...cfg, illustration: false }, hass);
  await settle();
  flat._render();
  html = flat.shadowRoot.innerHTML;
  assert.doesNotMatch(html, /<div class="banner/);
  assert.match(html, /<div class="rd">\s*<div class="pic" aria-hidden="true"><img src="\/local\/fryer\.png" alt=""><\/div><button class="rv"/);
  const off = make("power-device-card", { ...cfg, illustration: false }, makeHass({ watts: "0.2" }));
  assert.match(off.shadowRoot.innerHTML, /<div class="pic dim"/);
  // A quote in the path cannot break out of the attribute; a blank image is none.
  assert.match(make("power-device-card", { ...FRYER, illustration: false, image: '/local/a"b.png' }, hass).shadowRoot.innerHTML, /src="\/local\/a&quot;b\.png"/);
  assert.doesNotMatch(make("power-device-card", { ...FRYER, illustration: false, image: "  " }, hass).shadowRoot.innerHTML, /class="pic/);
  // The compact mini card with its banner shows none (the banner keeps its drawing), with or without its power button.
  for (const show_controls of [true, false]) {
    const mini = make("power-device-mini-card", { ...cfg, show_controls }, hass);
    await settle();
    mini._render();
    assert.match(mini.shadowRoot.innerHTML, /<div class="banner/);
    assert.doesNotMatch(mini.shadowRoot.innerHTML, /fryer\.png/, `compact mini with its banner, show_controls ${show_controls}`);
  }
  // Without the banner (#65, #67): the round icon kept at the left, the picture at the right of the row (before the
  // power button), dimmed when the appliance is off.
  const classic = make("power-device-mini-card", { ...cfg, illustration: false }, hass);
  await settle();
  classic._render();
  html = classic.shadowRoot.innerHTML;
  assert.match(html, /<div class="mini">\s*<div class="badge" title="[^"]*"><ha-icon icon="mdi:[a-z-]+"><\/ha-icon><\/div>/);
  assert.match(html, /<\/div><div class="pb" aria-hidden="true"><img src="\/local\/fryer\.png" alt=""><\/div>(<button class="pw sm[^"]*")?/);
  assert.ok(html.indexOf('class="pb"') > html.indexOf('class="body"'), "the picture after the body, at the right");
  const classicOff = make("power-device-mini-card", { ...cfg, illustration: false }, makeHass({ watts: "0.2" }));
  await settle();
  classicOff._render();
  assert.match(classicOff.shadowRoot.innerHTML, /<div class="pb dim"/);
  // Without `image` (or a blank one), the badge and its icon are unchanged.
  for (const image of [undefined, "  "]) {
    const plain = make("power-device-mini-card", { ...FRYER, illustration: false, ...(image ? { image } : {}) }, hass);
    await settle();
    plain._render();
    assert.match(plain.shadowRoot.innerHTML, /<div class="mini">\s*<div class="badge" title="[^"]*"><ha-icon icon="mdi:[a-z-]+"><\/ha-icon><\/div>/);
    assert.doesNotMatch(plain.shadowRoot.innerHTML, /class="pb/);
  }
  // A quote in the path cannot break out of the attribute.
  assert.match(make("power-device-mini-card", { ...FRYER, illustration: false, image: '/local/a"b.png' }, hass).shadowRoot.innerHTML, /src="\/local\/a&quot;b\.png"/);
  const zoomed = make("power-device-mini-card", { ...cfg, illustration: false }, hass);
  await settle();
  zoomed._zoomed = true;
  zoomed._sig = null;
  zoomed._render();
  assert.match(zoomed.shadowRoot.innerHTML, /<div class="pic" aria-hidden="true"><img src="\/local\/fryer\.png"/);
});

test("price: a decimal comma, a currency, a price sensor (price_entity), an unavailable sensor", async () => {
  const cost = async (config, hass = makeHass({ history: HISTORY })) => {
    const card = make("power-device-card", { ...FRYER, ...config }, hass);
    await settle();
    return card._items.cost;
  };
  assert.equal(await cost({ price: "0,25" }), "€0.11", "a decimal comma, as typed in French (0.42 kWh)");
  assert.equal(await cost({ price: "0.25 €" }), "€0.11", "a currency after the number");
  assert.equal(await cost({ price: " sensor.price " }), "€0.11", "a sensor id in price, spaces trimmed");
  assert.equal(await cost({ price: 1, price_entity: "sensor.price" }), "€0.11", "the price sensor wins over a fixed price");
  assert.equal(await cost({ price: "abc" }), null, "no number, no cost");
  const h = makeHass({ history: HISTORY });
  const off = { ...h, states: { ...h.states, "sensor.price": st("sensor.price", "unavailable") } };
  assert.equal(await cost({ price_entity: "sensor.price" }, off), null, "an unavailable price sensor, no cost");
  assert.equal(pd.pdPrice("0,1684"), 0.1684);
});

test("banner night: the dark theme alone, unless illustration_theme forces it", () => {
  const night = (darkMode, sun, config = {}) => {
    const h = makeHass();
    const card = make("power-device-card", { ...FRYER, ...config }, { ...h, themes: { darkMode }, states: { ...h.states, "sun.sun": st("sun.sun", sun) } });
    return card._night();
  };
  assert.equal(night(false, "below_horizon"), false, "light theme after sunset: day");
  assert.equal(night(true, "above_horizon"), true, "dark theme while the sun is up: night");
  assert.equal(night(true, "below_horizon", { illustration_theme: "day" }), false);
  assert.equal(night(false, "above_horizon", { illustration_theme: "night" }), true);
});

test("no power sensor: says so", () => {
  const card = make("power-device-card", {}, makeHass({ states: {}, entities: {} }));
  assert.match(card.shadowRoot.innerHTML, /No power sensor found/);
});

test("mini card: without a power button, the banner with the state and the power, today's energy as a chip", async () => {
  const card = make("power-device-mini-card", { ...FRYER, show_controls: false }, makeHass({ history: HISTORY }));
  await settle();
  card._render();
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /class="lvl-running bn"/);
  assert.match(html, /<span class="bpt">Running<\/span><span class="bps" aria-hidden="true">·<\/span><span class="bpw">1\.2 kW<\/span>/, "the live power rides in the header's pill (#59)");
  assert.doesNotMatch(html, /<span>1\.2 kW<\/span>/, "not a second time as a chip");
  assert.match(html, /Today 0\.42 kWh/);
});

test("mini card: with a switch, the readings on two lines under the banner beside the power button", async () => {
  const hass = makeHass({ history: HISTORY });
  const card = make("power-device-mini-card", { ...FRYER, navigation_path: "/kitchen" }, hass);
  await settle();
  card._render();
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /class="lvl-running bn wb"/);
  assert.doesNotMatch(html, /class="rs"/, "no chips on the banner's wall");
  assert.match(html, /<div class="mbody"><div class="mlines">.*?<\/div><\/div><button class="pw sm on" data-k="power" aria-pressed="true"/s);
  assert.equal(html.match(/class="ml"/g)?.length, 2);
  assert.match(html, /<span class="bpw">1\.2 kW<\/span>/);
  assert.match(html, /<span>Running for/, "the power is in the pill, not again on the line (#59)");
  assert.match(html, /<span>Today 0\.42 kWh<\/span>/);
  click(card, ".pw.sm");
  assert.deepEqual(json(hass.calls.at(-1)), ["switch", "turn_off", { entity_id: "switch.fryer" }]);
  // The classic two-line layout has it too; show_controls: false removes it (and the banner keeps its chips).
  const flat = make("power-device-mini-card", { ...FRYER, illustration: false }, hass);
  await settle();
  flat._render();
  assert.match(flat.shadowRoot.innerHTML, /<\/div><button class="pw sm on"/);
  const none = make("power-device-mini-card", { ...FRYER, show_controls: false }, hass);
  await settle();
  none._render();
  assert.doesNotMatch(none.shadowRoot.innerHTML, /class="pw|class="mbody/);
  assert.match(none.shadowRoot.innerHTML, /class="rs"/);
});

test("translations: every language has every key of English, with the same placeholders", () => {
  const LANGS = ["en", "fr", "de", "es", "sr", "sr-Latn", "it", "nl", "pt", "pl", "ro", "da", "sv", "bg", "ru", "uk", "hu", "sk", "cs", "sl", "lv", "el"];
  const vars = (s) => s.match(/\{\w+\}/g)?.sort() ?? [];
  for (const [name, table] of [["shared", pd.RC_I18N], ["pd", pd.PD_I18N]]) {
    assert.deepEqual(json(Object.keys(table)), LANGS, name);
    const ref = json(Object.keys(table.en)).sort();
    for (const lang of LANGS) {
      const keys = json(Object.keys(table[lang])).filter((k) => !["open_f", "closed_f"].includes(k) && !k.endsWith("_few"));
      assert.deepEqual(keys.sort(), ref, `${name}.${lang}`);
      for (const k of ref) assert.deepEqual(json(vars(table[lang][k])), json(vars(table.en[k])), `${name}.${lang}.${k}`);
    }
  }
  const fr = make("power-device-card", { ...FRYER, language: "fr" }, makeHass({ history: HISTORY }));
  assert.match(fr.shadowRoot.innerHTML, /En marche/);
});

// An estimated energy's "≈", read and explained.
const EST = '<span role="img" aria-label="estimated" title="estimated">≈</span>\u00a0';

test("energy_daily: the energy sensor declared today's total, or not, whatever its name (#86)", async (t) => {
  pinAfternoon(t);
  const shown = async (config, state, { entity = "sensor.washer_power", energy = "sensor.washer_energy", history = HISTORY, tag = "power-device-card" } = {}) => {
    const hass = makeHass({ history });
    if (state === null) delete hass.states[energy];
    else if (state !== undefined) hass.states[energy].state = state;
    const card = make(tag, { entity, price: 0.25, ...config }, hass);
    await settle();
    return [card._items, card.shadowRoot.innerHTML];
  };
  // Not set: told from the name, as before, the power's count never marked.
  const [auto, autoHtml] = await shown({}, "3.5");
  assert.ok(auto.today > 0.4 && auto.today < 1, String(auto.today));
  assert.equal(auto.todayEst, false);
  const [gone, goneHtml] = await shown({}, "unavailable", { entity: "sensor.fryer_power", energy: "sensor.fryer_energy_today" });
  assert.ok(gone.today > 0.4);
  assert.equal(gone.todayEst, false);
  for (const html of [autoHtml, goneHtml]) assert.doesNotMatch(html, /≈/);

  // true: its value, a real 0 included.
  for (const energy of [undefined, "sensor.washer_energy"]) {
    const [m, html] = await shown({ energy_daily: true, energy }, "3.5");
    assert.deepEqual([m.today, m.todayEst], [3.5, false]);
    assert.doesNotMatch(html, /≈/);
  }
  const [zero, zeroHtml] = await shown({ energy_daily: true }, "0");
  assert.deepEqual([zero.today, zero.todayEst], [0, false]);
  assert.match(zeroHtml, /<span class="xv">0\.00<small>kWh/);
  assert.match(zeroHtml, /€0\.00/);

  // true with no value: the power's count, marked with its cost.
  for (const state of ["unavailable", "unknown", "", null]) {
    const [m, html] = await shown({ energy_daily: true, energy: "sensor.washer_energy" }, state);
    assert.deepEqual([m.today, m.todayEst], [auto.today, true], String(state));
    assert.ok(html.includes(`<span class="xv">${EST}0.`), String(state));
    assert.ok(html.includes(`<span class="xv">${EST}€0.`), String(state));
  }
  // Nothing read today: no energy, never 0.
  for (const history of [[], [[-1440, "unavailable"]]]) {
    const [m, html] = await shown({ energy_daily: true }, "unavailable", { history });
    assert.deepEqual([m.today, m.todayEst, m.cost], [null, false, null]);
    assert.doesNotMatch(html, /≈/);
  }

  // An outbuilding's week counts it: marked too.
  const shed = makeHass({ history: HISTORY, stats: { "sensor.washer_energy": [{ change: 5 }] } });
  shed.states["sensor.washer_energy"].state = "unavailable";
  const week = make("power-device-card", { entity: "sensor.washer_power", kind: "outbuilding", energy_daily: true }, shed);
  await settle();
  assert.ok(week.shadowRoot.innerHTML.includes(`<span class="xv">${EST}5.`));

  // false: a sensor named "today" is not read.
  const [no, noHtml] = await shown({ energy_daily: false }, "0.42", { entity: "sensor.fryer_power", energy: "sensor.fryer_energy_today" });
  assert.equal(no.today, gone.today);
  assert.equal(no.todayEst, false);
  assert.doesNotMatch(noHtml, /≈/);
});

test("energy_daily: the mini card marks an estimated energy, with and without its banner (#86)", async (t) => {
  pinAfternoon(t);
  for (const config of [{}, { show_controls: false }, { illustration: false }]) {
    const hass = makeHass({ history: HISTORY });
    const card = make("power-device-mini-card", { ...FRYER, energy_daily: true, ...config }, hass);
    await settle();
    assert.match(card.shadowRoot.innerHTML, /Today 0\.42 kWh/);
    assert.doesNotMatch(card.shadowRoot.innerHTML, /≈/);
    card.hass = { ...hass, states: { ...hass.states, "sensor.fryer_energy_today": { ...hass.states["sensor.fryer_energy_today"], state: "unavailable" } } };
    assert.ok(card.shadowRoot.innerHTML.includes(`Today ${EST}0.`), JSON.stringify(config));
  }
  const fr = make("power-device-mini-card", { ...FRYER, energy_daily: true, energy: "sensor.none", language: "fr" }, makeHass({ history: HISTORY }));
  await settle();
  assert.match(fr.shadowRoot.innerHTML, /aria-label="estimé"/);
});

test("energy_daily in the editors: automatic while unset, written as a boolean", () => {
  for (const tag of ["power-device-card", "power-device-mini-card"]) {
    const ed = new (pd.customElements.get(`${tag}-editor`))();
    ed.appendChild = () => {};
    ed.setConfig({ type: `custom:${tag}`, ...FRYER });
    ed.hass = makeHass();
    let out;
    ed.dispatchEvent = (e) => (out = json(e.detail.config));
    const pick = (energy_daily) => {
      ed._form.listeners["value-changed"]({ detail: { value: { ...ed._form.data, energy_daily } } });
      return out.energy_daily;
    };
    assert.equal(ed._form.data.energy_daily, "auto");
    assert.equal(pick("true"), true);
    assert.equal(pick("false"), false);
    assert.equal(pick("auto"), undefined);
    assert.ok(!("energy_daily" in out));
    for (const v of [true, false]) {
      ed.setConfig({ type: `custom:${tag}`, ...FRYER, energy_daily: v });
      assert.equal(ed._form.data.energy_daily, String(v));
      assert.equal(pick(ed._form.data.energy_daily), v, "kept when another option changes");
    }
  }
});

test("editors: defaults stay out of the YAML, every field has a label", () => {
  const flat = (schema) => schema.flatMap((f) => (f.schema ? flat(f.schema) : [f]));
  for (const tag of ["power-device-card", "power-device-mini-card"]) {
    const ed = new (pd.customElements.get(`${tag}-editor`))();
    ed.appendChild = () => {};
    ed.setConfig({ type: `custom:${tag}`, ...FRYER });
    ed.hass = makeHass();
    const names = flat(ed._form.schema).map((f) => f.name);
    for (const n of ["entity", "kind", "model", "image", "switch", "energy", "threshold", "standby", "price", "price_entity", "temperature", "freezer_temperature", "max_temp", "door", "show_graph", "illustration_theme", "language"]) assert.ok(names.includes(n), `${tag}: ${n}`);
    for (const f of flat(ed._form.schema)) {
      assert.notEqual(ed._form.computeLabel(f), `ed_${f.name}`, `${tag}: no label for ${f.name}`);
      const helper = ed._form.computeHelper(f);
      if (helper !== undefined) assert.notEqual(helper, `ed_${f.name}_helper`, `${tag}: no helper for ${f.name}`);
    }
    let out;
    ed.dispatchEvent = (e) => (out = e.detail.config);
    ed._form.listeners["value-changed"]({ detail: { value: { type: `custom:${tag}`, ...FRYER, threshold: 10, kind: "auto", show_graph: true } } });
    assert.deepEqual(json(out), { type: `custom:${tag}`, ...FRYER });
  }
});

test("editor: once its language's translations are in, the same config redraws a translated form", () => {
  // As the split bundle does: the table's language is empty until its file is in, then filled in place and the
  // editor given the same config again.
  const tables = [pd.RC_I18N.fr, pd.PD_I18N.fr];
  const saved = tables.map((t) => ({ ...t }));
  for (const t of tables) for (const k of Object.keys(t)) delete t[k];
  try {
    const ed = new (pd.customElements.get("power-device-card-editor"))();
    ed.appendChild = () => {};
    const config = { type: "custom:power-device-card", ...FRYER, language: "fr" };
    ed.setConfig(config);
    ed.hass = makeHass();
    const before = ed._form.schema;
    const field = { name: "image" };
    assert.equal(ed._form.computeLabel(field), "Picture");
    for (const [i, t] of tables.entries()) Object.assign(t, saved[i]);
    ed.setConfig(config);
    assert.notEqual(ed._form.schema, before, "the schema is set again");
    assert.equal(ed._form.computeLabel(field), "Image");
    assert.match(ed._form.computeHelper(field), /grande valeur/);
    const kept = ed._form.schema;
    ed.hass = ed._hass;
    ed.setConfig(config);
    assert.equal(ed._form.schema, kept, "and kept while nothing changes");
  } finally {
    for (const [i, t] of tables.entries()) Object.assign(t, saved[i]);
  }
});

test("models: from the option, else from the name, else the kind's first", () => {
  assert.equal(pd.pdModelOf("fridge", "american", "Frigo"), "american");
  assert.equal(pd.pdModelOf("fridge", "auto", "Frigo combiné"), "combi");
  assert.equal(pd.pdModelOf("fridge", undefined, "Fridge-freezer"), "combi");
  assert.equal(pd.pdModelOf("fridge", undefined, "Frigo américain"), "american");
  assert.equal(pd.pdModelOf("fridge", undefined, "French door fridge"), "multi_door");
  assert.equal(pd.pdModelOf("fridge", undefined, "Frigo cuisine"), "single");
  assert.equal(pd.pdModelOf("fridge", undefined, "Frigo cave"), "single", "a fridge in the cellar is no wine cooler");
  assert.equal(pd.pdModelOf("fridge", "wine", "Frigo"), "wine");
  assert.equal(pd.pdModelOf("freezer", undefined, "Congélateur coffre"), "chest");
  assert.equal(pd.pdModelOf("freezer", undefined, "Congélateur cellier"), "drawers");
  assert.equal(pd.pdModelOf("coffee", undefined, "Cafetière filtre"), "filter");
  assert.equal(pd.pdModelOf("coffee", undefined, "Coffee maker"), "espresso");
  assert.equal(pd.pdModelOf("fridge", "chest", "Frigo"), "single", "a model of another kind is ignored");
  assert.equal(pd.pdModelOf("radiator", undefined, "Radiateur salon"), "column");
  assert.equal(pd.pdModelOf("radiator", undefined, "Radiateur bain d'huile"), "oil");
  assert.equal(pd.pdModelOf("radiator", undefined, "Sèche-serviettes"), "towel");
  assert.equal(pd.pdModelOf("radiator", undefined, "Radiateur école"), "column", "no oil in a name holding \"ol\"");
  assert.equal(pd.pdModelOf("washer", "combi", "Lave-linge"), null);
  for (const m of Object.values(pd.PD_MODELS).flatMap((l) => l.map(([k]) => k))) assert.ok(pd.PD_I18N.en[`m_${m}`], `m_${m}`);
});

// A fridge's compressor: 15 min on, 25 min off, all day.
const COMPRESSOR = (on) => {
  const rows = [];
  for (let t = -1440; t < -40; t += 40) rows.push([t, 85], [t + 15, 1.2]);
  rows.push(...(on ? [[-6, 88]] : [[-45, 86], [-30, 1.1]]));
  return rows;
};
const FRIDGE = { ...FRYER, kind: "fridge", temperature: "sensor.fridge_temp" };
const fridgeHass = (opts = {}, extra = {}) => {
  const h = makeHass({ watts: opts.watts ?? "88", history: COMPRESSOR(opts.on ?? true), ...opts.hass });
  h.states = {
    ...h.states,
    "sensor.fridge_temp": st("sensor.fridge_temp", opts.temp ?? "4", { device_class: "temperature", unit_of_measurement: "°C" }),
    "sensor.freezer_temp": st("sensor.freezer_temp", opts.temp2 ?? "-18", { device_class: "temperature", unit_of_measurement: "°C" }),
    "binary_sensor.fridge_door": { ...st("binary_sensor.fridge_door", opts.door ?? "off", { device_class: "door" }), last_changed: new Date(Date.now() - 45000).toISOString() },
    ...extra,
  };
  return h;
};

test("fridge: cooling or resting, never done; its temperature big; the duty cycle over 24 h", async () => {
  const card = make("power-device-card", { ...FRIDGE, model: "combi", freezer_temperature: "sensor.freezer_temp", price: 0.25 }, fridgeHass());
  await settle();
  card._render();
  const m = card._items;
  assert.equal(m.state, "cooling");
  assert.equal(m.model, "combi");
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /<span class="bpt">Cooling<\/span>/);
  assert.match(html, /<span class="big">4<\/span><span class="u">°C · −18 °C<\/span>|<span class="big">4<\/span><span class="u">°C · -18 °C<\/span>/);
  assert.match(html, /Duty cycle/);
  assert.ok(m.duty > 0.3 && m.duty < 0.45, String(m.duty));
  assert.match(html, /class="lvl-cooling|lvl-cooling/);
  const cool = make("power-device-card", FRIDGE, fridgeHass());
  await settle();
  cool._render();
  assert.match(cool.shadowRoot.innerHTML, /This cycle/, "without a price, the cycle under way is the third tile");
  const rest = make("power-device-card", FRIDGE, fridgeHass({ watts: "1.1", on: false }));
  await settle();
  rest._render();
  assert.equal(rest._items.state, "standby");
  assert.match(rest.shadowRoot.innerHTML, /<span class="bpt">Compressor off<\/span>/);
  assert.match(rest.shadowRoot.innerHTML, /Compressor off for 30 min/);
});

test("fridge alerts: the door, too warm, no power, running non-stop", async () => {
  const door = make("power-device-card", { ...FRIDGE, door: "binary_sensor.fridge_door" }, fridgeHass({ door: "on" }));
  await settle();
  door._render();
  assert.equal(door._items.state, "alert");
  assert.equal(door._items.alert, "door");
  assert.match(door.shadowRoot.innerHTML, /<span class="bpt">Door open<\/span>/);
  assert.match(door.shadowRoot.innerHTML, /Door open for 45 s/);
  assert.match(door.shadowRoot.innerHTML, /#fff6d6/, "the door is drawn open, the inside lit");
  const warm = make("power-device-card", FRIDGE, fridgeHass({ temp: "11" }));
  assert.equal(warm._items.alert, "warm");
  assert.match(warm.shadowRoot.innerHTML, /Above 8 °C/);
  const freezer = make("power-device-card", { ...FRIDGE, kind: "freezer", max_temp: -15 }, fridgeHass({ temp: "-14" }));
  assert.equal(freezer._items.alert, "warm", "a freezer at −14 above its −15 maximum");
  const cut = make("power-device-card", FRIDGE, fridgeHass({ hass: { sw: "off" } }));
  assert.equal(cut._items.alert, "cut");
  const silent = make("power-device-card", FRIDGE, fridgeHass({ watts: "0", hass: { history: [[-600, 0]] } }));
  await settle();
  assert.equal(silent._items.alert, "cut", "no compressor cycle for hours");
  // Drawing its standby power (1.1 W, over the 1 W `standby`): powered, only idle in a cool cellar (#54).
  const idle = make("power-device-card", { ...FRIDGE, model: "wine" }, fridgeHass({ watts: "1.1", hass: { history: [[-600, 1.1]] } }));
  await settle();
  assert.equal(idle._items.alert, null, "standby power drawn: no power cut");
  assert.equal(idle._items.state, "standby");
  const long = make("power-device-card", FRIDGE, fridgeHass({ hass: { history: [[-600, 1], [-150, 95]] } }));
  await settle();
  assert.equal(long._items.alert, "long");
  assert.match(long.shadowRoot.innerHTML, /Running non-stop for 2 h 30/);
});

test("a spare fridge switched off on purpose (`alert_when_off: false`): plainly off, no alert (#39)", async () => {
  const off = make("power-device-card", { ...FRIDGE, alert_when_off: false }, fridgeHass({ temp: "19", hass: { sw: "off" } }));
  await settle();
  off._render();
  assert.equal(off._items.alert, null);
  assert.equal(off._items.state, "idle");
  assert.match(off.shadowRoot.innerHTML, /<span class="bpt">Off<\/span>/);
  // Switched on again, it is a fridge as usual: no compressor cycle for hours is a power cut.
  const silent = make("power-device-card", { ...FRIDGE, alert_when_off: false }, fridgeHass({ watts: "0", hass: { history: [[-600, 0]] } }));
  await settle();
  assert.equal(silent._items.alert, "cut");
  // By default, the plug switched off is still an alert.
  assert.equal(make("power-device-card", FRIDGE, fridgeHass({ hass: { sw: "off" } }))._items.alert, "cut");
});

test("filter coffee maker: brewing, then keeping warm, and when it turns itself off", async () => {
  const brewing = make("power-device-card", { ...FRYER, kind: "coffee", model: "filter" }, makeHass({ watts: "950", history: [[-600, 0], [-6, 950]] }));
  await settle();
  brewing._render();
  assert.equal(brewing._items.phase, "brewing");
  assert.match(brewing.shadowRoot.innerHTML, /<span class="bpt">Brewing<\/span>/);
  assert.match(brewing.shadowRoot.innerHTML, /Brewing for 6 min/);
  assert.match(brewing.shadowRoot.innerHTML, /Turns itself off in 34 min/);
  const warm = make("power-device-card", { ...FRYER, kind: "coffee", model: "filter" }, makeHass({ watts: "70", history: [[-600, 0], [-25, 950], [-15, 70]] }));
  await settle();
  warm._render();
  assert.equal(warm._items.phase, "warm");
  assert.match(warm.shadowRoot.innerHTML, /Keeping warm for 15 min/);
  assert.match(warm.shadowRoot.innerHTML, /fill="#ff6b6b"/, "the plate glows");
});

test("wine cooler: a fridge's model found from the name in every language, its subtitle, icon and drawing", async () => {
  // The model's name in each language is a wine cooler's name: found back as one.
  for (const [lang, t] of Object.entries(pd.PD_I18N)) {
    const name = t.m_wine || pd.PD_I18N.en.m_wine;
    assert.equal(pd.pdKindOf(name), "fridge", `${lang}: ${name}`);
    assert.equal(pd.pdModelOf("fridge", "auto", name), "wine", `${lang}: ${name}`);
  }
  for (const name of ["Wine fridge", "Weinkühlschrank", "Wijnkoelkast", "Vinkøleskab", "Borhűtő", "Hladilnik za vino", "Ψυγείο κρασιών", "Chladnička na víno", "Охладител за вино"])
    assert.equal(pd.pdModelOf(pd.pdKindOf(name), undefined, name), "wine", name);
  const card = make("power-device-card", { ...FRIDGE, model: "wine" }, fridgeHass({ temp: "12" }));
  await settle();
  card._render();
  const m = card._items;
  assert.equal(m.state, "cooling");
  assert.equal(m.model, "wine");
  assert.equal(m.max, 18);
  assert.equal(m.alert, null, "12 °C is right for a wine cooler, too warm for a fridge");
  assert.match(m.sub, /Wine cooler/, "named a wine cooler, not a fridge");
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /icon="mdi:glass-wine"/);
  assert.match(html, /url\(#wl/, "the inside softly lit");
  assert.match(html, /fill="#74c0fc"/, "frost while the compressor runs");
  assert.match(html, />12°</, "its display");
  const off = make("power-device-card", { ...FRIDGE, model: "wine", alert_when_off: false }, fridgeHass({ temp: "12", hass: { sw: "off" } }));
  await settle();
  off._render();
  assert.doesNotMatch(off.shadowRoot.innerHTML, /url\(#wl/, "switched off, dark inside");
  assert.equal(make("power-device-card", { ...FRIDGE, model: "single" }, fridgeHass({ temp: "12" }))._items.alert, "warm", "a fridge at 12 °C is too warm");
});

test("wine cooler alerts: too warm above 18 °C by default, `max_temp` wins; the door drawn open", async () => {
  const warm = make("power-device-card", { ...FRIDGE, model: "wine" }, fridgeHass({ temp: "19" }));
  await settle();
  warm._render();
  assert.equal(warm._items.alert, "warm");
  assert.match(warm.shadowRoot.innerHTML, /Above 18 °C/);
  assert.match(warm.shadowRoot.innerHTML, /fill="#ff8787">19°/, "its display in red");
  const set = make("power-device-card", { ...FRIDGE, model: "wine", max_temp: 14 }, fridgeHass({ temp: "15" }));
  assert.equal(set._items.alert, "warm", "above its own 14 °C maximum");
  assert.equal(make("power-device-card", { ...FRIDGE, model: "wine", max_temp: 20 }, fridgeHass({ temp: "19" }))._items.alert, null);
  const door = make("power-device-card", { ...FRIDGE, model: "wine", door: "binary_sensor.fridge_door" }, fridgeHass({ temp: "12", door: "on" }));
  await settle();
  door._render();
  assert.equal(door._items.alert, "door");
  assert.match(door.shadowRoot.innerHTML, /<span class="bpt">Door open<\/span>/);
  assert.match(door.shadowRoot.innerHTML, /M162 5l16-3v76l-16-3z/, "the glass door swung open");
  const mini = make("power-device-mini-card", { ...FRIDGE, model: "wine", show_controls: false }, fridgeHass({ temp: "12" }));
  await settle();
  mini._render();
  assert.match(mini.shadowRoot.innerHTML, /icon="mdi:glass-wine"/);
  assert.match(mini.shadowRoot.innerHTML, /<span>12 °C<\/span>/);
});

test("mini card of a fridge: its temperature and how long the compressor rests", async () => {
  const card = make("power-device-mini-card", { ...FRIDGE, show_controls: false }, fridgeHass({ watts: "1.1", on: false }));
  await settle();
  card._render();
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /class="lvl-standby bn"/);
  assert.match(html, /<span>4 °C<\/span>/);
  assert.match(html, /Compressor off for 30 min/);
});

// A radiator's thermostat: 20 min heating, 20 min holding, all day.
const THERMOSTAT = (on) => {
  const rows = [];
  for (let t = -1440; t < -40; t += 40) rows.push([t, 1490], [t + 20, 0.4]);
  rows.push(...(on ? [[-9, 1480]] : [[-50, 1490], [-30, 0.4]]));
  return rows;
};
const RADIATOR = { ...FRYER, kind: "radiator" };
const radiatorHass = (opts = {}, extra = {}) => {
  const h = makeHass({ watts: opts.watts ?? "1480", history: THERMOSTAT(opts.on ?? true) });
  h.states = {
    ...h.states,
    "sensor.room_temp": st("sensor.room_temp", opts.temp ?? "19.6", { device_class: "temperature", unit_of_measurement: "°C" }),
    "climate.office": st("climate.office", opts.hvac ?? "heat", { current_temperature: 18.4, temperature: 19, preset_mode: opts.preset ?? "eco" }),
    "select.office_pilot_wire": st("select.office_pilot_wire", opts.order ?? "frost_protection", { options: ["comfort", "eco", "frost_protection", "off"] }),
    "binary_sensor.window": { ...st("binary_sensor.window", opts.window ?? "off", { device_class: "window" }), last_changed: new Date(Date.now() - 120000).toISOString() },
    ...extra,
  };
  return h;
};

test("radiator: heating or at temperature, never done; the room's temperature big, to one decimal", async () => {
  const card = make("power-device-card", { ...RADIATOR, temperature: "sensor.room_temp" }, radiatorHass());
  await settle();
  card._render();
  const m = card._items;
  assert.equal(m.state, "heating");
  assert.equal(m.model, "column");
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /<span class="bpt">Heating<\/span>/);
  assert.match(html, /<span class="big">19\.6<\/span><span class="u">°C<\/span>/);
  assert.match(html, /Heating for 9 min/);
  assert.match(html, /Duty cycle/);
  assert.match(html, /lvl-heating/);
  assert.match(html, /mdi:radiator/);
  const hold = make("power-device-card", { ...RADIATOR, climate: "climate.office" }, radiatorHass({ watts: "0.4", on: false }));
  await settle();
  hold._render();
  assert.equal(hold._items.state, "holding");
  assert.match(hold.shadowRoot.innerHTML, /<span class="bpt">At temperature<\/span>/);
  assert.match(hold.shadowRoot.innerHTML, /At temperature for 30 min/);
  assert.match(hold.shadowRoot.innerHTML, /lvl-holding/);
});

test("radiator: nothing drawn is at temperature only when its thermostat or the room says so (#86)", async () => {
  const shown = async (config, opts = {}, extra = {}) => {
    const card = make("power-device-card", { ...RADIATOR, ...config }, radiatorHass({ watts: "0", on: false, ...opts }, extra));
    await settle();
    card._render();
    return card;
  };
  const words = (card) => card.shadowRoot.innerHTML.match(/<span class="bpt">([^<]*)</)[1];
  const thermostat = (attributes) => ({ "climate.office": st("climate.office", "heat", attributes) });
  const climate = "climate.office";
  const rest = await shown({});
  assert.equal(words(rest), "At rest");
  assert.match(rest.shadowRoot.innerHTML, /Not heating for 30 min/);
  assert.match(rest.shadowRoot.innerHTML, /lvl-idle/);
  assert.equal(words(await shown({ temperature: "sensor.room_temp" })), "At rest", "a room's temperature alone has no target");
  assert.equal(words(await shown({ climate: "select.office_pilot_wire" })), "At rest");
  assert.equal(words(await shown({ climate }, {}, thermostat({ current_temperature: 15, temperature: 19 }))), "At rest");
  assert.equal(words(await shown({ climate }, {}, thermostat({ temperature: 19 }))), "At rest");
  assert.equal(words(await shown({ climate }, {}, thermostat({ current_temperature: 18.4, temperature: 19 }))), "At temperature");
  assert.equal(words(await shown({ climate }, {}, thermostat({ hvac_action: "idle" }))), "At temperature");
  assert.equal(words(await shown({ climate }, { hvac: "off" })), "Off");
  // An old zero: its thermostat may have started again since
  const old = await shown({ climate, power_max_age: 900 });
  old._hass.states[FRYER.entity] = { ...old._hass.states[FRYER.entity], last_updated: new Date(Date.now() - 1200000).toISOString() };
  old._sig = null;
  old._render();
  assert.equal(words(old), "Unknown");
  assert.match(old.shadowRoot.innerHTML, /Last reading 20 min ago/);
});

test("radiator with its thermostat or pilot wire: target, order and its colour; window open; too cold", async () => {
  const eco = make("power-device-card", { ...RADIATOR, climate: "climate.office" }, radiatorHass());
  await settle();
  eco._render();
  assert.equal(eco._items.mode, "eco");
  assert.equal(eco._items.target, 19);
  const html = eco.shadowRoot.innerHTML;
  assert.match(html, /<span class="big">18\.4<\/span><span class="u">°C → 19°<\/span>/);
  assert.match(html, /<span>Eco<\/span>/);
  assert.match(html, /#2e9d5a/, "the eco order glows green");
  assert.doesNotMatch(html, /<stop offset="0" stop-color="#e8590c" stop-opacity=".3"\/>/, "its halo too");
  const off = make("power-device-card", { ...RADIATOR, climate: "climate.office" }, radiatorHass({ hvac: "off", watts: "0", on: false }));
  assert.equal(off._items.mode, "off");
  const pilot = make("power-device-card", { ...RADIATOR, climate: "select.office_pilot_wire" }, radiatorHass());
  assert.equal(pilot._items.mode, "frost");
  const win = make("power-device-card", { ...RADIATOR, window: "binary_sensor.window" }, radiatorHass({ window: "on" }));
  await settle();
  win._render();
  assert.equal(win._items.alert, "window");
  assert.match(win.shadowRoot.innerHTML, /<span class="bpt">Window open<\/span>/);
  assert.match(win.shadowRoot.innerHTML, /Heating with the window open/);
  const shut = make("power-device-card", { ...RADIATOR, window: "binary_sensor.window" }, radiatorHass({ window: "on", watts: "0.4", on: false }));
  assert.equal(shut._items.alert, null, "an open window only matters while it heats");
  const cold = make("power-device-card", { ...RADIATOR, temperature: "sensor.room_temp", min_temp: 12 }, radiatorHass({ temp: "10.5" }));
  assert.equal(cold._items.alert, "cold");
  assert.match(cold.shadowRoot.innerHTML, /Below 12 °C/);
  const half = make("power-device-card", { ...RADIATOR, temperature: "sensor.room_temp", min_temp: 12.5 }, radiatorHass({ temp: "10.5" }));
  assert.match(half.shadowRoot.innerHTML, /Below 12\.5 °C/);
});

test("towel rail: drawn and named as one", async () => {
  const card = make("power-device-card", { ...RADIATOR, model: "towel" }, radiatorHass());
  await settle();
  card._render();
  assert.equal(card._items.model, "towel");
  assert.match(card._items.sub, /Towel rail/);
  assert.match(card.shadowRoot.innerHTML, /#ff922b/, "the towel over its bars");
});

test("radiator mini card: the room's temperature and its target as a chip", async () => {
  const card = make("power-device-mini-card", { ...RADIATOR, climate: "climate.office" }, radiatorHass());
  await settle();
  card._render();
  assert.match(card.shadowRoot.innerHTML, /18\.4 °C → 19°/);
});

test("radiator: a target with no room temperature still shows", async () => {
  const h = radiatorHass({ watts: "980" }, { "climate.office": st("climate.office", "heat", { temperature: 19.5, preset_mode: "comfort" }) });
  const card = make("power-device-card", { ...RADIATOR, climate: "climate.office" }, h);
  await settle();
  card._render();
  assert.equal(card._items.temp, null);
  assert.match(card.shadowRoot.innerHTML, /<span>Comfort · 19\.5°<\/span>/);
  const mini = make("power-device-mini-card", { ...RADIATOR, climate: "climate.office" }, h);
  await settle();
  mini._render();
  assert.match(mini.shadowRoot.innerHTML, /→ 19\.5°/);
});

test("outbuildings: found from the name, their models, no cycle chips", () => {
  const cases = { "Local Julie": "outbuilding", "Abri de jardin": "outbuilding", Atelier: "outbuilding", Dépendance: "outbuilding", "Pool house": "outbuilding", Gartenhaus: "outbuilding", "Studio monitor": "monitor", "Garage freezer": "freezer" };
  for (const [name, kind] of Object.entries(cases)) assert.equal(pd.pdKindOf(name), kind, name);
  const models = { "Abri de jardin": "shed", "Local Julie": "shed", Atelier: "workshop", "Garage": "workshop", Dépendance: "studio", "Guest studio": "studio", "Pool house": "pool_house", "Pool-house piscine": "pool_house" };
  for (const [name, model] of Object.entries(models)) assert.equal(pd.pdModelOf("outbuilding", "auto", name), model, name);
});

const SHED = { ...FRYER, kind: "outbuilding", price: 0.25 };
const shedHass = (states = {}, opts = {}) => {
  const h = makeHass({ history: HISTORY, ...opts });
  return { ...h, states: { ...h.states, ...states } };
};
const open = (id) => st(id, "on", { device_class: "door" });

test("outbuilding: in use, its tiles (today, cost, the last 7 days), its temperature as a chip", async () => {
  const hass = shedHass({ "sensor.shed_temp": st("sensor.shed_temp", "12.4", { device_class: "temperature", unit_of_measurement: "°C" }) }, { stats: { "sensor.fryer_power": [{ mean: 50 }, { mean: 100 }] } });
  const card = make("power-device-card", { ...SHED, temperature: "sensor.shed_temp" }, hass);
  await settle();
  const m = card._items;
  assert.equal(m.kind, "outbuilding");
  assert.equal(m.model, "shed");
  assert.equal(m.state, "running");
  assert.equal(m.week, 0.42 + 3.6, "six days of statistics (mean W × 24 h) plus today");
  const stat = hass.ws.find((w) => w.type === "recorder/statistics_during_period");
  assert.equal(stat.period, "day");
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /class="banner r-garden"/);
  assert.match(html, /<span class="bpt">In use<\/span>/);
  assert.match(html, /In use for 18 min/);
  assert.match(html, /<span class="big">1\.2<\/span><span class="u">kW<\/span>/, "the power stays the big reading");
  assert.match(html, /Last 7 days/);
  assert.match(html, /4\.02<small>kWh/);
  assert.match(card._chips(m), /12\.4 °C/);
  assert.doesNotMatch(card._chips(m), /cycle/, "a building has no cycles");
});

test("outbuilding: nothing on, never done; an icon by model", async () => {
  const hass = makeHass({ watts: "0", history: [[-1440, 0.2], [-300, 900], [-40, 0]] });
  const card = make("power-device-card", { ...SHED, model: "workshop" }, hass);
  await settle();
  const m = card._items;
  assert.equal(m.state, "idle");
  assert.equal(card._label(m), "Nothing on");
  assert.equal(card._line(m), "Nothing on for 40 min");
  assert.equal(card._icon(m), "mdi:garage-variant");
});

test("outbuilding alerts: the door, the window, frost, a power cut, on during the quiet hours", async () => {
  const alert = async (config, states = {}, opts = {}) => {
    const card = make("power-device-card", { ...SHED, ...config }, shedHass(states, opts));
    await settle();
    return card;
  };
  let card = await alert({ door: "binary_sensor.shed_door" }, { "binary_sensor.shed_door": open("binary_sensor.shed_door") });
  assert.equal(card._items.alert, "door");
  assert.match(card.shadowRoot.innerHTML, /<span class="bpt">Door open<\/span>/);
  card = await alert({ window: "binary_sensor.shed_window" }, { "binary_sensor.shed_window": open("binary_sensor.shed_window") });
  assert.equal(card._items.alert, "window");
  assert.match(card._line(card._items), /^Window open for /);
  card = await alert({ temperature: "sensor.t" }, { "sensor.t": st("sensor.t", "1.5", { unit_of_measurement: "°C" }) });
  assert.equal(card._items.alert, "frost");
  assert.equal(card._line(card._items), "Below 3 °C");
  card = await alert({ temperature: "sensor.t", min_temp: 0 }, { "sensor.t": st("sensor.t", "1.5", { unit_of_measurement: "°C" }) });
  assert.equal(card._items.alert, null, "min_temp moves the frost line");
  card = await alert({ always_on: true }, {}, { watts: "0", history: [[-1440, 6], [-20, 0]] });
  assert.equal(card._items.alert, "cut");
  assert.equal(card._line(card._items), "No power for 20 min");
  card = await alert({}, {}, { watts: "0", history: [[-1440, 6], [-20, 0]] });
  assert.equal(card._items.alert, null, "without always_on, nothing drawn is just nothing on");
  const hour = new Date().getHours();
  card = await alert({ quiet_hours: `${hour}:00-${(hour + 1) % 24}:00` });
  assert.equal(card._items.alert, "night");
  assert.equal(card._label(card._items), "On at night");
});

test("quiet hours: within a day or across midnight", () => {
  const at = (h, m = 0) => new Date(2026, 10, 21, h, m).getTime();
  assert.equal(pd.pdQuiet("23:00-06:00", at(23, 30)), true);
  assert.equal(pd.pdQuiet("23:00-06:00", at(5, 59)), true);
  assert.equal(pd.pdQuiet("23:00-06:00", at(6, 0)), false);
  assert.equal(pd.pdQuiet("9-17", at(12)), true);
  assert.equal(pd.pdQuiet("9-17", at(18)), false);
  assert.equal(pd.pdQuiet("tonight", at(23)), false);
});

test("cost: each step priced at the price in force (a tariff that changes during the day)", async () => {
  // 1 kW for two hours: one at 0.10, one at 0.30.
  const h = 3600000;
  const priced = pd.pdCostOf([{ t: 0, w: 1000 }], [{ t: 0, w: 0.1 }, { t: h, w: 0.3 }], 0, 2 * h);
  assert.equal(priced.kwh, 2);
  assert.ok(Math.abs(priced.cost - 0.4) < 1e-9);
  // Before the first price: that first price.
  assert.ok(Math.abs(pd.pdCostOf([{ t: 0, w: 1000 }], [{ t: h, w: 0.2 }], 0, 2 * h).cost - 0.4) < 1e-9);
  // In the card: today at the history's 0.10 (the sensor says 0.25 only now), on the daily sensor's 0.42 kWh.
  const card = make("power-device-card", { ...FRYER, price_entity: "sensor.price" }, makeHass({ history: HISTORY, prices: [[-1440, 0.1]] }));
  await settle();
  assert.equal(card._items.cost, "€0.04");
});

test("timer: its countdown around the power button, the line, and the popup's services", async () => {
  const timer = (state, attrs) => st("timer.fryer", state, { duration: "1:00:00", friendly_name: "Fryer timer", ...attrs });
  const h = makeHass({ history: HISTORY });
  h.states["timer.fryer"] = timer("active", { finishes_at: new Date(Date.now() + 23 * 60000 - 5000).toISOString(), remaining: "1:00:00" });
  const card = make("power-device-card", { ...FRYER, timer: "timer.fryer" }, h);
  await settle();
  card._render();
  const tm = card._items.timer;
  assert.deepEqual([tm.state, tm.total, Math.ceil(tm.left / 60000)], ["active", 3600000, 23]);
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /Turns off in 23 min/);
  assert.match(html, /class="pwr t-active"/);
  assert.match(html, /class="tring"/);
  assert.doesNotMatch(html, /class="tpop"/, "the popup opens on demand");
  card._tmOpen = true;
  card._sig = null;
  card._render();
  assert.match(card.shadowRoot.innerHTML, /class="tpop"/);
  assert.match(card.shadowRoot.innerHTML, /data-k="tm-p15" data-m="15">15 min/);
  // + within the duration changes the timer, past it restarts it; − changes it; a preset starts it, closing the popup.
  card._tmDo("more");
  card._items.timer = { ...card._items.timer, left: 50 * 60000 };
  card._tmDo("more");
  card._items.timer = tm;
  card._tmDo("less");
  card._tmDo("pause");
  card._tmDo("p", 30);
  assert.deepEqual(json(h.calls.slice(-5)), [
    ["timer", "change", { entity_id: "timer.fryer", duration: "00:15:00" }],
    ["timer", "start", { entity_id: "timer.fryer", duration: "01:05:00" }],
    ["timer", "change", { entity_id: "timer.fryer", duration: "-00:15:00" }],
    ["timer", "pause", { entity_id: "timer.fryer" }],
    ["timer", "start", { entity_id: "timer.fryer", duration: "00:30:00" }],
  ]);
  assert.equal(card._tmOpen, false);
  // Paused: the time left; idle: no ring, the hourglass stays to start it.
  h.states["timer.fryer"] = timer("paused", { remaining: "0:12:00" });
  card.hass = { ...h };
  assert.match(card.shadowRoot.innerHTML, /Timer paused · 12 min left/);
  h.states["timer.fryer"] = timer("idle", {});
  card.hass = { ...h };
  assert.doesNotMatch(card.shadowRoot.innerHTML, /class="tring"/);
  assert.match(card.shadowRoot.innerHTML, /class="tmb" data-k="tm-open"/);
  // Off the page, the popup closes.
  card._tmOpen = true;
  card.disconnectedCallback();
  assert.equal(card._tmOpen, false);
});

test("Christmas tree: found from the name; its season around today, across the new year", () => {
  for (const name of ["Christmas tree", "Sapin de Noël", "Weihnachtsbaum", "Kerstboom", "Choinka", "Ёлка", "Albero di Natale"]) assert.equal(pd.pdKindOf(name), "tree", name);
  const at = (iso) => new Date(iso).getTime();
  const s = pd.pdSeason("12-01/01-06", at("2026-12-12T19:00:00"));
  assert.equal(s.days.length, 37);
  assert.equal(s.from, at("2026-12-01T00:00:00"));
  assert.equal(s.to, at("2027-01-06T00:00:00"));
  assert.equal(pd.pdSeason("12-01/01-06", at("2027-01-03T10:00:00")).from, at("2026-12-01T00:00:00"), "in January: the season that began in December");
  assert.equal(pd.pdSeason("12-01/01-06", at("2026-11-17T10:00:00")), null, "outside it: none");
  assert.equal(pd.pdSeason("nonsense", at("2026-12-12T10:00:00")), null);
  // Hourly means: an hour counts by its share of the brightest one.
  const day = at("2026-12-02T00:00:00");
  const rows = [17, 18, 19, 20].map((h, i) => ({ start: day + h * 3600000, mean: i === 3 ? 24 : 48 })).concat([{ start: new Date(day + 3 * 3600000).toISOString(), mean: 0 }]);
  const d = pd.pdSeasonDays(rows, 3).get(day);
  assert.equal(d.hours, 3.5);
  assert.equal(Math.round(d.kwh * 1000), 168);
});

test("Christmas tree: lit or off (no cycles), lit today, 3 W by default, its season's calendar", async () => {
  const pad = (n) => String(n).padStart(2, "0");
  const md = (t) => `${pad(new Date(t).getMonth() + 1)}-${pad(new Date(t).getDate())}`;
  const midnight = new Date().setHours(0, 0, 0, 0);
  const yesterday = new Date(midnight - 12 * 3600000).setHours(0, 0, 0, 0);
  const season = `${md(midnight - 36 * 3600000)}/${md(midnight + 5 * 86400000)}`;
  const stats = { "sensor.fryer_power": [17, 18, 19].map((h) => ({ start: yesterday + h * 3600000, mean: 48 })) };
  const hass = makeHass({ watts: "4.5", history: [[-1440, 0], [-30, 4.5]], stats });
  const card = make("power-device-card", { ...FRYER, kind: "tree", season, price: 0.25 }, hass);
  await settle();
  const m = card._items;
  assert.equal(m.state, "running", "4.5 W: lit at the tree's 3 W default");
  assert.equal(card._label(m), "Lit");
  assert.equal(card._line(m), "Lit for 30 min");
  assert.equal(card._icon(m), "mdi:pine-tree");
  assert.equal(card._chips(m), "", "no cycle chips");
  assert.deepEqual(json(card._tileList(m).map((t) => t[1])), ["t_lit_today", "t_today", "t_cost"]);
  const stat = hass.ws.find((w) => w.type === "recorder/statistics_during_period");
  assert.equal(stat.period, "hour");
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /class="banner r-living"/);
  assert.match(html, /class="cal"/);
  assert.match(html, /class="cd lit td"/, "today lit and ringed");
  assert.match(html, /class="cd lit" style="--p:\d+%" title="[^"]+· 3 h 00"/, "yesterday's three hours");
  assert.match(html, /class="cd fu/, "the days to come");
  assert.match(html, /0\.56 kWh · €0\.14/, "yesterday's 0.144 kWh and today's 0.42 kWh, at 0.25");
  // A threshold of its own wins; outside the season, no calendar.
  const off = make("power-device-card", { ...FRYER, kind: "tree", threshold: 10, season: `${md(midnight + 10 * 86400000)}/${md(midnight + 12 * 86400000)}` }, makeHass({ watts: "4.5", history: [[-1440, 0], [-30, 4.5]] }));
  await settle();
  assert.equal(off._items.state, "idle");
  assert.equal(off._label(off._items), "Plug on");
  assert.doesNotMatch(off.shadowRoot.innerHTML, /class="cal"/);
});

test("a fan: on or off, never done, how long it stayed on today, its speed from its power; a portable AC", async (t) => {
  // This morning's hour on is 5 h before now: pin the clock in the afternoon.
  const afternoon = new Date().setHours(14, 0, 0, 0);
  const realNow = Date.now;
  const realPdNow = pd.Date.now;
  Date.now = () => afternoon;
  pd.Date.now = () => afternoon;
  t.after(() => {
    Date.now = realNow;
    pd.Date.now = realPdNow;
  });
  const shown = async (watts, history, config = {}) => {
    const card = make("power-device-card", { ...FRYER, title: "Ventilateur", animations: false, price: 0.25, ...config }, makeHass({ watts, history }));
    await settle();
    return card;
  };
  // On for 40 minutes at its top speed (45 W, after an hour at 25 W this morning).
  const on = await shown("45", [[-1440, 0], [-300, 25], [-240, 0.4], [-40, 45]]);
  let m = on._items;
  assert.equal(m.kind, "fan");
  assert.equal(m.model, "fan");
  assert.equal(m.state, "running");
  assert.equal(on._label(m), "On");
  assert.equal(on._line(m), "On for 40 min");
  assert.equal(on._icon(m), "mdi:fan");
  assert.equal(m.speed, 3);
  assert.deepEqual(json(on._tileList(m).map((t) => t[1])), ["t_today", "t_cost", "t_peak"]);
  assert.match(on._chips(m), /1 h 40 on today/);
  assert.doesNotMatch(on._chips(m), /cycle/i, "no cycles");
  const html = on.shadowRoot.innerHTML;
  assert.match(html, /class="banner r-living"/);
  // Its slowest speed: the blades turn slower.
  assert.equal((await shown("20", [[-1440, 0], [-300, 45], [-240, 0.4], [-40, 20]]))._items.speed, 1);
  // Turned off five minutes ago: off, not done.
  const off = await shown("0", [[-1440, 0], [-60, 40], [-5, 0]]);
  m = off._items;
  assert.equal(m.state, "idle");
  assert.equal(off._label(m), "Plug on");
  assert.equal(m.speed, 0);
  // A portable air conditioner, by its name or its model: its icon and its window.
  const ac = await shown("850", [[-1440, 0], [-20, 850]], { title: "Clim mobile" });
  assert.equal(ac._items.model, "ac");
  assert.equal(ac._icon(ac._items), "mdi:air-conditioner");
  assert.match(ac.shadowRoot.innerHTML, />18°</, "its display while it cools");
  assert.equal((await shown("850", [[-1440, 0], [-20, 850]], { model: "ac" }))._items.model, "ac");
});

test("a fan's speed from its power against the day's peak", () => {
  assert.equal(pd.pdSpeed(45, 45), 3);
  assert.equal(pd.pdSpeed(32, 45), 2);
  assert.equal(pd.pdSpeed(20, 45), 1);
  assert.equal(pd.pdSpeed(20, 0), 3, "no peak known: its top speed");
});

test("a microwave (#42): in the kitchen, its countdown while it runs, its clock alone on standby, dark when off", async () => {
  const shown = async (watts) => {
    const card = make("power-device-card", { ...FRYER, title: "Micro-ondes", animations: false }, makeHass({ watts }));
    await settle();
    return card;
  };
  const running = await shown("1100");
  assert.equal(running._items.kind, "microwave");
  let html = running.shadowRoot.innerHTML;
  assert.match(html, /class="banner r-kitchen"/);
  assert.match(html, />0:45</);
  assert.doesNotMatch(html, /fill="#34d399"/, "no clock while it runs");
  html = (await shown("2")).shadowRoot.innerHTML;
  assert.match(html, /<span class="bpt">Standby<\/span>/);
  assert.match(html, new RegExp(`>${pd.pdClock("en")}<`), "the display shows the time now");
  assert.doesNotMatch(html, />0:45</);
  html = (await shown("0")).shadowRoot.innerHTML;
  assert.doesNotMatch(html, /fill="#34d399"|fill="#ffb347"/, "a dark display when off");
});

test("the microwave's clock: 24 hours in French, 12 hours without AM/PM in English", () => {
  const t = new Date(2026, 11, 5, 14, 5).getTime();
  assert.equal(pd.pdClock("fr", t), "14:05");
  assert.equal(pd.pdClock("en-US", t), "2:05");
  assert.equal(pd.pdClock("en-US", new Date(2026, 11, 5, 0, 30).getTime()), "12:30");
  assert.equal(pd.pdClock("de", new Date(2026, 11, 5, 7, 9).getTime()), "07:09");
});

// A water heater's day: last night's heat-up 22:30 → 02:05 (off-peak 22:00-06:00), a short top-up at noon, nothing since.
const at = (h, m = 0, d = 0) => new Date(2026, 11, 5 + d, h, m).getTime();

test("off-peak hours: one window or a list, across midnight, their occurrences; an entity's stretches on", () => {
  assert.deepEqual(json(pd.pdOffPeakHours("22:00-06:00")), [{ from: 1320, to: 360 }]);
  assert.deepEqual(json(pd.pdOffPeakHours(["22:30-06:30", "12:30-14:00"])), [{ from: 1350, to: 390 }, { from: 750, to: 840 }]);
  assert.deepEqual(json(pd.pdOffPeakHours("1:30-7:30, 12-14")), [{ from: 90, to: 450 }, { from: 720, to: 840 }]);
  assert.deepEqual(json(pd.pdOffPeakHours("nonsense")), []);
  assert.deepEqual(json(pd.pdOffPeakHours("25:00-06:00")), []);
  // "22h30", "22.30" and an en dash read too; an entity in a list is the entity.
  assert.deepEqual(json(pd.pdOffPeakHours("22h30-6h30")), [{ from: 1350, to: 390 }]);
  assert.deepEqual(json(pd.pdOffPeakHours("22.30-06.30; 12h-14h")), [{ from: 1350, to: 390 }, { from: 720, to: 840 }]);
  assert.deepEqual(json(pd.pdOffPeakHours("22:30–06:30")), [{ from: 1350, to: 390 }]);
  assert.equal(pd.pdOffPeakEntity(["binary_sensor.off_peak"]), "binary_sensor.off_peak");
  assert.equal(pd.pdOffPeakEntity(" schedule.hc "), "schedule.hc");
  assert.equal(pd.pdOffPeakEntity("22:00-06:00"), null);
  assert.deepEqual(json(pd.pdOffPeakHours(["binary_sensor.off_peak"])), []);
  // What does not parse is told.
  assert.deepEqual(json(pd.pdOffPeakBad("22:00-06:00, lunch")), ["lunch"]);
  assert.deepEqual(json(pd.pdOffPeakBad(["22h30-6h30"])), []);
  assert.deepEqual(json(pd.pdOffPeakBad(["binary_sensor.off_peak"])), []);
  // Overlapping windows are one band, drawn once; windows that only touch stay apart.
  const over = pd.pdOffPeak(["22:00-06:00", "05:00-07:00"], at(0), at(23));
  assert.deepEqual(json(over), [{ start: at(22, 0, -1), end: at(7) }, { start: at(22), end: at(6, 0, 1) }]);
  assert.equal(pd.pdOffPeak("00:00-00:00", at(12), at(12, 0, 1)).length, 2, "the whole day, day by day");
  // Across midnight: from yesterday 22:00 to this morning 06:00, and tonight's (begun, not ended); the one that ended
  // before the range is left out.
  const w = pd.pdOffPeak("22:00-06:00", at(7) - 864e5, at(23));
  assert.deepEqual(json(w), [
    { start: at(22, 0, -1), end: at(6) },
    { start: at(22), end: at(6, 0, 1) },
  ]);
  // Two windows, sorted; nothing from a list that does not parse.
  const two = pd.pdOffPeak(["12:30-14:00", "22:00-06:00"], at(0), at(23, 59));
  assert.deepEqual(json(two.map((x) => new Date(x.start).getHours())), [22, 12, 22]);
  assert.deepEqual(json(pd.pdOffPeak("", at(0), at(12))), []);
  // A binary sensor or a schedule: on meaning off-peak, the stretch still on open-ended.
  const rows = [["off", at(20)], ["on", at(22)], ["on", at(23)], ["off", at(6, 0, 1)], ["on", at(12, 30, 1)]].map(([s, t]) => ({ s, lu: t / 1000 }));
  const spans = pd.pdOnSpans(rows);
  assert.equal(spans.length, 2);
  assert.deepEqual([spans[0].start, spans[0].end], [at(22), at(6, 0, 1)]);
  assert.equal(spans[1].end, Infinity);
});

test("a water heater that did not heat during the off-peak hours, and one that did", () => {
  const now = at(7);
  const windows = pd.pdOffPeak("22:00-06:00", now - 2 * 864e5, now);
  const t = 10;
  // Nothing drawn for two days: the last two nights missed, told.
  const cold = [{ t: at(7, 0, -2), w: 0 }, { t: now, w: 0 }];
  const missed = pd.pdMissed(cold, windows, { now, threshold: t });
  assert.equal(missed.length, 2);
  assert.deepEqual([missed[1].start, missed[1].end], [at(22, 0, -1), at(6)]);
  // Heated the night before last, no hot water drawn since: it may skip a night with its tank still hot — not told
  // after one night (29 hours), nor in the evening (one window only); told after the second one.
  const hot = [{ t: at(7, 0, -2), w: 0 }, { t: at(22, 30, -2), w: 2100 }, { t: at(2, 5, -1), w: 0 }, { t: now, w: 0 }];
  assert.deepEqual(json(pd.pdMissed(hot, windows, { now, threshold: t })), []);
  assert.deepEqual(json(pd.pdMissed([...hot.slice(0, -1), { t: at(21), w: 0 }], pd.pdOffPeak("22:00-06:00", at(21) - 2 * 864e5, at(21)), { now: at(21), threshold: t })), []);
  const next = at(7, 0, 1);
  assert.equal(pd.pdMissed([...hot.slice(0, -1), { t: next, w: 0 }], pd.pdOffPeak("22:00-06:00", next - 2 * 864e5, next), { now: next, threshold: t }).length, 2);
  // It heated last night: no alert.
  const warm = [{ t: at(7, 0, -2), w: 0 }, { t: at(22, 30, -1), w: 2100 }, { t: at(2, 5), w: 0 }, { t: now, w: 0 }];
  assert.deepEqual(json(pd.pdMissed(warm, windows, { now, threshold: t })), []);
  // Missed at night, heated since (forced on in the morning): the water is hot, no alert.
  const later = [{ t: at(7, 0, -2), w: 0 }, { t: at(6, 30), w: 2100 }, { t: at(6, 50), w: 0 }, { t: now, w: 0 }];
  assert.deepEqual(json(pd.pdMissed(later, windows, { now, threshold: t })), []);
  // Still told in the evening, until tonight's window closes; not with a history too short to tell.
  const evening = at(21);
  assert.equal(pd.pdMissed([{ t: at(21, 0, -2), w: 0 }, { t: evening, w: 0 }], pd.pdOffPeak("22:00-06:00", evening - 2 * 864e5, evening), { now: evening, threshold: t }).length, 2);
  assert.deepEqual(json(pd.pdMissed([{ t: at(7, 0, -1), w: 0 }, { t: now, w: 0 }], windows, { now, threshold: t })), [], "24 hours of history");
  assert.deepEqual(json(pd.pdMissed([{ t: at(5), w: 0 }, { t: now, w: 0 }], windows, { now, threshold: t })), []);
  assert.deepEqual(json(pd.pdMissed([], windows, { now, threshold: t })), []);
  // Two windows a day: heating at noon only counts too.
  const both = pd.pdOffPeak(["22:00-06:00", "12:30-14:00"], at(15) - 2 * 864e5, at(15));
  const noon = [{ t: at(15, 0, -2), w: 0 }, { t: at(13), w: 1800 }, { t: at(13, 20), w: 0 }, { t: at(15), w: 0 }];
  assert.deepEqual(json(pd.pdMissed(noon, both, { now: at(15), threshold: t })), []);
  assert.equal(pd.pdMissed([{ t: at(15, 0, -2), w: 0 }, { t: at(15), w: 0 }], both, { now: at(15), threshold: t }).length, 4);
  // The plug switched off for most of last night: it could not heat then, not told; off for an hour of it, told;
  // its switch's history unknown, told.
  assert.deepEqual(json(pd.pdMissed(cold, windows, { now, threshold: t, offs: [{ start: at(20, 0, -1), end: Infinity }] })), []);
  assert.equal(pd.pdMissed(cold, windows, { now, threshold: t, offs: [{ start: at(22, 0, -1), end: at(23, 0, -1) }] }).length, 2);
  assert.equal(pd.pdMissed(cold, windows, { now, threshold: t, offs: null }).length, 2, "unknown: not excused");
  // The plug unreachable most of last night (its coordinator down) while its last reading, 0 W, holds: no data, no
  // alert. Unreachable for an hour of it: still told.
  const rows = [[at(7, 0, -2), "0"], [at(21, 0, -1), "unavailable"], [at(5, 30), "0"]].map(([lu, s]) => ({ s, lu: lu / 1000 }));
  const gaps = pd.pdGaps(rows);
  assert.deepEqual(json(gaps), [{ start: at(21, 0, -1), end: at(5, 30) }]);
  assert.deepEqual(json(pd.pdMissed([...pd.pdPoints(rows), { t: now, w: 0 }], windows, { now, threshold: t, gaps })), []);
  assert.equal(pd.pdMissed(cold, windows, { now, threshold: t, gaps: [{ start: at(23, 0, -1), end: at(0) }] }).length, 2);
  assert.deepEqual(json(pd.pdSpans([{ s: "on", lu: at(22, 0, -1) / 1000 }, { s: "off", lu: at(6) / 1000 }], (v) => v === "off")), [{ start: at(6), end: null }]);
});

test("water heater models: vertical by default, horizontal from the option or the name", () => {
  assert.equal(pd.pdModelOf("water_heater", undefined, "Chauffe-eau"), "vertical");
  assert.equal(pd.pdModelOf("water_heater", "horizontal", "Chauffe-eau"), "horizontal");
  assert.equal(pd.pdModelOf("water_heater", undefined, "Cumulus horizontal"), "horizontal");
  assert.equal(pd.pdModelOf("water_heater", "under_sink", "Cumulus"), "vertical", "no under-sink model");
  assert.ok(pd.PD_I18N.en.m_vertical && pd.PD_I18N.en.m_horizontal);
});

// The off-peak window around the real clock: from `a` to `b` minutes from now, as "HH:MM-HH:MM".
const hhmm = (min) => {
  const d = new Date(Date.now() + min * 60000);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};
const WATER = { ...FRYER, title: "Chauffe-eau", animations: false };

test("a water heater (#44): heating in the laundry, at temperature after, never done; its chips", async (t) => {
  // Last night's heat-up is 11 h 40 before now: pin the clock in the afternoon, or "heat-ups today" counts one alone.
  const afternoon = new Date().setHours(14, 0, 0, 0);
  const realNow = Date.now;
  const realPdNow = pd.Date.now;
  Date.now = () => afternoon;
  pd.Date.now = () => afternoon;
  t.after(() => {
    Date.now = realNow;
    pd.Date.now = realPdNow;
  });
  const history = [[-1440, 0], [-1300, 2150], [-1100, 0], [-700, 2100], [-640, 0], [-85, 2140], [-1, 2140]];
  const card = make("power-device-card", WATER, makeHass({ watts: "2140", history }));
  await settle();
  card._sig = null;
  card._render();
  assert.equal(card._items.kind, "water_heater");
  assert.equal(card._items.model, "vertical");
  assert.equal(card._items.state, "heating");
  let html = card.shadowRoot.innerHTML;
  assert.match(html, /class="banner r-laundry"/);
  assert.match(html, /mdi:water-boiler"/);
  assert.match(html, /<span class="bpt">Heating<\/span>/);
  assert.match(html, /Heating for 1 h 2\d/);
  assert.match(html, /heat-ups today/);
  assert.match(html, /Avg heat-up/);
  assert.match(html, /Thermostat cut-off ≈ /, "while it heats, the cut-off due at the average heat-up's length");
  assert.match(html, /stroke="#ff5a1f"/, "the element glows");
  // At temperature: green, its last cut-off.
  const hold = make("power-device-card", WATER, makeHass({ watts: "0", history: history.slice(0, -2).concat([[-30, 2140], [-10, 0]]) }));
  await settle();
  hold._sig = null;
  hold._render();
  assert.equal(hold._items.state, "holding");
  html = hold.shadowRoot.innerHTML;
  assert.match(html, /<span class="bpt">At temperature<\/span>/);
  assert.match(html, /At temperature for 10 min/);
  assert.match(html, /Thermostat cut off at /);
  assert.match(html, /fill="#2e9d5a"/, "a green indicator");
  // The horizontal model.
  const flat = make("power-device-card", { ...WATER, model: "horizontal" }, makeHass({ watts: "2140", history }));
  await settle();
  assert.match(flat.shadowRoot.innerHTML, /M114 22V12h6/);
});

test("a water heater's off-peak bands, and its alert when it did not heat during them", async () => {
  // A window that closed an hour ago, eight hours long, with nothing drawn all day.
  const offPeak = `${hhmm(-540)}-${hhmm(-60)}`;
  const card = make("power-device-card", { ...WATER, off_peak: offPeak }, makeHass({ watts: "0", history: [[-2880, 0]] }));
  await settle();
  card._sig = null;
  card._render();
  assert.equal(card._items.state, "alert");
  assert.equal(card._items.alert, "no_heat");
  let html = card.shadowRoot.innerHTML;
  assert.match(html, /<span class="bpt">Didn(&#39;|')t heat during off-peak hours<\/span>/);
  assert.match(html, /No heat-up between .+ and /);
  assert.match(html, /mdi:water-boiler-alert/);
  assert.match(html, /class="miss"/, "the missed window in red on the curve");
  assert.match(html, /Off-peak \d{1,2}:\d\d(?: [AP]M)?–\d{1,2}:\d\d/);
  assert.match(html, /fill="#e03131"/, "the red badge");
  // It heated in the window: blue bands, no alert.
  const ok = make("power-device-card", { ...WATER, off_peak: [offPeak] }, makeHass({ watts: "0", history: [[-1440, 0], [-400, 2100], [-300, 0]] }));
  await settle();
  ok._sig = null;
  ok._render();
  assert.equal(ok._items.state, "holding");
  html = ok.shadowRoot.innerHTML;
  assert.match(html, /class="hc"/);
  assert.doesNotMatch(html, /class="miss"/);
  // Without off_peak, no alert; its plug switched off all through the window (on purpose), none either.
  const none = make("power-device-card", WATER, makeHass({ watts: "0", history: [[-2880, 0]] }));
  await settle();
  none._sig = null;
  none._render();
  assert.notEqual(none._items.state, "alert");
  const off = make("power-device-card", { ...WATER, off_peak: offPeak }, makeHass({ watts: "0", sw: "off", history: [[-2880, 0]], histories: { "switch.fryer": [[-2880, "off"]] } }));
  await settle();
  off._sig = null;
  off._render();
  assert.equal(off._items.state, "idle");
  assert.ok(off._hass.ws.some((w) => w.type === "history/history_during_period" && w.entity_ids.join() === "sensor.fryer_power,switch.fryer"), "the switch's history in the power's request");
  // Its plug used as the off-peak contactor (an automation switches it on for the off-peak hours, off after): off now,
  // but on all night and it did not heat — told.
  const contactor = { "switch.fryer": [[-2880, "off"], [-1981, "on"], [-1500, "off"], [-541, "on"], [-60, "off"]] };
  const auto = make("power-device-card", { ...WATER, off_peak: offPeak }, makeHass({ watts: "0", sw: "off", history: [[-2880, 0]], histories: contactor }));
  await settle();
  auto._sig = null;
  auto._render();
  assert.equal(auto._items.alert, "no_heat");
  // The switch's history unknown (no answer for it): a plug off now does not hide the alert.
  const unknown = make("power-device-card", { ...WATER, off_peak: offPeak }, makeHass({ watts: "0", sw: "off", history: [[-2880, 0]], histories: { "switch.fryer": [] } }));
  await settle();
  unknown._sig = null;
  unknown._render();
  assert.equal(unknown._items.alert, "no_heat");
  // Heated the night before (25 hours ago) and not since: its tank may still be hot, not told yet.
  const hot = make("power-device-card", { ...WATER, off_peak: offPeak }, makeHass({ watts: "0", history: [[-2880, 0], [-1700, 2100], [-1560, 0]] }));
  await settle();
  hot._sig = null;
  hot._render();
  assert.notEqual(hot._items.state, "alert");
  assert.ok(hot._hass.ws.some((w) => w.type === "history/history_during_period" && Date.now() - Date.parse(w.start_time) >= 71.9 * 3600000), "72 hours of history");
  // `no_heat_alert: false`: never told.
  const quiet = make("power-device-card", { ...WATER, off_peak: offPeak, no_heat_alert: false }, makeHass({ watts: "0", history: [[-2880, 0]] }));
  await settle();
  quiet._sig = null;
  quiet._render();
  assert.notEqual(quiet._items.state, "alert");
  assert.match(quiet.shadowRoot.innerHTML, /class="hc"/, "its bands still drawn");
  // The mini card says it too.
  const mini = make("power-device-mini-card", { ...WATER, off_peak: offPeak }, makeHass({ watts: "0", history: [[-2880, 0]] }));
  await settle();
  mini._sig = null;
  mini._render();
  assert.equal(mini._items.state, "alert");
});

test("a water heater's off-peak hours that do not parse are told on the card, not dropped silently", async () => {
  const card = make("power-device-card", { ...WATER, off_peak: "22h30-6h30, lunch" }, makeHass({ watts: "0", history: [[-2880, 0]] }));
  await settle();
  card._sig = null;
  card._render();
  assert.match(card.shadowRoot.innerHTML, /class="warn" role="note">Off-peak hours not understood: lunch</);
  assert.ok(card._items.offPeak?.length, "the part that parses still counts");
  const ok = make("power-device-card", { ...WATER, off_peak: ["binary_sensor.off_peak"] }, makeHass({ watts: "0", history: [[-2880, 0]] }));
  await settle();
  assert.doesNotMatch(ok.shadowRoot.innerHTML, /class="warn"/);
  assert.ok(ok._hass.ws.some((w) => w.entity_ids.includes("binary_sensor.off_peak")), "an entity in a list is read as the entity");
});

test("a water heater's plug unreachable all night: no data, no alert", async () => {
  const offPeak = `${hhmm(-540)}-${hhmm(-60)}`;
  const card = make("power-device-card", { ...WATER, off_peak: offPeak }, makeHass({ watts: "0", history: [[-2880, 0], [-600, "unavailable"], [-30, 0]] }));
  await settle();
  card._sig = null;
  card._render();
  assert.notEqual(card._items.state, "alert");
});

test("a water heater's heat-up cut by the end of the off-peak hours: neutral, not at temperature", async () => {
  // The off-peak hours ended 30 minutes ago, cutting a heat-up: the tank may be lukewarm.
  const offPeak = `${hhmm(-480)}-${hhmm(-30)}`;
  const card = make("power-device-card", { ...WATER, off_peak: offPeak }, makeHass({ watts: "0", history: [[-2880, 0], [-1900, 2100], [-1800, 0], [-120, 2100], [-30, 0]] }));
  await settle();
  card._sig = null;
  card._render();
  assert.equal(card._items.state, "idle");
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /<span class="bpt">Off-peak ended<\/span>/);
  assert.doesNotMatch(html, /At temperature/);
  assert.doesNotMatch(html, /Thermostat cut off at/);
});

test("a water heater's average heat-up: the full ones alone, the same for its chip and the cut-off due", async () => {
  // Two full heat-ups of an hour, a 5-minute top-up and one cut by the end of the off-peak hours (25 minutes); heating
  // for 20 minutes now.
  const offPeak = `${hhmm(-600)}-${hhmm(-300)}`;
  const history = [[-2880, 0], [-1300, 2100], [-1240, 0], [-700, 2100], [-640, 0], [-400, 2100], [-395, 0], [-325, 2100], [-300, 0], [-20, 2100], [-1, 2100]];
  const card = make("power-device-card", { ...WATER, off_peak: offPeak }, makeHass({ watts: "2100", history }));
  await settle();
  card._sig = null;
  card._render();
  const m = card._items;
  assert.equal(m.state, "heating");
  assert.equal(Math.round(m.heatAvg / 60000), 60);
  assert.equal(Math.round((m.cutoff - m.since) / 60000), 60, "the cut-off due at the same average");
  assert.match(card.shadowRoot.innerHTML, /Avg heat-up 1 h/);
  assert.match(card.shadowRoot.innerHTML, /Thermostat cut-off ≈ /);
  // Switched off by hand after a heat-up: no thermostat cut-off to show.
  const off = make("power-device-card", WATER, makeHass({ watts: "0", sw: "off", history: [[-1440, 0], [-70, 2100], [-10, 0]] }));
  await settle();
  off._sig = null;
  off._render();
  assert.equal(off._items.cutoff, null);
  assert.doesNotMatch(off.shadowRoot.innerHTML, /Thermostat cut/);
});

test("a water heater's off-peak hours from an on/off entity: its history read, drawn as bands, the alert told", async () => {
  // A binary sensor on last night and the night before, from 9 hours to 1 hour ago (and 33 to 25 hours ago).
  const spans = { "binary_sensor.off_peak": [[-2880, "off"], [-1980, "on"], [-1500, "off"], [-540, "on"], [-60, "off"]] };
  const config = { ...WATER, off_peak: "binary_sensor.off_peak" };
  const card = make("power-device-card", config, makeHass({ watts: "0", history: [[-2880, 0]], histories: spans }));
  await settle();
  card._sig = null;
  card._render();
  const ask = card._hass.ws.find((w) => w.entity_ids.includes("binary_sensor.off_peak"));
  assert.equal(ask.type, "history/history_during_period");
  assert.ok(Date.now() - Date.parse(ask.start_time) >= 47.9 * 3600000, "48 hours of its history");
  assert.equal(card._items.offPeak.length, 2);
  assert.equal(card._items.alert, "no_heat");
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /class="miss"/);
  assert.doesNotMatch(html, /Off-peak \d/, "no hours to tell in the legend");
  // It heated last night: blue bands, no alert.
  const ok = make("power-device-card", config, makeHass({ watts: "0", history: [[-2880, 0], [-500, 2100], [-400, 0]], histories: spans }));
  await settle();
  ok._sig = null;
  ok._render();
  assert.notEqual(ok._items.state, "alert");
  assert.match(ok.shadowRoot.innerHTML, /class="hc"/);
});

test("off-peak hours on the days the clocks change: kept as written, the alert still told", (t) => {
  const tz = process.env.TZ;
  process.env.TZ = "Europe/Paris";
  t.after(() => {
    if (tz === undefined) delete process.env.TZ;
    else process.env.TZ = tz;
  });
  const local = (d, h, m = 0) => new Date(2026, 2, d, h, m).getTime();
  // Summer time starts on 29 March 2026 at 02:00: the night is an hour shorter, its hours unchanged.
  const spring = pd.pdOffPeak("22:00-06:00", local(29, 8) - 2 * 864e5, local(29, 8));
  const night = spring.at(-1);
  assert.deepEqual([new Date(night.start).getHours(), new Date(night.end).getHours()], [22, 6]);
  assert.equal((night.end - night.start) / 3600000, 7);
  const early = pd.pdOffPeak("01:00-07:00", local(29, 0), local(29, 12));
  assert.equal((early[0].end - early[0].start) / 3600000, 5);
  assert.equal(pd.pdMissed([{ t: local(27, 8), w: 0 }, { t: local(29, 8), w: 0 }], spring, { now: local(29, 8), threshold: 10 }).length, 2);
  // Winter time on 25 October 2026: an hour longer.
  const autumn = pd.pdOffPeak("22:00-06:00", new Date(2026, 9, 25, 8).getTime() - 864e5, new Date(2026, 9, 25, 8).getTime());
  assert.equal((autumn.at(-1).end - autumn.at(-1).start) / 3600000, 9);
  assert.equal(new Date(autumn.at(-1).end).getHours(), 6);
});

test("water heater names: not a coffee machine's or tea boiler, a heating boiler, a pump, a pool heater; immersion heaters", () => {
  const cases = {
    "Coffee machine boiler": "coffee",
    "Espresso machine boiler": "coffee",
    "Kaffeemaschine Boiler": "coffee",
    "Boiler koffiemachine": "coffee",
    "Hot water kettle": "kettle",
    "Heating boiler": "plug",
    "Central heating boiler": "plug",
    "Oil boiler": "plug",
    "Biomass boiler": "plug",
    "Wood boiler": "plug",
    "Boiler room": "plug",
    "Boiler room light": "plug",
    "Boiler room (light)": "plug",
    "Gas water heater": "plug",
    "Esquentador a gás": "plug",
    "Scaldabagno a gas": "plug",
    "Pool water heater": "plug",
    "Aquarium water heater": "plug",
    "Hot water heater pump": "plug",
    Teeboiler: "plug",
    "Hot water dispenser": "plug",
    "Instant hot water tap": "plug",
    "Quooker boiler": "plug",
    "Immersion heater": "water_heater",
    "Ballon eau chaude": "water_heater",
    "Ballon thermodynamique": "water_heater",
    Untertischspeicher: "water_heater",
    Kleinspeicher: "water_heater",
    "Heat pump water heater": "water_heater",
    "Electric boiler": "water_heater",
    "Bathroom water heater": "water_heater",
    "Chauffe-eau thermodynamique": "water_heater",
    "Water heater element": "water_heater",
    "Oil heater": "radiator",
    "Space heater": "radiator",
  };
  for (const [name, kind] of Object.entries(cases)) assert.equal(pd.pdKindOf(name), kind, name);
});

test("hours: 24:00 as an end only", () => {
  assert.equal(pd.pdHours("24:30-06:00"), null);
  assert.equal(pd.pdHours("24:00-06:00"), null);
  assert.equal(pd.pdHours("22:00-24:30"), null);
  assert.deepEqual(json(pd.pdHours("22:00-24:00")), { from: 1320, to: 1440 });
  assert.equal(pd.pdQuiet("22-24", at(23)), true);
  assert.equal(pd.pdQuiet("24:30-6", at(3)), false);
});

test("a water heater's missed windows: only those the history covers whole, no flicker overnight, whole days too", () => {
  const t = 10;
  // Last heat-up 23:00 → 01:00 three nights ago, nothing since; 72 hours of history at each hour of the night.
  const heatUp = [{ t: at(23, 0, -3), w: 2100 }, { t: at(1, 0, -2), w: 0 }];
  const told = (h) => {
    const now = at(h);
    const pts = [{ t: now - 72 * 3600000, w: 0 }, ...heatUp.filter((p) => p.t > now - 72 * 3600000), { t: now, w: 0 }];
    return pd.pdMissed(pts, pd.pdOffPeak("22:00-06:00", now - 72 * 3600000, now), { now, threshold: t }).length > 0;
  };
  assert.deepEqual([1, 3, 5, 7, 18].map(told), [false, false, false, true, true], "told from the morning after the second night, then for good");
  // Its history starting in the middle of a window (02:00): that window may have heated before, it is not counted.
  const now = at(7, 0, 1);
  const half = [{ t: at(2), w: 0 }, { t: now, w: 0 }];
  const wins = pd.pdOffPeak("22:00-06:00", at(2) - 864e5, now);
  assert.deepEqual(json(pd.pdMissed(half, wins, { now, threshold: t })), [], "one whole window only");
  // Whole-day windows: told after two whole days without a heat-up.
  const day = at(18);
  const flat = [{ t: day - 72 * 3600000, w: 0 }, { t: day, w: 0 }];
  assert.equal(pd.pdMissed(flat, pd.pdOffPeak("00:00-00:00", day - 72 * 3600000, day), { now: day, threshold: t }).length, 2);
});

test("unavailable stretches: no reading carried across, no energy, no cycle", () => {
  const rows = [[at(8), "2000"], [at(9), "unavailable"], [at(17), "0"]].map(([lu, s]) => ({ s, lu: lu / 1000 }));
  const pts = pd.pdPoints(rows, true);
  assert.deepEqual(json(pts.map((p) => !!p.gap)), [false, true, false]);
  assert.equal(pd.pdPoints(rows).length, 2, "without breaks (a price), left out");
  const a = pd.pdAnalyse([...pts, { t: at(18), w: 0 }], { now: at(18), threshold: 10, gap: 3600000 * 10, midnight: at(0) });
  assert.equal(a.cycles.length, 1);
  assert.equal(a.cycles[0].end, at(9), "the cycle ends with the break");
  assert.ok(Math.abs(a.today - 2) < 1e-9, "2 kWh: the hour before it, nothing after");
  // A break between two runs within the cycle gap: two cycles, not one across it.
  const b = pd.pdAnalyse([{ t: at(8), w: 2000 }, { t: at(9), w: 0, gap: true }, { t: at(9, 1), w: 2000 }, { t: at(10), w: 0 }], { now: at(11), threshold: 10, gap: 5 * 60000, midnight: at(0) });
  assert.equal(b.cycles.length, 2);
  // Heat seen only before a break does not count after it.
  assert.equal(pd.pdMissed([{ t: at(0, 0, -3), w: 0 }, { t: at(0, 0, -2), w: 0, gap: true }, { t: at(17), w: 0 }], pd.pdOffPeak("22:00-06:00", at(0, 0, -3), at(18)), { now: at(18), threshold: 10 }).length >= 2, true);
});

test("a water heater's plug unreachable for a day and a half at 2100 W: nothing carried, no heat-up made up", async () => {
  const offPeak = `${hhmm(-540)}-${hhmm(-60)}`;
  const card = make("power-device-card", { ...WATER, off_peak: offPeak }, makeHass({ watts: "0", history: [[-4320, 0], [-3000, 2100], [-2880, "unavailable"], [-120, 0]] }));
  await settle();
  card._sig = null;
  card._render();
  const m = card._items;
  assert.notEqual(m.state, "holding");
  assert.equal(m.heatAvg, null, "no 46-hour heat-up");
  assert.equal(m.cycles, 0, "no heat-up today");
  assert.ok(m.series.every((p) => p.gap || p.w < 10 || p.t >= Date.now() - 60000), "nothing at 2100 W in the curve");
  // The same for any kind: a washer unreachable while at 2000 W does not run on in its curve.
  const washer = make("power-device-card", { entity: "sensor.washer_power", animations: false }, makeHass({ washer: "0", history: [[-1440, 0], [-600, 2000], [-590, "unavailable"], [-30, 0]] }));
  await settle();
  washer._sig = null;
  washer._render();
  assert.ok(washer._items.lastCycle.end - washer._items.lastCycle.start <= 11 * 60000);
});

test("a water heater without its alert reads 24 hours, its switch's history left out; hours and an entity both count", async () => {
  const offPeak = `${hhmm(-540)}-${hhmm(-60)}`;
  const quiet = make("power-device-card", { ...WATER, off_peak: offPeak, no_heat_alert: false }, makeHass({ watts: "0", history: [[-2880, 0]] }));
  await settle();
  const asks = quiet._hass.ws.filter((w) => w.type === "history/history_during_period");
  assert.equal(asks.length, 1);
  assert.deepEqual(json(asks[0].entity_ids), ["sensor.fryer_power"]);
  assert.ok(Date.now() - Date.parse(asks[0].start_time) <= 24.1 * 3600000);
  // A list mixing hours and an entity: both windows, no warning.
  const spans = { "binary_sensor.hc": [[-4320, "off"], [-700, "on"], [-650, "off"]] };
  const mixed = make("power-device-card", { ...WATER, off_peak: [offPeak, "binary_sensor.hc"] }, makeHass({ watts: "0", history: [[-4320, 0]], histories: spans }));
  await settle();
  mixed._sig = null;
  mixed._render();
  const near = (a, b) => Math.abs(a - b) < 120000;
  const wins = mixed._items.offPeak;
  assert.ok(wins.some((w) => near(w.start, Date.now() - 700 * 60000) && near(w.end, Date.now() - 650 * 60000)), "the entity's window");
  assert.ok(wins.some((w) => near(w.end, Date.now() - 60 * 60000)), "the hours' window");
  assert.doesNotMatch(mixed.shadowRoot.innerHTML, /class="warn"/);
  assert.equal(mixed._items.alert, "no_heat");
});

test("running since before the 24 hours read: 24 h+, not 24 h 00", async () => {
  const card = make("power-device-card", { entity: "sensor.washer_power", title: "Dryer", animations: false }, makeHass({ washer: "900", history: [[-3000, 0.5], [-1500, 900]] }));
  await settle();
  card._sig = null;
  card._render();
  assert.equal(card._items.sinceBefore, true);
  assert.match(card.shadowRoot.innerHTML, /Running for 24 h\+/);
  const short = make("power-device-card", { entity: "sensor.washer_power", title: "Dryer", animations: false }, makeHass({ washer: "900", history: [[-1440, 0.5], [-90, 900]] }));
  await settle();
  short._sig = null;
  short._render();
  assert.equal(short._items.sinceBefore, false);
  assert.match(short.shadowRoot.innerHTML, /Running for 1 h 30/);
});

test("the alert's wording does not say night: a daytime window too", () => {
  for (const [lang, t] of Object.entries(pd.PD_I18N)) assert.ok(t.al_no_heat, lang);
  assert.equal(pd.PD_I18N.en.al_no_heat, "Didn't heat during off-peak hours");
  assert.equal(pd.PD_I18N.fr.al_no_heat, "Pas chauffé en heures creuses");
});

test("a TV: on or not (no cycles), on today as a chip, 2-minute pauses, never done — back to standby or off", async (t) => {
  // This morning's hour of TV is 5 h before now: pin the clock in the afternoon.
  const afternoon = new Date().setHours(14, 0, 0, 0);
  const realNow = Date.now;
  const realPdNow = pd.Date.now;
  Date.now = () => afternoon;
  pd.Date.now = () => afternoon;
  t.after(() => {
    Date.now = realNow;
    pd.Date.now = realPdNow;
  });
  // On from 09:00 to 10:00, then since 12:30, its box restarting for a minute at 13:00 (one stretch, not two).
  const morning = [[-1440, 1.2], [-300, 95], [-240, 1.2]];
  const card = make("power-device-card", { ...FRYER, title: "TV salon", price: 0.25 }, makeHass({ watts: "95", history: [...morning, [-90, 95], [-60, 1.2], [-59, 95]] }));
  await settle();
  const m = card._items;
  assert.equal(m.kind, "tv");
  assert.equal(m.state, "running");
  assert.equal(card._label(m), "On");
  assert.equal(card._line(m), "On for 1 h 30");
  assert.equal(card._icon(m), "mdi:television");
  assert.equal(m.onMs, 150 * 60000, "an hour this morning and an hour and a half now");
  assert.match(card._chips(m), /2 h 30 on today/);
  assert.doesNotMatch(card._chips(m), /cycle/i, "no cycle chips");
  assert.deepEqual(json(card._tileList(m).map((x) => x[1])), ["t_today", "t_cost", "t_peak"]);
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /class="banner r-living"/);
  assert.match(html, /<span class="bpt">On<\/span>/);
  assert.match(html, /fill="#ffe08a"/, "a picture on the screen");
  // Just turned off: not done — on standby (its LED red), or off.
  const standby = make("power-device-card", { ...FRYER, title: "TV salon" }, makeHass({ watts: "1.2", history: [...morning, [-90, 95], [-5, 1.2]] }));
  await settle();
  assert.equal(standby._items.state, "standby");
  assert.equal(standby._label(standby._items), "Standby");
  assert.equal(standby._line(standby._items), "Standby");
  assert.match(standby._chips(standby._items), /2 h 25 on today/);
  assert.match(standby.shadowRoot.innerHTML, /fill="#ff4d4f"/, "the red standby LED");
  assert.doesNotMatch(standby.shadowRoot.innerHTML, /fill="#ffe08a"/, "a black screen");
  const off = make("power-device-card", { ...FRYER, title: "TV salon" }, makeHass({ watts: "0", history: [[-1440, 0], [-90, 95], [-5, 0]] }));
  await settle();
  assert.equal(off._items.state, "idle");
  assert.equal(off._label(off._items), "Plug on");
  assert.doesNotMatch(off.shadowRoot.innerHTML, /fill="#ff4d4f"|fill="#ffe08a"/, "nothing lit");
  // A French TV says so.
  const fr = make("power-device-card", { ...FRYER, title: "Télé", language: "fr" }, makeHass({ watts: "95", history: [[-1440, 0], [-90, 95]] }));
  await settle();
  assert.equal(fr._label(fr._items), "Allumé");
  assert.equal(fr._line(fr._items), "Allumé depuis 1 h 30");
});

// A rice cooker's history (#47), [minutes from now, watts]: this morning's rice, then a soak at 95 W and cooking at
// 640 W for the last 12 minutes.
const RICE_COOKING = [[-1440, 0], [-330, 620], [-300, 38], [-297, 0], [-22, 95], [-12, 640]];
// Cooked for 32 minutes, then kept warm for 50 by short 52 W pulses of its heater, one of them now.
const RICE_WARM = [[-1440, 0], [-330, 620], [-300, 38], [-297, 0], [-82, 640], [-50, 38], [-47, 0], [-42, 52], [-39, 0], [-33, 52], [-30, 0], [-24, 52], [-21, 0], [-15, 52], [-12, 0], [-6, 52]];
// The clock pinned in the afternoon: this morning's rice stays today's.
const pinAfternoon = (t) => {
  const afternoon = new Date().setHours(14, 0, 0, 0);
  const realNow = Date.now;
  const realPdNow = pd.Date.now;
  Date.now = () => afternoon;
  pd.Date.now = () => afternoon;
  t.after(() => {
    Date.now = realNow;
    pd.Date.now = realPdNow;
  });
  return afternoon;
};
const riceCard = async (config, watts, history, tag = "power-device-card") => {
  const card = make(tag, { ...FRYER, title: "Rice cooker", animations: false, ...config }, makeHass({ watts, history }));
  await settle();
  card._sig = null;
  card._render();
  return card;
};

test("rice cooker models: a classic one by default, a multicooker from the option or the name", () => {
  assert.equal(pd.pdModelOf("rice_cooker", undefined, "Cuiseur à riz"), "rice");
  assert.equal(pd.pdModelOf("rice_cooker", "multicooker", "Cuiseur à riz"), "multicooker");
  for (const name of ["Cookeo", "Instant Pot", "Multicuiseur", "Slow cooker", "Мультиварка", "Multifunkční hrnec"]) assert.equal(pd.pdModelOf("rice_cooker", undefined, name), "multicooker", name);
  assert.equal(pd.PD_I18N.en.m_multicooker, "Multicooker");
  assert.ok(pd.PD_I18N.en.m_rice);
});

test("a rice cooker's phases: cooking (a soak too), then keeping warm; its keep-warm pulses do not cook again", () => {
  const min = 60000;
  const now = Date.UTC(2026, 11, 10, 13, 0);
  const at = (m) => now + m * min;
  const opts = { cookW: 150, cookMs: 5 * min, afterMs: 2 * min, now };
  const pts = (steps) => steps.map(([m, w]) => ({ t: at(m), w }));
  // A soak at 95 W, then 640 W for 30 minutes, then 52 W pulses (one of them at 700 W, its heater's full power).
  const series = pts([[-60, 0], [-50, 95], [-40, 640], [-10, 0], [-7, 52], [-5, 0], [-3, 700], [-2.5, 0]]);
  const cycle = { start: at(-50), end: now };
  assert.deepEqual(json(pd.pdCookPhases(series, cycle, opts)), { warmFrom: at(-10) });
  // Still cooking: the soak alone, and a dip of a minute in the middle of the cooking.
  assert.deepEqual(json(pd.pdCookPhases(pts([[-60, 0], [-8, 95]]), { start: at(-8), end: now }, opts)), { warmFrom: null });
  const dip = pts([[-60, 0], [-30, 640], [-20, 0], [-19, 640]]);
  assert.deepEqual(json(pd.pdCookPhases(dip, { start: at(-30), end: now }, opts)), { warmFrom: null });
  // Below the cooking power before 5 minutes of cooking: not kept warm yet.
  assert.deepEqual(json(pd.pdCookPhases(pts([[-60, 0], [-20, 640], [-17, 0]]), { start: at(-20), end: now }, opts)), { warmFrom: null });
  assert.equal(pd.pdCookPhases(series, null, opts), null);
});

test("a rice cooker (#47): cooking, then keeping warm; its bands on the curve and how long it took to cook", async (t) => {
  const now = pinAfternoon(t);
  const cooking = await riceCard({}, "640", RICE_COOKING);
  let m = cooking._items;
  assert.equal(m.kind, "rice_cooker");
  assert.equal(m.model, "rice");
  assert.equal(m.phase, "cooking");
  let html = cooking.shadowRoot.innerHTML;
  assert.match(html, /class="banner r-kitchen"/);
  assert.match(html, /mdi:rice"/);
  assert.match(html, /<span class="bpt">Cooking<\/span>/);
  assert.match(html, /Cooking for 22 min/, "the soak counts as cooking");
  assert.match(html, /<div class="subt">Kitchen<\/div>/);
  assert.match(html, />COOK</);
  assert.match(html, /<circle cx="131" cy="61" r="1.6" fill="#ff6b6b">/, "the Cook light glows");
  assert.equal((html.match(/class="ck"/g) || []).length, 2, "this cycle and this morning's in orange");
  assert.match(html, /<svg class="cv rib" viewBox="0 0 300 68"/, "a ribbon of the phases under the curve");
  assert.match(html, /<g class="rb"><rect class="ck" x="[\d.]+" y="62" width="[\d.]+" height="5" rx="1"\/>/);
  assert.equal((html.match(/class="kw"/g) || []).length, 1, "this morning's kept warm in green");
  assert.doesNotMatch(html, /Cooked in/);
  const warm = await riceCard({}, "52", RICE_WARM);
  m = warm._items;
  assert.equal(m.state, "running");
  assert.equal(m.phase, "warm");
  assert.equal(m.phaseSince, now - 50 * 60000);
  assert.equal(m.cookedIn, 32 * 60000);
  html = warm.shadowRoot.innerHTML;
  assert.match(html, /<span class="bpt">Keeping warm<\/span>/);
  assert.match(html, /Keeping warm for 50 min/);
  assert.match(html, new RegExp(`Cooked in 32 min · ready at ${warm._hm(now - 50 * 60000)}`));
  assert.match(html, /<circle cx="149" cy="61" r="1.6" fill="#ffb347">/, "the Warm light glows");
  assert.equal((html.match(/class="kw"/g) || []).length, 2);
  // Its cooking power: at 700 W, the 640 W never cooked; still cooking.
  assert.equal((await riceCard({ cook_power: 700 }, "52", RICE_WARM))._items.phase, "cooking");
  // Done and off: no phase, the bands stay.
  const off = await riceCard({}, "0", RICE_COOKING.slice(0, -2));
  assert.equal(off._items.phase, undefined);
  assert.match(off.shadowRoot.innerHTML, /class="kw"/);
  assert.doesNotMatch(off.shadowRoot.innerHTML, /fill="#ff6b6b"|fill="#ffb347"/, "no light on");
});

test("a multicooker (#47): its own label, its display counting since it started, then L and the time kept warm", async (t) => {
  pinAfternoon(t);
  const cooking = await riceCard({ title: "Cookeo" }, "640", RICE_COOKING);
  assert.equal(cooking._items.model, "multicooker");
  let html = cooking.shadowRoot.innerHTML;
  assert.match(html, /<div class="subt">Kitchen · Multicooker<\/div>/, "Multicooker, not Rice cooker");
  assert.match(html, />0:22</);
  html = (await riceCard({ title: "Rice cooker", model: "multicooker" }, "52", RICE_WARM)).shadowRoot.innerHTML;
  assert.match(html, />L0:50</);
  assert.match(html, /<div class="subt">Kitchen · Multicooker<\/div>/);
  html = (await riceCard({ title: "Instant Pot" }, "2", RICE_COOKING.slice(0, 3).concat([[-200, 2]]))).shadowRoot.innerHTML;
  assert.match(html, /<span class="bpt">Standby<\/span>/);
  assert.match(html, />OFF</);
  // The mini card says the phase too.
  const mini = await riceCard({}, "52", RICE_WARM, "power-device-mini-card");
  assert.match(mini.shadowRoot.innerHTML, /Keeping warm for 50 min/);
});

test("a bread maker: kneading and rising, then baking once its power holds above bake_power for 3 min, then done", async () => {
  const shown = async (watts, history, config = {}) => {
    const card = make("power-device-card", { ...FRYER, title: "Machine à pain", animations: false, ...config }, makeHass({ watts, history }));
    await settle();
    card._render();
    return card;
  };
  // Kneading, the dough rising with the machine almost silent for 15 minutes (within its 20-minute pauses), short
  // pulses of the rising element above 300 W.
  const rising = await shown("40", [[-1440, 0.4], [-48, 110], [-35, 3], [-33, 95], [-25, 420], [-24, 3], [-9, 40]]);
  assert.equal(rising._items.kind, "bread_maker");
  assert.equal(rising._items.phase, "kneading");
  let html = rising.shadowRoot.innerHTML;
  assert.match(html, /class="banner r-kitchen"/);
  assert.match(html, /<span class="bpt">Kneading &amp; rising<\/span>/);
  assert.match(html, /Kneading &amp; rising for 48 min/);
  assert.match(html, /mdi:bread-slice-outline/);
  assert.match(html, /fill="#f4e6c8"/, "pale dough in the window");
  // Baking: 580 W held for 12 minutes.
  const baking = await shown("580", [[-1440, 0.4], [-95, 110], [-60, 3], [-35, 95], [-30, 3], [-12, 560], [-3, 580]]);
  assert.equal(baking._items.phase, "baking");
  html = baking.shadowRoot.innerHTML;
  assert.match(html, /<span class="bpt">Baking<\/span>/);
  assert.match(html, /Baking for 12 min/);
  assert.match(html, /fill="#b8661f"/, "a golden loaf");
  assert.doesNotMatch(html, /fill="#f4e6c8"/);
  // A higher bake_power: 580 W is still kneading.
  assert.equal((await shown("580", [[-1440, 0.4], [-20, 110], [-12, 560], [-3, 580]], { bake_power: 800 }))._items.phase, "kneading");
  // Only 2 minutes above 300 W so far: not baking yet.
  assert.equal((await shown("580", [[-1440, 0.4], [-20, 110], [-2, 580]]))._items.phase, "kneading");
  // Baked, its power under 300 W for 8 minutes (keeping warm in pulses): done, from when it dropped.
  const done = await shown("40", [[-1440, 0.4], [-120, 110], [-60, 580], [-8, 0.4], [-4, 40], [-3, 0.4], [-1, 40]]);
  assert.equal(done._items.state, "done");
  html = done.shadowRoot.innerHTML;
  assert.match(html, /<span class="bpt">Done<\/span>/);
  assert.match(html, /Done 8 min ago/);
  assert.match(html, /fill="#b8661f"/, "the golden loaf");
  assert.doesNotMatch(html, /url\(#bk/, "no glow once done");
  // Off for 25 minutes after its 20-minute pauses: still done (15 minutes after the pause allowed).
  const later = await shown("0", [[-1440, 0.4], [-120, 110], [-60, 580], [-25, 0]]);
  assert.equal(later._items.state, "done");
  assert.match(later.shadowRoot.innerHTML, /Done 25 min ago/);
});

test("the bread maker's phase from its power: a stretch held above bake for 3 min, then baked once under it for 5 min", () => {
  const m = 60000;
  const now = 1e9;
  const pts = (steps) => steps.map(([t, w]) => ({ t: now + t * m, w }));
  const cur = { start: now - 60 * m };
  assert.equal(pd.pdBakePhase(pts([[-60, 100], [-20, 500], [-19, 3]]), cur, 300, now).phase, "kneading");
  const b = pd.pdBakePhase(pts([[-60, 100], [-20, 500], [-10, 250], [-9, 500]]), cur, 300, now);
  assert.deepEqual([b.phase, (now - b.phaseSince) / m], ["baking", 20], "a thermostat pause keeps it baking");
  const d = pd.pdBakePhase(pts([[-60, 100], [-20, 500], [-6, 0]]), cur, 300, now);
  assert.deepEqual([d.done, (now - d.doneSince) / m], [true, 6]);
  assert.equal(pd.pdBakePhase(pts([[-60, 100], [-20, 500], [-4, 0]]), cur, 300, now).phase, "baking", "under it for 4 min only");
  // Kept warm after baking: short pulses of its element well apart do not bake again.
  const warm = pd.pdBakePhase(pts([[-60, 100], [-30, 500], [-12, 0], [-8, 450], [-7.5, 0], [-4, 450], [-3.5, 0]]), cur, 300, now);
  assert.deepEqual([warm.done, (now - warm.doneSince) / m], [true, 12], "done since the loaf was baked");
});

// A dehumidifier's compressor all day on its humidistat: 30 min drying at 210 W, 30 min resting on its fan's few watts.
const DEHUMID = (last) => {
  const rows = [[-1440, 2]];
  for (let t = -1430; t < -120; t += 60) rows.push([t, 210], [t + 30, 3]);
  return [...rows, ...last];
};
const dehumidHass = (watts, last, rh = "68", extra = {}) => {
  const h = makeHass({ watts, history: DEHUMID(last), ...extra });
  h.states = { ...h.states, "sensor.laundry_humidity": st("sensor.laundry_humidity", rh, { device_class: "humidity", unit_of_measurement: "%" }) };
  return h;
};
const DRY = { ...FRYER, title: "Déshumidificateur", humidity: "sensor.laundry_humidity", animations: false };
const dry = async (config, hass) => {
  const card = make("power-device-card", config, hass);
  await settle();
  card._sig = null;
  card._render();
  return card;
};

test("a dehumidifier: drying in the laundry, its humidity big with its target, never done, 40 W by default", async () => {
  const card = await dry(DRY, dehumidHass("212", [[-12, 212]]));
  const m = card._items;
  assert.equal(m.kind, "dehumidifier");
  assert.equal(m.threshold, 40, "its fan alone does not dry");
  assert.equal(m.state, "running");
  let html = card.shadowRoot.innerHTML;
  assert.match(html, /class="banner r-laundry"/);
  assert.match(html, /mdi:air-humidifier"/);
  assert.match(html, /<span class="bpt">Drying<\/span>/);
  assert.match(html, /Drying for 12 min/);
  assert.match(html, /<span class="big">68<\/span><span class="u">% → 55 %<\/span>/);
  assert.match(html, /Duty cycle/);
  assert.match(html, />68%</, "the humidity on its display");
  assert.doesNotMatch(html, /Done/);
  // Its own threshold wins; the fan's 30 W then counts as drying.
  assert.equal((await dry({ ...DRY, threshold: 20 }, dehumidHass("30", [[-12, 30]])))._items.state, "running");
  // Without a humidity sensor: the power big, no alert.
  html = (await dry({ ...FRYER, title: "Dehumidifier", animations: false }, dehumidHass("212", [[-12, 212]]))).shadowRoot.innerHTML;
  assert.match(html, /<span class="big">212<\/span><span class="u">W<\/span>/);
});

test("a dehumidifier's compressor off: at target, compressor off above it, off; never done", async () => {
  // Stopped 6 minutes ago (within its 5-minute pause it would still be drying), the room at 54 %: at target.
  let card = await dry(DRY, dehumidHass("3", [[-40, 210], [-6, 3]], "54"));
  assert.equal(card._items.state, "holding");
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /<span class="bpt">Target reached<\/span>/);
  assert.match(html, /Target reached for 6 min/);
  assert.match(html, /fill="#2e9d5a"/, "a green lamp");
  // At 59 %, within 5 points of its target: still at target (its humidistat's hysteresis).
  assert.equal((await dry(DRY, dehumidHass("3", [[-40, 210], [-30, 3]], "59")))._items.state, "holding");
  // Above it, but for less than 10 minutes (a defrost): compressor off, no alert yet.
  card = await dry(DRY, dehumidHass("3", [[-40, 210], [-8, 3]], "68"));
  assert.equal(card._items.state, "standby");
  assert.match(card.shadowRoot.innerHTML, /Compressor off for 8 min/);
  // Within its pause: still drying, not done.
  assert.equal((await dry(DRY, dehumidHass("3", [[-40, 210], [-3, 3]], "54")))._items.state, "running");
  // Without a humidity sensor: compressor off, never at target.
  card = await dry({ ...DRY, humidity: undefined }, dehumidHass("3", [[-40, 210], [-20, 3]]));
  assert.equal(card._items.state, "standby");
  assert.match(card.shadowRoot.innerHTML, /<span class="bpt">Compressor off<\/span>/);
  // Nothing drawn at target: off.
  assert.equal((await dry(DRY, dehumidHass("0", [[-40, 210], [-20, 0]], "50")))._items.state, "idle");
});

test("a dehumidifier's tank full: not drying for over 10 minutes, 5 points above its target", async () => {
  const card = await dry(DRY, dehumidHass("3", [[-40, 210], [-25, 3]], "68"));
  const m = card._items;
  assert.equal(m.state, "alert");
  assert.equal(m.alert, "tank");
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /<span class="bpt">Tank full\?<\/span>/);
  assert.match(html, /Not drying at 68 % — tank full\?/);
  assert.match(html, /<circle cx="157" cy="43.8" r="1.6" fill="#e03131">/, "the tank's lamp red");
  assert.match(html, /y="56.5" width="28"/, "the water at the top of its window");
  // Drawing nothing at all (its tank switch cuts everything) is not drying either.
  assert.equal((await dry(DRY, dehumidHass("0", [[-40, 210], [-25, 0]], "68")))._items.alert, "tank");
  // Its own target: 65 % leaves 68 % within 5 points.
  assert.equal((await dry({ ...DRY, target_humidity: 65 }, dehumidHass("3", [[-40, 210], [-25, 3]], "68")))._items.state, "holding");
  assert.equal((await dry({ ...DRY, target_humidity: 45 }, dehumidHass("3", [[-40, 210], [-25, 3]], "52")))._items.alert, "tank");
  // Switched off at the plug, or no humidity sensor: no alert.
  assert.equal((await dry(DRY, dehumidHass("3", [[-40, 210], [-25, 3]], "68", { sw: "off" })))._items.state, "idle");
  assert.equal((await dry({ ...DRY, humidity: undefined }, dehumidHass("3", [[-40, 210], [-25, 3]], "68")))._items.alert, undefined);
  // Not run in the 24 hours read (put away, switched off on its own button): no tank to fill, no alert.
  const idle = makeHass({ watts: "1", history: [[-1440, 1]] });
  idle.states = { ...idle.states, "sensor.laundry_humidity": st("sensor.laundry_humidity", "68", { device_class: "humidity", unit_of_measurement: "%" }) };
  assert.equal((await dry(DRY, idle))._items.alert, undefined);
  // The humidity sensor unavailable: no alert.
  assert.equal((await dry(DRY, dehumidHass("3", [[-40, 210], [-25, 3]], "unavailable")))._items.alert, undefined);
});

test("a dehumidifier's mini card: its humidity and target as a chip, the alert line", async () => {
  const card = make("power-device-mini-card", { ...DRY, show_controls: false }, dehumidHass("3", [[-40, 210], [-25, 3]], "68"));
  await settle();
  card._sig = null;
  card._render();
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /class="lvl-alert bn"/);
  assert.match(html, /<span>68 % → 55 %<\/span>/);
  assert.match(html, /Not drying at 68 % — tank full\?/);
});

test("an e-bike: charging in the garage, charged after its trickle, then standby; its own words", async () => {
  const card = async (watts, history, config = {}) => {
    const c = make("power-device-card", { ...FRYER, title: "E-bike", animations: false, ...config }, makeHass({ watts, history }));
    await settle();
    return c;
  };
  const charging = await card("150", [[-1440, 0.5], [-50, 160]]);
  let m = charging._items;
  assert.deepEqual([m.kind, m.model, m.state], ["ebike", "bike", "running"]);
  assert.equal(charging._label(m), "Charging");
  assert.equal(charging._line(m), "Charging for 50 min");
  assert.equal(charging._icon(m), "mdi:bicycle-electric");
  assert.equal(charging._tileList(m)[0][1], "t_charge");
  assert.equal(charging._chips(m), "", "no cycle count nor average");
  let html = charging.shadowRoot.innerHTML;
  assert.match(html, /class="banner r-garage"/);
  assert.match(html, /fill="#ffa94d"/, "bars lit while it charges");
  assert.doesNotMatch(html, /fill="#40c057"/);
  // The trickle at the end dips under 10 W: within its 5-minute gap, still charging.
  const trickle = await card("6", [[-1440, 0.5], [-90, 170], [-10, 8], [-7, 12], [-3, 6]]);
  assert.equal(trickle._items.state, "running");
  // Under the threshold for longer than the gap: charged, then the charger's few watts on standby.
  const charged = await card("3", [[-1440, 0.5], [-200, 180], [-40, 25], [-12, 3]]);
  m = charged._items;
  assert.equal(m.state, "done");
  assert.equal(charged._label(m), "Charged");
  assert.equal(charged._line(m), "Charged 12 min ago");
  assert.equal(charged._tileList(m)[0][1], "t_last_charge");
  html = charged.shadowRoot.innerHTML;
  assert.match(html, /fill="#40c057"/, "a full green battery");
  assert.doesNotMatch(html, /fill="#ffa94d"/);
  const standby = await card("3", [[-1440, 0.5], [-200, 180], [-30, 3]]);
  m = standby._items;
  assert.equal(m.state, "standby");
  assert.equal(standby._label(m), "Standby");
  assert.match(standby._chips(m), /Last charge 30 min ago/);
  html = standby.shadowRoot.innerHTML;
  assert.doesNotMatch(html, /fill="#40c057"|fill="#ffa94d"/, "the battery's bars dark");
  // An e-scooter, from the name: its icon, its model as the subtitle, its battery on the stem.
  const scooter = await card("90", [[-1440, 0.5], [-20, 95]], { title: "Trottinette" });
  m = scooter._items;
  assert.deepEqual([m.kind, m.model], ["ebike", "scooter"]);
  assert.equal(scooter._icon(m), "mdi:scooter-electric");
  assert.match(m.sub, /E-scooter/);
  assert.equal((await card("90", [], { title: "Trottinette", model: "bike" }))._items.model, "bike");
});

test("an e-bike's charging bars fill one after the other when animated, and stay still otherwise", async () => {
  const html = async (animations) => {
    const c = make("power-device-card", { ...FRYER, title: "E-bike", animations }, makeHass({ watts: "150", history: [[-1440, 0.5], [-50, 160]] }));
    await settle();
    return c.shadowRoot.innerHTML;
  };
  assert.equal(((await html(true)).match(/calcMode="discrete"/g) || []).length, 3, "three bars after the first fill in turn");
  assert.doesNotMatch(await html(false), /<animate/);
});

// A box measured as a browser would: whole-pixel scroll and client widths, a fractional box, and the text's whole width
// as a range measures it.
const measured = ({ text = 0, box = text, scroll = Math.ceil(text), client = Math.ceil(box) }) => {
  const el = {
    scrollWidth: scroll,
    clientWidth: client,
    getBoundingClientRect: () => ({ width: box, top: 0, bottom: 20 }),
    ownerDocument: { createRange: () => ({ selectNodeContents() {}, getBoundingClientRect: () => ({ width: text }) }) },
  };
  return el;
};
const headWith = ({ title, pillText, pill, row }) => {
  const attrs = new Set();
  const name = measured(title);
  const label = measured(pillText);
  const badge = { querySelector: () => label, getBoundingClientRect: () => ({ width: pill }) };
  const rowEl = {
    querySelector: (sel) => (sel.includes("pill") ? badge : name),
    getBoundingClientRect: () => ({ width: row }),
    parentElement: { getBoundingClientRect: () => ({ top: 10, bottom: 60 }) },
  };
  const head = {
    setAttribute: (a) => attrs.add(a),
    removeAttribute: (a) => attrs.delete(a),
    getBoundingClientRect: () => ({ top: 0, bottom: 90 }),
  };
  return { head, row: rowEl, attrs };
};

test("the status pill's place: a title cut by less than a pixel sends the pill under the subtitle", () => {
  // The whole title (100.4 px) and the pill (112 px) do not fit 220 px with the gap: the title would show cut by 0.4 px,
  // while its whole-pixel scroll and client widths (100 / 100) say nothing is cut.
  const cut = headWith({ title: { text: 100.4, box: 100, scroll: 100, client: 100 }, pillText: { text: 90 }, pill: 112, row: 220 });
  pd.pdPlacePill(cut.head, cut.row, null);
  assert.deepEqual([...cut.attrs], ["data-wrap"]);
  // Room to spare: the pill stays on the title row.
  const fits = headWith({ title: { text: 99.6 }, pillText: { text: 90 }, pill: 112, row: 220 });
  pd.pdPlacePill(fits.head, fits.row, null);
  assert.deepEqual([...fits.attrs], []);
  // Its label cut by less than a pixel under the subtitle too: the dot alone.
  const dot = headWith({ title: { text: 150 }, pillText: { text: 90.4, box: 90, scroll: 90, client: 90 }, pill: 112, row: 220 });
  pd.pdPlacePill(dot.head, dot.row, null);
  assert.deepEqual([...dot.attrs], ["data-dot"]);
  // The text's whole width: the range's, or the box's when it has none.
  assert.equal(pd.pdTextWidth(measured({ text: 100.4, box: 100, scroll: 100, client: 100 })), 100.4);
  assert.equal(pd.pdTextWidth({ scrollWidth: 120, clientWidth: 100, getBoundingClientRect: () => ({ width: 100 }) }), 120);
});

test("a redraw holds the card's exact height, not a rounded one: the cards under it do not move (issue #57)", () => {
  const card = make("power-device-card", FRYER);
  const frames = [];
  const { getComputedStyle, requestAnimationFrame, cancelAnimationFrame } = pd.window;
  pd.window.getComputedStyle = () => ({ columnGap: "8px", height: "248.6875px" });
  pd.window.requestAnimationFrame = (fn) => frames.push(fn);
  pd.window.cancelAnimationFrame = () => {};
  try {
    // offsetHeight is rounded up (249): holding that grew the card by 0.3 px for two frames.
    Object.defineProperty(card, "offsetHeight", { value: 249, configurable: true });
    card._holdHeight();
    assert.equal(card.style.minHeight, "248.6875px");
    frames.shift()();
    assert.equal(card.style.minHeight, "248.6875px", "still held after the first frame");
    while (frames.length) frames.shift()();
    assert.equal(card.style.minHeight, "", "released after two frames");
    // Not drawn (no height): nothing held.
    Object.defineProperty(card, "offsetHeight", { value: 0, configurable: true });
    card._holdHeight();
    assert.equal(card.style.minHeight, "");
  } finally {
    Object.assign(pd.window, { getComputedStyle, requestAnimationFrame, cancelAnimationFrame });
  }
});

test("the live power in the header's pill (#59): beside the state when the temperature is the big figure, once only on the mini", async () => {
  for (const type of ["power-device-card", "power-device-mini-card"]) {
    const card = make(type, { ...FRIDGE, show_controls: false }, fridgeHass());
    await settle();
    card._render();
    const html = card.shadowRoot.innerHTML;
    const w = card._items.watts;
    assert.ok(w != null, "the fridge draws something");
    // The state's words and the power in spans of their own: folded to its dot, the pill hides only the words.
    assert.match(html, /<span class="bpt">Cooling<\/span><span class="bps" aria-hidden="true">·<\/span><span class="bpw">[\d.,]+\s?k?W<\/span>/, type);
    assert.match(html, /<span class="bpill" title="[^"]*" aria-label="Cooling · [\d.,]+\s?k?W">/, `${type}: the whole label for screen readers`);
    if (type.includes("mini")) assert.equal((html.match(/[\d.,]+\s?k?W</g) || []).length, 1, "the mini does not repeat the power under its header");
  }
  // No power sensor reading: the pill keeps the state alone.
  const off = make("power-device-mini-card", { ...FRYER, show_controls: false }, makeHass({ watts: "unavailable" }));
  await settle();
  off._render();
  assert.doesNotMatch(off.shadowRoot.innerHTML, /class="bpw"/);
});

test("active_color: a running appliance in a colour of its own, names and CSS colours only (#69)", async () => {
  const props = {};
  const withColor = (active_color) => {
    const card = new cards["power-device-card"]();
    card.attachShadow();
    card.shadowRoot.querySelector = () => fakeNode();
    card.style = { setProperty: (k, v) => (props[k] = v), removeProperty: (k) => delete props[k] };
    card.setConfig({ type: "custom:power-device-card", ...FRYER, active_color });
    return card;
  };
  for (const [v, css] of [
    ["green", "var(--green-color)"],
    ["light-blue", "var(--light-blue-color)"],
    ["#2e9d5a", "#2e9d5a"],
    ["rgb(46, 157, 90)", "rgb(46, 157, 90)"],
    [[46, 157, 90], "rgb(46, 157, 90)"],
    ["var(--my-green)", "var(--my-green)"],
  ]) {
    withColor(v);
    assert.equal(props["--pd-active"], css, String(v));
  }
  // Anything else is ignored: the card keeps its orange.
  for (const v of ['red" onload="x', "url(x)", "state", "", undefined]) {
    withColor(v);
    assert.equal(props["--pd-active"], undefined, String(v));
  }
  // The illustration's halo takes the colour while the appliance runs.
  const card = withColor("#2e9d5a");
  card.hass = makeHass({ history: HISTORY });
  await settle();
  assert.equal(card._items.state, "running");
  assert.match(card.shadowRoot.innerHTML, /stop-color="#2e9d5a"/);
});

test("power_button_mode: at once by default, asked first, or told once sent", async () => {
  const popup = (card) => card.shadowRoot.innerHTML.match(/<div class="tpop ask"[\s\S]*?<\/div>\s*<\/div>/)?.[0];
  const off = ["switch", "turn_off", { entity_id: "switch.fryer" }];
  for (const [tag, button, extra] of [["power-device-card", ".pw", {}], ["power-device-mini-card", ".pw.sm", {}], ["power-device-mini-card", ".pw.sm", { illustration: false }]]) {
    const open = async (config, language = "en") => {
      const hass = makeHass({ history: HISTORY, language, locale: { language } });
      const card = make(tag, { ...FRYER, title: "Fryer", ...extra, ...config }, hass);
      await settle();
      card._redraw();
      return [card, hass];
    };
    const [plain, h0] = await open({});
    click(plain, button);
    assert.equal(popup(plain), undefined, tag);
    assert.deepEqual(json(h0.calls), [off]);

    const [ask, h1] = await open({ power_button_mode: "confirm" });
    click(ask, button);
    assert.match(popup(ask), /role="dialog" aria-label="Fryer · Turn off\?"/);
    assert.deepEqual(json(h1.calls), [], "nothing sent before the answer");
    ask._pwClose();
    assert.equal(popup(ask), undefined);
    assert.deepEqual(json(h1.calls), []);
    click(ask, button);
    ask._pwClose(true);
    assert.deepEqual(json(h1.calls), [off]);
    assert.equal(popup(ask), undefined);
    // Home Assistant lost: the question goes, its answer sends nothing, and it does not come back by itself (#86).
    h1.calls.splice(0);
    click(ask, button);
    ask.hass = { ...h1, connected: false };
    assert.equal(popup(ask), undefined);
    ask._pwClose(true);
    ask.hass = { ...h1, connected: true };
    assert.equal(popup(ask), undefined);
    assert.deepEqual(json(h1.calls), []);
    // Switched meanwhile: the question goes. Off the page: too.
    click(ask, button);
    h1.states["switch.fryer"] = { ...h1.states["switch.fryer"], state: "off" };
    ask.hass = { ...h1 };
    assert.equal(popup(ask), undefined);
    click(ask, button);
    ask.disconnectedCallback();
    assert.equal(ask._pwAsk, null);

    const [tell, h2] = await open({ power_button_mode: "inform" });
    click(tell, button);
    click(tell, button);
    await settle();
    assert.deepEqual(json(h2.calls), [off], "a second tap waits for the first");
    assert.match(popup(tell), /role="status"[\s\S]*Command sent · Turn off · Fryer/);
    clearTimeout(tell._pwTimer);
  }
});
