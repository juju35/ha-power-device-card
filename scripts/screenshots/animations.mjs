// Records the animated states into screenshots/*.gif (needs ffmpeg).
// Usage: npm install && npm run build && node scripts/screenshots/animations.mjs
// CSS animations are paused and stepped frame by frame — each one by a fraction of its own cycle, so every GIF
// loops cleanly whatever the machine's speed.
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { cardClip, iconsFor, launch, mountCard, openPage, root } from "./harness.mjs";
import { setup, wsFor } from "./mock.mjs";
import { mine } from "./shard.mjs";

const FPS = 20;
const WIDTH = 460;

const frameName = (i) => `f${String(i).padStart(3, "0")}.png`;

// Every decoded frame (RGBA) and its timing, as ffmpeg's per-frame MD5 list: equal lists, same animation.
const decodedFrames = (file) =>
  execFileSync("ffmpeg", ["-loglevel", "error", "-i", file, "-pix_fmt", "rgba", "-f", "framemd5", "-"], { encoding: "utf8" })
    .split("\n")
    .filter((line) => line && !line.startsWith("#"))
    .join("\n");

// A deterministic GIF: frames stepped in paused animations (never the clock), the palette computed from those frames
// only, ordered (Bayer) dithering, bit-exact muxing. The file in place is only replaced when its decoded frames differ:
// GIF bytes can still vary with the ffmpeg build, and an unchanged animation must not show up as a change to commit.
const encode = (dir, out) => {
  const gif = join(dir, "out.gif");
  execFileSync("ffmpeg", [
    "-y", "-loglevel", "error", "-framerate", String(FPS), "-i", join(dir, "f%03d.png"),
    "-vf", `scale=${WIDTH + 32}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer:bayer_scale=4`,
    "-fflags", "+bitexact", "-flags", "+bitexact", "-loop", "0", gif,
  ]);
  const target = `${root}${out}`;
  mkdirSync(`${root}screenshots`, { recursive: true });
  const same = existsSync(target) && decodedFrames(target) === decodedFrames(gif);
  if (!same) copyFileSync(gif, target);
  console.log(`${out}${same ? " (unchanged)" : ""}`);
};

// Steps every CSS animation of the page to `frac` of its own cycle, and every SVG clock (the bubbles in the
// tank, SVG animations) to `frac` of `seconds`: a GIF of one cycle loops seamlessly.
// Collected from the document and every shadow root, walked by hand (document.getAnimations() does not reach into
// shadow roots here): a root's getAnimations() includes the animations of ::before / ::after, which
// Element.getAnimations() leaves out.
const step = (page, frac, seconds) =>
  page.evaluate(([f, secs]) => {
    const anims = new Set();
    const walk = (root) => {
      for (const a of root.getAnimations()) anims.add(a);
      for (const el of root.querySelectorAll("*")) {
        if (el.localName === "svg" && el.setCurrentTime) {
          el.pauseAnimations();
          el.setCurrentTime((3 + f) * secs);
        }
        if (el.shadowRoot) walk(el.shadowRoot);
      }
    };
    walk(document);
    for (const a of anims) {
      a.pause();
      const d = a.effect.getComputedTiming().duration;
      a.currentTime = (3 + f) * d;
    }
  }, [frac, seconds]);

// Two animation frames: the paused SVG clocks are only sampled at the next rendering, and a screenshot taken right after
// setCurrentTime() can still show the previous time on some runs (a byte-different GIF without any change to the card).
const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

// One cycle of the card's CSS animations, stepped frame by frame.
const recordCycle = async (page, dir, seconds) => {
  const clip = await cardClip(page, WIDTH);
  const frames = Math.round(FPS * seconds);
  for (let i = 0; i < frames; i++) {
    await step(page, i / frames, seconds);
    await settle(page);
    await step(page, i / frames, seconds);
    await page.screenshot({ path: join(dir, frameName(i)), clip, animations: "allow" });
  }
};

// ── The GIFs ─────────────────────────────────────────────────────────────────
const browser = await launch();

// The running appliances, in both themes: <name>.gif light, <name>-dark.gif dark. The air fryer steams, the microwave's
// dish turns in its lit inside while its display counts down, the TV's picture changes and its glow lights the wall,
// steam puffs from the rice cooker's vent and its Cook light blinks, a wisp rises while it keeps warm, steam puffs
// from the multicooker's valve, the washing machine's drum turns, the PC's fans spin, the rack's LEDs blink, the fridge's frost twinkles while its compressor
// dish turns in its lit inside while its display counts down, the bread maker's dough rises in its window, then its loaf
// bakes in a warm glow, the washing
// machine's drum turns, the PC's fans spin, the rack's LEDs blink, the fridge's frost twinkles while its compressor
// runs, the open fridge door's light and alert blink, the wine cooler frosts by its lit bottles, the chest freezer
// frosts, the filter coffee drips into its jug, then its plate glows, the shed's lamp flickers, the workshop's vent turns, smoke rises from the studio's chimney,
// the pool's water ripples, the Christmas tree's bulbs twinkle, the water heater's element glows and heat rises from it,
// the water heater that did not heat blinks its alert, the fan's blades turn and its breeze blows, cold air and
// snowflakes blow from the portable air conditioner, air rises from the drying dehumidifier and drops fall into its
// tank, the full one blinks its tank's lamp, the oven's fan turns behind its glowing elements (amber keeping warm), the
// cooktop's zones glow and heat rises from them, the e-bike's battery bars fill one after the other (SVG animations, one loop of 2.4 s, stepped with the page's SVG clock).
for (const theme of ["light", "dark"]) {
  const dark = theme === "dark";
  const suffix = dark ? "-dark" : "";
  for (const scene of ["airfryer", "microwave", "tv", "rice-cooker", "rice-cooker-warm", "multicooker", "bread-maker", "bread-maker-rising", "oven", "oven-warm", "cooktop", "cooktop-boost", "washer-running", "pc", "homelab", "network-switch", "fridge", "fridge-door", "fridge-wine", "freezer-chest", "coffee-filter", "coffee-filter-warm", "radiator", "radiator-towel", "radiator-climate", "outbuilding", "outbuilding-workshop", "outbuilding-studio", "outbuilding-pool", "tree", "water-heater", "water-heater-alert", "fan", "fan-ac", "dehumidifier", "dehumidifier-full", "ebike"]) {
    if (!mine()) continue;
    const name = `pd-${scene.replace("-running", "")}`;
    const s = { scene, theme };
    const { hass, config, now } = setup(s);
    const page = await openPage(browser, { theme, width: WIDTH, icons: iconsFor([]), label: `${name}${suffix}`, ws: wsFor(s), now });
    await mountCard(page, { tag: "power-device-card", hass, config: { ...config, show_graph: false }, dark });
    await page.waitForTimeout(300);
    const dir = mkdtempSync(join(tmpdir(), "pd-frames-"));
    await recordCycle(page, dir, 2.4);
    encode(dir, `screenshots/${name}${suffix}.gif`);
    rmSync(dir, { recursive: true });
    await page.close();
  }
}

await browser.close();
