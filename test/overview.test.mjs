// The overview: which appliances, in which order, what is turned off with the others (in the sandbox), then its button,
// its unfolded card, its redraws and its editor in a real page (Chromium: `npx playwright install chromium`).
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { makeHass, st } from "./hass.mjs";
import { load } from "./load.mjs";

const pd = load();
const json = (v) => JSON.parse(JSON.stringify(v));
// The mock home with a fridge and a TV on plugs beside the air fryer, the TV drawing nothing and switched off.
const home = () => {
  const hass = makeHass();
  for (const [id, name, w, on] of [["fridge", "Kitchen fridge", "80", "on"], ["tv", "TV", "0", "off"]]) {
    hass.devices[id] = { area_id: "kitchen", name };
    for (const e of [`sensor.${id}_power`, `switch.${id}`]) hass.entities[e] = { device_id: id, platform: "shelly" };
    hass.states[`sensor.${id}_power`] = st(`sensor.${id}_power`, w, { device_class: "power", unit_of_measurement: "W", friendly_name: `${name} Power` });
    hass.states[`switch.${id}`] = st(`switch.${id}`, on, { friendly_name: name });
  }
  return hass;
};
const make = (config = {}, hass = home()) => {
  const card = new pd.cards["power-device-overview-card"]();
  card.setConfig({ type: "custom:power-device-overview-card", ...config });
  card.hass = hass;
  return card;
};
const ids = (card) => json(card._items.map((x) => x.id));
const html = (card) => card.shadowRoot.innerHTML;

test("the smart plugs of the home, what draws the most first; those of one room; a list in its own order", () => {
  assert.deepEqual(ids(make()), ["sensor.fryer_power", "sensor.fridge_power", "sensor.tv_power"]);
  assert.deepEqual(ids(make({ area: "laundry" })), []);
  assert.deepEqual(ids(make({ entities: ["sensor.tv_power", "sensor.washer_power", { entity: "sensor.fridge_power", hidden: true }, "sensor.fryer_power"] })), ["sensor.tv_power", "sensor.washer_power", "sensor.fryer_power"]);
  assert.deepEqual(ids(make({ entities: ["sensor.tv_power", "sensor.fryer_power"], sort: "power" })), ["sensor.fryer_power", "sensor.tv_power"]);
});

test("tiles: the share of the total, the room's name left out, no button on a fridge", () => {
  const card = make({ area: "kitchen" });
  const [fryer, fridge] = card._items;
  assert.equal(Math.round(fryer.share * 100), 94);
  assert.equal(fridge.name, "Fridge");
  assert.match(card._button(fryer), /data-k="a-sensor.fryer_power"/);
  assert.equal(card._button(fridge), "");
  assert.match(html(card), /class="banner/);
  assert.match(html(card), /2 of 3 running/);
  assert.match(html(card), /1\.3 kW/);
  assert.doesNotMatch(html(make({ illustration: false })), /class="banner/);
});

test("everything off takes two taps, and spares the fridge and what is always on", () => {
  const hass = home();
  const card = make({}, hass);
  card._all();
  // The second click of a double click is not a second tap.
  card._all();
  assert.deepEqual(hass.calls, []);
  assert.match(html(card), /class="ovall sure"/);
  card._sureAt = 0;
  card._all();
  assert.deepEqual(json(hass.calls), [["homeassistant", "turn_off", { entity_id: ["switch.fryer"] }]]);
  assert.doesNotMatch(html(card), /class="ovall sure"/);
  assert.doesNotMatch(html(make({ entities: [{ entity: "sensor.fryer_power", always_on: true }, "sensor.fridge_power"] })), /class="ovall/);
});

test("a single appliance is its own card, unfolded with its own options", () => {
  const card = make({ entities: [{ entity: "sensor.fryer_power", name: "Crisps", threshold: 50 }] });
  assert.doesNotMatch(html(card), /class="ovt/);
  assert.match(html(card), />Crisps</);
  assert.deepEqual(json(card._full(card._items[0])), ["power-device-card", { image: "auto", entity: "sensor.fryer_power", threshold: 50, title: "Crisps", illustration: false, animations: true }]);
  assert.match(html(make({ area: "laundry" })), /No power sensor found/);
});

// ── In a page ──
let harness;
try {
  harness = await import("../scripts/screenshots/harness.mjs");
} catch {}
const browser = await harness?.launch().catch(() => null);
after(() => browser?.close());

const live = (name, tag, run) =>
  test(name, { skip: !browser && "no Chromium" }, async () => {
    const page = await harness.openPage(browser, { theme: "light", width: 430 });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const { callService, callWS, calls, ws, ...hass } = home();
    await harness.mountCard(page, { tag, hass, config: { type: `custom:${tag}`, area: "kitchen" } });
    await page.evaluate((t) => {
      const el = document.querySelector("#root").querySelector(t);
      Object.assign(window, { el, calls: [], sent: [] });
      window.push = () => {
        el.hass = { ...el._hass, callService: async (...a) => void window.calls.push(a) };
      };
      window.push();
      el.addEventListener("config-changed", (ev) => window.sent.push(ev.detail.config));
    }, tag);
    try {
      await run(page);
      assert.deepEqual(errors, []);
    } finally {
      await page.close();
    }
  });

live("the plug's button switches it, a tap on the rest unfolds the card; nothing is drawn again for nothing", "power-device-overview-card", async (page) => {
  await page.locator(".ova").first().click();
  assert.deepEqual(await page.evaluate(() => window.calls), [["switch", "turn_off", { entity_id: "switch.fryer" }]]);
  assert.equal(await page.locator(".ovp").count(), 0);
  await page.locator(".hit").nth(1).click();
  assert.equal(await page.evaluate(() => window.el.shadowRoot.querySelector(".ovp power-device-card")._config.entity), "sensor.fridge_power");
  await page.locator(".ovclose").click();
  assert.equal(await page.locator(".ovp").count(), 0);
  const drawn = await page.evaluate(() => {
    let n = 0;
    const paint = window.el._paint;
    window.el._paint = (...a) => {
      n++;
      return paint.apply(window.el, a);
    };
    for (let i = 0; i < 5; i++) window.push();
    return n;
  });
  assert.equal(drawn, 0);
});

live("the editor: another appliance, one of its models, the order, automatic again", "power-device-overview-card-editor", async (page) => {
  const last = () => page.evaluate(() => window.sent.at(-1).entities);
  const pick = page.locator('[data-act="pick"]').first();
  await pick.click();
  await page.locator('[data-value="fridge"]').click();
  assert.deepEqual((await last())[0], { entity: "sensor.fryer_power", kind: "fridge" });
  await pick.click();
  await page.locator('[data-value="american"]').click();
  assert.deepEqual((await last())[0], { entity: "sensor.fryer_power", kind: "fridge", model: "american" });
  await pick.click();
  await page.locator('[data-value="kettle"]').click();
  assert.deepEqual((await last())[0], { entity: "sensor.fryer_power", kind: "kettle" });
  await page.locator(".grip").first().press("ArrowDown");
  assert.equal((await last())[0], "sensor.fridge_power");
  await pick.click();
  await page.locator(".reset").click();
  assert.equal(await last(), undefined);
});

live("a tile near the end of the page unfolds under its row: the page never goes up, nor when it is folded back", "power-device-overview-card", async (page) => {
  await page.setViewportSize({ width: 1000, height: 420 });
  await page.evaluate(() => {
    // As in Safari, nothing keeps in place what is on screen.
    document.documentElement.style.overflowAnchor = "none";
    for (const where of ["afterbegin", "beforeend"]) document.body.insertAdjacentHTML(where, '<div style="height: 900px"></div>');
  });
  const id = await page.locator(".ovt").last().getAttribute("data-id");
  const tile = page.locator(`.ovt[data-id="${id}"]`);
  const at = () => page.evaluate((id) => {
    const root = window.el.shadowRoot;
    const of = (n) => n?.getBoundingClientRect();
    return { y: Math.round(window.scrollY), tile: of(root.querySelector(`.ovt[data-id="${id}"]`)).bottom, panel: of(root.querySelector(".ovp"))?.top };
  }, id);
  await page.evaluate((id) => {
    const box = window.el.shadowRoot.querySelector(`.ovt[data-id="${id}"]`).getBoundingClientRect();
    window.scrollTo(0, window.scrollY + box.bottom - 300);
  }, id);
  const before = await at();
  await tile.locator(".hit").click({ position: { x: 90, y: 6 } });
  await page.waitForTimeout(700);
  const open = await at();
  assert.ok(open.y >= before.y, `${before.y} -> ${open.y}`);
  assert.ok(open.panel >= open.tile && open.panel - open.tile < 40, JSON.stringify(open));
  await tile.locator(".hit").click({ position: { x: 90, y: 6 } });
  await page.waitForTimeout(100);
  const folded = await at();
  assert.equal(folded.panel, undefined);
  assert.equal(folded.y, open.y);
  assert.ok(Math.abs(folded.tile - open.tile) < 1);
});

live("a device that changes keeps its place under the finger, then takes its own", "power-device-overview-card", async (page) => {
  const places = await page.evaluate(() => {
    const order = () => window.el._items.map((x) => x.id).join();
    const change = (patch) => {
      const hass = window.el._hass;
      window.el.hass = { ...hass, states: { ...hass.states, "sensor.fridge_power": { ...hass.states["sensor.fridge_power"], ...patch } } };
    };
    const before = order();
    window.el.shadowRoot.querySelector("ha-card").dispatchEvent(new Event("pointermove", { bubbles: true, composed: true }));
    change({ state: "3000" });
    const held = order();
    window.el._settled = 0;
    window.push();
    return { before, held, after: order() };
  });
  assert.equal(places.held, places.before);
  assert.notEqual(places.after, places.before);
});

test("a plug that measures nothing is on or off, never offline", () => {
  const hass = home();
  const plug = (id, state) => {
    hass.states[id] = st(id, state, { friendly_name: id, device_class: "outlet" });
    hass.entities[id] = { entity_id: id };
  };
  plug("switch.tv", "on");
  plug("switch.fridge", "off");
  plug("switch.lost", "unavailable");
  const card = make({ entities: ["switch.tv", "switch.fridge", "switch.lost"], illustration: false }, hass);
  assert.deepEqual(json(card._items.map((x) => [x.state, x.on, x.na])), [["Plug on", true, false], ["Off", false, false], ["Offline", false, true]]);
  assert.match(html(card), /1 of 3|1 \/ 3|1 running/i);
  assert.deepEqual(json(card._items.slice(0, 2).map((x) => x.m.watts)), [null, null], "no reading is not 0 W");
  const one = make({ entities: ["switch.tv"], illustration: false }, hass);
  assert.doesNotMatch(html(one), /Offline|0 W/);
});

live("the button of a tile is round and its icon in its middle, on a phone too", "power-device-overview-card", async (page) => {
  const seen = await page.evaluate(async () => {
    const out = [];
    for (const width of [800, 440, 360]) {
      document.querySelector("#root").style.width = document.body.style.width = `${width}px`;
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      for (const b of window.el.shadowRoot.querySelectorAll(".ova.pw")) {
        const [box, icon] = [b, b.querySelector("svg, ha-icon")].map((n) => n.getBoundingClientRect());
        out.push([box.width, box.height, Math.abs(icon.x + icon.width / 2 - box.x - box.width / 2) < 1, Math.abs(icon.y + icon.height / 2 - box.y - box.height / 2) < 1].join());
      }
    }
    return out;
  });
  assert.ok(seen.length >= 3);
  assert.deepEqual([...new Set(seen)], ["40,40,true,true"]);
});

test("a tile unfolds with its appliance drawn large, the user's own picture kept", () => {
  const full = (conf) => {
    const card = make({ entities: [{ entity: "sensor.fryer_power", ...conf }, "sensor.tv_power"], illustration: false });
    const [tag, config] = card._full(card._items[0]);
    const el = new pd.cards[tag]();
    el.setConfig(config);
    el.hass = home();
    return html(el);
  };
  assert.match(full({}), /class="pic drawn"[^>]*><svg/);
  assert.doesNotMatch(full({}), /src="auto"/);
  assert.match(full({ image: "/local/fryer.png" }), /<img src="\/local\/fryer.png"/);
  assert.doesNotMatch(full({ image: "/local/fryer.png" }), /pic drawn/);
  const mini = new pd.cards["power-device-mini-card"]();
  mini.setConfig({ entity: "sensor.fryer_power", illustration: false, image: "auto" });
  mini.hass = home();
  assert.doesNotMatch(html(mini), /src="auto"/);
});

test("the pictures a page can offer for a plug: every kind and its other models, in its language", () => {
  const all = pd.cards["power-device-overview-card"].pictures({ language: "fr" });
  const of = (kind, model) => all.filter((c) => c.kind === kind && c.model === model);
  assert.equal(of("network_switch").length, 1);
  assert.equal(of("fridge").length, 1);
  assert.equal(of("fridge", "wine").length, 1);
  assert.equal(of("fridge", "single").length, 0);
  assert.ok(all.every((c) => /^<svg/.test(c.art) && c.label && !/undefined|[km]_/.test(c.label)));
  assert.equal(new Set(all.map((c) => c.label)).size, all.length);
});
