// An update of the house that is not the card's writes nothing, and the question of the power button neither changes the
// height of the card (a page scrolled to its end would move) nor loses the keyboard.
import assert from "node:assert/strict";
import { test } from "node:test";
import { launch, mountCard, openPage } from "../scripts/screenshots/harness.mjs";
import { setup, wsFor } from "../scripts/screenshots/mock.mjs";

const browser = await launch().catch((err) => {
  if (process.env.CI) throw err;
  return null;
});
test.after(() => browser?.close());

for (const [tag, illustration] of [["power-device-card", true], ["power-device-mini-card", true], ["power-device-mini-card", false]]) {
  test(`${tag}, illustration ${illustration}: nothing written for nothing, same height with the question`, { skip: !browser && "no Chromium" }, async () => {
    for (const width of [220, 300, 460]) {
      const shot = { scene: "airfryer", theme: "light", config: {} };
      const { hass, config, now } = setup(shot, "en");
      const page = await openPage(browser, { theme: "light", width, ws: wsFor(shot), now });
      await mountCard(page, { tag, hass, config: { ...config, illustration, power_button_mode: "confirm" } });
      await page.waitForTimeout(300);
      const out = await page.evaluate(async () => {
        const frames = async () => {
          for (let n = 0; n < 4; n++) await new Promise(requestAnimationFrame);
        };
        const el = document.querySelector("#root").firstElementChild;
        const root = el.shadowRoot;
        const seen = new MutationObserver(() => {});
        seen.observe(root, { subtree: true, childList: true, attributes: true, characterData: true });
        for (let n = 0; n < 20; n++) el.hass = { ...el._hass, states: { ...el._hass.states, "sensor.other": { state: `${n}`, attributes: {} } } };
        const written = seen.takeRecords().length;
        const closed = el.offsetHeight;
        root.querySelector('[data-k="power"]').click();
        await frames();
        const popup = root.querySelector(".tpop").getBoundingClientRect();
        const card = root.querySelector("ha-card").getBoundingClientRect();
        const open = el.offsetHeight;
        root.querySelector('[data-k="pw-no"]').click();
        await frames();
        return { written, heights: [closed, open, el.offsetHeight], inside: popup.bottom <= card.bottom, focus: root.activeElement?.dataset.k };
      });
      assert.equal(out.written, 0, `${width} px`);
      assert.equal(new Set(out.heights).size, 1, `${width} px: ${out.heights}`);
      assert.ok(out.inside, `${width} px: the popup stays in the card`);
      assert.equal(out.focus, "power");
      await page.close();
    }
  });
}
