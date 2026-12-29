// ── Illustration ─────────────────────────────────────────────────────────────
// The banner's room, 200 × 80, drawn to its right edge: the wall and what hangs on it, by room. The appliance stands
// on the banner's ground strip (a worktop, a desk, a floor) at x = 140. By night, darker.
import { PD_ACCENTS, PD_LOOP, PD_PILOT_COLORS } from "./core.js";

export const PD_WALLS = {
  kitchen: ["#e9eff1", "#dbe3e7", "#232a2f", "#2c3439"],
  laundry: ["#eaf0f3", "#dbe4e9", "#222a30", "#2b343a"],
  desk: ["#eceef5", "#e2e5f0", "#1d2333", "#262d40"],
  living: ["#f3ece2", "#eadfcf", "#272320", "#302a25"],
  garage: ["#e4e6e9", "#d6d9dd", "#24272b", "#2d3135"],
  rack: ["#e5e9ef", "#d8dee7", "#1e232a", "#272d35"],
  wall: ["#eef1f4", "#e3e7ec", "#23272c", "#2c3137"],
  garden: ["#dcecf7", "#cfe3f1", "#142036", "#1b2942"],
};

export const pdRoom = (room, night) => {
  const [wall, joint] = night ? PD_WALLS[room].slice(2) : PD_WALLS[room];
  const ink = night ? "#3a424b" : "#c4ccd3";
  const pale = night ? "#323a42" : "#ffffff";
  const grid = (y0, step) =>
    Array.from({ length: Math.ceil((80 - y0) / step) }, (_, i) => `<line x1="0" y1="${y0 + i * step}" x2="200" y2="${y0 + i * step}"/>`).join("") +
    Array.from({ length: Math.ceil(200 / step) }, (_, i) => `<line x1="${i * step}" y1="${y0}" x2="${i * step}" y2="80"/>`).join("");
  const back = {
    kitchen: `<g stroke="${joint}" stroke-width=".8">${grid(36, 11)}</g>
      <rect x="6" y="0" width="64" height="20" rx="2" fill="${pale}" stroke="${ink}"/><path d="M38 0v20" stroke="${ink}"/>
      <rect x="30" y="13" width="5" height="2" rx="1" fill="${ink}"/><rect x="41" y="13" width="5" height="2" rx="1" fill="${ink}"/>
      <rect x="22" y="62" width="12" height="18" rx="3" fill="${night ? "#4a5560" : "#cfd8dc"}"/><rect x="24" y="58" width="8" height="5" rx="1" fill="${night ? "#6b4c3a" : "#c49a6c"}"/>
      <rect x="40" y="66" width="20" height="14" rx="2" fill="${night ? "#5a4636" : "#d8b48a"}"/>`,
    laundry: `<g stroke="${joint}" stroke-width=".8">${grid(36, 11)}</g>
      <rect x="10" y="28" width="56" height="2.4" fill="${night ? "#4a4f56" : "#b9a68a"}"/>
      <rect x="14" y="16" width="9" height="12" rx="2" fill="#5aa9e6" opacity=".85"/><rect x="27" y="18" width="9" height="10" rx="2" fill="#d4537e" opacity=".85"/><rect x="40" y="15" width="8" height="13" rx="2" fill="#7cb87a" opacity=".85"/>
      <path d="M18 80l3-16h26l3 16z" fill="${night ? "#5b4a3a" : "#d9c3a0"}"/><path d="M22 64h24" stroke="${ink}"/>`,
    desk: `<rect x="12" y="8" width="34" height="26" rx="2" fill="${pale}" stroke="${ink}"/><path d="M16 30l9-11 6 6 5-4 7 9z" fill="${night ? "#4b5a78" : "#b9c6d8"}"/>
      <rect x="56" y="66" width="12" height="14" rx="3" fill="${night ? "#6b4c3a" : "#c49a6c"}"/><path d="M62 66c-8-9-2-16 0-18 2 2 8 9 0 18z" fill="#6fae6a"/>`,
    living: `<rect x="8" y="6" width="38" height="46" rx="2" fill="${night ? "#0d1a30" : "#cfe3f5"}" stroke="${pale}" stroke-width="3"/><path d="M27 6v46M8 29h38" stroke="${pale}" stroke-width="2"/>
      ${night ? '<circle cx="38" cy="16" r="5" fill="#e9e4c9"/><circle cx="40.5" cy="14.5" r="5" fill="#0d1a30"/>' : '<circle cx="38" cy="16" r="4" fill="#ffd166"/>'}
      <rect x="54" y="60" width="14" height="20" rx="3" fill="${night ? "#6b4c3a" : "#d8b48a"}"/><path d="M61 60c-9-10-3-18 0-20 3 2 9 10 0 20z" fill="#7fb47a"/>`,
    garage: `<rect x="6" y="6" width="66" height="44" rx="2" fill="${night ? "#3a3530" : "#d8c3a2"}"/>
      <g fill="${night ? "#2a2622" : "#b59c78"}">${Array.from({ length: 24 }, (_, i) => `<circle cx="${11 + (i % 8) * 8}" cy="${12 + Math.floor(i / 8) * 13}" r="1"/>`).join("")}</g>
      <path d="M18 14v22M14 14h8" stroke="${night ? "#8c96a3" : "#5b6470"}" stroke-width="3" stroke-linecap="round"/>
      <path d="M36 14l10 20M44 12l-6 4" stroke="${night ? "#8c96a3" : "#5b6470"}" stroke-width="3" stroke-linecap="round"/>
      <rect x="54" y="16" width="12" height="20" rx="2" fill="#e5484d"/>`,
    rack: `<rect x="0" y="0" width="200" height="5" fill="${night ? "#2f353e" : "#c4ccd6"}"/><path d="M10 5v14M40 5v10M70 5v18" stroke="${night ? "#4a5563" : "#9aa7b6"}" stroke-width="2"/>
      <rect x="14" y="40" width="40" height="28" rx="3" fill="${pale}" stroke="${ink}"/><path d="M20 48h28M20 54h20M20 60h24" stroke="${ink}" stroke-width="2"/>`,
    garden: night
      ? `<g fill="#e9e4c9">${[[14, 10], [36, 22], [58, 8], [80, 18], [70, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9"/>`).join("")}</g>
      <circle cx="90" cy="12" r="5" fill="#e9e4c9"/><circle cx="92.5" cy="10.5" r="5" fill="${wall}"/>
      <path d="M0 80V68q10-6 20 0t20 0 20 0 20 0 14 2V80z" fill="#1f3326"/><path d="M84 80V52q-6-2-6-9t8-10 10 6 2 9-8 6v26z" fill="#22382a"/>`
      : `<g fill="#ffffff" opacity=".85"><ellipse cx="22" cy="14" rx="12" ry="4"/><ellipse cx="30" cy="11" rx="7" ry="4"/><ellipse cx="70" cy="22" rx="10" ry="3.4"/></g>
      <path d="M0 80V68q10-6 20 0t20 0 20 0 20 0 14 2V80z" fill="#a9cf9a"/><path d="M86 80V58" stroke="#8a6a4a" stroke-width="2.2"/><circle cx="86" cy="50" r="9" fill="#8cc07c"/><circle cx="80" cy="54" r="6" fill="#9ccb8b"/>`,
    wall: `<rect x="0" y="74" width="200" height="6" fill="${night ? "#2f353d" : "#ffffff"}" stroke="${ink}" stroke-width=".6"/>
      <rect x="20" y="10" width="30" height="22" rx="2" fill="${pale}" stroke="${ink}"/><path d="M24 28l7-8 5 5 4-3 6 6z" fill="${night ? "#4b5a78" : "#b9c6d8"}"/>`,
  }[room];
  return `<rect width="200" height="80" fill="${wall}"/>${back}`;
};

// Steam rising above (x, y), when the appliance runs; still, three faint wisps; nothing otherwise.
export const pdSteam = (x, y, on, moving, gap = 9) =>
  on
    ? [0, 1, 2]
        .map((k) => {
          const d = `M${x + (k - 1) * gap} ${y}c-3-4 3-7 0-11`;
          if (!moving) return `<path d="${d}" stroke="#b7c3ca" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>`;
          const begin = ((k * PD_LOOP) / 3).toFixed(2);
          return `<path d="${d}" stroke="#b7c3ca" stroke-width="2" fill="none" stroke-linecap="round" opacity="0"><animate attributeName="opacity" values="0;.85;0" dur="${PD_LOOP}s" begin="${begin}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 3;0 -5" dur="${PD_LOOP}s" begin="${begin}s" repeatCount="indefinite"/></path>`;
        })
        .join("")
    : "";
// A blinking LED: `on` steady, `moving` blinking (each its own phase).
export const pdLed = (x, y, color, on, moving, phase = 0, r = 1.6) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${on ? color : "#59616b"}">${on && moving ? `<animate attributeName="opacity" values="1;.25;1" dur="${(PD_LOOP / 2).toFixed(2)}s" begin="${phase.toFixed(2)}s" repeatCount="indefinite"/>` : ""}</circle>`;
// A drum turning (washer, dryer): `parts` drawn around (cx, cy), one turn per loop.
export const pdSpin = (cx, cy, parts, moving) =>
  `<g>${parts}${moving ? `<animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="${PD_LOOP}s" repeatCount="indefinite"/>` : ""}</g>`;

// Frost: small crystals by (x, y) pairs, twinkling while the compressor runs; none when it rests.
export const pdFrost = (pts, on, moving) =>
  on
    ? pts
        .map(([x, y], k) => {
          const d = `M${x} ${y - 4}l3 4-3 4-3-4z`;
          return `<path d="${d}" fill="#74c0fc" opacity=".9">${moving ? `<animate attributeName="opacity" values=".15;.95;.15" dur="${PD_LOOP}s" begin="${((k * PD_LOOP) / pts.length).toFixed(2)}s" repeatCount="indefinite"/>` : ""}</path>`;
        })
        .join("")
    : "";
// A display: the temperature (or nothing) in blue, red when it is too warm.
export const pdLcd = (x, y, text, hot) =>
  `<rect x="${x}" y="${y}" width="15" height="7.5" rx="1.5" fill="#1d2128"/>${text ? `<text x="${x + 7.5}" y="${y + 5.8}" text-anchor="middle" font-family="Roboto,sans-serif" font-weight="700" font-size="5.5" fill="${hot ? "#ff8787" : "#74c0fc"}">${rcEsc(text)}</text>` : ""}`;
export const pdHandle = (x, y, l, horizontal = false) =>
  horizontal ? `<rect x="${x}" y="${y}" width="${l}" height="2.6" rx="1.3" fill="#adb5bd"/>` : `<rect x="${x}" y="${y}" width="2.6" height="${l}" rx="1.3" fill="#adb5bd"/>`;
// A door left open on the right of (x, y, w, h): the lit inside with its shelves, the door swung towards us.
export const pdOpenDoor = (x, y, w, h, moving) => {
  const shelves = [0.3, 0.55, 0.8].map((f) => `<path d="M${x + 2} ${y + h * f}h${w - 4}" stroke="#e9d8a6" stroke-width="1.2"/>`).join("");
  const out = w * 0.42;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff6d6"/>${shelves}
    <rect x="${x + 4}" y="${y + h * 0.55 - 6}" width="6" height="6" rx="1" fill="#ffa94d"/><rect x="${x + 12}" y="${y + h * 0.8 - 8}" width="5" height="8" rx="1" fill="#69db7c"/>
    <path d="M${x + w} ${y}l${out} -3v${h + 6}l-${out} -3z" fill="#f1f3f5" stroke="#adb5bd" stroke-width=".8"/>
    <rect x="${x + w + out - 5}" y="${y + 8}" width="2.4" height="${Math.min(22, h * 0.4)}" rx="1.2" fill="#adb5bd"/>
    <circle cx="${x + w / 2}" cy="${y + 4}" r="2" fill="#ffe066">${moving ? `<animate attributeName="opacity" values="1;.55;1" dur="${(PD_LOOP / 2).toFixed(2)}s" repeatCount="indefinite"/>` : ""}</circle>`;
};
// A fridge by model, centred on x = 140: white panels, handles, a display, frost while the compressor runs.
export const pdFridge = (model, { on, moving, door, night, temp, hot }) => {
  const body = night ? "#c3cad2" : "#f8f9fb";
  const edge = night ? "#8a939d" : "#c3cad2";
  const shine = `opacity="${night ? 0.12 : 0.55}"`;
  if (model === "american" || model === "multi_door") {
    const top = model === "american" ? 76 : 42;
    const doors =
      model === "american"
        ? `<rect x="114" y="18" width="16" height="22" rx="3" fill="#1d2128"/><path d="M122 28v7" stroke="#74c0fc" stroke-width="1.8" stroke-linecap="round"/>${pdHandle(134, 18, 30)}${door ? "" : pdHandle(143.4, 18, 30)}`
        : `${pdHandle(134, 14, 22)}${door ? "" : pdHandle(143.4, 14, 22)}<path d="M108 46h64M108 63h64" stroke="${edge}" stroke-width="1.3"/>${pdHandle(128, 51, 24, true)}${pdHandle(128, 69, 24, true)}`;
    return `<rect x="108" y="4" width="64" height="76" rx="5" fill="${model === "american" ? (night ? "#9aa3ad" : "#dfe4ea") : body}" stroke="${edge}"/>
      <rect x="109" y="5" width="12" height="74" rx="4" fill="#fff" ${shine}/><path d="M140 4v${top}" stroke="${edge}" stroke-width="1.3"/>${doors}
      ${pdLcd(150, 9, temp, hot)}${door ? pdOpenDoor(141, 5, 30, top - 2, moving) : ""}${pdFrost([[180, 22], [184, 40], [178, 56]], on && !door, moving)}`;
  }
  const split = model === "combi" ? 52 : null;
  return `<rect x="120" y="${split ? 4 : 8}" width="40" height="${split ? 76 : 72}" rx="5" fill="${body}" stroke="${edge}"/>
    <rect x="121" y="${split ? 5 : 9}" width="9" height="${split ? 74 : 70}" rx="4" fill="#fff" ${shine}/>
    ${split ? `<path d="M120 ${split}h40" stroke="${edge}" stroke-width="1.4"/>${pdHandle(152, 57, 14)}` : ""}
    ${door ? "" : pdHandle(152, split ? 14 : 20, 24)}${pdLcd(125, split ? 9 : 13, temp, hot)}
    ${door ? pdOpenDoor(121, split ? 5 : 9, 38, (split || 80) - (split ? 6 : 10), moving) : ""}${pdFrost([[168, 24], [172, 42], [166, 58]], on && !door, moving)}`;
};
// A wine cooler, centred on x = 140: a dark cabinet with a tinted glass door, wooden shelves of bottles lying down (their
// necks towards us, foil capsules), a soft light inside while it has power, its display on top; frost while the
// compressor runs. Its door left open swings out towards us, the inside lit brighter and its light blinking.
export const pdWine = ({ on, lit, moving, door, night, temp, hot, uid }) => {
  const frame = night ? "#3a414b" : "#343a40";
  const edge = night ? "#59616b" : "#212529";
  const wood = night ? "#8a5f3c" : "#b07a4a";
  const glassColors = ["#3d1420", "#1f3a2a", "#3d1420", "#24302a"];
  const foils = ["#b3243a", "#c9a227", "#7a1f2b", "#e9ecef", "#c9a227", "#b3243a"];
  const back = lit || door ? (night ? "#3a2a1f" : "#4a3424") : night ? "#181b20" : "#22262c";
  const rows = [22, 33, 44, 55, 66]
    .map((y, r) => {
      const bottles = [0, 1, 2, 3]
        .map((i) => {
          const x = 125 + i * 8;
          const k = (r * 4 + i) % foils.length;
          return `<circle cx="${x}" cy="${y}" r="3.4" fill="${glassColors[(r + i) % 4]}"/><circle cx="${x}" cy="${y}" r="1.6" fill="${foils[k]}"/><circle cx="${x - 1.2}" cy="${y - 1.4}" r=".7" fill="#ffffff" opacity=".35"/>`;
        })
        .join("");
      return `${bottles}<rect x="121" y="${y + 3.6}" width="32" height="1.8" rx=".6" fill="${wood}"/>`;
    })
    .join("");
  const light = lit || door ? `<rect x="121" y="16" width="32" height="58" fill="url(#wl${uid})"/>` : "";
  const inside = `<clipPath id="wc${uid}"><rect x="121" y="16" width="32" height="58" rx="1.5"/></clipPath>
    <g clip-path="url(#wc${uid})"><rect x="121" y="16" width="32" height="58" fill="${back}"/>${light}${rows}</g>`;
  const defs = `<defs><linearGradient id="wl${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd8a0" stop-opacity="${door ? 0.75 : 0.5}"/><stop offset="1" stop-color="#ffb366" stop-opacity="0"/></linearGradient></defs>`;
  const glass = door
    ? ""
    : `<rect x="121" y="16" width="32" height="58" rx="1.5" fill="#0b1a22" opacity="${lit ? 0.28 : 0.45}"/><path d="M125 16h7l-11 22v-12zM139 16h3l-21 44v-6z" fill="#ffffff" opacity="${night ? 0.06 : 0.12}"/>
      <rect x="121" y="16" width="32" height="58" rx="1.5" fill="none" stroke="${edge}" stroke-width="1"/>${pdHandle(156.5, 30, 28)}`;
  const swung = door
    ? `<path d="M162 5l16-3v76l-16-3z" fill="${frame}" stroke="${edge}" stroke-width=".8"/><path d="M164.5 15l10-1.6v58.6l-10-1.4z" fill="#0b1a22" opacity=".45"/><path d="M166 17l3-.5-3 11z" fill="#ffffff" opacity=".18"/>
      <rect x="175" y="32" width="2.2" height="24" rx="1.1" fill="#adb5bd"/>
      <rect x="129" y="16.4" width="16" height="1.6" rx=".8" fill="#ffe066">${moving ? `<animate attributeName="opacity" values="1;.55;1" dur="${(PD_LOOP / 2).toFixed(2)}s" repeatCount="indefinite"/>` : ""}</rect>`
    : "";
  return `${defs}<rect x="118" y="4" width="44" height="76" rx="4" fill="${frame}" stroke="${edge}"/>
    <rect x="119" y="5" width="6" height="74" rx="3" fill="#ffffff" opacity="${night ? 0.05 : 0.08}"/>
    ${pdLcd(132.5, 6.5, temp, hot)}${inside}${glass}${swung}
    <g stroke="${edge}" stroke-width=".9">${[0, 1, 2, 3, 4].map((i) => `<path d="M${126 + i * 6} 76.5h3.4"/>`).join("")}</g>
    ${pdFrost([[170, 24], [174, 42], [168, 58]], on && !door, moving)}`;
};
// A freezer: a chest (a lid on a low box) or an upright one with three drawers.
export const pdFreezer = (model, { on, moving, night, temp, hot }) => {
  const body = night ? "#c3cad2" : "#f8f9fb";
  const edge = night ? "#8a939d" : "#c3cad2";
  if (model === "chest")
    return `<rect x="98" y="44" width="84" height="36" rx="5" fill="${body}" stroke="${edge}"/><rect x="94" y="37" width="92" height="9" rx="3.5" fill="${night ? "#d0d6dd" : "#ffffff"}" stroke="${edge}"/>
      ${pdHandle(132, 47, 16, true)}${pdLcd(160, 54, temp, hot)}${pdLed(106, 56, "#34d399", true, false)}
      <rect x="100" y="66" width="80" height="2" rx="1" fill="${edge}" opacity=".5"/>${pdFrost([[112, 28], [128, 24], [144, 28], [160, 24], [176, 28]], on, moving)}`;
  const drawers = [0, 1, 2].map((k) => `<path d="M119 ${24 + k * 18.6}h42" stroke="${edge}" stroke-width="1.3"/>${pdHandle(131, 29 + k * 18.6, 18, true)}`).join("");
  return `<rect x="119" y="6" width="42" height="74" rx="5" fill="${body}" stroke="${edge}"/><rect x="120" y="7" width="9" height="72" rx="4" fill="#fff" opacity="${night ? 0.12 : 0.55}"/>
    ${pdLcd(125, 11, temp, hot)}${drawers}${pdFrost([[170, 26], [174, 44], [168, 60]], on, moving)}`;
};
// A filter coffee maker: coffee drips into the jug while it brews (the jug fills), then its plate glows red.
export const pdFilterCoffee = ({ on, moving, phase, night, uid }) => {
  const brewing = on && phase === "brewing";
  const warm = on && phase === "warm";
  const dark = night ? "#1b1f25" : "#343a40";
  const level = brewing
    ? `<rect x="122" y="58" width="22" height="11" fill="#6f4518">${moving ? `<animate attributeName="y" values="66;56;66" dur="${PD_LOOP}s" repeatCount="indefinite"/><animate attributeName="height" values="3;13;3" dur="${PD_LOOP}s" repeatCount="indefinite"/>` : ""}</rect>`
    : warm
      ? '<rect x="122" y="55" width="22" height="14" fill="#6f4518"/>'
      : "";
  const drip = brewing
    ? `<path d="M133 29v26" stroke="#6f4518" stroke-width="1.8" stroke-dasharray="2 3">${moving ? `<animate attributeName="stroke-dashoffset" values="10;0" dur="${(PD_LOOP / 4).toFixed(2)}s" repeatCount="indefinite"/>` : ""}</path>`
    : "";
  const plate = `<rect x="118" y="69" width="30" height="3" rx="1" fill="${warm ? "#ff6b6b" : "#59616b"}">${warm && moving ? `<animate attributeName="opacity" values="1;.55;1" dur="${PD_LOOP}s" repeatCount="indefinite"/>` : ""}</rect>`;
  return `${pdSteam(133, 40, warm, moving, 6)}<rect x="114" y="13" width="52" height="16" rx="5" fill="${dark}"/><rect x="150" y="29" width="16" height="44" fill="${dark}"/>
    <rect x="112" y="72" width="56" height="8" rx="3" fill="${dark}"/>${plate}${pdLed(158, 38, "#ff6b6b", on, false)}
    <clipPath id="j${uid}"><path d="M120 44h26l-2.4 25h-21.2z"/></clipPath><g clip-path="url(#j${uid})">${level}</g>
    <path d="M120 44h26l-2.4 25h-21.2z" fill="#e7f5ff" fill-opacity=".35" stroke="#adb5bd" stroke-width=".9"/>
    <path d="M146 48h3.5a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H145" stroke="#adb5bd" fill="none" stroke-width="2"/><rect x="127" y="41" width="12" height="3" rx="1" fill="${dark}"/>${drip}`;
};

// A radiator, drawn as the heating card draws it (ha-heating-card), in this card's room: a column radiator on the wall
// (`column`), an oil-filled one on its casters (`oil`) or a towel rail (`towel`). Its columns glow from the bottom up
// and heat rises while it heats, in `color` (orange heating; green eco, blue frost protection from its pilot wire).
export const pdRadiator = (model, { on, moving, uid, color, night }) => {
  const id = (n) => `${n}${uid}`;
  const steel = night ? ["#5b636e", "#8a94a0", "#4a525c"] : ["#d5dbe2", "#ffffff", "#c9d0d8"];
  const line = night ? "#6b7480" : "#c3cad2";
  const defs = `<defs><linearGradient id="${id("rc")}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${steel[0]}"/><stop offset=".45" stop-color="${steel[1]}"/><stop offset="1" stop-color="${steel[2]}"/></linearGradient>
    <linearGradient id="${id("rg")}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${color}" stop-opacity=".75"/><stop offset=".7" stop-color="${color}" stop-opacity=".18"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient>
    <radialGradient id="${id("rh")}" cx=".5" cy=".5" r=".5"><stop offset=".55" stop-color="${color}" stop-opacity=".35"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs>`;
  const glowAnim = moving ? `<animate attributeName="opacity" values=".55;1;.55" dur="${PD_LOOP}s" repeatCount="indefinite"/>` : "";
  const glow = (x, y, w, h, r) => (on ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#${id("rg")})">${glowAnim}</rect>` : "");
  const col = (x, y1, y2, w = 7) => `<rect x="${x}" y="${y1}" width="${w}" height="${y2 - y1}" rx="${w / 2}" fill="url(#${id("rc")})" stroke="${line}" stroke-width=".9"/>${glow(x, y1, w, y2 - y1, w / 2)}`;
  const waves = (xs, y) =>
    on
      ? `<g stroke="${color}" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".75">${xs
          .map((x, i) => {
            const a = moving ? `<animateTransform attributeName="transform" type="translate" values="0 3;0 -4" dur="${PD_LOOP}s" begin="${((i * PD_LOOP) / xs.length).toFixed(2)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="${PD_LOOP}s" begin="${((i * PD_LOOP) / xs.length).toFixed(2)}s" repeatCount="indefinite"/>` : "";
            return `<path d="M${x} ${y}q-2-2.5 0-5t0-5">${a}</path>`;
          })
          .join("")}</g>`
      : "";
  const led = `<circle cx="0" cy="0" r="1.3" fill="${on ? color : "#9aa5b1"}">${on && moving ? `<animate attributeName="opacity" values="1;.35;1" dur="${PD_LOOP}s" repeatCount="indefinite"/>` : ""}</circle>`;
  const ledAt = (x, y) => led.replace('cx="0" cy="0"', `cx="${x}" cy="${y}"`);
  if (model === "towel") {
    const bars = Array.from({ length: 11 }, (_, i) => {
      const y = 10 + i * 7;
      return `<rect x="17" y="${y}" width="46" height="3.2" rx="1.6" fill="url(#${id("rc")})" stroke="${line}" stroke-width=".5"/>${glow(17, y, 46, 3.2, 1.6)}`;
    }).join("");
    return `${defs}<svg x="117" y="16" width="46" height="64" viewBox="8 2 64 90" overflow="visible">
      ${on ? `<circle cx="40" cy="46" r="34" fill="url(#${id("rh")})"/>` : ""}${waves([10, 70], 40)}
      <rect x="14" y="6" width="5" height="80" rx="2.5" fill="url(#${id("rc")})" stroke="${line}" stroke-width=".6"/>
      <rect x="61" y="6" width="5" height="80" rx="2.5" fill="url(#${id("rc")})" stroke="${line}" stroke-width=".6"/>${bars}
      <path d="M27 22h26v38c-4 5-22 5-26 0z" fill="#ff922b"/><path d="M27 22h26v5H27z" fill="#e8590c"/>
      <path d="M33 29v28M40 29v30M47 29v28" fill="none" stroke="#fff" stroke-width=".8" opacity=".4"/>
      <rect x="57" y="79" width="12" height="8" rx="2" fill="#3a434e"/>${ledAt(63, 83)}</svg>`;
  }
  if (model === "oil") {
    const fins = Array.from({ length: 7 }, (_, i) => col(12 + i * 8.4, 30, 80)).join("");
    return `${defs}<svg x="108" y="18" width="64" height="62" viewBox="4 26 76 66" overflow="visible">${waves([22, 40, 58], 22)}
      <rect x="10" y="78" width="62" height="4" rx="2" fill="#8f9aa6"/>${fins}
      <rect x="4" y="44" width="9" height="18" rx="2.5" fill="#3a434e"/>${ledAt(8.5, 48)}<circle cx="8.5" cy="56" r="2.4" fill="#5d6874" stroke="#8f9aa6" stroke-width=".5"/>
      <circle cx="16" cy="87" r="3.4" fill="#3a434e"/><circle cx="66" cy="87" r="3.4" fill="#3a434e"/>
      <path d="M16 82v2M66 82v2" stroke="#8f9aa6" stroke-width="2"/></svg>`;
  }
  const columns = Array.from({ length: 7 }, (_, i) => col(8 + i * 8.6, 28, 84)).join("");
  return `${defs}<svg x="109" y="18" width="62" height="62" viewBox="4 26 75 63" overflow="visible">${waves([22, 40, 58], 22)}
    <rect x="12" y="82" width="4" height="6" rx="1" fill="#8f9aa6"/><rect x="60" y="82" width="4" height="6" rx="1" fill="#8f9aa6"/>${columns}
    <rect x="6" y="31" width="64" height="3.4" rx="1.7" fill="${steel[1]}" stroke="${line}" stroke-width=".6"/>
    <rect x="6" y="77" width="64" height="3.4" rx="1.7" fill="${steel[1]}" stroke="${line}" stroke-width=".6"/>
    <rect x="70" y="42" width="7" height="22" rx="2.2" fill="#3a434e"/>${ledAt(73.5, 47)}
    <circle cx="73.5" cy="56" r="2.2" fill="#5d6874" stroke="#8f9aa6" stroke-width=".5"/></svg>`;
};

// An outbuilding at the bottom of the garden, its feet on y = 80: a garden shed (`shed`), a workshop or garage
// (`workshop`), a lived-in annex or studio (`studio`) or a pool house (`pool_house`). Its windows light up with what it
// draws — dimly on standby, brightly in use — and in use it comes alive: a lamp flickers in the shed, the workshop's
// vent turns, smoke rises from the studio's chimney, the pool's water ripples. The door and the window open with their
// sensors; frost forms on the glass when it is too cold.
export const pdBuilding = (model, { on, standby, moving, night, door, win, frost }) => {
  const lit = on ? "#ffd27a" : standby ? (night ? "#d9b46a" : "#f3dfa6") : night ? "#1b2532" : "#a9c3d6";
  const inside = on || standby ? (night ? "#e7b75d" : "#ffe1a0") : night ? "#141a22" : "#3d4651";
  const frame = night ? "#c9d1d8" : "#ffffff";
  const flicker = on && moving ? `<animate attributeName="opacity" values="1;.78;1;.9;1" dur="${PD_LOOP}s" repeatCount="indefinite"/>` : "";
  // A window at (x, y), w × h: lit glass, its frame and cross bar; open, the sash swung out to the right.
  const pane = (x, y, w, h, bar = true) => {
    const glass = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${win ? inside : lit}">${flicker}</rect>`;
    const sash = win
      ? `<path d="M${x + w} ${y}l${(w * 0.45).toFixed(1)} 3v${h - 6}l-${(w * 0.45).toFixed(1)} 3z" fill="${night ? "#2a3644" : "#cfe0ec"}" stroke="${frame}" stroke-width="1.4"/>`
      : bar
        ? `<path d="M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}" stroke="${frame}" stroke-width="1.2"/>`
        : "";
    const ice = frost ? pdFrost([[x + w * 0.3, y + h * 0.55], [x + w * 0.72, y + h * 0.4]], true, moving) : "";
    return `${glass}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${frame}" stroke-width="1.6"/>${sash}${ice}`;
  };
  // A door at (x, y), w × h ending on the ground: closed, its leaf and handle; open, the inside and the leaf swung out.
  const leaf = (x, y, w, h, color, glass = false) =>
    door
      ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${inside}">${flicker}</rect><path d="M${x} ${y}l-${(w * 0.55).toFixed(1)} -3v${h + 3}l${(w * 0.55).toFixed(1)} 0z" fill="${color}" stroke="${night ? "#1b2027" : "#5b4636"}" stroke-width=".8"/>`
      : `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" stroke="${night ? "#1b2027" : "#5b4636"}" stroke-width=".8"/>${glass ? `<rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h * 0.42}" fill="${lit}">${flicker}</rect>` : ""}<circle cx="${x + w - 3.5}" cy="${y + h * 0.55}" r="1.3" fill="${night ? "#c9d1d8" : "#e8d9b0"}"/>`;
  // The light spilling on the ground from the lit windows and the open door.
  const spill = on || standby ? `<ellipse cx="140" cy="80" rx="40" ry="3" fill="#ffd27a" opacity="${on ? 0.45 : 0.22}"/>` : "";
  if (model === "workshop") {
    const wall = night ? "#59616b" : "#cfd4d9";
    const gate = night ? "#7a838d" : "#eef1f3";
    const slats = [0, 1, 2, 3, 4].map((k) => `<path d="M104 ${55 + k * 5}h40" stroke="${night ? "#5c646e" : "#c3cad1"}" stroke-width="1"/>`).join("");
    const opening = door
      ? `<rect x="104" y="50" width="40" height="30" fill="${inside}">${flicker}</rect><rect x="104" y="50" width="40" height="5" fill="${gate}" stroke="${night ? "#3d434b" : "#aab3bc"}" stroke-width=".8"/>`
      : `<rect x="104" y="50" width="40" height="30" fill="${gate}" stroke="${night ? "#3d434b" : "#aab3bc"}" stroke-width=".8"/>${slats}`;
    const blades = '<path d="M165 70l0-5M165 70l4.3 2.5M165 70l-4.3 2.5" stroke="#5b6470" stroke-width="2" stroke-linecap="round"/>';
    return `${spill}<rect x="98" y="38" width="86" height="42" fill="${wall}"/><path d="M93 41l96-12v7l-96 11z" fill="${night ? "#3a4048" : "#6b7480"}"/>
      ${opening}${pane(152, 46, 24, 13)}<rect x="157" y="62" width="16" height="16" rx="2" fill="${night ? "#3a4048" : "#e3e7ea"}" stroke="${night ? "#2a2f36" : "#9aa3ae"}"/>
      <circle cx="165" cy="70" r="6" fill="none" stroke="#5b6470" stroke-width="1"/>${pdSpin(165, 70, blades, on && moving)}`;
  }
  if (model === "studio") {
    const wall = night ? "#8c857a" : "#f4efe6";
    return `${pdSteam(164, 10, on, moving, 4)}${spill}<rect x="158" y="14" width="10" height="20" fill="${night ? "#5a4e46" : "#b46a4e"}"/><rect x="156" y="12" width="14" height="4" fill="${night ? "#4a403a" : "#8f513b"}"/>
      <rect x="102" y="40" width="76" height="40" fill="${wall}"/><path d="M94 42L140 13l46 29z" fill="${night ? "#3f4852" : "#5f6b78"}"/>
      <path d="M100 42h80" stroke="${night ? "#2c333b" : "#46505b"}" stroke-width="2"/>
      ${leaf(110, 52, 16, 28, night ? "#4b5a6a" : "#5b7ea6", true)}${pane(134, 50, 36, 18)}
      <rect x="132" y="68" width="40" height="2.4" fill="${night ? "#b9b2a6" : "#e0d8ca"}"/>`;
  }
  if (model === "pool_house") {
    const clad = night ? "#6b5640" : "#c99a6b";
    const water = `<rect x="174" y="72" width="30" height="8" fill="${night ? "#1f5f86" : "#5ec1ea"}"/>${
      on
        ? `<path d="M176 75q3-2 6 0t6 0 6 0 6 0" stroke="#e8f7ff" stroke-width="1" fill="none" opacity=".85">${moving ? `<animateTransform attributeName="transform" type="translate" values="0 0;-6 0;0 0" dur="${PD_LOOP}s" repeatCount="indefinite"/>` : ""}</path>`
        : ""
    }<rect x="172" y="71" width="32" height="2" fill="${night ? "#9aa3ae" : "#eef1f3"}"/>`;
    const slide = door
      ? `<rect x="110" y="48" width="36" height="32" fill="${inside}">${flicker}</rect><rect x="128" y="48" width="18" height="32" fill="${lit}" opacity=".55" stroke="${frame}" stroke-width="1.4"/>`
      : `<rect x="110" y="48" width="36" height="32" fill="${lit}">${flicker}</rect><path d="M128 48v32" stroke="${frame}" stroke-width="1.6"/>`;
    const beams = [0, 1, 2, 3].map((k) => `<rect x="${170 + k * 7}" y="33" width="3" height="4" fill="${night ? "#8a939d" : "#ffffff"}"/>`).join("");
    return `${spill}<rect x="104" y="40" width="64" height="40" fill="${clad}"/><g stroke="${night ? "#5a4733" : "#b5885c"}" stroke-width=".8">${[46, 52, 58, 64, 70, 76].map((y) => `<path d="M104 ${y}h64"/>`).join("")}</g>
      <rect x="98" y="34" width="76" height="6" rx="1" fill="${night ? "#c9d1d8" : "#ffffff"}" stroke="${night ? "#8a939d" : "#c9d1d8"}" stroke-width=".6"/>
      <rect x="170" y="33" width="28" height="2" fill="${night ? "#8a939d" : "#ffffff"}"/>${beams}<path d="M196 35v37" stroke="${night ? "#8a939d" : "#ffffff"}" stroke-width="2"/>
      ${slide}<rect x="110" y="48" width="36" height="32" fill="none" stroke="${frame}" stroke-width="1.6"/>${pane(152, 50, 11, 12, false)}${water}`;
  }
  // The garden shed: wooden planks, a gabled roof, a plank door and a small window; a lamp hangs inside.
  const wood = night ? "#5a4330" : "#b07d4f";
  const planks = Array.from({ length: 11 }, (_, i) => `<path d="M${110 + i * 6} 42v38" stroke="${night ? "#4a3626" : "#9a6a40"}" stroke-width=".9"/>`).join("");
  return `${spill}<rect x="106" y="42" width="68" height="38" fill="${wood}"/>${planks}
    <path d="M98 44L140 18l42 26z" fill="${night ? "#3d3530" : "#6b4a3a"}"/><path d="M98 44L140 18l42 26" stroke="${night ? "#2a2420" : "#523628"}" stroke-width="2.5" fill="none" stroke-linejoin="round"/>
    <circle cx="140" cy="33" r="3.2" fill="${on ? "#ffd27a" : night ? "#2a3644" : "#f2e6d0"}" stroke="${night ? "#2a2420" : "#523628"}" stroke-width="1">${flicker}</circle>
    ${leaf(118, 50, 18, 30, night ? "#6b5039" : "#c79566")}${pane(148, 52, 16, 13)}`;
};

// A Christmas tree in the living room, its trunk on y = 80, presents at its feet: lit, its bulbs glow in their colours
// and twinkle one after the other, its star shines; off, they are grey.
export const PD_FESTIVE_COLORS = ["#ff5a5f", "#ffd166", "#4cc9f0", "#b388ff", "#7bd389"];
export const pdTree = ({ on, moving, night }) => {
  const spots = [[50, 18], [42, 34], [58, 38], [34, 54], [50, 50], [66, 56], [26, 74], [42, 70], [58, 74], [74, 70]];
  const off = night ? "#55606b" : "#c9d1d8";
  const bulbs = spots
    .map(([x, y], k) => {
      const twinkle = on && moving ? `<animate attributeName="opacity" values="1;.3;1" dur="${PD_LOOP}s" begin="${((k * PD_LOOP) / spots.length).toFixed(2)}s" repeatCount="indefinite"/>` : "";
      return `<circle cx="${x}" cy="${y}" r="3.2" fill="${on ? PD_FESTIVE_COLORS[k % PD_FESTIVE_COLORS.length] : off}">${twinkle}</circle>`;
    })
    .join("");
  const green = night ? ["#24603d", "#1c4e31"] : ["#2f7d4f", "#256b42"];
  const gift = (x, w, h, box, ribbon) => `<rect x="${x}" y="${80 - h}" width="${w}" height="${h}" rx="1.2" fill="${box}"/><rect x="${x + w / 2 - 1}" y="${80 - h}" width="2" height="${h}" fill="${ribbon}"/>`;
  return `<g transform="translate(104 4) scale(.72 .76)"><path d="M50 6L74 40H64L84 64H72L92 84H8L28 64H16L36 40H26Z" fill="${green[0]}" stroke="${green[1]}"/>
    <path d="M36 40q14 8 28 0M28 64q22 10 44 0" stroke="#e8c96a" stroke-width="1.2" fill="none" opacity=".75"/>${bulbs}
    <path d="M50 0l2.4 4.6h5l-4 3.4 1.6 5-5-3-5 3 1.6-5-4-3.4h5z" fill="${on ? "#ffc83d" : night ? "#7a6c52" : "#c9b48a"}"/><rect x="44" y="84" width="12" height="16" rx="2" fill="#a0522d"/></g>
    ${gift(110, 14, 11, "#e05252", "#ffd166")}${gift(158, 12, 8, "#4c8fd6", "#ffffff")}${gift(171, 9, 12, "#7bd389", "#e05252")}`;
};

// A water heater on the laundry's wall, its pipes down to the floor (y = 80): a vertical tank (`vertical`) with a window
// on its heating element, or a horizontal one on wall brackets (`horizontal`). Heating, the element glows, the tank
// warms from the bottom up, heat rises and the indicator blinks in `accent`; at temperature (`ready`) the indicator is
// green; when it did not heat (`alarm`), the indicator and a red badge blink, the dial reads cold and frost shows.
export const pdWaterHeater = (model, { on, ready, alarm, moving, uid, night, accent }) => {
  const id = (n) => `${n}${uid}`;
  const body = night ? "#c3cad2" : "#f8f9fb";
  const edge = night ? "#8a939d" : "#c3cad2";
  const cap = night ? "#a9b2bc" : "#e3e7ec";
  const shine = night ? 0.12 : 0.55;
  const steel = "#8f9aa6";
  const glowAnim = moving ? `<animate attributeName="opacity" values=".55;1;.55" dur="${PD_LOOP}s" repeatCount="indefinite"/>` : "";
  const blink = moving ? `<animate attributeName="opacity" values="1;.35;1" dur="${PD_LOOP}s" repeatCount="indefinite"/>` : "";
  const lamp = alarm ? "#e03131" : on ? accent : ready ? "#2e9d5a" : null;
  const led = (x, y) => `<circle cx="${x}" cy="${y}" r="1.6" fill="${lamp || "#59616b"}">${(on || alarm) && moving ? `<animate attributeName="opacity" values="1;.25;1" dur="${(PD_LOOP / 2).toFixed(2)}s" repeatCount="indefinite"/>` : ""}</circle>`;
  // The dial: its needle up when hot, down-left (blue) when cold.
  const dial = (x, y) =>
    `<circle cx="${x}" cy="${y}" r="5" fill="#fff" stroke="${edge}"/><path d="M${x} ${y}${alarm ? "l-2.6 2.6" : "l2.6-2.6"}" stroke="${alarm ? "#3b82f6" : on ? accent : ready ? "#2e9d5a" : "#59616b"}" stroke-width="1.3" stroke-linecap="round"/>`;
  const pipes = (xc, xh, y0) =>
    `<path d="M${xc} ${y0}V80" stroke="${night ? "#3d7fb8" : "#4dabf7"}" stroke-width="2.6"/><path d="M${xh} ${y0}V80" stroke="${night ? "#c0504d" : "#ff6b6b"}" stroke-width="2.6"/>
    <rect x="${xc - 3.5}" y="72" width="7" height="5" rx="1.2" fill="${night ? "#7a838d" : "#adb5bd"}"/><rect x="${xc + 3.5}" y="73.5" width="3" height="2" fill="#e5484d"/>`;
  const waves = (xs, y) =>
    on
      ? `<g stroke="${accent}" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".75">${xs
          .map((x, i) => {
            const b = ((i * PD_LOOP) / xs.length).toFixed(2);
            const a = moving ? `<animateTransform attributeName="transform" type="translate" values="0 3;0 -4" dur="${PD_LOOP}s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="${PD_LOOP}s" begin="${b}s" repeatCount="indefinite"/>` : "";
            return `<path d="M${x} ${y}q-2-2.5 0-5t0-5">${a}</path>`;
          })
          .join("")}</g>`
      : "";
  const badge = (x, y) => (alarm ? `<g>${blink}<circle cx="${x}" cy="${y}" r="6" fill="#e03131"/><path d="M${x} ${y - 3.5}v4.2M${x} ${y + 3}v.3" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></g>` : "");
  const warm = (x, y, w, h) =>
    `<defs><linearGradient id="${id("wg")}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${accent}" stop-opacity=".55"/><stop offset=".6" stop-color="${accent}" stop-opacity=".12"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></linearGradient></defs>${
      on ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id("wg")})">${glowAnim}</rect>` : ""
    }`;
  if (model === "horizontal") {
    return `<defs><clipPath id="${id("wt")}"><rect x="100" y="22" width="78" height="34" rx="16"/></clipPath></defs>${waves([118, 138, 158], 18)}
    <path d="M114 22V12h6M164 22V12h-6" stroke="${steel}" stroke-width="2.4" fill="none"/>${pipes(162, 170, 54)}
    <rect x="100" y="22" width="78" height="34" rx="16" fill="${body}" stroke="${edge}"/>
    <g clip-path="url(#${id("wt")})">${warm(100, 22, 78, 34)}<rect x="160" y="22" width="20" height="34" fill="${cap}"/><path d="M160 22v34" stroke="${edge}"/></g>
    <rect x="104" y="25" width="54" height="4" rx="2" fill="#fff" opacity="${shine}"/>
    <rect x="132" y="33" width="20" height="14" rx="5" fill="${night ? "#1d2128" : "#2b3038"}"/>${on ? `<ellipse cx="142" cy="40" rx="9" ry="6" fill="${accent}" opacity=".35">${glowAnim}</ellipse>` : ""}
    <path d="M136 43V38a2 2 0 0 1 4 0v5M144 43V38a2 2 0 0 1 4 0v5" fill="none" stroke="${on ? "#ff5a1f" : night ? "#6b7480" : "#9aa3ae"}" stroke-width="1.8" stroke-linecap="round"/>
    <rect x="132" y="33" width="20" height="14" rx="5" fill="none" stroke="${edge}"/>
    ${dial(118, 40)}${led(169, 39)}${badge(178, 18)}${pdFrost([[106, 66], [118, 72]], alarm, moving)}`;
  }
  return `<defs><clipPath id="${id("wt")}"><rect x="124" y="4" width="32" height="66" rx="15"/></clipPath></defs>
    <rect x="119" y="14" width="6" height="4" rx="1" fill="${steel}"/><rect x="119" y="52" width="6" height="4" rx="1" fill="${steel}"/>${waves([114, 166], 40)}
    ${pipes(134, 146, 68)}
    <rect x="124" y="4" width="32" height="66" rx="15" fill="${body}" stroke="${edge}"/>
    <g clip-path="url(#${id("wt")})">${warm(124, 4, 32, 66)}<rect x="124" y="60" width="32" height="12" fill="${cap}"/><path d="M124 60h32" stroke="${edge}" stroke-width="1"/></g>
    <rect x="126" y="8" width="5" height="50" rx="2.5" fill="#fff" opacity="${shine}"/>${dial(140, 20)}
    <rect x="130" y="34" width="20" height="24" rx="5" fill="${night ? "#1d2128" : "#2b3038"}"/>${on ? `<ellipse cx="140" cy="50" rx="10" ry="8" fill="${accent}" opacity=".35">${glowAnim}</ellipse>` : ""}
    <path d="M135 55V40a2.5 2.5 0 0 1 5 0v15M140 55V42a2.5 2.5 0 0 1 5 0v13" fill="none" stroke="${on ? "#ff5a1f" : night ? "#6b7480" : "#9aa3ae"}" stroke-width="2" stroke-linecap="round">${on && moving ? `<animate attributeName="stroke" values="#ff5a1f;#ffb347;#ff5a1f" dur="${PD_LOOP}s" repeatCount="indefinite"/>` : ""}</path>
    <rect x="130" y="34" width="20" height="24" rx="5" fill="none" stroke="${edge}"/>${led(140, 65)}${badge(162, 8)}${pdFrost([[112, 62], [168, 54]], alarm, moving)}`;
};

// A microwave on the worktop, centred on x = 140. Running: the inside lit, the dish turning on its plate, the display
// counting down; on standby, the display shows the time (`clock`); otherwise dark, the door shut.
export const pdMicrowave = ({ on, standby, moving, night, clock = "12:00" }) => {
  const steel = night ? ["#4a515b", "#30353c", "#666e79"] : ["#fbfcfe", "#dfe4ea", "#b9c1cb"];
  const inside = on ? "#ffe39a" : night ? "#14181d" : "#2a2f36";
  // The display: a countdown ticking from 0:45 to 0:44 each loop while it runs, the time on standby.
  const lcd = (text, color, k = 0) => {
    const tick = moving ? `<animate attributeName="opacity" values="${k ? "0;1" : "1;0"}" dur="${PD_LOOP}s" calcMode="discrete" repeatCount="indefinite"/>` : "";
    return `<text x="168.5" y="46.6" text-anchor="middle" font-family="Roboto,sans-serif" font-weight="700" font-size="5" fill="${color}"${k ? ' opacity="0"' : ""}>${text}${tick}</text>`;
  };
  const display = on ? lcd("0:45", "#ffb347") + (moving ? lcd("0:44", "#ffb347", 1) : "") : standby ? lcd(rcEsc(clock), "#34d399") : "";
  const dish = `<path d="M124 67q0-7 7-7t7 7z" fill="${on ? "#5aa9e6" : night ? "#2c3440" : "#3d4651"}"/><path d="M126 63.5h3" stroke="#ffffff" stroke-opacity=".7" stroke-width="1.2" stroke-linecap="round"/>`;
  const turning = moving ? `<g>${dish}<animateTransform attributeName="transform" type="translate" values="0 0;5 0;0 0;-5 0;0 0" dur="${PD_LOOP}s" repeatCount="indefinite"/></g>` : dish;
  const glow = on ? `<rect x="110" y="44" width="40" height="24" rx="1.5" fill="#fff6d6" opacity=".55">${moving ? `<animate attributeName="opacity" values=".55;.3;.55" dur="${(PD_LOOP / 2).toFixed(2)}s" repeatCount="indefinite"/>` : ""}</rect>` : "";
  const buttons = [0, 1, 2, 3].map((k) => `<rect x="${162 + (k % 2) * 7}" y="${52 + Math.floor(k / 2) * 5}" width="5" height="3" rx="1" fill="${steel[2]}"/>`).join("");
  return `<rect x="100" y="34" width="80" height="44" rx="5" fill="${steel[1]}" stroke="${steel[2]}"/>
    <rect x="104" y="38" width="54" height="36" rx="3" fill="${steel[0]}" stroke="${steel[2]}"/>
    <rect x="108" y="42" width="44" height="28" rx="2" fill="${night ? "#1b1f25" : "#2b2f36"}"/><rect x="110" y="44" width="40" height="24" rx="1.5" fill="${inside}"/>${glow}
    <ellipse cx="131" cy="67" rx="14" ry="2.4" fill="${on ? "#f8f1dc" : night ? "#252b33" : "#4a505a"}"/>${turning}
    <rect x="153.5" y="44" width="2.4" height="26" rx="1.2" fill="#adb5bd"/>
    <rect x="161" y="41" width="15" height="7.5" rx="1.5" fill="#12151b"/>${display}${buttons}
    <circle cx="168.5" cy="68" r="4.5" fill="${steel[0]}" stroke="${steel[2]}"/><path d="M168.5 64.5v3" stroke="#59616b" stroke-width="1.2" stroke-linecap="round"/>
    <rect x="106" y="78" width="10" height="2" rx="1" fill="#5b6470"/><rect x="164" y="78" width="10" height="2" rx="1" fill="#5b6470"/>`;
};

// A TV on a low TV stand in the living room, centred on x = 140: a flat screen on its foot, a box and a console on the
// stand. On, the screen shows a landscape whose sky and light change slowly, a sheen slides across it, and its bluish
// glow lights the wall around it — over the whole room by night; on standby the screen is black, a small red
// LED lit; off, nothing is lit.
export const pdTv = ({ on, standby, moving, night, uid }) => {
  const id = (n) => `${n}${uid}`;
  const wood = night ? ["#5a4434", "#4a382b", "#2f241c"] : ["#c79a6b", "#b78858", "#8a6440"];
  const bezel = night ? "#0c0e12" : "#1a1d23";
  const dur = `${PD_LOOP}s`;
  const anim = (attr, values, extra = "") => (moving ? `<animate attributeName="${attr}" values="${values}" dur="${dur}" repeatCount="indefinite"${extra}/>` : "");
  // The screen's glow on the wall, its colour drifting with the picture.
  const glow = on
    ? `<defs><radialGradient id="${id("tg")}"><stop offset="0" stop-color="${night ? "#7fb2ff" : "#9cc4ff"}" stop-opacity="${night ? 0.55 : 0.35}">${anim("stop-color", night ? "#7fb2ff;#9a8cff;#7fb2ff" : "#9cc4ff;#b9b0ff;#9cc4ff")}</stop><stop offset="1" stop-color="#7fb2ff" stop-opacity="0"/></radialGradient></defs>
      <ellipse cx="140" cy="36" rx="${night ? 96 : 62}" ry="${night ? 52 : 34}" fill="url(#${id("tg")})">${anim("opacity", ".85;1;.85")}</ellipse>`
    : "";
  // The picture: a sky turning from day to dusk and back, the sun going down and up, two hills, a sheen.
  const picture = on
    ? `<defs><linearGradient id="${id("ts")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f86e8">${anim("stop-color", "#4f86e8;#6b6fdc;#4f86e8")}</stop><stop offset="1" stop-color="#a8d8f0">${anim("stop-color", "#a8d8f0;#f6c39a;#a8d8f0")}</stop></linearGradient>
      <linearGradient id="${id("tl")}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <clipPath id="${id("tc")}"><rect x="104.5" y="14.5" width="71" height="39" rx="1"/></clipPath></defs>
      <g clip-path="url(#${id("tc")})"><rect x="104.5" y="14.5" width="71" height="39" fill="url(#${id("ts")})"/>
      <circle cx="152" cy="30" r="5" fill="#ffe08a">${anim("cy", "28;31;28")}</circle>
      <path d="M104 46q14-12 30-4t26-6 16 2v16h-72z" fill="#3f9a63"/><path d="M104 50q20-8 40-2t32-4v10h-72z" fill="#2f7d4f"/>
      <rect x="${moving ? 70 : 118}" y="10" width="16" height="48" fill="url(#${id("tl")})" transform="skewX(-20)">${moving ? `<animate attributeName="x" values="70;200" dur="${dur}" repeatCount="indefinite"/>` : ""}</rect></g>`
    : `<rect x="104.5" y="14.5" width="71" height="39" rx="1" fill="${night ? "#07080b" : "#11141a"}"/><path d="M110 17l22 0-26 34v-30z" fill="#fff" opacity="${night ? 0.04 : 0.07}"/>`;
  const led = (x, y, color) => `<circle cx="${x}" cy="${y}" r="1" fill="${color}"/>`;
  return `${glow}
    <rect x="102" y="12" width="76" height="44" rx="2.5" fill="${bezel}"/>${picture}
    ${led(140, 54.6, on ? "#ffffff" : standby ? "#ff4d4f" : bezel)}
    <rect x="137" y="56" width="6" height="6" fill="${bezel}"/><rect x="127" y="61.5" width="26" height="2.5" rx="1.2" fill="${bezel}"/>
    <rect x="104" y="58.5" width="18" height="5.5" rx="1.2" fill="${night ? "#3a414b" : "#2b3038"}"/>${led(119, 61.2, on ? "#34d399" : standby ? "#ff4d4f" : "#59616b")}
    <rect x="158" y="56" width="18" height="8" rx="2" fill="${night ? "#d5dbe1" : "#f4f6f8"}" stroke="${night ? "#8a939d" : "#c3cad2"}" stroke-width=".7"/><path d="M161 60h10" stroke="${night ? "#8a939d" : "#c3cad2"}" stroke-width=".8"/>${led(173.5, 60, on ? "#4dabf7" : "#9aa3ae")}
    <rect x="96" y="64" width="88" height="13" rx="2" fill="${wood[0]}"/><rect x="96" y="64" width="88" height="2" rx="1" fill="${wood[1]}"/>
    <path d="M125.3 67v8M154.7 67v8" stroke="${wood[2]}" stroke-width=".8"/><rect x="108" y="70" width="8" height="1.6" rx=".8" fill="${wood[2]}"/><rect x="136" y="70" width="8" height="1.6" rx=".8" fill="${wood[2]}"/><rect x="164" y="70" width="8" height="1.6" rx=".8" fill="${wood[2]}"/>
    <rect x="100" y="77" width="4" height="3" fill="${wood[2]}"/><rect x="176" y="77" width="4" height="3" fill="${wood[2]}"/>`;
};

// A rice cooker on the worktop, centred on x = 140: a classic one (`rice`), a white drum under its domed lid with its
// steam vent and its Cook / Warm lights, or a multicooker (`multicooker`), a steel pot with its pressure valve and its
// display (`lcd`: the time since it started, L and the time kept warm, OFF on standby). Cooking, steam puffs from the
// vent and the Cook light glows red; keeping warm, a wisp of steam and the Warm light amber.
export const pdRiceCooker = (model, { on, standby, moving, phase, night, lcd = "" }) => {
  const cooking = on && phase !== "warm";
  const warm = on && phase === "warm";
  const font = 'text-anchor="middle" font-family="Roboto,sans-serif" font-weight="700"';
  if (model === "multicooker") {
    const steel = night ? ["#5b636e", "#454c55", "#7a838e"] : ["#9aa3ad", "#6b737d", "#c9d0d8"];
    const color = cooking ? "#ffb347" : "#34d399";
    const text = lcd && (on || standby) ? `<text x="140" y="60.5" ${font} font-size="8" fill="${color}">${rcEsc(lcd)}</text>` : "";
    return `${pdSteam(155, 22, cooking, moving, 4)}
      <path d="M110 40q0-6 6-6h48q6 0 6 6v34q0 6-6 6h-48q-6 0-6-6z" fill="${steel[0]}" stroke="${steel[2]}"/>
      <rect x="113" y="42" width="5" height="34" rx="2.5" fill="#fff" opacity="${night ? 0.1 : 0.3}"/>
      <path d="M106 36q0-7 7-8h54q7 1 7 8v4h-68z" fill="${steel[1]}" stroke="${steel[2]}"/>
      <rect x="128" y="22" width="24" height="5" rx="2.5" fill="${steel[1]}" stroke="${steel[2]}"/>
      <rect x="152" y="25" width="6" height="5" rx="1.5" fill="${night ? "#e03131" : "#c92a2a"}"/>
      <rect x="125" y="47" width="30" height="20" rx="3" fill="${night ? "#14171c" : "#1f2329"}"/>${text}
      ${pdLed(130, 71, "#ff6b6b", cooking, false, 0, 1.4)}${pdLed(150, 71, "#ffb347", warm, false, 0, 1.4)}
      <rect x="104" y="48" width="6" height="10" rx="2" fill="${steel[1]}"/><rect x="170" y="48" width="6" height="10" rx="2" fill="${steel[1]}"/>`;
  }
  const body = night ? ["#c3cad2", "#aab3bd", "#8a939d"] : ["#ffffff", "#eef1f4", "#c3cad2"];
  const label = night ? "#59616b" : "#868e96";
  const wisp = warm
    ? `<path d="M150 22c-2-3 2-5 0-8" stroke="#b7c3ca" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".55">${moving ? `<animate attributeName="opacity" values=".15;.6;.15" dur="${PD_LOOP}s" repeatCount="indefinite"/>` : ""}</path>`
    : "";
  return `${pdSteam(150, 22, cooking, moving, 4)}${wisp}
    <path d="M106 46q0-6 6-6h56q6 0 6 6v26q0 8-8 8h-52q-8 0-8-8z" fill="${body[0]}" stroke="${body[2]}"/>
    <path d="M108 42q2-14 32-14t32 14z" fill="${body[1]}" stroke="${body[2]}"/>
    <rect x="146" y="25" width="8" height="4" rx="2" fill="${night ? "#59616b" : "#868e96"}"/><rect x="132" y="25" width="10" height="4" rx="2" fill="${body[2]}"/>
    <path d="M106 50h68" stroke="${body[2]}" stroke-width="1"/>
    <rect x="124" y="56" width="32" height="16" rx="4" fill="${night ? "#e3e7ec" : "#f1f3f5"}" stroke="${body[2]}" stroke-width=".8"/>
    ${pdLed(131, 61, "#ff6b6b", cooking, cooking && moving, 0, 1.6)}${pdLed(149, 61, "#ffb347", warm, false, 0, 1.6)}
    <text x="131" y="69" ${font} font-size="3.6" fill="${label}">COOK</text><text x="149" y="69" ${font} font-size="3.6" fill="${label}">WARM</text>
    <rect x="137" y="73" width="6" height="5" rx="1.5" fill="${night ? "#59616b" : "#495057"}"/>`;
};

// A bread maker on the worktop, centred on x = 140: a body with its control panel, a domed lid with a window on the
// loaf pan. Kneading and rising (`phase`), pale dough rises in the lit window; baking, a golden loaf glows warm and
// steam leaves the vent; done, the golden loaf in a dark window; off, the empty pan.
export const pdBreadMaker = ({ on, moving, phase, done, night, uid }) => {
  const steel = night ? ["#4a515b", "#30353c", "#666e79"] : ["#fbfcfe", "#dfe4ea", "#b9c1cb"];
  const baking = on && phase === "baking";
  const rising = on && !baking;
  const glass = night ? "#14181d" : "#2a2f36";
  const lit = baking ? `url(#bk${uid})` : rising ? (night ? "#4a3f33" : "#5c4d3d") : glass;
  // The dough: a pale dome on the pan's floor (y = 37), rising gently while it proves.
  const dough = '<path d="M-13 0v-3q0-5 13-5t13 5v3z" fill="#f4e6c8" stroke="#d8c398" stroke-width=".8"/>';
  const rise = moving ? `<animateTransform attributeName="transform" type="scale" values="1 .8;1.04 1.12;1 .8" dur="${PD_LOOP}s" repeatCount="indefinite"/>` : "";
  const loaf = `<path d="M127 37v-5q0-7 13-7t13 7v5z" fill="#b8661f" stroke="#7a3f12" stroke-width=".9"/><path d="M130 31q10-5 20 0" stroke="#d98b3e" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".85"/>
    <path d="M133 29.5l2 2M139 28.6l2 2M145 29.5l2 2" stroke="#f3d39b" stroke-width="1" stroke-linecap="round"/>`;
  const inside = rising ? `<g transform="translate(140 37)"><g>${dough}${rise}</g></g>` : baking || done ? loaf : "";
  const glow = baking ? `<rect x="119" y="23" width="42" height="15" rx="4.5" fill="#ffb347" opacity=".25">${moving ? `<animate attributeName="opacity" values=".25;.05;.25" dur="${PD_LOOP}s" repeatCount="indefinite"/>` : ""}</rect>` : "";
  // The display: the time left of the programme while it runs, 0:00 once done.
  const lcd = on || done ? `<text x="131" y="57.3" text-anchor="middle" font-family="Roboto,sans-serif" font-weight="700" font-size="5" fill="${done ? "#34d399" : "#ffb347"}">${done ? "0:00" : baking ? "0:52" : "2:35"}</text>` : "";
  const buttons = [0, 1, 2].map((k) => `<circle cx="${149 + k * 7}" cy="55" r="2.2" fill="${steel[0]}" stroke="${steel[2]}" stroke-width=".8"/>`).join("");
  return `<defs><radialGradient id="bk${uid}" cx="50%" cy="70%" r="70%"><stop offset="0" stop-color="#ffe3a6"/><stop offset=".55" stop-color="#f6a54a"/><stop offset="1" stop-color="#9a4614"/></radialGradient></defs>
    ${pdSteam(150, 17, baking, moving, 5)}<rect x="104" y="40" width="72" height="38" rx="8" fill="${steel[1]}" stroke="${steel[2]}"/>
    <path d="M106 44v-14q0-12 14-12h40q14 0 14 12v14z" fill="${steel[0]}" stroke="${steel[2]}"/><rect x="146" y="19.5" width="8" height="2" rx="1" fill="${steel[2]}"/>
    <rect x="117" y="21" width="46" height="19" rx="6" fill="${night ? "#1b1f25" : "#3a3f47"}"/><rect x="119" y="23" width="42" height="15" rx="4.5" fill="${lit}"/>
    <rect x="124" y="35.5" width="32" height="2.5" rx="1" fill="${night ? "#2c3138" : "#454b55"}"/>${inside}${glow}
    <path d="M121 25.5q4-1.5 9-1.5" stroke="#ffffff" stroke-opacity=".35" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    <rect x="104" y="44" width="72" height="2" fill="${steel[2]}" opacity=".6"/>
    <rect x="120" y="51" width="22" height="8.5" rx="1.5" fill="#12151b"/>${lcd}${buttons}${pdLed(169, 55, baking ? "#ff7a1a" : "#34d399", on || done, false, 0, 1.4)}
    <rect x="112" y="66" width="56" height="2" rx="1" fill="${steel[2]}" opacity=".7"/>
    <rect x="110" y="78" width="10" height="2" rx="1" fill="#5b6470"/><rect x="160" y="78" width="10" height="2" rx="1" fill="#5b6470"/>`;
};

// A fan in the living room, centred on x = 140, its feet on y = 80: a pedestal fan (`fan`) whose blades turn while it
// runs — faster at a higher `speed` (1 to 3, lit on its base) — with lines of breeze; or a portable air conditioner
// (`ac`), its exhaust hose out through a window, cold air and snowflakes blowing from its louvre while it runs. Off:
// still. Each turn and each breeze divides the loop, so a GIF of one loop loops cleanly.
export const pdFan = (model, { on, moving, night, speed = 1 }) => {
  const sp = on ? Math.min(3, Math.max(1, speed || 1)) : 0;
  const body = night ? ["#5a626d", "#3c434c", "#78818c"] : ["#fbfcfe", "#e3e8ee", "#b9c1cb"];
  const breeze = night ? "#9cc6ee" : "#7fb3e0";
  // A line of breeze from (x, y), drifting `dx` away and fading, `k` of `n` in phase.
  const wind = (x, y, dx, k, n, color, dur) => {
    const d = `M${x} ${y}q${dx / 4} -2.5 ${dx / 2} 0t${dx / 2} 0`;
    if (!moving) return `<path d="${d}" stroke="${color}" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".7"/>`;
    const begin = ((k * dur) / n).toFixed(2);
    return `<path d="${d}" stroke="${color}" stroke-width="1.4" fill="none" stroke-linecap="round" opacity="0"><animate attributeName="opacity" values="0;.9;0" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 0;${dx / 2} 0" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></path>`;
  };
  // Each breeze lasts a loop, half a loop or a third of it at speeds 1, 2, 3.
  const gust = sp ? +(PD_LOOP / sp).toFixed(2) : PD_LOOP;
  if (model === "ac") {
    const cold = on
      ? [0, 1, 2].map((k) => wind(116 - k * 2, 30 + k * 5, -18, k, 3, breeze, gust)).join("") +
        [[104, 28], [100, 40], [108, 46]]
          .map(([x, y], k) => {
            const flake = `<path d="M${x - 2.4} ${y}h4.8M${x - 1.2} ${y - 2.1}l2.4 4.2M${x - 1.2} ${y + 2.1}l2.4 -4.2" stroke="#4dabf7" stroke-width="1" stroke-linecap="round"/>`;
            if (!moving) return `<g opacity=".85">${flake}</g>`;
            const begin = ((k * gust) / 3).toFixed(2);
            return `<g opacity="0">${flake}<animate attributeName="opacity" values="0;1;0" dur="${gust}s" begin="${begin}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="4 -2;-4 3" dur="${gust}s" begin="${begin}s" repeatCount="indefinite"/></g>`;
          })
          .join("")
      : "";
    const glass = night ? "#0d1a30" : "#cfe3f5";
    const slats = [0, 1, 2, 3].map((k) => `<rect x="124" y="${27 + k * 3.4}" width="24" height="1.6" rx=".8" fill="${on ? "#4dabf7" : body[2]}"${on ? ' opacity=".8"' : ""}/>`).join("");
    return `<rect x="166" y="24" width="26" height="40" rx="1.5" fill="${glass}" stroke="${night ? "#323a42" : "#ffffff"}" stroke-width="2.5"/><path d="M179 24v40" stroke="${night ? "#323a42" : "#ffffff"}" stroke-width="1.5"/>
      <rect x="165" y="51" width="15" height="11" rx="1.5" fill="${body[1]}" stroke="${body[2]}" stroke-width=".8"/>
      <path d="M154 46c8 0 10 10 16 10" stroke="${body[2]}" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M154 46c8 0 10 10 16 10" stroke="${body[1]}" stroke-width="5" fill="none" stroke-dasharray="1.3 1.3"/>
      <rect x="120" y="20" width="36" height="58" rx="6" fill="${body[0]}" stroke="${body[2]}"/>
      <rect x="122" y="24" width="28" height="16" rx="2.5" fill="${night ? "#2a3038" : "#d7dee6"}"/>${slats}
      <rect x="128" y="45" width="16" height="7" rx="1.5" fill="#12151b"/>${on ? '<text x="136" y="50.6" text-anchor="middle" font-family="Roboto,sans-serif" font-weight="700" font-size="5" fill="#4dabf7">18°</text>' : ""}
      <circle cx="131" cy="57" r="1.4" fill="${on ? "#4dabf7" : body[2]}"/><circle cx="136" cy="57" r="1.4" fill="${body[2]}"/><circle cx="141" cy="57" r="1.4" fill="${body[2]}"/>
      <g stroke="${body[2]}" stroke-width=".8">${[0, 1, 2, 3].map((k) => `<path d="M126 ${62 + k * 3}h20"/>`).join("")}</g>
      <circle cx="126" cy="78.5" r="2" fill="#4a505a"/><circle cx="150" cy="78.5" r="2" fill="#4a505a"/>${cold}`;
  }
  // A blade, from the hub up; three of them a third of a turn apart.
  const blades = [0, 120, 240]
    .map((a) => `<path d="M140 31q-6.5 -6 -2.2 -14.5q6 0.5 4.4 14.5z" fill="${night ? "#8fb4d8" : "#a5c8ea"}" stroke="${night ? "#6f93b8" : "#7fa8d0"}" stroke-width=".6" transform="rotate(${a} 140 31)"/>`)
    .join("");
  const turn = moving && sp ? `<animateTransform attributeName="transform" type="rotate" from="0 140 31" to="360 140 31" dur="${[0, PD_LOOP / 2, PD_LOOP / 3, PD_LOOP / 4][sp].toFixed(2)}s" repeatCount="indefinite"/>` : "";
  const rotor = `<g${sp && !moving ? ' transform="rotate(25 140 31)"' : ""}>${blades}${turn}</g>`;
  const spokes = Array.from({ length: 12 }, (_, k) => {
    const a = (k * Math.PI) / 6;
    return `M${(140 + 4 * Math.cos(a)).toFixed(2)} ${(31 + 4 * Math.sin(a)).toFixed(2)}L${(140 + 17 * Math.cos(a)).toFixed(2)} ${(31 + 17 * Math.sin(a)).toFixed(2)}`;
  }).join("");
  const air = on ? [0, 1, 2].map((k) => wind(120 - k, 24 + k * 7, -16, k, 3, breeze, gust) + wind(160 + k, 24 + k * 7, 16, k, 3, breeze, gust)).join("") : "";
  const buttons = [1, 2, 3].map((k) => `<circle cx="${135 + (k - 1) * 5}" cy="76.6" r="1.3" fill="${k === sp ? "#4dabf7" : night ? "#2a3038" : "#9aa3ae"}"/>`).join("");
  return `<rect x="138.4" y="44" width="3.2" height="32" rx="1.6" fill="${body[2]}"/><rect x="137.2" y="54" width="5.6" height="3" rx="1" fill="${body[1]}"/>
    <path d="M124 80q0-6 16-6t16 6z" fill="${body[0]}" stroke="${body[2]}"/>${buttons}
    <rect x="136" y="44" width="8" height="8" rx="2.5" fill="${body[1]}" stroke="${body[2]}" stroke-width=".8"/>
    <circle cx="140" cy="31" r="18" fill="${night ? "rgba(20,26,34,.35)" : "rgba(255,255,255,.4)"}"/>${rotor}
    <circle cx="140" cy="31" r="18" fill="none" stroke="${body[2]}" stroke-width="1.8"/><circle cx="140" cy="31" r="11.5" fill="none" stroke="${body[2]}" stroke-width=".6"/>
    <path d="${spokes}" stroke="${body[2]}" stroke-width=".5"/>
    <circle cx="140" cy="31" r="4" fill="${body[0]}" stroke="${body[2]}"/><circle cx="140" cy="31" r="1.4" fill="${on ? "#4dabf7" : body[2]}"/>${air}`;
};

// A dehumidifier on the laundry floor, centred on x = 140: its outlet grille at the top, a display with the room's
// humidity (`temp`), its water tank below with a window on the level. Drying, air rises from the grille, drops fall into
// the tank and its level creeps up; at target (`ready`) its lamp is green; with its tank full (`full`) the water reaches
// the top, the display reads red and the tank's lamp blinks red; otherwise still.
export const pdDehumidifier = ({ on, standby, ready, full, moving, night, uid, temp }) => {
  const body = night ? "#c3cad2" : "#f8f9fb";
  const edge = night ? "#8a939d" : "#c3cad2";
  const tank = night ? "#a9b2bc" : "#e6ebf0";
  const water = night ? "#3d7fb8" : "#5aa9e6";
  const level = full ? 56.5 : 63;
  const clip = `dh${uid}`;
  const loop = `dur="${PD_LOOP}s" repeatCount="indefinite"`;
  // The air: three wisps rising from the grille, one after the other.
  const air = on
    ? [128, 140, 152]
        .map((x, k) => {
          const path = `<path d="M${x} 19q-3-3 0-6t0-6" fill="none" stroke="${night ? "#7fb2dc" : "#8cc2ea"}" stroke-width="1.8" stroke-linecap="round"`;
          if (!moving) return `${path} opacity=".75"/>`;
          const at = ((k * PD_LOOP) / 3).toFixed(2);
          return `${path} opacity="0"><animate attributeName="opacity" values="0;.9;0" begin="${at}s" ${loop}/><animateTransform attributeName="transform" type="translate" values="0 2;0 -4" begin="${at}s" ${loop}/></path>`;
        })
        .join("")
    : "";
  // Drops falling from the coil into the tank, onto the water.
  const drops = on
    ? [135, 145]
        .map((x, k) => {
          const drop = `<path d="M${x} 55.4q1.5 2.2 0 3.2q-1.5-1 0-3.2z" fill="${water}"`;
          if (!moving) return `${drop} transform="translate(0 ${k ? 2 : 4})"/>`;
          const at = ((k * PD_LOOP) / 2).toFixed(2);
          return `${drop} opacity="0"><animate attributeName="opacity" values="1;1;0" keyTimes="0;.8;1" begin="${at}s" dur="${(PD_LOOP / 2).toFixed(2)}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 0;0 ${Math.max(0, level - 59).toFixed(1)}" begin="${at}s" dur="${(PD_LOOP / 2).toFixed(2)}s" repeatCount="indefinite"/></path>`;
        })
        .join("")
    : "";
  const creep = on && moving ? `<animateTransform attributeName="transform" type="translate" values="0 0;0 -1.4;0 -1.4;0 0" keyTimes="0;.86;.94;1" ${loop}/>` : "";
  const slats = [27, 30.5, 34].map((y) => `<rect x="121" y="${y}" width="38" height="1.6" rx=".8" fill="${edge}"/>`).join("");
  const lamp = full ? "#e03131" : "#59616b";
  return `<defs><clipPath id="${clip}"><rect x="126" y="55" width="28" height="14" rx="2"/></clipPath></defs>${air}
    <rect x="115" y="22" width="50" height="55" rx="7" fill="${body}" stroke="${edge}"/>
    <rect x="117" y="25" width="4" height="48" rx="2" fill="#fff" opacity="${night ? 0.12 : 0.55}"/>
    <rect x="119" y="25" width="42" height="12" rx="3" fill="${night ? "#d3d9df" : "#eef1f4"}"/>${slats}
    ${pdLcd(132.5, 40, on || standby || ready || full ? temp : "", full)}${pdLed(124, 43.8, ready && !on ? "#2e9d5a" : "#34d399", on || standby || ready || full, false, 0, 1.4)}
    <path d="M152.2 41.2q1.8 2.5 0 3.7q-1.8-1.2 0-3.7z" fill="${night ? "#6b7480" : "#9aa3ae"}"/>
    <circle cx="157" cy="43.8" r="1.6" fill="${lamp}">${full && moving ? `<animate attributeName="opacity" values="1;.25;1" dur="${(PD_LOOP / 2).toFixed(2)}s" repeatCount="indefinite"/>` : ""}</circle>
    <rect x="119" y="50" width="42" height="23" rx="3" fill="${tank}" stroke="${edge}"/><rect x="133" y="51.6" width="14" height="2.2" rx="1.1" fill="${edge}"/>
    <rect x="126" y="55" width="28" height="14" rx="2" fill="${night ? "#1b1f25" : "#2b3038"}"/>
    <g clip-path="url(#${clip})"><g>${creep}<rect x="126" y="${level}" width="28" height="16" fill="${water}" opacity=".9"/><path d="M126 ${level + 0.6}h28" stroke="#fff" stroke-opacity=".45" stroke-width="1"/></g>${drops}</g>
    <path d="M128 57.2h24" stroke="#fff" stroke-opacity=".35" stroke-width=".6" stroke-dasharray="1.5 1.5"/>
    <rect x="120" y="77" width="8" height="3" rx="1.2" fill="#5b6470"/><rect x="152" y="77" width="8" height="3" rx="1.2" fill="#5b6470"/>`;
};

// An e-bike (`bike`: its battery on the down tube, a mid-drive motor) or an e-scooter (`scooter`: its battery on the
// stem) in the garage, its charger on the floor plugged into the wall socket. Charging (`on`): the battery's bars fill
// one after the other under a bolt, the charger's light blinks orange; charged (`full`): the battery full and green;
// otherwise its bars dark.
export const pdEbike = (model, { on, full, standby, moving, night }) => {
  const ink = night ? "#9aa5b1" : "#2b2f36";
  const frame = night ? "#3f93ad" : "#2f7f9a";
  const shell = night ? "#15191f" : "#2b2f36";
  const dim = night ? "#2f3640" : "#4a525d";
  const scooter = model === "scooter";
  // The battery, drawn along `angle` (degrees) around (cx, cy); its bars fill from its lower end.
  const battery = (cx, cy, len, wid, angle) => {
    const n = 4;
    const seg = (len - 3) / n;
    const bars = Array.from({ length: n }, (_, k) => {
      const lit = full || (on && (moving || k < 3));
      const color = full ? "#40c057" : on ? "#ffa94d" : dim;
      const fill = moving && on && k ? `<animate attributeName="opacity" values="0;1" keyTimes="0;${(k / n).toFixed(2)}" dur="${PD_LOOP}s" calcMode="discrete" repeatCount="indefinite"/>` : "";
      return `<rect x="${(-len / 2 + 1.5 + k * seg + 0.4).toFixed(2)}" y="${(-wid / 2 + 1.4).toFixed(2)}" width="${(seg - 0.8).toFixed(2)}" height="${(wid - 2.8).toFixed(2)}" rx=".8" fill="${lit ? color : dim}"${moving && on && k ? ' opacity="0"' : ""}>${fill}</rect>`;
    }).join("");
    const bolt = on ? `<path d="M${cx + 1} ${cy - 5.5}l-4 6.2h3.2l-1.2 4.8 4.4-6.4h-3.2z" fill="#ffffff" stroke="${shell}" stroke-width=".8" stroke-linejoin="round">${moving ? `<animate attributeName="opacity" values="1;.55;1" dur="${PD_LOOP}s" repeatCount="indefinite"/>` : ""}</path>` : "";
    return `<g transform="translate(${cx} ${cy}) rotate(${angle})"><rect x="${-len / 2}" y="${-wid / 2}" width="${len}" height="${wid}" rx="2" fill="${shell}" stroke="${night ? "#59616b" : "#1b1f25"}" stroke-width=".6"/>${bars}<rect x="${len / 2 - 1}" y="-1.6" width="2.4" height="3.2" rx=".6" fill="${shell}"/></g>${bolt}`;
  };
  // The battery's lower end, where the charger's cable goes in.
  const end = (cx, cy, len, angle) => [cx - (len / 2) * Math.cos((angle * Math.PI) / 180), cy - (len / 2) * Math.sin((angle * Math.PI) / 180)];
  const wheel = (cx, cy, r) =>
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${ink}" stroke-width="2.4"/><circle cx="${cx}" cy="${cy}" r="${r - 2}" fill="none" stroke="${night ? "#59616b" : "#adb5bd"}" stroke-width=".6"/>` +
    (r > 9 ? `<g stroke="${night ? "#59616b" : "#adb5bd"}" stroke-width=".5">${[0, 30, 60, 90, 120, 150].map((d) => { const a = (d * Math.PI) / 180; const dx = (r - 2) * Math.cos(a); const dy = (r - 2) * Math.sin(a); return `<line x1="${(cx - dx).toFixed(2)}" y1="${(cy - dy).toFixed(2)}" x2="${(cx + dx).toFixed(2)}" y2="${(cy + dy).toFixed(2)}"/>`; }).join("")}</g>` : "") +
    `<circle cx="${cx}" cy="${cy}" r="1.6" fill="${night ? "#8c96a3" : "#5b6470"}"/>`;
  const pack = scooter ? [160, 45, 20, 6.5, -97] : [148, 56.5, 22, 7.5, -41.2];
  const [px, py] = end(pack[0], pack[1], pack[2], pack[4]);
  // The charger's light: orange while it charges (blinking), green once charged or plugged in on standby.
  const lamp = on ? "#ff922b" : full ? "#40c057" : standby ? "#2f9e44" : night ? "#3a424b" : "#6b7480";
  const charger = `<path d="M88 59q-5 6-1 13" stroke="${ink}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    <rect x="83" y="46" width="10" height="13" rx="2" fill="${night ? "#3a3f46" : "#f8f9fa"}" stroke="${night ? "#59616b" : "#adb5bd"}"/><circle cx="86.5" cy="51.5" r=".9" fill="${ink}"/><circle cx="89.5" cy="51.5" r=".9" fill="${ink}"/>
    <path d="M100 76C${scooter ? `128 80 158 76 ${px.toFixed(1)} ${py.toFixed(1)}` : `116 80 132 75 ${px.toFixed(1)} ${py.toFixed(1)}`}" stroke="${ink}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    <rect x="82" y="71" width="19" height="9" rx="2.5" fill="${night ? "#1d2128" : "#343a40"}"/><rect x="84" y="73" width="9" height="1.4" rx=".7" fill="${night ? "#2f3640" : "#495057"}"/>
    <circle cx="97" cy="75.5" r="1.5" fill="${lamp}">${on && moving ? `<animate attributeName="opacity" values="1;.3;1" dur="${(PD_LOOP / 2).toFixed(2)}s" repeatCount="indefinite"/>` : ""}</circle>`;
  if (scooter) {
    return `${charger}${wheel(112, 73, 6.6)}${wheel(166, 73, 6.6)}
      <path d="M121 69.5A9 9 0 0 0 103.5 70" stroke="${frame}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <rect x="118" y="68" width="42" height="4.5" rx="2.2" fill="${frame}"/><rect x="122" y="67" width="33" height="1.6" rx=".8" fill="${night ? "#1d2128" : "#343a40"}"/>
      <path d="M166 73l-3.4-6.5M162.6 66.5L157 21" stroke="${frame}" stroke-width="3.2" stroke-linecap="round"/><path d="M159 69l5-2" stroke="${frame}" stroke-width="3" stroke-linecap="round"/>
      <path d="M148 21h18" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/><circle cx="157" cy="26" r="1.4" fill="#ffd43b"/>
      ${battery(...pack)}`;
  }
  return `${charger}${wheel(114, 67, 12)}${wheel(166, 67, 12)}
    <g stroke="${frame}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M114 67h22l-5-26M114 67l18-23M131.5 42l26-2.5M136 67l23-21M157.5 39l2 8l6.5 20"/></g>
    <path d="M162 31l-4.5 8.5" stroke="${ink}" stroke-width="2" stroke-linecap="round"/><path d="M156 31.5h9" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M131 41l-1.2-4.5" stroke="${ink}" stroke-width="1.8"/><path d="M124 36h11q1-2-2-2.4h-8q-2 .6-1 2.4z" fill="${ink}"/>
    <path d="M100.8 62.2A14 14 0 0 1 121 54.9" stroke="${night ? "#59616b" : "#868e96"}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <circle cx="136" cy="67" r="4.4" fill="${night ? "#2a3039" : "#495057"}" stroke="${ink}" stroke-width=".8"/><circle cx="136" cy="67" r="1.4" fill="${night ? "#8c96a3" : "#ced4da"}"/>
    ${battery(...pack)}`;
};

// Heat wisps rising from each x of `xs` at y, `h` high: moving while it runs, still and faint otherwise.
export const pdWisps = (xs, y, on, moving, color = "#ffd8b0", h = 8) =>
  on
    ? xs
        .map((x, k) => {
          const d = `M${x} ${y}q-2-${h / 4} 0-${h / 2}t0-${h / 2}`;
          const b = ((k * PD_LOOP) / xs.length).toFixed(2);
          return moving
            ? `<path d="${d}" fill="none" stroke="${color}" stroke-width="1.3" stroke-linecap="round" opacity="0"><animate attributeName="opacity" values="0;.85;0" dur="${PD_LOOP}s" begin="${b}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 2;0 -3" dur="${PD_LOOP}s" begin="${b}s" repeatCount="indefinite"/></path>`
            : `<path d="${d}" fill="none" stroke="${color}" stroke-width="1.3" stroke-linecap="round" opacity=".7"/>`;
        })
        .join("")
    : "";

// An oven, centred on x = 140 (the oven of ha-smart-appliance-card redrawn at this card's scale): its dark control
// panel with two knobs and a display, its bar handle, its window on the grill element under the roof and the round
// element around the fan, a rack with a dish. Built into a kitchen column (`built_in`), or a freestanding cooker on its
// feet, its hob on top (`freestanding`). Running, the fan turns and the elements glow red while they draw (`heatOn`:
// the clamp sees the power), grey when the thermostat cuts them; keeping warm (`phase`), the window glows amber. The
// display (`lcd`): the phase's time while it runs, End once done, the clock on standby.
export const pdOven = (model, { on, standby, done, moving, night, uid, phase, lcd = "", heatOn }) => {
  const id = (n) => `${n}${uid}`;
  const free = model === "freestanding";
  const warm = on && phase === "warm";
  const hot = on && !!heatOn;
  const cab = night ? ["#3b3732", "#55504a"] : ["#f3efe8", "#cfc6b8"];
  const steel = night ? ["#5b636e", "#3e454e", "#7a838e"] : ["#f7f8fa", "#e3e7ec", "#bac2cb"];
  const ox = 108;
  const oy = free ? 26 : 16;
  const wy = oy + 15;
  const wh = free ? 30 : 34;
  const cx = 140;
  const cy = wy + 11;
  // The kitchen column (a cupboard above, a drawer below), or the cooker's hob and body on its feet.
  const frame = free
    ? `<rect x="104" y="26" width="72" height="50" rx="3" fill="${steel[1]}" stroke="${steel[2]}"/><rect x="106" y="76" width="8" height="4" rx="1" fill="#5b6470"/><rect x="166" y="76" width="8" height="4" rx="1" fill="#5b6470"/>
      <rect x="102" y="18" width="76" height="8" rx="2" fill="${night ? "#15181d" : "#20252c"}"/><path d="M104 18h72" stroke="${night ? "#59616b" : "#4a505a"}"/>
      <ellipse cx="122" cy="21.5" rx="9" ry="1.8" fill="none" stroke="#59616b"/><ellipse cx="158" cy="21.5" rx="9" ry="1.8" fill="none" stroke="#59616b"/>`
    : `<rect x="102" y="0" width="76" height="80" fill="${cab[0]}" stroke="${cab[1]}"/><path d="M102 12h76M102 66h76" stroke="${cab[1]}"/>
      <rect x="134" y="5" width="12" height="2.2" rx="1.1" fill="${cab[1]}"/><rect x="128" y="71" width="24" height="2.2" rx="1.1" fill="${cab[1]}"/>`;
  const text = lcd && (on || done || standby) ? `<text x="${ox + 32}" y="${oy + 7.2}" text-anchor="middle" font-family="Roboto,sans-serif" font-weight="700" font-size="5" fill="${warm ? "#ffb347" : on ? "#ff8a3c" : "#34d399"}">${rcEsc(lcd)}</text>` : "";
  const knob = (x, dx, dy) => `<circle cx="${x}" cy="${oy + 5.5}" r="3" fill="#55606d" stroke="#9aa5b1" stroke-width=".7"/><path d="M${x} ${oy + 5.5}l${dx} ${dy}" stroke="#cfd6de" stroke-width=".9" stroke-linecap="round"/>`;
  const panel = `<path d="M${ox} ${oy + 3}a3 3 0 0 1 3-3h58a3 3 0 0 1 3 3v8h-64z" fill="url(#${id("op")})"/>${knob(ox + 7, 1.6, -1.8)}${knob(ox + 57, -1.8, -1.4)}
    <rect x="${ox + 20}" y="${oy + 2}" width="24" height="7" rx="1.5" fill="#0d1218"/>${text}`;
  const handle = `<rect x="${ox + 8}" y="${oy + 11}" width="48" height="2.6" rx="1.3" fill="${steel[1]}" stroke="#9aa5b1" stroke-width=".6"/>`;
  // The glow: soft orange while the elements heat, an ember when the thermostat cuts them, amber keeping warm.
  const glowOp = !on ? 0 : warm ? (hot ? 0.7 : 0.45) : hot ? 0.55 : 0.18;
  const glow = on
    ? `<rect x="${ox + 5}" y="${wy}" width="54" height="${wh}" fill="url(#${id("og")})" opacity="${glowOp}">${moving && hot ? `<animate attributeName="opacity" values="${glowOp};${(glowOp * 0.7).toFixed(2)};${glowOp}" dur="${PD_LOOP}s" repeatCount="indefinite"/>` : ""}</rect>`
    : "";
  const el = hot ? "#ff5a2a" : on ? "#7d5a4c" : night ? "#3d434c" : "#59616b";
  const blur = hot ? ` filter="url(#${id("ob")})"` : "";
  const elements = `<path d="M${ox + 9} ${wy + 3}h7l2 2.4 2-2.4 2 2.4 2-2.4 2 2.4 2-2.4 2 2.4 2-2.4 2 2.4 2-2.4 2 2.4 2-2.4h8" fill="none" stroke="${el}" stroke-width="1.5" stroke-linejoin="round"${blur}/>
    <circle cx="${cx}" cy="${cy}" r="7" fill="none" stroke="${el}" stroke-width="1.2" stroke-dasharray="2.2 1.2"${blur}/>`;
  const fan = `<g opacity=".5" fill="#cfd6de"><circle cx="${cx}" cy="${cy}" r="1.2"/>${[0, 90, 180, 270].map((a) => `<path d="M${cx} ${cy}l-1.3-4.6a1.3 1.3 0 0 1 2.6 0z" transform="rotate(${a} ${cx} ${cy})"/>`).join("")}${on && moving ? `<animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="${(PD_LOOP / 2).toFixed(2)}s" repeatCount="indefinite"/>` : ""}</g>`;
  const dish = `<path d="M${ox + 9} ${wy + wh - 6}h46" stroke="#7d8894" stroke-width=".9"/><ellipse cx="${cx}" cy="${wy + wh - 7}" rx="10" ry="2.2" fill="#8d6e63"/><path d="M131.5 ${wy + wh - 7}q8.5-6 17 0" fill="#bf8a5a"/>`;
  const win = `<rect x="${ox + 5}" y="${wy}" width="54" height="${wh}" rx="3" fill="url(#${id("ow")})"/>
    <g clip-path="url(#${id("oc")})">${glow}${elements}${fan}${dish}${pdWisps([135, 145], wy + wh - 10, hot, moving, "#fff3e0", 6)}</g>
    <path d="M${ox + 8} ${wy + 3}l8 11" stroke="#fff" stroke-width="2.6" stroke-opacity=".12" stroke-linecap="round"/>
    <rect x="${ox + 5}" y="${wy}" width="54" height="${wh}" rx="3" fill="none" stroke="${night ? "#59616b" : "#9aa5b1"}" stroke-width=".8"/>`;
  const glowColor = warm ? ["#ffe0a3", "#ffb347"] : ["#ffcc80", "#ff8f00"];
  const defs = `<defs><linearGradient id="${id("op")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#36404d"/><stop offset="1" stop-color="#1b222b"/></linearGradient>
    <linearGradient id="${id("ow")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a323c"/><stop offset="1" stop-color="#11161c"/></linearGradient>
    <linearGradient id="${id("of")}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${steel[0]}"/><stop offset="1" stop-color="${steel[1]}"/></linearGradient>
    <radialGradient id="${id("og")}" cx=".5" cy=".55" r=".65"><stop offset="0" stop-color="${glowColor[0]}"/><stop offset=".6" stop-color="${glowColor[1]}" stop-opacity=".75"/><stop offset="1" stop-color="#ff6f00" stop-opacity="0"/></radialGradient>
    <filter id="${id("ob")}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation=".9" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <clipPath id="${id("oc")}"><rect x="${ox + 5}" y="${wy}" width="54" height="${wh}" rx="3"/></clipPath></defs>`;
  return `${defs}${frame}<rect x="${ox}" y="${oy}" width="64" height="${wh + 19}" rx="3" fill="url(#${id("of")})" stroke="${steel[2]}" stroke-width=".8"/>${panel}${handle}${win}`;
};

// The zones of a cooktop by their number (`zones`, a single induction plate's one in the middle): [cx, cy, rx, ry] on the glass in perspective, the first lit first
// (front left, front right, then those at the back).
export const PD_HOB_ZONES = {
  1: [[140, 66, 18, 6.8]],
  2: [
    [121, 65.5, 16, 6.2],
    [159, 65.5, 15, 5.8],
  ],
  3: [
    [119, 66.5, 16, 6.4],
    [163, 70.5, 12, 4.6],
    [160, 57.5, 10, 3.6],
  ],
  4: [
    [118, 70, 14, 5.4],
    [162, 70, 13, 5.2],
    [124, 58, 10, 3.6],
    [157, 58, 10.5, 3.8],
  ],
};
// An induction cooktop flush on the worktop (the hob of ha-smart-appliance-card): black glass in perspective with its
// ringed zones, a hood above as the kitchen's decor. Cooking, the zones certainly on (`lit`) glow red — brighter at a
// higher `level` — and heat rises from them; the touch strip on the glass's front edge lights its 9 segments up to the
// level and shows it, P on it and on the zone in boost.
export const pdCooktop = ({ on, moving, night, uid, zones = 4, lit = 0, level = 0, boost = false }) => {
  const id = (n) => `${n}${uid}`;
  const zs = PD_HOB_ZONES[zones] || PD_HOB_ZONES[4];
  const steel = night ? ["#7a838e", "#59616b"] : ["#f4f6f8", "#9aa5b1"];
  const dim = night ? "#3d434c" : "#4a505a";
  const hood = `<rect x="131" y="0" width="18" height="18" fill="url(#${id("hh")})" stroke="${steel[1]}" stroke-width=".8"/>
    <path d="M131 18h18l20 12h-58z" fill="url(#${id("hh")})" stroke="${steel[1]}" stroke-width=".8" stroke-linejoin="round"/>
    <rect x="111" y="30" width="58" height="3.6" rx="1" fill="${night ? "#59616b" : "#cfd6de"}" stroke="${steel[1]}" stroke-width=".7"/>
    <rect x="116" y="31" width="5" height="1.6" rx=".8" fill="#1d2632"/>`;
  const glass = `<path d="M106 50h68l12 29H94z" fill="url(#${id("hk")})" stroke="#55606d" stroke-width=".8" stroke-linejoin="round"/><path d="M94 79h92v1H94z" fill="#7d8894"/>
    <path d="M110 51.5h24" stroke="#fff" stroke-opacity=".16" stroke-width="1.6" stroke-linecap="round"/>`;
  const s = boost ? 1 : Math.max(0.3, level / 9);
  const op = (0.35 + 0.65 * s).toFixed(2);
  const low = (0.2 + 0.5 * s).toFixed(2);
  const zoneHtml = zs
    .map((z, i) => [z, i])
    .sort((a, b) => a[0][1] - b[0][1])
    .map(([[x, y, rx, ry], i]) => {
      const hot = on && i < lit;
      const ring = `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="${night ? "#4a5361" : "#55606d"}" stroke-width="1"/>`;
      if (!hot) return ring;
      const glow = `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id("hz")})" opacity="${op}">${moving ? `<animate attributeName="opacity" values="${op};${low};${op}" dur="${(PD_LOOP / 2).toFixed(2)}s" repeatCount="indefinite"/>` : ""}</ellipse>`;
      const p = boost && i === 0 ? `<text x="${x}" y="${y + 1.6}" text-anchor="middle" font-family="Roboto,sans-serif" font-weight="700" font-size="4.6" fill="#fff">P</text>` : "";
      return `${ring}${glow}${p}${pdWisps(s > 0.6 ? [x - 3, x + 3] : [x], y - ry - 1, true, moving, "#ffccbc", 7)}`;
    })
    .join("");
  const seg = Array.from({ length: 9 }, (_, k) => `<rect x="${116 + k * 3.6}" y="75.4" width="2.6" height="1.6" rx=".5" fill="${on && k < level ? (boost ? "#ff3b1f" : "#ff8a3c") : dim}"/>`).join("");
  const digit = `<text x="152" y="77.4" text-anchor="middle" font-family="Roboto,sans-serif" font-weight="700" font-size="4.2" fill="${on && level ? "#ff5a3c" : dim}">${boost ? "P" : on ? level : 0}</text>`;
  const defs = `<defs><linearGradient id="${id("hk")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a323c"/><stop offset="1" stop-color="#11161c"/></linearGradient>
    <radialGradient id="${id("hz")}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff7043"/><stop offset=".7" stop-color="#e64a19" stop-opacity=".7"/><stop offset="1" stop-color="#bf360c" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id("hh")}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${night ? "#59616b" : "#aab4bf"}"/><stop offset=".45" stop-color="${steel[0]}"/><stop offset="1" stop-color="${night ? "#4a525c" : "#9aa5b1"}"/></linearGradient></defs>`;
  return `${defs}${hood}${glass}${zoneHtml}${seg}${digit}`;
};

// A network switch: the eight-port front panel of ha-switch-card (its Netgear GS308T), without its lettering, too small to
// read here. On, its power LED is lit and the links blink; a patch cable rises from each port in use.
export const PD_NET_CABLES = ["#2f80ed", "#f2b01e", "#9aa3ae", "#2e9d5a", "#e5484d", "#2f80ed"];
const pdNetworkSwitch = ({ on, standby, moving, night, uid }) => {
  const px = (i) => 150 + i * 70 + (i >= 4 ? 16 : 0);
  const used = [0, 1, 2, 4, 5, 7];
  const slots = Array.from({ length: 8 }, (_, i) => {
    const x = px(i);
    const lit = on && used.includes(i);
    const contacts = Array.from({ length: 8 }, (__, k) => `<rect x="${x + 16 + k * 4}" y="68" width="2" height="12" fill="#555" opacity=".8"/>`).join("");
    const blink = lit && moving ? `<animate attributeName="opacity" values="1;.25;1" dur="${(PD_LOOP / (2 + (i % 3))).toFixed(2)}s" repeatCount="indefinite"/>` : "";
    return `<rect x="${x}" y="52" width="62" height="44" rx="2" fill="#0d0e10"/><path d="M${x + 6} 58h50v28h-16v6h-18v-6h-16z" fill="${lit ? "#34a853" : "#5f6368"}"/>${contacts}
      <rect x="${x + 2}" y="41" width="16" height="9" rx="1.5" fill="${lit ? "#4ade80" : "#5f6368"}">${blink}</rect>`;
  }).join("");
  const bezels = [0, 4].map((i) => `<rect x="${px(i) - 8}" y="38" width="288" height="66" rx="3" fill="url(#nb${uid})"/>`).join("");
  const cables = used
    .map((p, k) => {
      const x = 84 + (px(p) + 31) * 0.15;
      return `<path d="M${x.toFixed(1)} 69V${46 - (k % 3) * 5}Q${x.toFixed(1)} ${30 - (k % 3) * 5} ${(x + 4).toFixed(1)} ${28 - (k % 3) * 5}T${(x + 8).toFixed(1)} 5" fill="none" stroke="${PD_NET_CABLES[k]}" stroke-width="1.8"/><rect x="${(x - 2.6).toFixed(1)}" y="66" width="5.2" height="6" rx="1" fill="${night ? "#8c96a3" : "#cfd6dd"}"/>`;
    })
    .join("");
  return `<defs><linearGradient id="na${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${night ? "#3a3d42" : "#2b2c2f"}"/><stop offset=".12" stop-color="${night ? "#2a2c30" : "#1b1c1e"}"/><stop offset="1" stop-color="${night ? "#202225" : "#141517"}"/></linearGradient>
    <linearGradient id="nb${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4e6e8"/><stop offset="1" stop-color="#a7abb0"/></linearGradient></defs>
    <g transform="translate(84 58) scale(.15)"><rect x="18" y="136" width="44" height="10" rx="2" fill="#0b0b0c"/><rect x="682" y="136" width="44" height="10" rx="2" fill="#0b0b0c"/>
    <rect x="2" y="4" width="740" height="134" rx="3" fill="url(#na${uid})"/><rect x="2" y="4" width="740" height="6" fill="#fff" opacity=".1"/>
    <rect x="28" y="60" width="34" height="18" rx="4" fill="${on || standby ? "#4ade80" : "#5f6368"}"/><circle cx="100" cy="69" r="7" fill="#0b0b0c" stroke="#5f6368" stroke-width="3"/>${bezels}${slots}</g>${cables}`;
};

// The appliance, its feet on y = 80, centred on x = 140. `on`: running (or on standby for what has a screen),
// `moving`: animated. `uid` keeps the gradients of several cards apart.
export const pdDevice = (kind, { on, powered, standby, moving, uid, night, accent, model, door, win, frost, phase, temp, hot, clock, lcd, ready, alarm, done, speed, art }) => {
  const steel = night ? ["#4a515b", "#30353c", "#666e79"] : ["#fbfcfe", "#dfe4ea", "#b9c1cb"];
  const dark = night ? "#1b1f25" : "#2b2f36";
  const glow = `url(#g${uid})`;
  const screen = on ? `url(#s${uid})` : standby ? (night ? "#20283a" : "#3a4458") : night ? "#111418" : "#1d2128";
  switch (kind) {
    case "airfryer":
      return `${pdSteam(140, 18, on, moving)}<rect x="114" y="24" width="52" height="56" rx="13" fill="${dark}"/>
        <rect x="124" y="30" width="32" height="9" rx="2" fill="#12151b"/>${on ? '<rect x="130" y="33" width="20" height="3" rx="1.5" fill="#ff9a3c"/>' : ""}
        <rect x="121" y="44" width="38" height="24" rx="7" fill="${on ? glow : "#3a3f47"}" stroke="#454b55" stroke-width="2"/>
        <rect x="132" y="70" width="16" height="5" rx="2.5" fill="#4a505a"/>`;
    case "water_heater":
      return pdWaterHeater(model, { on, ready, alarm, moving, uid, night, accent });
    case "oven":
      return pdOven(model, { on, standby, done, moving, night, uid, phase, lcd, heatOn: art?.heatOn });
    case "cooktop":
      return pdCooktop({ on, moving, night, uid, ...art });
    case "rice_cooker":
      return pdRiceCooker(model, { on, standby, moving, phase, night, lcd });
    case "fan":
      return pdFan(model, { on, moving, night, speed });
    case "dehumidifier":
      return pdDehumidifier({ on, standby, ready, full: alarm, moving, night, uid, temp });
    case "ebike":
      return pdEbike(model, { on, full: done, standby, moving, night });
    case "microwave":
      return pdMicrowave({ on, standby, moving, night, clock });
    case "tv":
      return pdTv({ on, standby, moving, night, uid });
    case "bread_maker":
      return pdBreadMaker({ on, moving, phase, done, night, uid });
    case "kettle":
      return `${pdSteam(128, 28, on, moving, 6)}<path d="M124 34h32l5 42h-42z" fill="${steel[1]}" stroke="${steel[2]}" stroke-width="1.5"/>
        <rect x="128" y="42" width="8" height="28" rx="3" fill="#a9d6f5"/>${on ? '<rect x="128" y="56" width="8" height="14" rx="3" fill="#ff9a3c"/>' : ""}
        <path d="M161 40c13 2 13 26 1 30" stroke="${steel[2]}" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M124 36l-11-6" stroke="${steel[2]}" stroke-width="4" stroke-linecap="round"/>
        <rect x="116" y="76" width="50" height="4" rx="2" fill="#5b6470"/>${pdLed(158, 78, "#ff7a1a", on, false)}`;
    case "toaster":
      return `${pdSteam(140, 36, on, moving, 12)}<rect x="110" y="46" width="60" height="34" rx="10" fill="${steel[1]}" stroke="${steel[2]}"/>
        <rect x="120" y="44" width="16" height="5" rx="2" fill="${on ? "#ff8a3c" : "#3b4048"}"/><rect x="144" y="44" width="16" height="5" rx="2" fill="${on ? "#ff8a3c" : "#3b4048"}"/>
        ${on ? "" : '<path d="M122 45v-7q0-5 6-5t6 5v7zM146 45v-7q0-5 6-5t6 5v7z" fill="#e2b57a" stroke="#b9854a"/>'}
        <rect x="168" y="${on ? 66 : 54}" width="6" height="4" rx="1.5" fill="#5b6470"/><rect x="118" y="64" width="44" height="2" rx="1" fill="${steel[2]}" opacity=".7"/>`;
    case "tree":
      return pdTree({ on, moving, night });
    case "outbuilding":
      return pdBuilding(model, { on, standby, moving, night, door, win, frost });
    case "radiator":
      return pdRadiator(model, { on, moving, uid, night, color: PD_PILOT_COLORS[phase] || PD_ACCENTS.heating });
    case "fridge":
      if (model === "wine") return pdWine({ on, lit: on || standby, moving, door, night, temp, hot, uid });
      return pdFridge(model, { on, moving, door, night, temp, hot });
    case "freezer":
      return pdFreezer(model, { on, moving, night, temp, hot });
    case "coffee":
      if (model === "filter") return pdFilterCoffee({ on, moving, phase, night, uid });
      return `${pdSteam(140, 50, on, moving, 5)}<rect x="116" y="14" width="48" height="66" rx="6" fill="${dark}"/><rect x="116" y="14" width="48" height="16" rx="6" fill="#3d434d"/>
        <rect x="128" y="34" width="24" height="6" rx="2" fill="#4a505a"/>${on ? `<line x1="140" y1="40" x2="140" y2="64" stroke="#6b3e1f" stroke-width="2">${moving ? `<animate attributeName="stroke-dasharray" values="0 30;24 30" dur="${PD_LOOP / 2}s" repeatCount="indefinite"/>` : ""}</line>` : ""}
        <path d="M131 62h18l-2 14h-14z" fill="#ffffff" stroke="#c9d1d8"/><rect x="118" y="76" width="44" height="4" rx="1" fill="#4a505a"/>${pdLed(158, 22, "#34d399", on, false)}`;
    case "beer":
      return `<rect x="112" y="36" width="56" height="44" rx="8" fill="${steel[1]}" stroke="${steel[2]}"/><path d="M120 36q20-20 40 0z" fill="${steel[0]}" stroke="${steel[2]}"/>
        <rect x="134" y="20" width="12" height="8" rx="3" fill="${dark}"/><rect x="138" y="8" width="4" height="14" rx="2" fill="#9aa3ae"/>
        <rect x="124" y="46" width="32" height="12" rx="3" fill="#12151b"/><text x="140" y="55" text-anchor="middle" font-family="Roboto,sans-serif" font-size="8" font-weight="700" fill="${on ? "#7cc4ff" : "#59616b"}">3°</text>
        ${on ? `<g stroke="#7cc4ff" stroke-width="1.4" stroke-linecap="round" opacity=".8"><path d="M172 44v10M167 46.5l10 5M167 51.5l10-5"/></g>` : ""}
        <path d="M128 62h24l-2 16h-20z" fill="#f2a93b" stroke="#c9d1d8"/><rect x="128" y="62" width="24" height="4" fill="#fff8e7"/>`;
    case "dishwasher":
      return `<rect x="112" y="10" width="56" height="70" rx="4" fill="${steel[1]}" stroke="${steel[2]}"/><rect x="112" y="10" width="56" height="10" rx="4" fill="${steel[2]}"/>
        <rect x="118" y="13" width="20" height="4" rx="1" fill="#12151b"/>${pdLed(160, 15, accent, on, moving)}
        <rect x="120" y="30" width="40" height="5" rx="2.5" fill="${steel[0]}" stroke="${steel[2]}"/>
        ${on ? `<rect x="118" y="78" width="44" height="3" rx="1.5" fill="#5aa9e6">${moving ? `<animate attributeName="opacity" values=".4;1;.4" dur="${PD_LOOP}s" repeatCount="indefinite"/>` : ""}</rect>` : ""}`;
    case "washer":
    case "dryer": {
      const inside =
        kind === "washer"
          ? `<circle cx="140" cy="54" r="12" fill="${on ? "#7cbcf0" : night ? "#2c3440" : "#dfe8ef"}"/>${pdSpin(140, 54, '<circle cx="134" cy="50" r="4" fill="#d4537e"/><circle cx="146" cy="58" r="4.5" fill="#f5b400"/><circle cx="144" cy="48" r="3" fill="#7cb87a"/>', moving)}`
          : `<circle cx="140" cy="54" r="12" fill="${on ? "#ffe0c2" : night ? "#2c3440" : "#eef1f4"}"/>${pdSpin(140, 54, '<rect x="132" y="50" width="9" height="6" rx="2" fill="#5aa9e6"/><rect x="141" y="54" width="8" height="6" rx="2" fill="#d4537e"/>', moving)}`;
      return `<rect x="112" y="16" width="56" height="64" rx="4" fill="${steel[0]}" stroke="${steel[2]}"/><rect x="112" y="16" width="56" height="12" rx="4" fill="${steel[1]}"/>
        <rect x="117" y="19" width="16" height="5" rx="1" fill="#12151b"/><circle cx="158" cy="22" r="3.5" fill="${steel[1]}" stroke="${steel[2]}"/>${pdLed(150, 22, accent, on, false, 0, 1.4)}
        <circle cx="140" cy="54" r="17" fill="${steel[1]}" stroke="${steel[2]}" stroke-width="2"/>${inside}
        <circle cx="140" cy="54" r="12" fill="none" stroke="#ffffff" stroke-opacity=".5" stroke-width="2"/>`;
    }
    case "tools":
      return `<rect x="106" y="62" width="44" height="18" rx="4" fill="${dark}"/>${pdLed(116, 70, accent, on, moving)}${pdLed(124, 70, "#34d399", on, moving, PD_LOOP / 4)}
        <rect x="114" y="44" width="28" height="20" rx="3" fill="#f08c00"/><rect x="114" y="44" width="28" height="6" rx="3" fill="#2b2f36"/>
        <path d="M152 80v-14h10l4-10h14v8h-8v16z" fill="#2e9d5a"/><rect x="162" y="52" width="22" height="10" rx="3" fill="#2b2f36"/><rect x="184" y="55" width="10" height="4" fill="#9aa3ae"/>`;
    case "charger":
      return `<rect x="122" y="70" width="36" height="10" rx="5" fill="${steel[2]}"/>
        <rect x="128" y="22" width="26" height="50" rx="5" fill="${dark}" transform="rotate(-8 141 47)"/>
        <rect x="131" y="27" width="20" height="40" rx="3" fill="${on ? "#1f3b2d" : "#12151b"}" transform="rotate(-8 141 47)"/>
        ${on ? `<path d="M143 37l-6 10h5l-2 9 7-11h-5z" fill="#34d399" transform="rotate(-8 141 47)">${moving ? `<animate attributeName="opacity" values="1;.4;1" dur="${PD_LOOP}s" repeatCount="indefinite"/>` : ""}</path>` : ""}
        <path d="M158 76c14 0 8 4 26 4" stroke="${steel[2]}" stroke-width="2" fill="none"/>`;
    case "homelab": {
      const units = [0, 1, 2, 3, 4, 5]
        .map((k) => {
          const y = 12 + k * 11;
          return `<rect x="118" y="${y}" width="44" height="8" rx="1.5" fill="${night ? "#2a3039" : "#3a414b"}"/>${pdLed(123, y + 4, "#34d399", on || standby, moving, (k * PD_LOOP) / 7)}${pdLed(128, y + 4, accent, on, moving, (k * PD_LOOP) / 5 + 0.3)}<rect x="136" y="${y + 3}" width="22" height="2" rx="1" fill="#59616b"/>`;
        })
        .join("");
      return `<rect x="112" y="4" width="56" height="76" rx="3" fill="${dark}"/>${units}<rect x="114" y="76" width="6" height="4" fill="#12151b"/><rect x="160" y="76" width="6" height="4" fill="#12151b"/>`;
    }
    case "network_switch":
      return pdNetworkSwitch({ on, standby, moving, night, uid });
    case "laptop":
      return `<path d="M118 30h44v40h-44z" fill="${dark}"/><rect x="121" y="33" width="38" height="34" rx="1" fill="${screen}"/>
        ${on ? '<path d="M125 58l8-8 6 5 8-10 8 6" stroke="#fff" stroke-opacity=".75" stroke-width="1.6" fill="none"/>' : ""}
        <path d="M108 70h64l-6 10h-52z" fill="${steel[1]}" stroke="${steel[2]}"/>`;
    case "monitor":
      return `<rect x="88" y="16" width="52" height="34" rx="3" fill="${dark}"/><rect x="91" y="19" width="46" height="28" rx="1" fill="${screen}"/>
        <rect x="144" y="16" width="52" height="34" rx="3" fill="${dark}"/><rect x="147" y="19" width="46" height="28" rx="1" fill="${screen}"/>
        ${on ? '<path d="M95 40l9-8 7 5 9-10 12 8M151 26h30M151 32h22M151 38h26" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" fill="none"/>' : ""}
        <rect x="110" y="50" width="8" height="22" fill="${dark}"/><rect x="166" y="50" width="8" height="22" fill="${dark}"/><rect x="100" y="72" width="28" height="4" rx="2" fill="${dark}"/><rect x="156" y="72" width="28" height="4" rx="2" fill="${dark}"/>`;
    case "pc": {
      const fan = (cy, color) =>
        `<circle cx="174" cy="${cy}" r="8" fill="none" stroke="${on ? color : "#4a505a"}" stroke-width="2.5"/>${pdSpin(174, cy, `<path d="M174 ${cy}l0-6M174 ${cy}l5 3M174 ${cy}l-5 3" stroke="${on ? color : "#4a505a"}" stroke-width="2" stroke-linecap="round"/>`, moving)}`;
      return `<rect x="96" y="14" width="56" height="38" rx="3" fill="${dark}"/><rect x="99" y="17" width="50" height="32" rx="1" fill="${screen}"/>
        ${on ? '<path d="M104 42l10-9 7 6 10-12 12 8" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" fill="none"/>' : ""}
        <rect x="120" y="52" width="8" height="22" fill="${dark}"/><rect x="110" y="74" width="28" height="3" rx="1.5" fill="${dark}"/>
        <rect x="160" y="14" width="30" height="66" rx="3" fill="${dark}"/>${fan(32, "#a78bfa")}${fan(56, "#60a5fa")}${pdLed(166, 74, "#34d399", on || standby, false, 0, 1.4)}`;
    }
    case "piano": {
      const white = Array.from({ length: 10 }, (_, i) => `<rect x="${102 + i * 7.6}" y="44" width="7" height="14" rx="1" fill="#fff" stroke="#c9d1d8" stroke-width=".6"/>`).join("");
      const black = [0, 1, 3, 4, 5, 7, 8].map((i) => `<rect x="${107 + i * 7.6}" y="44" width="4" height="8" rx="1" fill="#1d2128"/>`).join("");
      const notes = on
        ? [0, 1]
            .map((k) => {
              const n = `<g transform="translate(${150 + k * 16} 24)"><circle cx="0" cy="8" r="3" fill="${accent}"/><path d="M3 8V0" stroke="${accent}" stroke-width="1.6"/></g>`;
              return moving ? `<g opacity="0">${n}<animate attributeName="opacity" values="0;1;0" dur="${PD_LOOP}s" begin="${(k * PD_LOOP) / 2}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 6;0 -6" dur="${PD_LOOP}s" begin="${(k * PD_LOOP) / 2}s" repeatCount="indefinite"/></g>` : n;
            })
            .join("")
        : "";
      return `${notes}<rect x="96" y="36" width="88" height="24" rx="3" fill="${dark}"/>${white}${black}${pdLed(178, 40, "#e5484d", on, false, 0, 1.3)}
        <path d="M104 60l-4 20M176 60l4 20M100 74h80" stroke="${dark}" stroke-width="3"/>`;
    }
    case "multiplug": {
      const plugs = [0, 1, 2, 3]
        .map((k) => `<rect x="${108 + k * 14}" y="64" width="10" height="9" rx="2" fill="${k < 3 ? (night ? "#cfd6dd" : "#ffffff") : steel[1]}" stroke="${steel[2]}"/>${k < 3 ? `<path d="M${113 + k * 14} 64c0-14 ${8 - k * 6} -22 ${10 - k * 7} -40" stroke="${night ? "#8c96a3" : "#9aa3ae"}" stroke-width="2" fill="none"/>` : ""}`)
        .join("");
      return `<rect x="102" y="60" width="76" height="20" rx="5" fill="${night ? "#d5dbe1" : "#ffffff"}" stroke="${steel[2]}"/>${plugs}
        <rect x="166" y="65" width="8" height="10" rx="2" fill="${on ? "#e5484d" : "#9aa3ae"}"/>${on ? '<rect x="166" y="65" width="8" height="10" rx="2" fill="#ff8a8a" opacity=".5"/>' : ""}`;
    }
    default:
      return `<rect x="124" y="18" width="34" height="34" rx="4" fill="${night ? "#d5dbe1" : "#ffffff"}" stroke="${steel[2]}"/><circle cx="135" cy="35" r="2.6" fill="#59616b"/><circle cx="147" cy="35" r="2.6" fill="#59616b"/>
        <rect x="120" y="26" width="42" height="42" rx="10" fill="${night ? "#e6eaee" : "#fbfcfe"}" stroke="${steel[2]}"/>
        <circle cx="141" cy="47" r="9" fill="none" stroke="${on || powered ? accent : standby ? "#4f7fd6" : "#c9d1d8"}" stroke-width="3">${on && moving ? `<animate attributeName="stroke-opacity" values="1;.35;1" dur="${PD_LOOP}s" repeatCount="indefinite"/>` : ""}</circle>
        <path d="M141 68c0 8-4 12 16 12" stroke="${steel[2]}" stroke-width="2.5" fill="none"/>`;
  }
};

// The illustration: the room, a halo in the state's colour while it runs, the appliance — always drawn (the user's
// own `image` never shows in the banner, only beside the big reading without it).
export const pdScene = ({ kind, state, active = "", night, uid, animate, dx = 0, model, door, win, frost, phase, temp, hot, cooling, clock, lcd, alarm, speed, art, bare }) => {
  const accent = (kind === "radiator" && state === "heating" && PD_PILOT_COLORS[phase]) || (state === "running" && active) || PD_ACCENTS[state];
  const on = state === "running" || state === "cooling" || state === "heating" || !!cooling;
  const standby = state === "standby";
  const moving = animate && (on || !!door || !!frost || !!alarm);
  const defs = `<defs>
      <radialGradient id="h${uid}"><stop offset="0" stop-color="${accent}" stop-opacity=".3"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient>
      <radialGradient id="g${uid}" cx="50%" cy="55%" r="60%"><stop offset="0" stop-color="#ffd27a"/><stop offset=".6" stop-color="#ff9a3c"/><stop offset="1" stop-color="#c2410c"/></radialGradient>
      <linearGradient id="s${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b8def"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient>
    </defs>`;
  const blink = moving && state === "alert" ? `<animate attributeName="opacity" values="1;.35;1" dur="${PD_LOOP}s" repeatCount="indefinite"/>` : "";
  const halo = on || state === "done" || state === "alert" ? `<ellipse cx="140" cy="46" rx="64" ry="40" fill="url(#h${uid})">${blink}</ellipse>` : "";
  const thing = pdDevice(kind, { on, powered: state === "on", standby, moving, uid, night, accent, model, door, win, frost, phase, temp, hot, clock, lcd, ready: state === "holding", alarm, done: state === "done", speed, art });
  // Alone, on a tile: neither its room nor its halo.
  if (bare) return `${defs}${thing}`;
  return `${defs}${pdRoom(PD_ROOM[kind] || "wall", night)}<g${dx ? ` transform="translate(${-dx} 0)"` : ""}>${halo}${thing}</g>`;
};

// The appliance alone, cut close: on a tile, in a list to choose from, large beside its reading.
export const pdArt = (opts) => `<svg viewBox="82 0 116 90" aria-hidden="true">${pdScene({ animate: false, ...opts, bare: true })}</svg>`;

// Whether a name already says the kind ("Air fryer" and "Air fryer"): the subtitle does not repeat it.
export const pdSame = (a, b) => {
  const n = (x) => String(x || "").toLowerCase().normalize("NFD").replace(/[^\p{L}\p{N}]/gu, "");
  return n(a).includes(n(b)) || n(b).includes(n(a));
};

// A power, short: 0.8 W, 186 W, 1.2 kW.
export const pdPower = (w, lang) => {
  if (w >= 10 || w === 0) return rcWatts(w, lang);
  try {
    return `${new Intl.NumberFormat(lang, { maximumFractionDigits: 1 }).format(w)} W`;
  } catch {
    return `${w.toFixed(1)} W`;
  }
};

// A duration in ms, short: 45 s, 18 min, 1 h 05, 2 d.
export const pdDur = (ms) => {
  const s = Math.max(0, Math.round(ms / 1000));
  if (s < 60) return `${s} s`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  if (h < 48) return `${h} h ${String(m % 60).padStart(2, "0")}`;
  return `${Math.floor(h / 24)} d`;
};

export const pdIcon = (d) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const PD_SVG = {
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  bars: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  cost: '<path d="M17 6a7 7 0 1 0 0 12M4 10h9M4 14h9"/>',
  cycle: '<path d="M4 12a8 8 0 1 0 3-6.2M4 4v4h4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  peak: '<path d="M3 20l6-10 4 5 8-12"/>',
  curve: '<path d="M3 17l5-6 4 3 6-8 3 3"/>',
  power: '<path d="M12 3v8M6.3 6.8a8 8 0 1 0 11.4 0"/>',
  thermo: '<path d="M10 14V5a2 2 0 1 1 4 0v9a4 4 0 1 1-4 0zM12 9v7"/>',
  hourglass: '<path d="M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9"/>',
  pause: '<path d="M9 5v14M15 5v14"/>',
  play: '<path d="M7 4l12 8-12 8z"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  tree: '<path d="M12 2l5 7h-2.5l4 5H16l4 5H4l4-5H5.5l4-5H7zM12 19v3"/>',
};
