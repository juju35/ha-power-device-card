import assert from "node:assert/strict";
import { test } from "node:test";
import { makeHass } from "./hass.mjs";
import { fakeNode, load } from "./load.mjs";

// Issue #61: an oven and an induction cooktop read through a CT clamp (their power and energy only).
const pd = load();
const json = (v) => JSON.parse(JSON.stringify(v));
const settle = () => new Promise((r) => setTimeout(r, 0));
const MIN = 60000;

const make = async (tag, config, hass) => {
  const card = new pd.cards[tag]();
  card.attachShadow();
  const nodes = {};
  card.shadowRoot.querySelector = (s) => (nodes[s] ||= fakeNode());
  card.setConfig({ type: `custom:${tag}`, entity: "sensor.fryer_power", animations: false, ...config });
  card.hass = hass;
  await settle();
  card._sig = null;
  card._render();
  return card;
};
// The clock pinned in the evening: a cycle of the afternoon stays today's.
const pin = (t) => {
  const evening = new Date().setHours(19, 40, 0, 0);
  const real = [Date.now, pd.Date.now];
  Date.now = () => evening;
  pd.Date.now = () => evening;
  t.after(() => {
    [Date.now, pd.Date.now] = real;
  });
  return evening;
};
// A thermostat cycling between `t0` and `t1` (minutes from now): `on` minutes at `w`, `off` minutes at `idle` (the fan).
const thermo = (t0, t1, on, off, w = 2900, idle = 38) => {
  const out = [];
  for (let t = t0; t < t1; t += on + off) out.push([t, w], [Math.min(t + on, t1), idle]);
  return out;
};
const OVEN_PREHEAT = [[-1440, 0], [-6, 2900]];
// Preheated in 11 min, then baking on its thermostat (2 min on, 3 off) for an hour, its elements on now.
const OVEN_BAKE = [[-1440, 0], [-70, 2900], [-59, 38], ...thermo(-56, -1, 2, 3), [-1, 2900]];
// Baked, then kept warm since about 50 minutes ago: 1 minute on, 7 off.
const OVEN_WARM = [[-1440, 0], [-150, 2900], [-138, 38], ...thermo(-135, -50, 2, 3), ...thermo(-49, -2, 1, 7), [-2, 38]];

test("oven and cooktop names, in several languages; not a microwave, a toaster oven, a mini oven nor a cooker hood", () => {
  const cases = {
    Oven: "oven",
    Four: "oven",
    "Four cuisine": "oven",
    "Four encastrable": "oven",
    "Four à convection": "oven",
    Backofen: "oven",
    Horno: "oven",
    Forno: "oven",
    Piekarnik: "oven",
    Духовка: "oven",
    Φούρνος: "oven",
    Trouba: "oven",
    Cuisinière: "oven",
    Herd: "oven",
    "Range cooker": "oven",
    Cooktop: "cooktop",
    Hob: "cooktop",
    "Induction hob": "cooktop",
    "Plaque induction": "cooktop",
    "Plaque de cuisson": "cooktop",
    "Table de cuisson": "cooktop",
    Kochfeld: "cooktop",
    Induktionskochfeld: "cooktop",
    "Placa de inducción": "cooktop",
    "Piano cottura": "cooktop",
    Kookplaat: "cooktop",
    "Płyta indukcyjna": "cooktop",
    Induktionshäll: "cooktop",
    "Варочная панель": "cooktop",
    Főzőlap: "cooktop",
    // Not an oven, nor a cooktop.
    "Microwave oven": "microwave",
    "Micro-ondes": "microwave",
    "Four micro-ondes": "microwave",
    "Toaster oven": "toaster",
    "Mini four": "plug",
    "Cooker hood": "plug",
    "Hotte induction": "plug",
    "Four-way power strip": "multiplug",
    "Four-door fridge": "fridge",
    "Hall light": "plug",
    Kaminofen: "plug",
    "Rice cooker": "rice_cooker",
    "Induction rice cooker": "rice_cooker",
  };
  for (const [name, kind] of Object.entries(cases)) assert.equal(pd.pdKindOf(name), kind, name);
  assert.ok(pd.PD_KINDS.includes("oven") && pd.PD_KINDS.includes("cooktop"));
});

test("oven models: built in by default, a freestanding cooker from the option or the name", () => {
  assert.equal(pd.pdModelOf("oven", undefined, "Four"), "built_in");
  assert.equal(pd.pdModelOf("oven", "freestanding", "Four"), "freestanding");
  assert.equal(pd.pdModelOf("oven", "chest", "Four"), "built_in", "no such oven model");
  for (const name of ["Cuisinière", "Herd", "Range cooker", "Freestanding oven"]) assert.equal(pd.pdModelOf("oven", undefined, name), "freestanding", name);
});

test("an oven's phases from its power: preheating, baking on its thermostat, then keeping warm", () => {
  const now = 1e12;
  const pts = (steps) => steps.map(([m, w]) => ({ t: now + m * MIN, w }));
  const phases = (steps, start) => json(pd.pdOvenPhases(pts(steps), { start: now + start * MIN, end: now }, { now }));
  // Still on its first stretch: preheating until now.
  let p = phases(OVEN_PREHEAT, -6);
  assert.equal(p.preEnd, now);
  assert.equal(p.warmFrom, null);
  // Preheated in 11 min (its first cut), then baking.
  p = phases(OVEN_BAKE, -70);
  assert.equal(p.preEnd, now - 59 * MIN);
  assert.equal(p.warmFrom, null);
  assert.equal(p.heat, 1450, "full power: half the cycle's peak");
  // Kept warm once its elements heat less than a quarter of the last 20 minutes.
  p = phases(OVEN_WARM, -150);
  assert.equal(p.preEnd, now - 138 * MIN);
  assert.ok(p.warmFrom >= now - 55 * MIN && p.warmFrom <= now - 45 * MIN, `kept warm from ${(p.warmFrom - now) / MIN} min`);
  // A first cut before 4 minutes at full power: no preheat, baking from the start.
  p = phases([[-60, 0], [-40, 2900], [-37, 38], ...thermo(-35, 0, 2, 3)], -40);
  assert.equal(p.preEnd, now - 40 * MIN);
  // Its light and fan first, then its elements: the preheat counts from the start.
  p = phases([[-60, 0], [-30, 38], [-28, 2900], [-18, 38], [-15, 2900]], -30);
  assert.equal(p.preEnd, now - 18 * MIN);
  assert.equal(pd.pdOvenPhases(pts(OVEN_BAKE), null, { now }), null);
});

test("an oven card (#61): its phase in the pill and the big reading, its display, the bands and the preheat chip", async (t) => {
  const now = pin(t);
  const oven = (watts, history, config = {}, tag = "power-device-card") => make(tag, { title: "Oven", ...config }, makeHass({ watts, history }));
  let card = await oven("2900", OVEN_PREHEAT);
  let m = card._items;
  assert.equal(m.kind, "oven");
  assert.equal(m.model, "built_in");
  assert.equal(m.phase, "preheating");
  let html = card.shadowRoot.innerHTML;
  assert.match(html, /mdi:stove"/);
  assert.match(html, /class="banner r-kitchen"/);
  assert.match(html, /<span class="bpt">Preheating<\/span>/);
  assert.match(html, /Preheating for 6 min/);
  assert.match(html, />0:06</, "the display counts the phase");
  assert.match(html, /stroke="#ff5a2a"/, "its elements glow red while they draw");
  assert.equal((html.match(/class="ph"/g) || []).length, 1, "the preheat on the ribbon");
  assert.doesNotMatch(html, /Preheated in/);

  card = await oven("2900", OVEN_BAKE);
  m = card._items;
  assert.equal(m.phase, "baking");
  assert.equal(m.phaseSince, now - 59 * MIN);
  assert.equal(m.preheatedIn, 11 * MIN);
  html = card.shadowRoot.innerHTML;
  assert.match(html, /<span class="bpt">Baking<\/span><span class="bps" aria-hidden="true">·<\/span><span class="bpw">2\.9 kW<\/span>/);
  assert.match(html, /Baking for 59 min/);
  assert.match(html, /Preheated in 11 min/);
  assert.match(html, />0:59</);
  assert.equal((html.match(/class="ph"/g) || []).length, 1, "the preheat on the ribbon");
  assert.equal((html.match(/class="ck"/g) || []).length, 1);
  assert.equal((html.match(/class="kw"/g) || []).length, 0);
  assert.equal(m.cycles, 1, "one cycle across the thermostat's cuts");

  // The thermostat cuts its elements: grey, the oven still baking.
  card = await oven("38", [...OVEN_BAKE.slice(0, -1), [-1, 38]]);
  assert.equal(card._items.phase, "baking");
  assert.equal(card._items.oven.heatOn, false);
  assert.doesNotMatch(card.shadowRoot.innerHTML, /stroke="#ff5a2a"/);

  card = await oven("38", OVEN_WARM);
  m = card._items;
  assert.equal(m.phase, "warm");
  html = card.shadowRoot.innerHTML;
  assert.match(html, /<span class="bpt">Keeping warm<\/span>/);
  assert.match(html, /Keeping warm for \d+ min/);
  assert.match(html, /stop-color="#ffb347"/, "the window glows amber");
  assert.equal((html.match(/class="kw"/g) || []).length, 1);

  // Freestanding: the cooker's hob on top; done, End on the display; off, no phase and the bands stay.
  card = await oven("0", [[-1440, 0], [-80, 2900], [-69, 38], ...thermo(-66, -10, 2, 3), [-10, 0]], { model: "freestanding" });
  m = card._items;
  assert.equal(m.state, "done");
  assert.equal(m.phase, undefined);
  html = card.shadowRoot.innerHTML;
  assert.match(html, /<rect x="102" y="18" width="76" height="8"/, "the hob on top");
  assert.match(html, />End</);
  assert.match(html, /class="ph"/);

  // The mini card says the phase too.
  card = await oven("2900", OVEN_BAKE, {}, "power-device-mini-card");
  assert.match(card.shadowRoot.innerHTML, /Baking for 59 min/);
});

test("an oven's cycle goes on across its thermostat's cuts under 10 min, not over", async (t) => {
  pin(t);
  const cycles = async (history) => (await make("power-device-card", { title: "Oven" }, makeHass({ watts: "0", history })))._items.cycles;
  assert.equal(await cycles([[-1440, 0], [-120, 2900], [-100, 0], [-92, 2900], [-80, 0]]), 1, "an 8-minute cut");
  assert.equal(await cycles([[-1440, 0], [-120, 2900], [-100, 0], [-88, 2900], [-80, 0]]), 2, "a 12-minute pause: two cycles");
});

test("a cooktop's level, zones and boost from its total power", () => {
  const hob = (w, o = {}) => json(pd.pdHob(w, o));
  assert.deepEqual(hob(0), { level: 0, lit: 0, boost: false });
  assert.deepEqual(hob(640), { level: 1, lit: 1, boost: false });
  assert.deepEqual(hob(2350), { level: 3, lit: 1, boost: false });
  // Above 3000 W on a single zone: boost; above 3700 W, a second zone is certain and no boost is told.
  assert.deepEqual(hob(3600), { level: 5, lit: 1, boost: true });
  assert.deepEqual(hob(3700), { level: 5, lit: 1, boost: true });
  assert.deepEqual(hob(3800), { level: 5, lit: 2, boost: false });
  assert.deepEqual(hob(7400), { level: 9, lit: 2, boost: false });
  assert.deepEqual(hob(7500), { level: 9, lit: 3, boost: false });
  // Never more zones than it has; its rated power sets the level.
  assert.equal(pd.pdHob(11000, { zones: 2 }).lit, 2);
  assert.equal(pd.pdHob(3600, { maxW: 3600 }).level, 9);
  assert.equal(pd.pdHob(5, { threshold: 10 }).lit, 0);
});

test("a cooktop card (#61): cooking, then boost; one zone glows, a second only when one cannot draw that much", async (t) => {
  pin(t);
  const hob = (watts, history, config = {}) => make("power-device-card", { title: "Induction hob", ...config }, makeHass({ watts, history }));
  const glows = (html) => (html.match(/fill="url\(#hz\w+\)" opacity=/g) || []).length;
  let card = await hob("2350", [[-1440, 0], [-16, 1800], [-4, 2350]]);
  let m = card._items;
  assert.equal(m.kind, "cooktop");
  assert.equal(m.phase, "cooking");
  assert.deepEqual(json(m.hob), { zones: 4, level: 3, lit: 1, boost: false });
  let html = card.shadowRoot.innerHTML;
  assert.match(html, /mdi:induction"/);
  assert.match(html, /<span class="bpt">Cooking<\/span>/);
  assert.match(html, /Cooking for 16 min/);
  assert.equal(glows(html), 1);
  assert.equal((html.match(/fill="#ff8a3c"/g) || []).length, 3, "three segments of the strip lit");
  assert.match(html, /<svg class="cv" viewBox="0 0 300 60"/, "no phase ribbon: the curve as for any other kind");

  card = await hob("3600", [[-1440, 0], [-8, 1500], [-3, 3600]]);
  m = card._items;
  assert.equal(m.phase, "boost");
  html = card.shadowRoot.innerHTML;
  assert.match(html, /<span class="bpt">Boost<\/span>/);
  assert.match(html, /Boost for 3 min/);
  assert.match(html, />P</);
  assert.equal(glows(html), 1);

  card = await hob("5200", [[-1440, 0], [-10, 5200]], { zones: 3 });
  m = card._items;
  assert.equal(m.phase, "cooking", "two zones: no boost told");
  assert.equal(glows(card.shadowRoot.innerHTML), 2);

  card = await hob("9000", [[-1440, 0], [-10, 9000]], { zones: 2, max_power: 11000 });
  assert.deepEqual(json(card._items.hob), { zones: 2, level: 8, lit: 2, boost: false });

  card = await hob("0", [[-1440, 0], [-40, 1800], [-20, 0]]);
  assert.equal(glows(card.shadowRoot.innerHTML), 0, "off: no zone glows");
});

test("editor: a cooktop's zones and rated power, and the oven's models", () => {
  const flat = (schema) => schema.flatMap((f) => (f.schema ? flat(f.schema) : [f]));
  for (const tag of ["power-device-card", "power-device-mini-card"]) {
    const ed = new (pd.customElements.get(`${tag}-editor`))();
    ed.appendChild = () => {};
    ed.setConfig({ type: `custom:${tag}`, entity: "sensor.fryer_power", kind: "cooktop" });
    ed.hass = makeHass();
    const fields = flat(ed._form.schema);
    const by = (n) => fields.find((f) => f.name === n);
    assert.deepEqual(json(by("zones").selector), { number: { min: 1, max: 4, step: 1, mode: "box" } });
    assert.equal(by("max_power").selector.number.unit_of_measurement, "W");
    assert.equal(ed._form.computeLabel(by("zones")), "Cooking zones");
    assert.match(ed._form.computeHelper(by("max_power")), /7400/);
    const kinds = by("kind").selector.select.options.map((o) => o.value);
    assert.ok(kinds.includes("oven") && kinds.includes("cooktop"));
    const models = by("model").selector.select.options;
    assert.deepEqual(json(models.filter((o) => ["built_in", "freestanding"].includes(o.value))), [
      { value: "built_in", label: "Built-in oven" },
      { value: "freestanding", label: "Freestanding cooker" },
    ]);
  }
});

// Review of #62: what the names told wrong, the phases' edge cases, the card's height, the cooktop's options.
test("names (#62 review): a Greek kitchen is no cooker, an induction charger no cooktop, and the ovens it missed", () => {
  const cases = {
    // "κουζίνα" is the kitchen too: a kitchen fridge, coffee maker or dishwasher stays what it is.
    "Ψυγείο κουζίνας": "fridge",
    "Καφετιέρα κουζίνας": "coffee",
    "Πλυντήριο πιάτων κουζίνα": "dishwasher",
    Κουζίνα: "plug",
    "Ελεύθερη κουζίνα": "oven",
    "Ηλεκτρική κουζίνα": "oven",
    // An induction charger or lamp is no cooktop.
    "Chargeur induction": "charger",
    "Chargeur à induction": "charger",
    "Wireless induction charger": "charger",
    "Induction lamp": "plug",
    // The Nordic compounds, the freestanding cookers in the card's languages, a second oven.
    Indbygningsovn: "oven",
    Inbyggnadsugn: "oven",
    "Cocina independiente": "oven",
    "Cucina a libera installazione": "oven",
    Fogão: "oven",
    Aragaz: "oven",
    "Готварска печка": "oven",
    "Brīvi stāvoša plīts": "oven",
    Шпорет: "oven",
    "Four 1": "oven",
    "Four 2": "oven",
    // Not an oven: a NAS's bays, a strip's outlets, a cooker hood in any of the cooktop's languages, an egg cooker.
    "NAS four bay": "homelab",
    "Four bay NAS": "homelab",
    "Four 4-way power strip": "multiplug",
    "Emhætte komfur": "plug",
    "Витяжка плита": "plug",
    "Egg cooker": "plug",
  };
  for (const [name, kind] of Object.entries(cases)) assert.equal(pd.pdKindOf(name), kind, name);
  assert.notEqual(pd.pdKindOf("Köksfläkt spis"), "oven");
  // Every language's own words for the kinds and models are found.
  for (const [lang, t] of Object.entries(pd.PD_I18N)) {
    for (const k of ["k_oven", "m_built_in", "m_freestanding"]) assert.equal(pd.pdKindOf(t[k]), "oven", `${lang} ${t[k]}`);
    assert.equal(pd.pdKindOf(t.k_cooktop), "cooktop", `${lang} ${t.k_cooktop}`);
  }
  // "range" as a word only: an orange oven is built in.
  assert.equal(pd.pdModelOf("oven", undefined, "Orange oven"), "built_in");
  assert.equal(pd.pdModelOf("oven", undefined, "Range"), "freestanding");
  assert.equal(pd.pdModelOf("oven", undefined, "Шпорет"), "freestanding");
});

test("an oven's phases (#62 review): kept warm after 20 min of baking only, baking again, breaks, short cycles", () => {
  const now = 1e12;
  const pts = (steps) => steps.map(([m, w, gap]) => ({ t: now + m * MIN, w, ...(gap ? { gap: true } : {}) }));
  const phases = (steps, start, end = 0) => json(pd.pdOvenPhases(pts(steps), { start: now + start * MIN, end: now + end * MIN }, { now, end: now + end * MIN }));
  // A low oven (its elements on a fifth of the time) bakes: no keeping warm.
  let p = phases([[-80, 2900], [-72, 38], ...thermo(-70, 0, 1, 4)], -80);
  assert.equal(p.preEnd, now - 72 * MIN);
  assert.equal(p.warmFrom, null, "a fifth of the time: still baking");
  // Barely heating right after its preheat: kept warm, but not before it has baked 20 minutes.
  p = phases([[-60, 2900], [-50, 38], ...thermo(-49, 0, 1, 9)], -60);
  assert.ok(p.warmFrom >= now - 30 * MIN, `kept warm from ${(p.warmFrom - now) / MIN} min`);
  // Kept warm, then heating again: baking again.
  p = phases([[-140, 2900], [-128, 38], ...thermo(-125, -80, 2, 3), ...thermo(-79, -40, 1, 9), ...thermo(-40, 0, 2, 2)], -140);
  assert.equal(p.warmFrom, null, "heating again: baking");
  p = phases([[-140, 2900], [-128, 38], ...thermo(-125, -80, 2, 3), ...thermo(-79, 0, 1, 9)], -140);
  assert.ok(p.warmFrom != null && p.warmFrom >= now - 85 * MIN && p.warmFrom <= now - 75 * MIN, "kept warm to the end");
  // A break in the history during the preheat is no thermostat's cut.
  p = phases([[-30, 2900], [-25, 0, true], [-24, 2900], [-15, 38], ...thermo(-14, 0, 2, 3)], -30);
  assert.equal(p.preEnd, now - 15 * MIN);
  // A cycle over before any cut (a grill for 10 minutes): baked, not all preheat.
  p = phases([[-20, 2900], [-10, 0]], -20, -10);
  assert.equal(p.preEnd, now - 20 * MIN);
  // The same, still running: preheating.
  p = phases([[-20, 2900]], -20);
  assert.equal(p.preEnd, now);
});

test("an oven's phases stay quick on a dense history (a clamp reporting every 5 s)", () => {
  const now = 1e12;
  const series = [];
  for (let t = now - 24 * 60 * MIN; t <= now; t += 5000) {
    const m = (now - t) / MIN;
    series.push({ t, w: m < 180 ? (m > 170 || Math.floor(m) % 5 < 2 ? 2900 : 38) : 1 });
  }
  const t0 = performance.now();
  for (let i = 0; i < 5; i++) pd.pdOvenPhases(series, { start: now - 180 * MIN, end: now }, { now });
  assert.ok((performance.now() - t0) / 5 < 40, "well under a frame");
});

test("an oven card (#62 review): its lamp alone is no cycle, its cooling fan ends it, its phases kept, its height", async (t) => {
  pin(t);
  const oven = (watts, history) => make("power-device-card", { title: "Oven" }, makeHass({ watts, history }));
  // Its door opened: the lamp alone, 25 W for 10 minutes.
  let card = await oven("25", [[-1440, 0], [-10, 25]]);
  assert.equal(card._items.state, "standby");
  assert.equal(card._items.cycles, 0);
  assert.doesNotMatch(card.shadowRoot.innerHTML, /Baking/);
  // Switched off 12 minutes ago after baking, its cooling fan still on: done, not baking nor keeping warm.
  card = await oven("30", [[-1440, 0], [-80, 2900], [-70, 38], ...thermo(-68, -12, 2, 3), [-12, 30]]);
  assert.equal(card._items.state, "done");
  assert.equal(card._items.cycles, 1);
  assert.equal(card._items.phase, undefined);
  assert.ok(card._items.cycle.kwh > 0);
  // Its cycle's energy counts its fan between the thermostat's cuts.
  const kwh = card._items.cycle.kwh;
  assert.ok(Math.abs(kwh - pd.pdAnalyse(card._items.series, { now: Date.now(), threshold: 10, gap: 10 * MIN, midnight: 0 }).cycles[0].kwh) < 0.01);
  // Kept warm, its elements cut for a few minutes, its fan on: its cycle runs until now.
  card = await oven("38", OVEN_WARM);
  assert.equal(card._items.state, "running");
  assert.equal(card._items.cycle.end, Date.now());
  assert.equal(card._items.phase, "warm");
  // Its phases kept between renders while nothing changed.
  card = await oven("2900", OVEN_BAKE);
  const before = [...card._ovenMemo.values()];
  card._sig = null;
  card._render();
  assert.deepEqual([...card._ovenMemo.values()], before);
  assert.ok([...card._ovenMemo.values()].every((v, i) => v === before[i]), "the same phases, not computed again");
  // The ribbon's row kept with no cycle in the 24 hours: the same height as with one.
  card = await oven("0", [[-1440, 0]]);
  assert.match(card.shadowRoot.innerHTML, /<svg class="cv rib" viewBox="0 0 300 68"/);
  assert.doesNotMatch(card.shadowRoot.innerHTML, /class="rb"/);
  // A preheat begun a minute ago: its segment stays inside the curve.
  card = await oven("2900", [[-1440, 0], [-1, 2900]]);
  const [, x, w] = /<rect class="ph" x="([\d.]+)" y="62" width="([\d.]+)"/.exec(card.shadowRoot.innerHTML);
  assert.ok(Number(x) + Number(w) <= 300.05, `${x} + ${w}`);
});

test("a cooktop (#62 review): a single plate, zones out of range, no boost on a small cooktop", async (t) => {
  pin(t);
  assert.deepEqual(
    [1, "1", 2, "3", 4, 0, -2, 7, "abc", "", undefined, null, 2.6].map((z) => pd.pdHobZones(z)),
    [1, 1, 2, 3, 4, 4, 4, 4, 4, 4, 4, 4, 3],
  );
  // Rated 3500 W: two zones may draw 3200 W, so no boost is told.
  assert.equal(pd.pdHob(3200, { maxW: 3500 }).boost, false);
  assert.equal(pd.pdHob(3200, { maxW: 7400 }).boost, true);
  const hob = (watts, config) => make("power-device-card", { title: "Induction hob", ...config }, makeHass({ watts, history: [[-1440, 0], [-5, Number(watts)]] }));
  let card = await hob("5200", { zones: 1 });
  assert.deepEqual(json(card._items.hob), { zones: 1, level: 7, lit: 1, boost: false });
  assert.equal((card.shadowRoot.innerHTML.match(/fill="url\(#hz\w+\)" opacity=/g) || []).length, 1);
  card = await hob("3200", { zones: 9, max_power: "0" });
  assert.deepEqual(json(card._items.hob), { zones: 4, level: 4, lit: 1, boost: true });
  card = await hob("3200", { max_power: "3500" });
  assert.equal(card._items.hob.boost, false);
  assert.equal(card._items.phase, "cooking");
  // Any other kind keeps its curve's height.
  card = await make("power-device-card", { title: "Plug" }, makeHass({ watts: "40", history: [[-1440, 0], [-5, 40]] }));
  assert.match(card.shadowRoot.innerHTML, /<svg class="cv" viewBox="0 0 300 60"/);
});
