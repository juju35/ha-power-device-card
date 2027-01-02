// ── Card ─────────────────────────────────────────────────────────────────────
import { PD_AUTO_OFF_MIN, PD_BREW_MIN, PD_BUILDING_ICONS, PD_CONTACTOR_MS, PD_COOK_MIN, PD_COOK_W, PD_CUT_MS, PD_DAY_MS, PD_DEHUMID_W, PD_DONE_MS, PD_FROST_C, PD_GAPS, PD_HISTORY_MS, PD_KIND_ICONS, PD_LONG_RUN_MIN, PD_MIN_HEAT_MS, PD_MODEL_ICONS, PD_MODEL_LABELS, PD_NET_W, PD_NOTE_MS, PD_SEASON, PD_SEASON_MS, PD_SILENT_MS, PD_TANK_MS, PD_TANK_RH, PD_TARGET_RH, PD_TIMER_PRESETS, PD_TIMER_STEP_MIN, PD_TREE_W, PD_WARM_AFTER_MIN, PD_WATER_HISTORY_MS, PD_WEEK_MS, PD_WINE_MAX_C, pdColor, pdHms, pdHmsOut } from "./core.js";
import { PD_SVG, pdArt, pdDur, pdIcon, pdPower, pdRoom, pdSame, pdScene } from "./illustration.js";

export class PowerDeviceCard extends RcCard {
  static tag = "power-device-card";
  static i18n = PD_I18N;
  static defaults = { illustration: true, illustration_theme: "auto", kind: "auto", model: "auto", threshold: 10, standby: 1, show_graph: true, animations: true, show_controls: true, power_button_mode: "immediate", alert_when_off: true, no_heat_alert: true };

  // The most likely appliance of the home: the power sensor of a smart plug.
  static getStubConfig(hass) {
    const entity = hass ? pdDevices(hass)[0] : undefined;
    return entity ? { entity } : {};
  }

  // Whether `threshold` was set: a Christmas tree's default is lower than the other kinds' (PD_TREE_W), a
  // dehumidifier's higher (PD_DEHUMID_W), a network switch's the lowest (PD_NET_W).
  setConfig(config) {
    this._ownThreshold = config?.threshold !== undefined && config?.threshold !== null && config?.threshold !== "";
    // A running appliance's colour of its own (#69), for the whole card: header, pill, curve, illustration's halo.
    this._active = pdColor(config?.active_color);
    if (this._active) this.style?.setProperty?.("--pd-active", this._active);
    else this.style?.removeProperty?.("--pd-active");
    super.setConfig(config);
  }

  getCardSize() {
    return (this._config?.show_graph === false ? 4 : 6) + (this._items?.season ? 2 : 0);
  }

  _cols() {
    return 3;
  }

  // The power sensor (or the plug's switch): `entity`, else the first smart plug of the home.
  _entityId() {
    const c = this._config;
    if (c.entity) return c.entity;
    const h = this._hass;
    const memo = (this._memo ||= {});
    let found = rcMemo(memo, "devices", [h.entities], () => pdDevices(h));
    if (!found.length) found = memo.devices.value = pdDevices(h);
    return found[0];
  }

  _fmt(v, digits) {
    try {
      return new Intl.NumberFormat(this._lang(), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);
    } catch {
      return v.toFixed(digits);
    }
  }

  _kwh(v) {
    return this._fmt(v, v >= 100 ? 0 : v >= 10 ? 1 : 2);
  }

  // What comes from an estimated energy (`est`), behind an "≈" (its no-break space tells it in _aboutHtml).
  _about(est, text) {
    return est ? `≈\u00a0${text}` : text;
  }

  // The same once escaped, its "≈" read and explained as "estimated".
  _aboutHtml(text) {
    const say = rcEsc(this._t("estimated"));
    return rcEsc(text).replaceAll("≈\u00a0", () => `<span role="img" aria-label="${say}" title="${say}">≈</span>\u00a0`);
  }

  // "Today 0.42 kWh"
  _todayText(kwh, est) {
    return `${this._t("t_today")} ${this._about(est, `${this._kwh(kwh)} kWh`)}`;
  }

  // The price sensor: `price_entity`, else a sensor id in `price`.
  _priceEntity() {
    const c = this._config;
    return c.price_entity || (typeof c.price === "string" && /^[a-z_]+\.\w+$/.test(c.price.trim()) ? c.price.trim() : null);
  }

  // Today's cost, in Home Assistant's currency: today's energy at the price per kWh — `price` (a number; a decimal comma
  // is fine), or a price sensor whose every change today prices the power used while it was in force (`series`).
  _cost(kwh, series, midnight, now) {
    const c = this._config;
    if (kwh == null) return null;
    const ent = this._priceEntity();
    if (!ent && (c.price == null || c.price === "")) return null;
    const st = ent ? this._hass.states[ent] : null;
    if (ent && (!st || rcUnavailable(st))) return null;
    const price = st ? pdNum(st) : pdPrice(c.price);
    if (price == null) return null;
    let total = kwh * price;
    const prices = ent ? this._prices(ent, midnight) : null;
    if (prices?.length && series?.length) {
      // The power since midnight priced step by step, scaled to today's energy (a daily energy sensor may count a
      // little more or less than the power's history).
      const priced = pdCostOf(series, [...prices, { t: now, w: price }], midnight, now);
      if (priced.kwh > 0) total = (priced.cost / priced.kwh) * kwh;
    }
    return this._money(total);
  }

  _money(v) {
    const currency = this._hass.config?.currency || "EUR";
    try {
      return new Intl.NumberFormat(this._lang(), { style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v);
    } catch {
      return `${v.toFixed(2)} ${currency}`;
    }
  }

  // A price sensor's history since midnight, fetched again every PD_HISTORY_MS (null until it is there).
  _prices(id, midnight) {
    const h = this._hass;
    if (typeof h.callWS !== "function") return null;
    const now = Date.now();
    const cache = this._priceHist;
    if (cache?.id === id && cache.from === midnight && (cache.pending || now - cache.at < PD_HISTORY_MS)) return cache.points;
    this._priceHist = { id, from: midnight, at: now, pending: true, points: cache?.id === id && cache.from === midnight ? cache.points : null };
    Promise.resolve(h.callWS({ type: "history/history_during_period", start_time: new Date(midnight).toISOString(), entity_ids: [id], minimal_response: true, no_attributes: true, significant_changes_only: false }))
      .then((res) => {
        if (this._priceHist?.id !== id) return;
        this._priceHist = { id, from: midnight, at: Date.now(), points: pdPoints(res?.[id]) };
        this._sig = null;
        this._render();
      })
      .catch(() => {
        if (this._priceHist?.id === id) this._priceHist = { id, from: midnight, at: Date.now(), points: [] };
      });
    return this._priceHist.points;
  }

  // The energy of the six days before today, from the recorder's daily statistics: the energy sensor's change, else
  // the power's daily mean (W × 24 h). Fetched again every PD_WEEK_MS; null until it is there or with no statistics.
  _week(ids, midnight) {
    const h = this._hass;
    if (typeof h.callWS !== "function" || !ids.power) return null;
    const key = `${ids.energy || ""}|${ids.power}|${midnight}`;
    const now = Date.now();
    const cache = this._weekStats;
    if (cache?.key === key && (cache.pending || now - cache.at < PD_WEEK_MS)) return cache.kwh;
    this._weekStats = { key, at: now, pending: true, kwh: cache?.key === key ? cache.kwh : null };
    const start = new Date(midnight);
    start.setDate(start.getDate() - 6);
    const statistic_ids = [ids.energy, ids.power].filter(Boolean);
    Promise.resolve(
      h.callWS({ type: "recorder/statistics_during_period", start_time: start.toISOString(), end_time: new Date(midnight).toISOString(), statistic_ids, period: "day", types: ["change", "mean"], units: { energy: "kWh", power: "W" } }),
    )
      .then((res) => {
        if (this._weekStats?.key !== key) return;
        const sum = (rows, f) => (rows?.length ? rows.reduce((a, r) => a + (Number.isFinite(r[f]) ? r[f] : 0), 0) : null);
        const kwh = sum(ids.energy && res?.[ids.energy], "change") ?? (res?.[ids.power]?.length ? sum(res[ids.power], "mean") * 0.024 : null);
        this._weekStats = { key, at: Date.now(), kwh };
        this._sig = null;
        this._render();
      })
      .catch(() => {
        if (this._weekStats?.key === key) this._weekStats = { key, at: Date.now(), kwh: null };
      });
    return this._weekStats.kwh;
  }

  // The hours lit and the energy of each day of a tree's season before today, from the recorder's hourly statistics of
  // its power sensor (pdSeasonDays). Fetched again every PD_SEASON_MS; null until it is there or with no statistics.
  _seasonStats(id, season, midnight, threshold) {
    const h = this._hass;
    if (typeof h.callWS !== "function" || !id || midnight <= season.from) return midnight <= season.from ? new Map() : null;
    const key = `${id}|${season.from}|${midnight}|${threshold}`;
    const now = Date.now();
    const cache = this._seasonCache;
    if (cache?.key === key && (cache.pending || now - cache.at < PD_SEASON_MS)) return cache.days;
    this._seasonCache = { key, at: now, pending: true, days: cache?.key === key ? cache.days : null };
    Promise.resolve(
      h.callWS({ type: "recorder/statistics_during_period", start_time: new Date(season.from).toISOString(), end_time: new Date(midnight).toISOString(), statistic_ids: [id], period: "hour", types: ["mean"], units: { power: "W" } }),
    )
      .then((res) => {
        if (this._seasonCache?.key !== key) return;
        this._seasonCache = { key, at: Date.now(), days: res?.[id]?.length ? pdSeasonDays(res[id], threshold) : null };
        this._sig = null;
        this._render();
      })
      .catch(() => {
        if (this._seasonCache?.key === key) this._seasonCache = { key, at: Date.now(), days: null };
      });
    return this._seasonCache.days;
  }

  // The power history of the last 24 hours (`span` ms) and its stretches unavailable (`gaps`), with the plug's switch
  // history in the same request (`sw`, as its stretches off; null when unknown), fetched once and again every PD_HISTORY_MS (or for other entities).
  _history(id, { span = PD_DAY_MS, sw = null } = {}) {
    const h = this._hass;
    if (!id || typeof h.callWS !== "function") return null;
    const now = Date.now();
    const key = `${id}|${sw || ""}|${span}`;
    const hist = this._hist;
    if (hist?.key === key && (hist.pending || now - hist.at < PD_HISTORY_MS)) return hist;
    const same = hist?.key === key;
    this._hist = { key, at: now, pending: true, points: same ? hist.points : null, gaps: same ? hist.gaps : null, offs: same ? hist.offs : null };
    const entity_ids = sw ? [id, sw] : [id];
    Promise.resolve(h.callWS({ type: "history/history_during_period", start_time: new Date(now - span).toISOString(), entity_ids, minimal_response: true, no_attributes: true, significant_changes_only: false }))
      .then((res) => {
        if (this._hist?.key !== key) return;
        this._hist = { key, at: Date.now(), points: pdPoints(res?.[id], true), gaps: pdGaps(res?.[id]), offs: sw && res?.[sw]?.length ? pdSpans(res[sw], (v) => v === "off") : null };
        this._sig = null;
        this._render();
      })
      .catch(() => {
        if (this._hist?.key === key) this._hist = { key, at: Date.now(), points: [], gaps: null, offs: null };
      });
    return this._hist;
  }

  // The appliance's state and readings.
  _collect() {
    const h = this._hass;
    const c = this._config;
    const id = this._entityId();
    const e = rcMemo((this._memo ||= {}), "find", [id, c.switch, c.energy, c.energy_daily, h.entities, h.devices], () => pdFind(h, id, { switch: c.switch, energy: c.energy, daily: c.energy_daily }));
    const pst = e.power ? h.states[e.power] : undefined;
    const sst = e.switch ? h.states[e.switch] : undefined;
    const est = e.energy ? h.states[e.energy] : undefined;
    const dev = h.devices?.[pdDeviceOf(h, id || "")];
    const name = c.title || dev?.name_by_user || dev?.name || (id && h.states[id]?.attributes.friendly_name) || this._t("title");
    const kind = c.kind && c.kind !== "auto" && PD_KINDS.includes(c.kind) ? c.kind : pdKindOf([name, dev?.model, id].filter(Boolean).join(" "));
    const own = this._ownThreshold && Number(c.threshold) >= 0;
    const threshold = own ? Number(c.threshold) : PD_FESTIVE.has(kind) ? PD_TREE_W : PD_DRY.has(kind) ? PD_DEHUMID_W : PD_NETWORK.has(kind) ? PD_NET_W : 10;
    const gap = (c.cycle_gap != null && Number(c.cycle_gap) >= 0 ? Number(c.cycle_gap) : (PD_GAPS[kind] ?? 1)) * 60000;
    const standbyAt = Number(c.standby) >= 0 ? Number(c.standby) : 1;
    const read = pst && !rcUnavailable(pst) ? pdWatts(pst) : null;
    // A switched-off plug draws nothing, whatever its sensor last said.
    const switchedOff = sst?.state === "off";
    const now = Date.now();
    // A reading older than `power_max_age` no longer tells the appliance runs: dropped, the state is unknown. Below the
    // threshold it is kept, a plug whose power stays at 0 W sending nothing new — but for what its own thermostat
    // switches: it may have started again since (#86).
    const maxAge = pdSpan(c.power_max_age);
    const readAt = maxAge != null ? pdReadAt(pst) : null;
    const stale = !switchedOff && readAt != null && (read >= threshold || (read != null && (PD_WARM.has(kind) || PD_WATER.has(kind)))) && now - readAt > maxAge;
    const watts = stale ? null : read;
    const w = switchedOff ? 0 : watts;
    const midnight = new Date(now).setHours(0, 0, 0, 0);
    // A water heater with off-peak hours and its alert: 72 hours of history, its switch's with it, to tell a night it
    // did not heat; else 24 hours.
    const offPeakAlert = this._noHeatAlert(kind);
    const hist = this._history(e.power, offPeakAlert ? { span: PD_WATER_HISTORY_MS, sw: e.switch } : {});
    const points = hist?.points ?? null;
    // The last 24 hours of the history (the step in force 24 hours ago from then on — a break stays a break), closed
    // by the live reading.
    const from = now - PD_DAY_MS;
    const prior = points?.findLast((p) => p.t < from);
    const series = points ? [...(prior ? [{ ...prior, t: from }] : []), ...points.filter((p) => p.t >= from), ...(w != null ? [{ t: now, w }] : [])] : null;
    // An oven cooks while its elements heat (PD_OVEN_HEAT_MIN_W at least): its lamp alone, or its cooling fan once it
    // is switched off, is no cycle — each cycle's energy still counts all it drew, its fan's included.
    const on = kind === "oven" ? Math.max(threshold, PD_OVEN_HEAT_MIN_W) : threshold;
    let a = series ? pdAnalyse(series, { now, threshold, gap, midnight }) : null;
    if (a && on !== threshold) {
      const heated = pdAnalyse(series, { now, threshold: on, gap, midnight }).cycles;
      // The running one (its elements cut for less than `gap`, its fan on) lasts until now.
      const end = (x, i) => (i === heated.length - 1 && (w ?? 0) >= threshold && now - x.end < gap ? now : x.end);
      a = { ...a, cycles: heated.map((x, i) => ({ ...x, end: end(x, i), kwh: pdKwhBetween(series, x.start, end(x, i)) })) };
    }
    const last = a?.cycles.at(-1);
    // A plug that measures nothing is on or off, by its switch alone.
    const bare = !pst && !!sst && !rcUnavailable(sst);
    let state;
    if (bare) state = "idle";
    else if (!pst || stale || (rcUnavailable(pst) && !switchedOff)) state = "offline";
    else if (w >= on || (last && w != null && now - last.end < gap)) state = "running";
    // Done for 15 minutes once the cycle is over — after its pauses when they are that long (a bread maker's).
    else if (last && now - last.end < (gap >= PD_DONE_MS ? gap + PD_DONE_MS : PD_DONE_MS) && last.end - last.start >= 60000) state = "done";
    else if (w >= standbyAt) state = "standby";
    else state = "idle";
    const current = state === "running" && last && now - last.end < gap ? last : null;
    // Running since before the 24 hours read: how long is not known ("24 h+").
    const longer = !!current && current.start <= from && !!prior && !prior.gap && prior.w >= on;
    const model = pdModelOf(kind, c.model, [name, dev?.model, id].filter(Boolean).join(" "));
    const extra = this._extra(kind, model, { state: bare ? "offline" : state, current, last, w, threshold, standbyAt, switchedOff, series, points, offs: hist?.offs ?? null, gaps: hist?.gaps ?? null, cycles: a?.cycles, now, midnight, id: e.power });
    // A model that names the appliance better than its kind: a towel rail, not "Radiator"; a multicooker, not "Rice cooker"; an e-bike or an e-scooter, its model
    const kindName = this._t(PD_MODEL_LABELS.has(model) ? `m_${model}` : `k_${kind}`);
    const todays = a ? a.cycles.filter((x) => x.end > midnight) : [];
    let energy = est && !rcUnavailable(est) && e.dailyEnergy ? pdKwh(est) : a ? a.today : null;
    // `energy_daily: true` with no value to read: the power's own count, told as estimated — none when nothing of today
    // was read.
    const estimated = c.energy_daily === true && !(est && !rcUnavailable(est) && pdKwh(est) != null);
    if (estimated) energy = series?.some((p, i) => !p.gap && p.t < now && (series[i + 1]?.t ?? now) > midnight) ? a.today : null;
    // An outbuilding's last seven days: the six before today and today.
    const before = PD_BUILDING.has(kind) ? this._week(e, midnight) : null;
    return {
      id: e.power || id,
      none: !id,
      ids: e,
      ...extra,
      state: extra.state || state,
      charge: PD_CHARGE.has(kind),
      kind,
      model,
      name,
      sub: [h.areas?.[dev?.area_id]?.name, pdSame(name, kindName) ? null : kindName].filter(Boolean).join(" · "),
      bare,
      raw: pst ? h.formatEntityState?.(pst) || pst.state : "",
      watts: bare ? null : w,
      stale: stale ? readAt : null,
      threshold,
      series,
      peak: a?.peak ?? null,
      since: current ? current.start : null,
      sinceBefore: longer,
      cycle: current || (state === "done" ? last : null),
      lastCycle: last || null,
      duty: a?.duty ?? null,
      cycles: todays.length,
      avg: todays.length ? todays.reduce((s, x) => s + x.end - x.start, 0) / todays.length : null,
      today: energy,
      todayEst: estimated && energy != null,
      cost: this._cost(energy, series, midnight, now),
      week: before != null && energy != null ? before + energy : null,
      switchId: sst && !rcUnavailable(sst) ? e.switch : null,
      switchOn: sst?.state === "on",
      timer: this._timer(),
    };
  }

  // The `timer` entity's countdown: its state (active, paused, idle), the time left and its whole duration (ms).
  _timer() {
    const id = this._config.timer;
    const st = id ? this._hass.states[id] : null;
    if (!st || rcUnavailable(st) || !["active", "paused", "idle"].includes(st.state)) return null;
    let left = null;
    if (st.state === "active") {
      const end = Date.parse(st.attributes.finishes_at);
      left = Number.isFinite(end) ? Math.max(0, end - Date.now()) : pdHms(st.attributes.remaining);
    } else if (st.state === "paused") left = pdHms(st.attributes.remaining);
    return { id, state: st.state, left, total: pdHms(st.attributes.duration) };
  }

  // The time left, to the minute above ("Turns itself off in 1 min" until the end, not a frozen "42 s").
  _tmLeft(tm) {
    return pdDur(Math.max(60000, Math.ceil((tm.left || 0) / 60000) * 60000));
  }

  // The timer's line: counting down, or paused.
  _tmLine(tm) {
    return this._t(tm.state === "paused" ? "tm_paused" : "tm_off_in", { d: this._tmLeft(tm) });
  }

  // What a fridge, a freezer or a filter coffee maker adds: its compressor cooling or resting, its temperatures and
  // alerts (door open, too warm, no power, running non-stop); a filter coffee maker brewing, then keeping warm; a bread
  // maker kneading and rising, then baking.
  _extra(kind, model, { state, current, last, w, threshold, standbyAt, switchedOff, series, points, offs, gaps, cycles, now, midnight, id }) {
    const h = this._hass;
    const c = this._config;
    if (kind === "coffee" && model === "filter" && state === "running" && current) {
      const brew = (Number(c.brew_time) > 0 ? Number(c.brew_time) : PD_BREW_MIN) * 60000;
      const off = (Number(c.auto_off) > 0 ? Number(c.auto_off) : PD_AUTO_OFF_MIN) * 60000;
      const warm = now - current.start >= brew;
      return { phase: warm ? "warm" : "brewing", phaseSince: warm ? current.start + brew : current.start, offIn: c.auto_off === false ? null : current.start + off - now };
    }
    if (kind === "rice_cooker") return this._cook({ state, current, series, cycles, now });
    if (kind === "oven") return this._oven({ state, current, w, series, cycles, now });
    if (kind === "cooktop") return this._hob({ state, current, w, threshold, series, now });
    if (kind === "bread_maker" && state === "running" && current) {
      const bake = pdBakePhase(series, current, Number(c.bake_power) > 0 ? Number(c.bake_power) : PD_BAKE_W, now, PD_BAKE_MIN * 60000, PD_BAKED_MS);
      return bake.done ? { state: "done", doneSince: bake.doneSince } : bake;
    }
    if (PD_WARM.has(kind)) return this._warm({ state, switchedOff });
    if (PD_WATER.has(kind)) return this._water({ state, current, last, w, threshold, switchedOff, points, offs, gaps, cycles, now });
    if (PD_BUILDING.has(kind)) return this._building({ state, w, standbyAt, switchedOff, series, now });
    if (PD_FESTIVE.has(kind)) return this._festive({ state, w, threshold, series, now, midnight, id });
    if (PD_ON_OFF.has(kind)) return this._onOff({ kind, state, w, standbyAt, series, cycles, midnight });
    if (PD_DRY.has(kind)) return this._dry({ state, last, w, standbyAt, switchedOff, series, now });
    if (!PD_COLD.has(kind)) return {};
    const temp = (id) => {
      const st = id && h.states[id];
      const v = st && !rcUnavailable(st) ? pdNum(st) : null;
      return v == null ? null : { v, unit: st.attributes.unit_of_measurement || "°C" };
    };
    const t1 = temp(c.temperature);
    const t2 = kind === "fridge" && model === "combi" ? temp(c.freezer_temperature) : null;
    const max = c.max_temp !== undefined && c.max_temp !== "" && Number.isFinite(Number(c.max_temp)) ? Number(c.max_temp) : kind === "freezer" ? -12 : model === "wine" ? PD_WINE_MAX_C : 8;
    // A spare fridge, a wine cellar or a chest freezer switched off on purpose (`alert_when_off: false`, #39): plainly
    // off, grey, its door shut and no frost — no "no power", too warm or door alert while its plug is off.
    if (switchedOff && c.alert_when_off === false && state !== "offline") return { cold: true, cooling: false, temp: t1, temp2: t2, max, alert: null, state: "idle" };
    const doorSt = c.door ? h.states[c.door] : null;
    const cooling = state === "running";
    const longMs = (Number(c.long_run) > 0 ? Number(c.long_run) : PD_LONG_RUN_MIN) * 60000;
    const covered = series?.length ? now - series[0].t : 0;
    // Drawing its standby power (a wine cooler's electronics, ~1 W) it is powered: it just has not needed to cool for
    // hours (a cool cellar, #54). Only nothing drawn at all is a power cut.
    const silent = !cooling && covered > PD_SILENT_MS && (!last || now - last.end > PD_SILENT_MS) && (w ?? 0) < Math.min(threshold, standbyAt);
    let alert = null;
    if (doorSt?.state === "on") alert = "door";
    else if ((t1 && t1.v > max) || (t2 && t2.v > -12)) alert = "warm";
    else if (state !== "offline" && (switchedOff || silent)) alert = "cut";
    else if (cooling && current && now - current.start > longMs) alert = "long";
    const out = { cold: true, cooling, temp: t1, temp2: t2, max, alert, doorSince: doorSt ? Date.parse(doorSt.last_changed) : null };
    if (alert) out.state = "alert";
    else if (cooling) out.state = "cooling";
    else if (state !== "offline") out.state = "standby";
    return out;
  }

  // What a rice cooker adds: cooking, then keeping warm (from its power: pdCookPhases), how long it took to cook, and
  // each cycle of the 24 hours split in its two phases, for the curve's bands.
  _cook({ state, current, series, cycles, now }) {
    const c = this._config;
    const opts = { cookW: Number(c.cook_power) > 0 ? Number(c.cook_power) : PD_COOK_W, cookMs: PD_COOK_MIN * 60000, afterMs: PD_WARM_AFTER_MIN * 60000, now };
    const cookBands = (cycles || []).map((x) => ({ start: x.start, end: x === current ? now : x.end, warmFrom: pdCookPhases(series, x, opts)?.warmFrom ?? null, live: x === current }));
    const band = current && state === "running" ? cookBands.find((b) => b.live) : null;
    if (!band) return { cookBands };
    const warm = band.warmFrom != null;
    return { cookBands, phase: warm ? "warm" : "cooking", phaseSince: warm ? band.warmFrom : band.start, cookedIn: warm ? band.warmFrom - band.start : null };
  }

  // What an oven adds: preheating, baking, then keeping warm (from its power: pdOvenPhases), how long it took to
  // preheat, whether its elements draw now (the illustration's), and each cycle of the 24 hours split in its phases,
  // for the curve's bands.
  _oven({ state, current, w, series, cycles, now }) {
    // Each cycle's phases, kept: a cycle over by its start and end, the running one until a new reading or the minute.
    const memo = new Map();
    const cookBands = (cycles || []).map((x) => {
      const live = x === current;
      const key = live ? `${x.start}|live|${series.length}|${series.at(-2)?.t}|${series.at(-1)?.w}|${Math.floor(now / 60000)}` : `${x.start}|${x.end}`;
      const phases = this._ovenMemo?.get(key) ?? pdOvenPhases(series, x, { now, end: live ? now : x.end });
      memo.set(key, phases);
      return { ...phases, live };
    });
    this._ovenMemo = memo;
    const band = current && state === "running" ? cookBands.find((b) => b.live) : null;
    if (!band) return { cookBands, oven: { heatOn: false } };
    const oven = { heatOn: (w ?? 0) >= band.heat };
    if (band.preEnd >= band.end) return { cookBands, oven, phase: "preheating", phaseSince: band.start };
    const preheatedIn = band.preEnd > band.start ? band.preEnd - band.start : null;
    if (band.warmFrom != null) return { cookBands, oven, phase: "warm", phaseSince: band.warmFrom, preheatedIn };
    return { cookBands, oven, phase: "baking", phaseSince: band.preEnd, preheatedIn };
  }

  // An oven's display: the time of its phase while it runs (0:42), End once done, the time on standby (its clock).
  _ovenLcd(m, now = Date.now()) {
    if (m.state === "running" && m.phaseSince != null) {
      const min = Math.max(0, Math.floor((now - m.phaseSince) / 60000));
      return `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`;
    }
    if (m.state === "done") return "End";
    return m.state === "standby" ? pdClock(this._lang(), now) : "";
  }

  // What an induction cooktop adds: its level and the zones certainly on (pdHob, from `max_power` and `zones`), cooking
  // since its cycle began, or in boost since its power went above PD_HOB_BOOST_W on a single zone.
  _hob({ state, current, w, threshold, series, now }) {
    const c = this._config;
    const zones = pdHobZones(c.zones);
    const maxW = Number(c.max_power) > 0 ? Number(c.max_power) : PD_HOB_MAX_W;
    const on = state === "running";
    const hob = { zones, ...pdHob(on ? w : 0, { maxW, zones, threshold }) };
    if (!on || !current) return { hob };
    if (!hob.boost) return { hob, phase: "cooking", phaseSince: current.start };
    let since = now;
    for (let i = (series?.length ?? 0) - 1; i >= 0 && !series[i].gap && series[i].w > PD_HOB_BOOST_W && series[i].w <= PD_HOB_ZONE_W; i--) since = series[i].t;
    return { hob, phase: "boost", phaseSince: since };
  }

  // A multicooker's display: the time since it started while it cooks (0:18), L and the time kept warm (L0:42), OFF on
  // standby, dark otherwise.
  _cookLcd(m, now = Date.now()) {
    const hm = (ms) => {
      const min = Math.max(0, Math.floor(ms / 60000));
      return `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`;
    };
    if (m.phase === "cooking") return hm(now - m.phaseSince);
    if (m.phase === "warm") return `L${hm(now - m.phaseSince)}`;
    return m.state === "standby" ? "OFF" : "";
  }

  // What a radiator adds: its thermostat heating or holding, the room's temperature and its target (from its own
  // sensor, or a thermostat / pilot wire entity shared with ha-heating-card), its order, and the window left open.
  _warm({ state, switchedOff }) {
    const h = this._hass;
    const c = this._config;
    const num = (v) => (v === undefined || v === null || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));
    const cl = c.climate ? h.states[c.climate] : null;
    const sensor = c.temperature ? h.states[c.temperature] : null;
    const tv = sensor && !rcUnavailable(sensor) ? pdNum(sensor) : num(cl?.attributes.current_temperature);
    const t1 = tv == null ? null : { v: tv, unit: sensor?.attributes.unit_of_measurement || h.config?.unit_system?.temperature || "°C" };
    const target = num(cl?.attributes.temperature);
    // The order: a pilot wire select's option, else the thermostat's preset or mode.
    const select = cl && !c.climate.startsWith("climate.");
    const raw = String(!cl ? "" : select ? cl.state : cl.state === "off" ? "off" : cl.attributes.preset_mode || "").toLowerCase();
    const mode = !cl || rcUnavailable(cl) ? null : /eco|sleep|away|night|nuit/.test(raw) ? "eco" : /frost|hors|gel|anti/.test(raw) ? "frost" : /^off$|arr[eê]t|stop/.test(raw) ? "off" : "comfort";
    const win = c.window ? h.states[c.window] : null;
    const heating = state === "running";
    const min = num(c.min_temp);
    let alert = null;
    if (win?.state === "on" && heating) alert = "window";
    else if (t1 && min != null && t1.v < min) alert = "cold";
    const out = { cold: true, warm: true, cooling: heating, temp: t1, target, mode, phase: mode, min, alert, windowSince: win ? Date.parse(win.last_changed) : null };
    if (alert) out.state = "alert";
    else if (heating) out.state = "heating";
    else if (switchedOff) out.state = "idle";
    else if (state !== "offline") {
      out.state = "holding";
      // Nothing drawn says that it does not heat, not that the room is warm: that takes its thermostat's word, or the
      // room within a degree of its target.
      const warm = t1 && target != null && t1.v >= target - (t1.unit === "°F" ? 2 : 1);
      out.rest = mode === "off" || !(cl?.attributes.hvac_action === "idle" || warm);
    }
    return out;
  }

  // What a water heater adds: heating or at temperature (never done), its off-peak windows (`off_peak`), the time its
  // thermostat cuts it off (due at the average heat-up's length while it heats, else when the last heat-up ended —
  // unless that was the end of an off-peak window, the contactor's doing), and the alert when it did not heat during
  // the off-peak hours (its breaker tripped, its contactor failed).
  _water({ state, current, last, w, threshold, switchedOff, points, offs, gaps, cycles, now }) {
    const heating = state === "running";
    const alertOn = this._noHeatAlert("water_heater");
    const windows = this._offPeak(now, alertOn);
    // The whole history fetched, closed by the live reading. A plug switched off now says nothing of last night (an
    // automation may switch it on for the off-peak hours only): its switch's history does — a window it spent off
    // does not count, nor does one the plug spent unreachable (no data).
    const all = points ? [...points, ...(w != null ? [{ t: now, w }] : [])] : null;
    const missed = windows && all && !heating && state !== "offline" && alertOn ? pdMissed(all, windows, { now, threshold, offs, gaps }) : [];
    // A heat-up cut short — at the end of an off-peak window (the contactor's doing) or by the plug's switch — did not
    // reach its thermostat's cut-off.
    const near = (t, list) => list.some((x) => Math.abs(x - t) < PD_CONTACTOR_MS);
    const closes = (windows || []).map((x) => x.end);
    const offAt = (offs || []).map((x) => x.start);
    const cut = (x) => near(x.end, closes) || near(x.end, offAt);
    // The average heat-up, for its chip and the cut-off due: the full ones alone, neither top-ups (under
    // PD_MIN_HEAT_MS) nor cut short.
    const full = (cycles || []).filter((x) => x !== current && x.end - x.start >= PD_MIN_HEAT_MS && !cut(x));
    const avg = full.length ? full.reduce((s, x) => s + x.end - x.start, 0) / full.length : null;
    // The thermostat's cut-off: due at the average's length while it heats, else when the last heat-up ended — not
    // with the plug switched off (by hand, by an automation), nor after a heat-up cut short.
    let cutoff = null;
    if (heating && current && avg && current.start + avg > now) cutoff = current.start + avg;
    else if (!heating && last && !switchedOff && !cut(last)) cutoff = last.end;
    // Cut by the end of the off-peak hours, the tank may be lukewarm: neutral, not "at temperature".
    const offPeakEnded = !heating && !switchedOff && !!last && near(last.end, closes);
    // Off-peak hours that do not parse are said, not dropped silently.
    const bad = pdOffPeakBad(this._config.off_peak);
    const out = { water: true, cooling: heating, offPeak: windows, offPeakBad: bad.length ? bad.join(", ") : null, missed, alert: missed.length ? "no_heat" : null, cutoff, cutoffEst: heating && cutoff != null, heatAvg: avg, offPeakEnded };
    if (missed.length) out.state = "alert";
    else if (heating) out.state = "heating";
    else if (state === "offline") out.state = undefined;
    else if (switchedOff || !last) out.state = state === "standby" && !switchedOff ? "standby" : "idle";
    else if (offPeakEnded) out.state = "idle";
    else out.state = "holding";
    return out;
  }

  // Whether a water heater has off-peak hours (`off_peak`).
  _offPeakSet() {
    const spec = this._config.off_peak;
    return !(spec == null || spec === "" || (Array.isArray(spec) && !spec.length));
  }

  // Whether the alert when a water heater did not heat is on: off-peak hours, and `no_heat_alert` not false.
  _noHeatAlert(kind) {
    return PD_WATER.has(kind) && this._offPeakSet() && this._config.no_heat_alert !== false;
  }

  // The off-peak windows (`off_peak`) of the history read (72 hours with the alert, else 24): from its hours and from
  // the history of an on/off entity (on meaning off-peak), merged. null with none.
  _offPeak(now, alert) {
    const spec = this._config.off_peak;
    if (!this._offPeakSet()) return null;
    const span = alert ? PD_WATER_HISTORY_MS : PD_DAY_MS;
    const entity = pdOffPeakEntity(spec);
    const hours = pdOffPeak(spec, now - span, now);
    if (!entity) return hours.length ? hours : null;
    const spans = this._spans(entity, now, span);
    return hours.length ? pdMergeWindows([...spans, ...hours]) : spans;
  }

  // An on/off entity's stretches on over the last `span` ms, fetched again every PD_HISTORY_MS ([] until it is there).
  _spans(id, now, span) {
    const h = this._hass;
    if (typeof h.callWS !== "function") return [];
    const key = `${id}|${span}`;
    const cache = this._spanHist;
    if (cache?.key === key && (cache.pending || now - cache.at < PD_HISTORY_MS)) return cache.spans;
    this._spanHist = { key, at: now, pending: true, spans: cache?.key === key ? cache.spans : [] };
    Promise.resolve(h.callWS({ type: "history/history_during_period", start_time: new Date(now - span).toISOString(), entity_ids: [id], minimal_response: true, no_attributes: true, significant_changes_only: false }))
      .then((res) => {
        if (this._spanHist?.key !== key) return;
        this._spanHist = { key, at: Date.now(), spans: pdOnSpans(res?.[id]) };
        this._sig = null;
        this._render();
      })
      .catch(() => {
        if (this._spanHist?.key === key) this._spanHist = { key, at: Date.now(), spans: [] };
      });
    return this._spanHist.spans;
  }

  // A time of day in the card's language: 22:00, 10:00 PM.
  _hm(t) {
    try {
      return new Intl.DateTimeFormat(this._lang(), { hour: "numeric", minute: "2-digit" }).format(new Date(t));
    } catch {
      return new Date(t).toTimeString().slice(0, 5);
    }
  }

  // What an outbuilding adds: in use or not (it has no cycles), its door and window, its temperature, and its alerts —
  // the door or the window left open, frost (below `min_temp`, 3 °C by default), something on during `quiet_hours`,
  // and a power cut when what `always_on` says always draws something draws nothing.
  _building({ state, w, standbyAt, switchedOff, series, now }) {
    const h = this._hass;
    const c = this._config;
    const sensor = c.temperature ? h.states[c.temperature] : null;
    const tv = sensor && !rcUnavailable(sensor) ? pdNum(sensor) : null;
    const t1 = tv == null ? null : { v: tv, unit: sensor.attributes.unit_of_measurement || "°C" };
    const min = c.min_temp !== undefined && c.min_temp !== "" && Number.isFinite(Number(c.min_temp)) ? Number(c.min_temp) : PD_FROST_C;
    const open = (id) => (id && h.states[id]?.state === "on" ? h.states[id] : null);
    const doorSt = open(c.door);
    const winSt = open(c.window);
    const on = state === "running" || state === "done";
    // Nothing drawn since: the first step below `standby` of the history's last run of them.
    let quietSince = null;
    if ((w ?? 0) < standbyAt && series?.length) {
      quietSince = now;
      for (let i = series.length - 1; i >= 0 && series[i].w < standbyAt && !series[i].gap; i--) quietSince = series[i].t;
    }
    let alert = null;
    if (doorSt) alert = "door";
    else if (winSt) alert = "window";
    else if (t1 && t1.v < min) alert = "frost";
    else if (state !== "offline" && c.always_on && (switchedOff || (quietSince != null && now - quietSince >= PD_CUT_MS))) alert = "cut";
    else if (on && pdQuiet(c.quiet_hours, now)) alert = "night";
    const out = { building: true, temp: t1, min, alert, doorSince: doorSt ? Date.parse(doorSt.last_changed) : null, windowSince: winSt ? Date.parse(winSt.last_changed) : null, quietSince };
    if (alert) out.state = "alert";
    else if (on) out.state = "running";
    return out;
  }

  // What a Christmas tree adds: lit or not (no cycles, never done), how long it has been lit today, and its season —
  // each day's hours lit and energy (the recorder's statistics, today from the history), and the season's energy.
  _festive({ state, w, threshold, series, now, midnight, id }) {
    const lit = state !== "offline" && (w ?? 0) >= threshold;
    const litMs = pdOnMs(series, threshold, midnight, now);
    const out = { festive: true, litMs, state: state === "offline" ? undefined : lit ? "running" : "idle" };
    const season = pdSeason(this._config.season || PD_SEASON, now);
    if (!season) return out;
    const stats = this._seasonStats(id, season, midnight, threshold);
    out.season = { ...season, stats, today: midnight };
    return out;
  }

  // What a TV or a fan adds: on or off (switched off, it has not finished a cycle: never done), how long it stayed on
  // today (its stretches on since midnight, their short pauses included: a box restarting, a fan changing speed), and
  // a fan's speed (1 to 3) from its power against the 24 hours' peak.
  _onOff({ kind, state, w, standbyAt, series, cycles, midnight }) {
    const onMs = (cycles || []).reduce((a, x) => a + Math.max(0, x.end - Math.max(x.start, midnight)), 0);
    const out = { onOff: true, onMs };
    if (kind === "fan") {
      const peak = Math.max(0, ...(series || []).filter((p) => !p.gap).map((p) => p.w));
      out.speed = state === "running" ? pdSpeed(w, peak) : 0;
    }
    if (state === "done") out.state = (w ?? 0) >= standbyAt ? "standby" : "idle";
    return out;
  }

  // What a dehumidifier adds: drying (its compressor on), the room's humidity (`humidity`) against its target
  // (`target_humidity`), at target or compressor off between two runs (never done), and the alert when its tank may be
  // full: plugged in, not drying for over 10 minutes while the room stays more than 5 points above its target.
  _dry({ state, last, w, standbyAt, switchedOff, series, now }) {
    const c = this._config;
    const st = c.humidity ? this._hass.states[c.humidity] : null;
    const hv = st && !rcUnavailable(st) ? pdNum(st) : null;
    const humid = hv == null ? null : { v: hv, unit: st.attributes.unit_of_measurement || "%" };
    const rhTarget = c.target_humidity !== undefined && c.target_humidity !== null && c.target_humidity !== "" && Number.isFinite(Number(c.target_humidity)) ? Number(c.target_humidity) : PD_TARGET_RH;
    const out = { dry: true, humid, rhTarget };
    if (state === "offline") return out;
    const drying = state === "running";
    // Not drying since the last run's end — none in the 24 hours read: put away or switched off, no tank to fill.
    const since = last ? last.end : null;
    const humidHigh = !!humid && humid.v > rhTarget + PD_TANK_RH;
    if (humidHigh && !drying && !switchedOff && since != null && now - since > PD_TANK_MS) {
      out.alert = "tank";
      out.state = "alert";
    } else if (drying) out.state = "running";
    else if (switchedOff || (w ?? 0) < standbyAt) out.state = "idle";
    else out.state = humid && !humidHigh ? "holding" : "standby";
    return out;
  }

  // A humidity as the card shows it: 68 %.
  _rh(v, unit = "%") {
    return `${this._fmt(v, 0)} ${unit}`;
  }

  // The status pill's words.
  _label(m) {
    if (m.state === "alert") return this._t(`al_${m.alert}`);
    if (m.stale) return this._t("st_unknown");
    if (this._lvl(m) === "on" && !m.building && !(m.water && m.offPeakEnded)) return this._t("st_plug_on");
    if (m.festive) return this._t(m.state === "running" ? "st_lit" : `st_${m.state}`);
    if (m.onOff && m.state === "running") return this._t("st_on");
    if (m.dry) return this._t({ running: "st_drying", holding: "st_target", standby: "st_resting" }[m.state] || `st_${m.state}`);
    if (m.water && m.state === "idle" && m.offPeakEnded) return this._t("st_off_peak_ended");
    if (m.building) return this._t(m.state === "running" ? "st_in_use" : m.state === "idle" ? "st_nothing_on" : `st_${m.state}`);
    if (m.charge && (m.state === "running" || m.state === "done")) return this._t(m.state === "running" ? "st_charging" : "st_charged");
    if (m.state === "cooling") return this._t("st_cooling");
    if (m.state === "heating") return this._t("st_heating");
    if (m.state === "holding") return this._t(m.mode === "off" ? "pw_off" : m.rest ? "st_rest" : "st_holding");
    if (m.cold && m.state === "standby") return this._t("st_resting");
    if (m.phase && !m.warm) return this._t(`st_${m.phase}`);
    return this._t(`st_${m.state}`);
  }

  // The card's colour level: a plug switched on with nothing drawn is "on" (green), not "idle" like a switched-off one.
  _lvl(m) {
    if (m.state === "holding" && m.rest) return "idle";
    return m.state === "idle" && m.switchOn ? "on" : m.state;
  }

  _dark() {
    return !!this._hass.themes?.darkMode;
  }

  // The banner's night: forced by `illustration_theme`, else Home Assistant's dark theme alone (a light theme keeps the
  // day picture after sunset).
  _night() {
    const theme = this._config.illustration_theme;
    if (theme === "night" || theme === "day") return theme === "night";
    return this._dark();
  }

  _animate() {
    if (this._config.animations === false) return false;
    try {
      return !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    } catch {
      return true;
    }
  }

  _id() {
    this._uid ||= Math.random().toString(36).slice(2, 8);
    return this._uid;
  }

  _icon(m) {
    if (m.state === "offline" && !m.stale) return "mdi:power-plug-off-outline";
    if (m.alert === "no_heat") return "mdi:water-boiler-alert";
    return (m.building && PD_BUILDING_ICONS[m.model]) || PD_MODEL_ICONS[m.model] || PD_KIND_ICONS[m.kind] || "mdi:power-plug-outline";
  }

  // How long it has run: "24 h+" when it was already running before the 24 hours read.
  _ran(m, now) {
    return m.sinceBefore ? "24 h+" : pdDur(now - (m.since ?? now));
  }

  // The line under the big reading: how long it has run, how long ago it finished, or the state.
  _line(m) {
    const now = Date.now();
    // A running timer says when the appliance turns off (an alert still comes first).
    if (m.timer && m.timer.state !== "idle" && m.timer.left != null && m.state !== "alert") return this._tmLine(m.timer);
    if (m.stale && m.state !== "alert") return this._t("reading_ago", { d: pdDur(now - m.stale) });
    if (m.state === "alert" && m.building) {
      if (m.alert === "door") return m.doorSince ? this._t("door_for", { d: pdDur(now - m.doorSince) }) : this._t("al_door");
      if (m.alert === "window") return m.windowSince ? this._t("window_for", { d: pdDur(now - m.windowSince) }) : this._t("al_window");
      if (m.alert === "frost") return this._t("cold_line", { min: `${this._fmt(m.min, m.min % 1 ? 1 : 0)} ${m.temp?.unit || "°C"}` });
      if (m.alert === "cut") return m.quietSince ? this._t("no_power_for", { d: pdDur(now - m.quietSince) }) : this._t("cut_line");
      return this._t("night_line");
    }
    if (m.festive) return this._t(m.state === "running" ? "lit_for" : this._lvl(m) === "on" ? "st_plug_on" : `st_${m.state}`, { d: this._ran(m, now) });
    if (m.onOff) return m.state === "running" && m.since ? this._t("on_for", { d: this._ran(m, now) }) : this._label(m);
    if (m.dry) {
      if (m.state === "alert") return this._t("tank_line", { h: this._rh(m.humid.v, m.humid.unit) });
      if (m.state === "running") return m.since ? this._t("drying_for", { d: this._ran(m, now) }) : this._t("st_drying");
      if (m.state === "holding") return m.lastCycle ? this._t("target_for", { d: pdDur(now - m.lastCycle.end) }) : this._t("st_target");
      if (m.state === "standby") return m.lastCycle ? this._t("rest_for", { d: pdDur(now - m.lastCycle.end) }) : this._t("st_resting");
      return this._t(this._lvl(m) === "on" ? "st_plug_on" : `st_${m.state}`);
    }
    if (m.building) {
      if (m.state === "running" && m.since) return this._t("in_use_for", { d: this._ran(m, now) });
      if (m.state === "running") return this._t("st_in_use");
      if (m.state === "idle") return m.quietSince ? this._t("nothing_on_for", { d: pdDur(now - m.quietSince) }) : this._t("st_nothing_on");
      return this._t(`st_${m.state}`);
    }
    if (m.state === "alert") {
      if (m.alert === "no_heat") return this._t("no_heat_line", { from: this._hm(m.missed.at(-1).start), to: this._hm(m.missed.at(-1).end) });
      if (m.alert === "window") return this._t("window_line");
      if (m.alert === "cold") return this._t("cold_line", { min: `${this._fmt(m.min, m.min % 1 ? 1 : 0)} ${m.temp?.unit || "°C"}` });
      if (m.alert === "door") return m.doorSince ? this._t("door_for", { d: pdDur(now - m.doorSince) }) : this._t("al_door");
      if (m.alert === "warm") return this._t("warm_line", { max: `${this._fmt(m.max, 0)} ${m.temp?.unit || "°C"}` });
      if (m.alert === "cut") return this._t("cut_line");
      return m.since ? this._t("long_for", { d: this._ran(m, now) }) : this._t("al_long");
    }
    if (m.state === "cooling" && m.since) return this._t("running_for", { d: this._ran(m, now) });
    if (m.state === "heating" && m.since) return this._t("heating_for", { d: this._ran(m, now) });
    if (m.water && m.state === "idle" && m.offPeakEnded) return this._t("st_off_peak_ended");
    if (m.state === "holding" && m.rest) return m.lastCycle ? this._t("off_heat_for", { d: pdDur(now - m.lastCycle.end) }) : this._t("st_rest");
    if (m.state === "holding") return m.lastCycle ? this._t("hold_for", { d: pdDur(now - m.lastCycle.end) }) : this._t("st_holding");
    if (m.cold && m.state === "standby") return m.lastCycle ? this._t("rest_for", { d: pdDur(now - m.lastCycle.end) }) : this._t("st_resting");
    if (m.phase && !m.warm) return this._t(`${m.phase}_for`, { d: pdDur(now - m.phaseSince) });
    if (m.charge && m.state === "running") return m.since ? this._t("charging_for", { d: this._ran(m, now) }) : this._t("st_charging");
    if (m.charge && m.state === "done" && m.lastCycle) return this._t("charged_ago", { d: pdDur(now - m.lastCycle.end) });
    if (m.state === "running" && m.since) return this._t("running_for", { d: this._ran(m, now) });
    if (m.state === "done" && (m.doneSince || m.lastCycle)) return this._t("done_ago", { d: pdDur(now - (m.doneSince ?? m.lastCycle.end)) });
    return this._t(this._lvl(m) === "on" ? "st_plug_on" : `st_${m.state}`);
  }

  // What the drawing of the appliance shows of its state.
  _sceneOf(m) {
    return {
      kind: m.kind,
      state: this._lvl(m),
      active: this._active,
      model: m.model,
      door: m.alert === "door" || (m.building && m.doorSince != null),
      win: m.building && m.windowSince != null,
      frost: m.alert === "frost",
      phase: m.phase,
      cooling: m.cooling,
      temp: m.temp ? `${Math.round(m.temp.v)}°` : m.humid ? `${Math.round(m.humid.v)}%` : "",
      hot: m.alert === "warm",
      clock: m.kind === "microwave" ? pdClock(this._lang()) : "",
      lcd: m.kind === "rice_cooker" ? this._cookLcd(m) : m.kind === "oven" ? this._ovenLcd(m) : "",
      speed: m.speed,
      alarm: m.alert === "no_heat" || m.alert === "tank",
      art: m.oven || m.hob,
    };
  }

  // The illustrated header: the badge (the appliance's icon, in the state's colour), the title and `sub` on the room's
  // wall at the left, the appliance in its room at the right, a 10 px ground strip edge to edge.
  _banner(m, sub, night, pill = "", act = "") {
    const c = this._config;
    const nav = c.navigation_path;
    const dx = this._addZoom && c.zoom ? 22 : 0;
    const room = PD_ROOM[m.kind] || "wall";
    // The live power rides in the status pill whatever the main reading (temperature, humidity, alert): no need to
    // open the card to see what the plug draws (#59). In its own span: when the pill folds to its dot, only the state's
    // words hide, the power stays beside the dot.
    const watt = pill && m.watts != null ? pdPower(m.watts, this._lang()) : "";
    const said = watt ? `${pill} · ${watt}` : pill;
    const chip = pill
      ? `<span class="bpill" title="${rcEsc(m.raw || said)}" aria-label="${rcEsc(said)}"><span class="bdot"></span><span class="bpt">${rcEsc(pill)}</span>${watt ? `<span class="bps" aria-hidden="true">·</span><span class="bpw">${rcEsc(watt)}</span>` : ""}</span>`
      : "";
    const scene = m.none
      ? pdRoom(room, night)
      : pdScene({ ...this._sceneOf(m), night, uid: this._id(), animate: this._animate(), dx });
    return `
      <div class="banner r-${room}${night ? " night" : ""}">
        <div class="head${nav ? " nav" : ""}"${nav ? ' role="link" tabindex="0"' : ""}${m.sub ? ` title="${rcEsc(m.sub)}"` : ""}>
          <div class="badge"><ha-icon icon="${this._icon(m)}"></ha-icon></div>
          <div class="tt"><div class="trow"><div class="title">${rcEsc(m.name)}</div>${chip}</div>${sub}</div>${act}
        </div>
        <svg class="room" viewBox="0 0 200 80" preserveAspectRatio="xMaxYMax slice" role="img" aria-label="${rcEsc(`${m.name} · ${this._label(m)}`)}">${scene}</svg>
        <div class="ground"></div>
      </div>`;
  }

  // A redraw can still change the card's height while its nodes are morphed in place: the card keeps its height until
  // the new content has settled (two frames), so a browser does not shift the page when the card is above the
  // viewport (Firefox, issue #8).
  // Its exact height, fractional: offsetHeight is rounded, and a card of 248.7 px held at 249 px pushed the cards
  // under it down by a fraction of a pixel for those two frames, their power button's icon snapping 1 px down and
  // back at each redraw (issue #57). The computed height is measured on the same box min-height applies to.
  _holdHeight() {
    if (!this.offsetHeight || typeof requestAnimationFrame !== "function") return;
    const h = Number.parseFloat(getComputedStyle(this).height);
    if (!(h > 0)) return;
    cancelAnimationFrame(this._holdFrame);
    this.style.minHeight = `${h}px`;
    this._holdFrame = requestAnimationFrame(() => {
      this._holdFrame = requestAnimationFrame(() => {
        this._holdFrame = undefined;
        this.style.minHeight = "";
      });
    });
  }

  // A pill on a line of its own leaves it for a moment to be measured: the card keeps the height it had before the
  // drawing meanwhile, or a page scrolled to its end would move up.
  _fitPill() {
    const { style } = this;
    const own = style?.minHeight;
    if (style) style.minHeight = `${Math.max(this._fitHeight || 0, parseFloat(own) || 0)}px`;
    this._measurePill();
    if (!style) return;
    style.minHeight = own;
    this._fitHeight = this.offsetHeight;
  }

  _measurePill() {
    for (const row of this.shadowRoot?.querySelectorAll?.(".trow") || []) {
      const banner = row.closest(".banner");
      pdPlacePill(banner || row.closest(".head"), row, banner?.querySelector(".ground"));
    }
  }

  connectedCallback() {
    super.connectedCallback?.();
    if (typeof ResizeObserver !== "function") return;
    this._resize ??= new ResizeObserver((entries) => {
      // The exact width: a CSS breakpoint crossed by a fraction of a pixel changes the header too.
      const w = entries.at(-1).contentRect.width;
      if (w === this._fitWidth) return;
      this._fitWidth = w;
      cancelAnimationFrame(this._fitFrame);
      this._fitFrame = requestAnimationFrame(() => this._fitPill());
    });
    this._resize.observe(this);
    // The timer's popup closes on a click anywhere else (a dialog opened from it aside).
    this._tmOutside ??= (ev) => {
      if (!this._tmOpen || rcInDialog(ev)) return;
      if (ev.composedPath().some((n) => n.classList?.contains?.("tpop") || n.dataset?.k === "tm-open")) return;
      this._tmClose();
    };
    window.addEventListener("click", this._tmOutside, true);
    // The question of the power button closes the same way, or with Escape: nothing is sent.
    this._pwOutside ??= (ev) => {
      if (!this._pwAsk || (ev.type === "keydown" ? ev.key !== "Escape" : ev.composedPath().some((n) => n.classList?.contains?.("tpop")))) return;
      this._pwClose();
    };
    window.addEventListener("click", this._pwOutside, true);
    window.addEventListener("keydown", this._pwOutside, true);
    // The durations ("Running for 18 min") move on by the minute.
    this._tick ??= setInterval(() => {
      if (this._moves()) {
        this._sig = null;
        this._render();
      }
    }, 60000);
  }

  // Whether time alone changes what is shown.
  _moves() {
    const m = this._items;
    return ["running", "done", "cooling", "heating", "holding", "alert"].includes(m?.state) || !!(m?.cold || m?.building || m?.festive || m?.dry || m?.stale) || m?.timer?.state === "active" || this._config?.power_max_age != null;
  }

  disconnectedCallback() {
    super.disconnectedCallback?.();
    this._resize?.disconnect();
    this._fitWidth = undefined;
    if (this._fitFrame) cancelAnimationFrame(this._fitFrame);
    if (this._holdFrame) cancelAnimationFrame(this._holdFrame);
    this._holdFrame = undefined;
    this.style.minHeight = "";
    clearInterval(this._tick);
    this._tick = undefined;
    // Off the page (another view, a conditional card hidden): the popup closes, doing nothing.
    if (this._tmOutside) window.removeEventListener("click", this._tmOutside, true);
    this._tmOpen = false;
    if (this._pwOutside) {
      window.removeEventListener("click", this._pwOutside, true);
      window.removeEventListener("keydown", this._pwOutside, true);
    }
    clearTimeout(this._pwTimer);
    this._pwAsk = this._pwNote = null;
  }

  // The power button, by `power_button_mode`: switch at once, ask first, or switch and say so once Home Assistant took
  // the command.
  _power(m) {
    const service = m.switchOn ? "turn_off" : "turn_on";
    const mode = this._config.power_button_mode;
    if (mode === "confirm") {
      this._tmOpen = false;
      this._pwQuestion({ id: m.switchId, service });
    } else if (mode === "inform") this._pwInform(m.switchId, service, m.name);
    else this._pwSend(m.switchId, service);
  }

  // Home Assistant lost: the question goes, its answer would be sent late, or to an appliance switched meanwhile. Once
  // it is back, the button is to be pressed again.
  set hass(hass) {
    if (hass?.connected === false) this._pwAsk = null;
    super.hass = hass;
  }

  // Cancel has the focus: Enter pressed twice sends nothing.
  _pwQuestion(ask) {
    this._pwAsk = ask;
    this._redraw();
    this.shadowRoot.querySelector('[data-k="pw-no"]')?.focus?.({ preventScroll: true });
  }

  _pwSend(id, service) {
    return rcCall(this._hass, id.split(".")[0], service, { entity_id: id });
  }

  async _pwInform(id, service, name) {
    if (this._pwBusy) return;
    this._pwBusy = true;
    try {
      await this._hass.callService(id.split(".")[0], service, { entity_id: id });
      if (this.isConnected === false) return;
      this._pwNote = this._t("power_sent", { action: this._t(service), name });
      clearTimeout(this._pwTimer);
      this._pwTimer = setTimeout(() => {
        this._pwNote = null;
        this._redraw();
      }, PD_NOTE_MS);
      this._redraw();
    } catch {
      // Home Assistant shows the error itself.
    } finally {
      this._pwBusy = false;
    }
  }

  _pwClose(send = false) {
    const ask = this._pwAsk;
    if (!ask) return;
    this._pwAsk = null;
    if (send && this._hass?.connected !== false) this._pwSend(ask.id, ask.service);
    // Answered from the popup: the keyboard goes back to the power button, not to the top of the page.
    const inside = this.shadowRoot.activeElement?.dataset?.k?.startsWith("pw-");
    this._redraw();
    if (inside) this.shadowRoot.querySelector(`[data-k="${CSS.escape(ask.key || "power")}"]`)?.focus?.({ preventScroll: true });
  }

  _redraw() {
    this._sig = null;
    this._render();
  }

  // At the top of the card: the question of the power button, or what was just sent. The question goes when the plug
  // was switched meanwhile: it would ask for what is already done.
  _pwPopup(m) {
    const ask = this._pwAsk;
    if (ask && (ask.id !== m.switchId || ask.service !== (m.switchOn ? "turn_off" : "turn_on"))) this._pwAsk = null;
    return this._pwDialog(m.name, ask && this._t(ask.service));
  }

  _pwDialog(name, action) {
    if (this._pwAsk) {
      const [open, close] = { fr: ["", "\u202f?"], es: ["¿", "?"], el: ["", ";"] }[this._lang()] || ["", "?"];
      const text = rcEsc(`${name} · ${open}${action}${close}`);
      return `
      <div class="tpop ask" data-key="popup" role="dialog" aria-label="${text}">
        <div class="tph">${pdIcon(PD_SVG.power)}<span>${text}</span></div>
        <div class="tcs"><button class="tp" data-k="pw-no">${rcEsc(this._t("pw_cancel"))}</button><button class="tp yes" data-k="pw-yes">${rcEsc(action)}</button></div>
      </div>`;
    }
    return this._pwNote ? `
      <div class="tpop ask" data-key="popup" role="status"><div class="tph">${pdIcon(PD_SVG.power)}<span>${rcEsc(this._pwNote)}</span></div></div>` : "";
  }

  _bindPwPopup(root) {
    for (const [k, send] of [["pw-no", false], ["pw-yes", true]])
      root.querySelector(`[data-k="${k}"]`)?.addEventListener("click", (ev) => {
        ev.stopPropagation();
        this._pwClose(send);
      }, this._on);
  }

  _tmClose() {
    if (!this._tmOpen) return;
    this._tmOpen = false;
    this._sig = null;
    this._render();
  }

  // The ring of the countdown around the power button: the share of the duration left.
  _tmRing(tm) {
    if (tm.state === "idle" || tm.left == null) return "";
    const c = 2 * Math.PI * 28;
    const share = tm.total ? Math.min(1, Math.max(0, tm.left / tm.total)) : 1;
    return `<svg class="tring" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="28" class="tbg"/><circle cx="30" cy="30" r="28" class="tfg" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${(c * (1 - share)).toFixed(2)}" transform="rotate(-90 30 30)"/></svg>`;
  }

  // The power button in the timer's ring, with the hourglass that opens the popup; the hourglass alone, ringed, with
  // no switch to show.
  _tmButton(m, power) {
    const tm = m.timer;
    const title = rcEsc(this._t("tm_title"));
    const open = `data-k="tm-open" aria-haspopup="dialog" aria-expanded="${!!this._tmOpen}" aria-label="${title}" title="${title}"`;
    const inner = power || `<button class="pw tmonly${tm.state !== "idle" ? " on" : ""}" ${open}>${pdIcon(PD_SVG.hourglass)}</button>`;
    const badge = power ? `<button class="tmb" ${open}>${pdIcon(PD_SVG.hourglass)}</button>` : "";
    return `<div class="pwr t-${tm.state}">${this._tmRing(tm)}${inner}${badge}</div>`;
  }

  // The timer's popup, at the top of the card: the time left, the presets to start (or restart) it, and − / + / pause /
  // resume / cancel while it runs.
  _tmPopup(m) {
    const tm = m.timer;
    if (!this._tmOpen || !tm) return "";
    const c = this._config;
    const list = (Array.isArray(c.timer_presets) && c.timer_presets.length ? c.timer_presets : PD_TIMER_PRESETS).map(Number).filter((n) => n > 0).slice(0, 6);
    const step = PD_TIMER_STEP_MIN * 60000;
    const btn = (k, icon, label) => `<button class="tc" data-k="tm-${k}" aria-label="${rcEsc(label)}" title="${rcEsc(label)}">${pdIcon(PD_SVG[icon])}</button>`;
    const stepText = pdDur(step);
    const ctl = [];
    if (tm.state === "active") {
      if (tm.left > step + 60000) ctl.push(btn("less", "minus", this._t("tm_less", { d: stepText })));
      ctl.push(btn("more", "plus", this._t("tm_more", { d: stepText })), btn("pause", "pause", this._t("tm_pause")));
    } else if (tm.state === "paused") ctl.push(btn("resume", "play", this._t("tm_resume")));
    if (tm.state !== "idle") ctl.push(btn("cancel", "close", this._t("tm_cancel")));
    const head = tm.state === "idle" || tm.left == null ? this._t("tm_idle") : this._tmLine(tm);
    return `
      <div class="tpop" data-key="popup" role="dialog" aria-label="${rcEsc(this._t("tm_title"))}">
        <div class="tph">${pdIcon(PD_SVG.hourglass)}<span>${rcEsc(head)}</span><button class="tc tx" data-k="tm-close" aria-label="${rcEsc(this._t("tm_close"))}" title="${rcEsc(this._t("tm_close"))}">${pdIcon(PD_SVG.close)}</button></div>
        <div class="tps">${list.map((n) => `<button class="tp" data-k="tm-p${n}" data-m="${n}">${rcEsc(n < 60 ? `${n} min` : `${Math.floor(n / 60)} h${n % 60 ? ` ${String(n % 60).padStart(2, "0")}` : ""}`)}</button>`).join("")}</div>
        ${ctl.length ? `<div class="tcs">${ctl.join("")}</div>` : ""}
      </div>`;
  }

  // A popup button: timer.start with a preset, timer.change by a step (timer.start past the duration, which
  // timer.change refuses), pause, resume, cancel.
  _tmDo(k, minutes) {
    const tm = this._items?.timer;
    if (!tm) return;
    const call = (service, data = {}) => rcCall(this._hass, "timer", service, { entity_id: tm.id, ...data });
    const step = PD_TIMER_STEP_MIN * 60000;
    if (k === "p") call("start", { duration: pdHmsOut(minutes * 60000) });
    else if (k === "less" && tm.left > step) call("change", { duration: `-${pdHmsOut(step)}` });
    else if (k === "more") {
      if (tm.total && tm.left + step <= tm.total) call("change", { duration: pdHmsOut(step) });
      else call("start", { duration: pdHmsOut(tm.left + step) });
    } else if (k === "pause") call("pause");
    else if (k === "resume") call("start");
    else if (k === "cancel") call("cancel");
    if (k === "p" || k === "cancel" || k === "close") this._tmOpen = false;
    this._sig = null;
    this._render();
  }

  // The 24-hour curve: the power as steps (a plug reports on change), its area, the running threshold dashed.
  _graph(m) {
    if (this._config.show_graph === false || !m.series?.length) return "";
    // Drawn to the minute: the curve (part of the redraw signature) only moves on once a minute, not on every update.
    const now = Math.floor(Date.now() / 60000) * 60000;
    const from = now - PD_DAY_MS;
    const top = Math.max(m.peak || 0, m.threshold * 2, 1) * 1.12;
    const x = (t) => (((Math.min(Math.max(t, from), now) - from) / PD_DAY_MS) * 300).toFixed(1);
    const y = (w) => (58 - (Math.max(0, w) / top) * 54).toFixed(1);
    let d = "";
    for (const [i, p] of m.series.entries()) {
      const next = m.series[i + 1]?.t ?? now;
      if (next <= from) continue;
      d += `${d ? "L" : "M"}${x(p.t)} ${y(p.w)}L${x(next)} ${y(p.w)}`;
    }
    if (!d) return "";
    const area = `${d}L300 58L${x(Math.max(m.series[0].t, from))} 58Z`;
    const ty = y(m.threshold);
    // A water heater's off-peak windows as bands behind the curve, red where it did not heat.
    const bands = (m.offPeak || [])
      .filter((w) => w.end > from && w.start < now)
      .map((w) => {
        const a = Number(x(w.start));
        const b = Number(x(w.end));
        return `<rect class="${m.missed?.includes(w) ? "miss" : "hc"}" x="${a.toFixed(1)}" y="0" width="${(b - a).toFixed(1)}" height="58"/>`;
      })
      .join("");
    // A rice cooker's or an oven's cycles as a ribbon under the curve, one segment per phase: preheating in red (an
    // oven's), cooking in orange, keeping warm in green — 2.5 units wide at least, so a short preheat still shows.
    const ribbon = (m.cookBands || [])
      .filter((b) => b.end > from && b.start < now)
      .map((b) => {
        const seg = (cls, t0, t1) => {
          if (t1 <= t0) return "";
          const a = Number(x(t0));
          // Kept inside the curve at now: a short phase that ends there widens to the left.
          const width = Math.min(Math.max(Number(x(t1)) - a, 2.5), 300);
          return `<rect class="${cls}" x="${Math.min(a, 300 - width).toFixed(1)}" y="62" width="${width.toFixed(1)}" height="5" rx="1"/>`;
        };
        const f = b.preEnd != null ? Math.min(Math.max(b.preEnd, b.start), b.end) : b.start;
        return (f > b.start ? seg("ph", b.start, f) : "") + (b.warmFrom != null ? seg("ck", f, b.warmFrom) + seg("kw", b.warmFrom, b.end) : seg("ck", f, b.end));
      })
      .join("");
    // The ribbon's row kept for the kinds that have one, a cycle or not in the 24 hours: the card's height stays.
    const rib = !!ribbon || PD_RIBBON.has(m.kind);
    const hours = m.offPeak ? pdOffPeakHours(this._config.off_peak) : [];
    const hm = (v) => this._hm(new Date(now).setHours(Math.floor(v / 60), v % 60, 0, 0));
    const legend = hours.length ? this._t("off_peak_at", { h: hours.map((h) => `${hm(h.from)}–${hm(h.to)}`).join(", ") }) : this._t("on_from", { w: rcWatts(m.threshold, this._lang()) });
    return `
      <div class="gr">
        <div class="gh">${pdIcon(PD_SVG.curve)}<span>${rcEsc(this._t("last_24h"))}</span><span class="gt" title="${rcEsc(legend)}">${rcEsc(legend)}</span></div>
        <svg class="cv${rib ? " rib" : ""}" viewBox="0 0 300 ${rib ? 68 : 60}" preserveAspectRatio="none" role="img" aria-label="${rcEsc(this._t("last_24h"))}">
          ${bands}<line x1="0" y1="58" x2="300" y2="58" class="base"/>
          <line x1="0" y1="${ty}" x2="300" y2="${ty}" class="thr"/>
          <path d="${area}" class="ar"/><path d="${d}" class="ln"/>${ribbon ? `<g class="rb">${ribbon}</g>` : ""}
        </svg>
        <div class="gx"><span>−24 h</span><span>−12 h</span><span>${rcEsc(this._t("now"))}</span></div>
      </div>`;
  }

  // A Christmas tree's season, as a calendar from its first day to its last: each day past as orange as it stayed lit
  // long (the share of the longest day, 6 hours at least), today ringed, the days to come empty; Christmas Day starred.
  // Above it, the season's dates, its energy and its cost (at today's price).
  _season(m) {
    const s = m.season;
    if (!s || m.state === "offline") return "";
    const lang = this._lang();
    const day = (t, opts) => {
      try {
        return new Intl.DateTimeFormat(lang, opts).format(new Date(t));
      } catch {
        return new Date(t).toDateString();
      }
    };
    const short = { day: "numeric", month: "short" };
    const hours = (t) => (t === s.today ? m.litMs / 3.6e6 : t < s.today ? (s.stats?.get(t)?.hours ?? 0) : null);
    const past = s.days.filter((t) => t <= s.today).map(hours);
    const top = Math.max(6, ...past);
    const cells = s.days
      .map((t) => {
        const h = hours(t);
        const d = new Date(t);
        const xmas = d.getMonth() === 11 && d.getDate() === 25;
        const tip = `${day(t, short)}${h != null ? ` · ${h >= 1 / 60 ? pdDur(h * 3.6e6) : "0 min"}` : ""}`;
        const cls = ["cd", h == null ? "fu" : h > 0 ? "lit" : "", t === s.today ? "td" : "", xmas ? "xm" : ""].filter(Boolean).join(" ");
        const share = h > 0 ? Math.round(25 + (75 * Math.min(1, h / top))) : 0;
        return `<span class="${cls}"${share ? ` style="--p:${share}%"` : ""} title="${rcEsc(tip)}">${d.getDate()}</span>`;
      })
      .join("");
    const before = s.stats ? [...s.stats.entries()].filter(([t]) => t >= s.from && t < s.today).reduce((a, [, v]) => a + v.kwh, 0) : null;
    const kwh = before != null && m.today != null ? before + m.today : null;
    const price = this._unitPrice();
    const total = kwh != null ? [`${this._kwh(kwh)} kWh`, price != null ? this._money(kwh * price) : null].filter(Boolean).map((v) => this._about(m.todayEst, v)).join(" · ") : "";
    const label = `${this._t("t_season")} · ${day(s.from, short)} → ${day(s.to, short)}`;
    return `
      <div class="ss">
        <div class="gh">${pdIcon(PD_SVG.tree)}<span>${rcEsc(label)}</span>${total ? `<span class="gt">${this._aboutHtml(total)}</span>` : ""}</div>
        <div class="cal" role="img" aria-label="${rcEsc(label)}">${cells}</div>
      </div>`;
  }

  // The price per kWh now: `price` (a number; a decimal comma is fine), else the price sensor's state; null with none.
  _unitPrice() {
    const c = this._config;
    const ent = this._priceEntity();
    if (ent) {
      const st = this._hass.states[ent];
      return st && !rcUnavailable(st) ? pdNum(st) : null;
    }
    return c.price == null || c.price === "" ? null : pdPrice(c.price);
  }

  // Three tiles: this cycle's (or the last one's) energy, today's energy, today's cost — or the cycles and the peak.
  _tileList(m) {
    const kwh = (v, est) => (v != null ? [this._about(est, this._kwh(v)), "kWh"] : null);
    const all = {
      duty: ["cycle", "t_duty", m.duty != null ? [this._fmt(m.duty * 100, 0), "%"] : null],
      cycle: ["bolt", `t_${m.state === "running" || m.cooling ? "" : "last_"}${m.charge ? "charge" : "cycle"}`, m.cycle ? kwh(m.cycle.kwh) : m.lastCycle ? kwh(m.lastCycle.kwh) : null],
      today: ["bars", "t_today", kwh(m.today, m.todayEst)],
      cost: ["cost", "t_cost", m.cost ? [this._about(m.todayEst, m.cost), ""] : null],
      peak: ["peak", "t_peak", m.peak ? rcWatts(m.peak, this._lang()).split(" ") : null],
      week: ["bars", "t_week", kwh(m.week, m.todayEst)],
      lit: ["clock", "t_lit_today", m.litMs != null ? (m.litMs >= 60000 ? [pdDur(m.litMs), ""] : ["0", "min"]) : null],
    };
    if (m.state === "offline") return [];
    return (m.festive ? ["lit", "today", "cost"] : m.onOff ? ["today", "cost", "peak"] : m.building ? ["today", "cost", "week", "peak"] : m.cold || m.dry ? ["duty", "today", "cost", "cycle"] : ["cycle", "today", "cost", "peak"])
      .map((k) => all[k])
      .filter((t) => t[2])
      .slice(0, 3);
  }

  _tile([icon, label, [value, unit]]) {
    return `<div class="xt"><span class="xh">${pdIcon(PD_SVG[icon])}<span class="xl">${rcEsc(this._t(label))}</span></span><span class="xv">${this._aboutHtml(value)}${unit ? `<small>${rcEsc(unit)}</small>` : ""}</span></div>`;
  }

  // The chips under the tiles: today's cycles, their average, the last one's end.
  _chips(m) {
    const now = Date.now();
    const out = [];
    if (m.state === "offline" || m.festive) return "";
    // The order, with the target when no room temperature shows it beside the big reading.
    const aim = m.target != null && !m.temp ? ` · ${this._fmt(m.target, m.target % 1 ? 1 : 0)}°` : "";
    if (m.mode) out.push([PD_SVG.thermo, `${this._t(`pw_${m.mode}`)}${aim}`]);
    if (m.building) {
      if (m.temp) out.push([PD_SVG.thermo, `${this._fmt(m.temp.v, m.temp.v % 1 ? 1 : 0)} ${m.temp.unit}`]);
      return out.map(([icon, text]) => `<span class="chip">${pdIcon(icon)}<span>${rcEsc(text)}</span></span>`).join("");
    }
    if (m.water) {
      if (m.cycles) out.push([PD_SVG.cycle, this._tn("heats", m.cycles)]);
      if (m.heatAvg) out.push([PD_SVG.clock, this._t("avg_heat", { d: pdDur(m.heatAvg) })]);
      if (m.cutoff != null) out.push([PD_SVG.thermo, this._t(m.cutoffEst ? "cutoff_est" : "cutoff_at", { t: this._hm(m.cutoff) })]);
      return out.map(([icon, text]) => `<span class="chip">${pdIcon(icon)}<span>${rcEsc(text)}</span></span>`).join("");
    }
    if (m.preheatedIn != null) out.push([PD_SVG.clock, this._t("preheated_in", { d: pdDur(m.preheatedIn) })]);
    if (m.cookedIn != null) out.push([PD_SVG.clock, this._t("cooked_in", { d: pdDur(m.cookedIn), t: this._hm(m.phaseSince) })]);
    // A TV, a fan: how long it stayed on today, not its cycles.
    if (m.onOff) {
      if (m.onMs >= 60000) out.push([PD_SVG.clock, this._t("on_today", { d: pdDur(m.onMs) })]);
      return out.map(([icon, text]) => `<span class="chip">${pdIcon(icon)}<span>${rcEsc(text)}</span></span>`).join("");
    }
    // A charge a day: when the last one ended, not today's count nor their average.
    if (m.charge) {
      if (m.lastCycle && m.state !== "running" && m.state !== "done") out.push([PD_SVG.clock, this._t("last_charge_ago", { d: pdDur(now - m.lastCycle.end) })]);
      return out.map(([icon, text]) => `<span class="chip">${pdIcon(icon)}<span>${rcEsc(text)}</span></span>`).join("");
    }
    if (m.phase && m.offIn > 0) out.push([PD_SVG.clock, this._t("auto_off_in", { d: pdDur(m.offIn) })]);
    if (m.cycles) out.push([PD_SVG.cycle, this._tn("cycles", m.cycles)]);
    if (m.avg) out.push([PD_SVG.clock, this._t("avg_cycle", { d: pdDur(m.avg) })]);
    if (m.lastCycle && !m.cold && !m.dry && m.state !== "running" && m.state !== "done") out.push([PD_SVG.clock, this._t("last_ago", { d: pdDur(now - m.lastCycle.end) })]);
    return out.map(([icon, text]) => `<span class="chip">${pdIcon(icon)}<span>${rcEsc(text)}</span></span>`).join("");
  }

  _draw(m) {
    const c = this._config;
    const banner = c.illustration !== false;
    const night = banner && this._night();
    const tiles = this._tileList(m);
    const minute = Math.floor(Date.now() / 60000);
    const graph = this._graph(m);
    const season = this._season(m);
    const tm = m.timer;
    const popup = this._pwPopup(m);
    const parts = [popup, tm?.state, tm && Math.ceil((tm.left || 0) / 60000), tm?.total, !!this._tmOpen, m.none, m.state, m.alert, m.phase, m.mode, m.target, m.model, m.temp?.v, m.temp2?.v, m.humid?.v, m.rhTarget, this._label(m), m.kind, m.name, m.sub, m.watts, m.raw, tiles, this._chips(m), graph, season, m.switchId, m.switchOn, m.offPeakBad, banner, night, c.image, this._dark(), minute];
    if (!this._changed(parts)) return;
    this._holdHeight();
    const pill = m.none ? "" : this._label(m);
    const sub = m.sub ? `<div class="subt">${rcEsc(m.sub)}</div>` : "";
    const head = banner
      ? this._banner(m, sub, night, pill)
      : `
      <div class="head${c.navigation_path ? " nav" : ""}"${c.navigation_path ? ' role="link" tabindex="0"' : ""}>
        <div class="badge"><ha-icon icon="${this._icon(m)}"></ha-icon></div>
        <div class="tt"><div class="trow"><div class="title">${rcEsc(m.name)}</div>${m.none ? "" : `<span class="pill" title="${rcEsc(m.raw || pill)}" aria-label="${rcEsc(pill)}"><span class="pt">${rcEsc(pill)}</span></span>`}</div>${sub}</div>
      </div>`;
    if (m.none) {
      this._paint("idle", `${head}<div class="none">${rcEsc(this._t("no_device"))}</div>`, "");
      this._fitPill();
      return;
    }
    // A dehumidifier's room humidity, with its target: 68 % → 55 %.
    const big = m.humid
      ? [this._fmt(m.humid.v, 0), `${m.humid.unit} ${this._t("to_target", { t: this._rh(m.rhTarget, m.humid.unit) })}`]
      : m.temp && !m.building
      ? [this._fmt(m.temp.v, (m.warm || Math.abs(m.temp.v) < 10) && m.temp.v % 1 ? 1 : 0), m.target != null ? `${m.temp.unit} ${this._t("to_target", { t: `${this._fmt(m.target, m.target % 1 ? 1 : 0)}°` })}` : m.temp2 ? `${m.temp.unit} · ${this._fmt(m.temp2.v, 0)} ${m.temp2.unit}` : m.temp.unit]
      : m.watts != null
        ? pdPower(m.watts, this._lang()).split(" ")
        : [m.bare ? this._t(m.switchOn ? "on" : "off") : "—", ""];
    const power =
      m.switchId && c.show_controls !== false
        ? `<button class="pw${m.switchOn ? " on" : ""}" data-k="power" aria-pressed="${m.switchOn}" aria-label="${rcEsc(this._t(m.switchOn ? "turn_off" : "turn_on"))}" title="${rcEsc(this._t(m.switchOn ? "turn_off" : "turn_on"))}">${pdIcon(PD_SVG.power)}</button>`
        : "";
    const control = m.timer && c.show_controls !== false ? this._tmButton(m, power) : power;
    // `image`: the user's own picture beside the big reading, only without the illustrated header (the banner always
    // keeps the drawn appliance; the compact mini card shows none). `auto`: the drawn appliance, large.
    const img = !banner && typeof c.image === "string" ? c.image.trim() : "";
    const pic = img === "auto"
      ? `<div class="pic drawn" aria-hidden="true">${pdArt({ ...this._sceneOf(m), night: this._night(), uid: this._id(), animate: this._animate() })}</div>`
      : img ? `<div class="pic${m.state === "idle" || m.state === "offline" ? " dim" : ""}" aria-hidden="true"><img src="${rcEsc(img)}" alt=""></div>` : "";
    const readout = `
      <div class="rd">
        ${pic}<button class="rv" title="${rcEsc(m.raw)}"><span class="big">${rcEsc(big[0])}</span><span class="u">${rcEsc(big[1])}</span><span class="rl">${rcEsc(m.bare && !m.timer ? "" : this._line(m))}</span></button>
        ${control}
      </div>${m.offPeakBad ? `<div class="warn" role="note">${rcEsc(this._t("off_peak_bad", { v: m.offPeakBad }))}</div>` : ""}`;
    this._paint(this._lvl(m), head + readout + graph + season + this._tmPopup(m) + popup, tiles.map((t) => this._tile(t)).join(""));
    this._fitPill();
  }

  _afterGrid() {
    const m = this._items;
    if (!m || m.none) return "";
    const chips = this._chips(m);
    return chips ? `<div class="chips">${chips}</div>` : "";
  }

  _bindAfter(root) {
    const m = this._items;
    if (!m || m.none) return;
    root.querySelector(".rv")?.addEventListener("click", () => rcMoreInfo(this, m.id), this._on);
    root.querySelector(".pw")?.addEventListener("click", (ev) => {
      ev.stopPropagation();
      this._power(m);
    }, this._on);
    this._bindPwPopup(root);
    for (const el of root.querySelectorAll('[data-k^="tm-"]')) {
      el.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const k = el.dataset.k.slice(3);
        if (k === "open") {
          this._tmOpen = !this._tmOpen;
          this._sig = null;
          this._render();
        } else this._tmDo(k.startsWith("p") && el.dataset.m ? "p" : k, Number(el.dataset.m));
      }, this._on);
    }
  }

  static styles = `
    ha-card.lvl-running { --c: var(--pd-active, #f08c00); }
    ha-card.lvl-cooling { --c: #1c7ed6; }
    ha-card.lvl-heating { --c: #e8590c; }
    ha-card.lvl-holding { --c: var(--rc-ok); }
    ha-card.lvl-alert   { --c: #e03131; }
    ha-card.lvl-done    { --c: var(--rc-ok); }
    ha-card.lvl-standby { --c: #4f7fd6; }
    ha-card.lvl-on      { --c: var(--rc-ok); }
    ha-card.lvl-idle, ha-card.lvl-offline { --c: var(--rc-idle); }
    /* Unfolded in the overview, whose close button stands at the end of the header; alone there, the overview is its header. */
    .head { display: var(--ov-head, flex); padding-right: var(--ov-close, 0); }
    .tt { flex: 1 1 0; min-width: 5ch; display: flex; flex-direction: column; }
    .tt .title { flex: none; }
    .subt { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    :host([hide-title]) .head .tt { visibility: hidden; }
    .none { margin-top: 10px; padding: 12px; border-radius: 12px; font-size: 13px; color: var(--secondary-text-color);
            background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    /* The big reading: the power, its unit, how long it has run; the plug's switch at the right. */
    .rd { display: flex; align-items: center; gap: 12px; margin-top: 12px; }
    .rv { all: unset; flex: 1; min-width: 0; cursor: pointer; display: flex; flex-wrap: wrap; align-items: baseline; column-gap: 4px; border-radius: 10px; }
    .rv:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    .big { font-size: 40px; font-weight: 300; line-height: 1; color: var(--primary-text-color); }
    .u { font-size: 16px; color: var(--secondary-text-color); }
    .rl { flex-basis: 100%; margin-top: 6px; font-size: 14px; font-weight: 500; color: color-mix(in srgb, var(--c) 55%, var(--primary-text-color, #212121)); }
    .lvl-idle .rl, .lvl-offline .rl { color: var(--secondary-text-color); }
    /* image (without the banner): the user's picture beside the big reading, whole, standing on the bottom edge. */
    .pic { flex: none; width: 64px; height: 64px; display: flex; align-items: flex-end; justify-content: center; }
    .pic img { display: block; max-width: 100%; max-height: 100%; object-fit: contain; object-position: center bottom; }
    .pic.dim img { opacity: .75; }
    .pic.drawn { box-sizing: border-box; width: 132px; height: 104px; padding: 6px; border-radius: 14px; align-items: center; background: color-mix(in srgb, var(--primary-text-color, #212121) 7%, transparent); }
    .pic.drawn svg { display: block; width: 100%; height: 100%; }
    @container (max-width: 340px) { .pic.drawn { width: 96px; height: 78px; padding: 4px; } }
    /* The plug's switch: no filled button (ha-* charter) — a see-through face with a 1 px outline at 18 % of the text
       colour, a light accent tint on hover; on, its outline, its icon in the state's colour. border-box: same size. */
    .pw { all: unset; box-sizing: border-box; flex: none; cursor: pointer; width: 48px; height: 48px; border-radius: 50%; display: grid; place-items: center;
          color: var(--primary-text-color); background: transparent; border: 1px solid color-mix(in srgb, var(--primary-text-color, #212121) 18%, transparent); }
    .pw.on { color: var(--c); border-color: color-mix(in srgb, var(--c) 60%, transparent); }
    .pw:hover { background: color-mix(in srgb, var(--c) 8%, transparent); border-color: color-mix(in srgb, var(--c) 40%, transparent); }
    .pw.on:hover { border-color: color-mix(in srgb, var(--c) 40%, transparent); }
    .pw:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    .pw svg { width: 24px; height: 24px; }
    /* The timer: its ring around the power button, the hourglass badge that opens its popup at the top of the card. */
    .pwr { position: relative; flex: none; width: 60px; height: 60px; display: grid; place-items: center; }
    .tring { position: absolute; inset: 0; width: 60px; height: 60px; pointer-events: none; }
    .tring circle { fill: none; stroke-width: 3; }
    .tring .tbg { stroke: var(--divider-color, rgba(127,127,127,.25)); }
    .tring .tfg { stroke: var(--c); stroke-linecap: round; }
    .t-paused .tring .tfg { stroke-dasharray: none; stroke: var(--secondary-text-color); opacity: .6; }
    .tmb { all: unset; box-sizing: border-box; position: absolute; right: -2px; bottom: -2px; width: 22px; height: 22px; border-radius: 50%; cursor: pointer;
           display: grid; place-items: center; color: var(--secondary-text-color); background: var(--card-background-color, var(--ha-card-background, #fff));
           border: 1px solid color-mix(in srgb, var(--primary-text-color, #212121) 18%, transparent); }
    .t-active .tmb, .t-paused .tmb { color: color-mix(in srgb, var(--c) 75%, var(--primary-text-color, #212121)); }
    .tmb svg { width: 13px; height: 13px; }
    .tmb:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    ha-card { position: relative; }
    .tpop { position: absolute; z-index: 3; top: 8px; left: 8px; right: 8px; box-sizing: border-box; padding: 10px 12px; border-radius: 14px;
            display: flex; flex-direction: column; gap: 10px; background: var(--card-background-color, var(--ha-card-background, #fff));
            border: 1px solid var(--divider-color, rgba(127,127,127,.25)); box-shadow: 0 6px 20px rgba(0,0,0,.18); }
    /* The power button's question and message. A mini card without its banner is lower: tighter there, on one line,
       so that the card keeps its height (shorter once closed, a page scrolled to its end would move up). */
    .tpop.ask .tph span { overflow-wrap: anywhere; }
    .tpop.ask .tcs { justify-content: flex-end; gap: 8px; }
    .tpop.ask .tp { padding: 9px 16px; }
    .tp.yes { color: color-mix(in srgb, var(--c) 55%, var(--primary-text-color, #212121)); border-color: color-mix(in srgb, var(--c) 60%, transparent); }
    .mini .tpop.ask { top: 5px; left: 5px; right: 5px; padding: 6px 10px; gap: 6px; }
    .mini .tpop.ask .tph span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .mini .tpop.ask .tp { padding: 7px 16px; }
    .tph { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 500; color: var(--primary-text-color); }
    .tph > svg { width: 18px; height: 18px; flex: none; color: var(--c); }
    .tph span { flex: 1; min-width: 0; }
    .tps, .tcs { display: flex; flex-wrap: wrap; gap: 6px; }
    /* The popup's buttons (presets, −/+, pause, resume, cancel): the same outline on a see-through face, never filled;
       the presets' padding is 1 px less than before the outline, so every button keeps its size. */
    .tp, .tc { all: unset; box-sizing: border-box; cursor: pointer; display: inline-grid; place-items: center; color: var(--primary-text-color);
               background: transparent; border: 1px solid color-mix(in srgb, var(--primary-text-color, #212121) 18%, transparent); }
    .tp { padding: 5px 11px; border-radius: 18px; font-size: 13px; }
    .tc { width: 36px; height: 36px; border-radius: 50%; }
    .tc.tx { width: 30px; height: 30px; background: none; border: none; color: var(--secondary-text-color); }
    .tc svg { width: 18px; height: 18px; }
    .tp:hover, .tc:hover { background: color-mix(in srgb, var(--c) 8%, transparent); border-color: color-mix(in srgb, var(--c) 40%, transparent); }
    .tc.tx:hover { border: none; }
    .tp:focus-visible, .tc:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    .warn { margin-top: 8px; font-size: 12px; color: #c92a2a; }
    /* The 24-hour curve. */
    .gr { margin-top: 12px; }
    .gh { display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 500; letter-spacing: .05em; text-transform: uppercase; color: var(--secondary-text-color); }
    .gh svg { width: 15px; height: 15px; flex: none; }
    .gt { margin-left: auto; font-size: 11px; letter-spacing: 0; text-transform: none; color: color-mix(in srgb, var(--c) 55%, var(--primary-text-color, #212121)); white-space: nowrap;
          min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    .cv { display: block; width: 100%; height: 64px; margin-top: 6px; overflow: visible; }
    .cv .base { stroke: var(--divider-color, rgba(127,127,127,.25)); stroke-width: 1; vector-effect: non-scaling-stroke; }
    .cv .thr { stroke: var(--c); stroke-opacity: .65; stroke-width: 1; stroke-dasharray: 3 4; vector-effect: non-scaling-stroke; }
    .cv .ln { fill: none; stroke: var(--c); stroke-width: 2; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
    .cv .ar { fill: var(--c); fill-opacity: .14; stroke: none; }
    .cv.rib { height: 72px; }
    .cv .rb .ph { fill: #e03131; }
    .cv .rb .ck { fill: #f08c00; }
    .cv .rb .kw { fill: #2e9d5a; }
    .cv .hc { fill: #4f7fd6; fill-opacity: .13; }
    .cv .miss { fill: #e03131; fill-opacity: .16; }
    .gx { display: flex; justify-content: space-between; font-size: 10px; color: var(--secondary-text-color); margin-top: 2px; }
    /* A Christmas tree's season: a calendar of its days. */
    .ss { margin-top: 14px; }
    .cal { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 4px; margin-top: 8px; }
    .cd { position: relative; height: 22px; border-radius: 6px; display: grid; place-items: center; font-size: 11px; font-variant-numeric: tabular-nums;
          color: var(--secondary-text-color); background: var(--secondary-background-color, rgba(127,127,127,.1)); }
    .cd.lit { color: color-mix(in srgb, #f08c00 40%, var(--primary-text-color, #212121)); background: color-mix(in srgb, #f08c00 var(--p), var(--secondary-background-color, rgba(127,127,127,.1))); }
    .cd.fu { opacity: .55; }
    .cd.td { box-shadow: inset 0 0 0 2px var(--primary-text-color, #212121); font-weight: 600; }
    .cd.xm::after { content: ""; position: absolute; top: 3px; right: 3px; width: 4px; height: 4px; border-radius: 50%; background: #e0a800; }
    @container (max-width: 340px) { .cal { grid-template-columns: repeat(7, minmax(0, 1fr)); } }
    /* Three tiles. */
    .grid { margin-top: 12px; gap: 8px; }
    .xt { min-width: 0; border-radius: 10px; padding: 9px 11px; display: flex; flex-direction: column; gap: 5px;
          background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    .xh { display: flex; align-items: center; gap: 6px; min-width: 0; color: var(--c); }
    .lvl-idle .xh, .lvl-offline .xh { color: var(--secondary-text-color); }
    .xh svg { flex: none; width: 15px; height: 15px; }
    .xl { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .xv { font-size: 18px; font-weight: 500; line-height: 1.15; color: var(--primary-text-color); overflow-wrap: anywhere; }
    .xv small { font-size: 12px; font-weight: 400; color: var(--secondary-text-color); margin-left: 3px; }
    @container (max-width: 300px) {
      .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .grid > :nth-child(3):last-child { grid-column: 1 / -1; }
    }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; }
    .chip { display: inline-flex; align-items: center; gap: 5px; min-width: 0; max-width: 100%; padding: 4px 10px; border-radius: 12px; font-size: 12px;
            color: var(--secondary-text-color); background: var(--secondary-background-color, rgba(127,127,127,.1)); }
    .chip svg { flex: none; width: 13px; height: 13px; }
    .chip span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    /* Illustrated header (banner): 90 px, edge to edge, the title on the room's wall, the appliance at the right, a 10 px
       ground strip (worktop, desk, floor) at the bottom. The badge's icon is in the state's colour, grey when off. */
    .banner { position: relative; display: flex; height: 90px; margin: -12px -12px 0; overflow: hidden; background: #e9eff1;
              --bt: #0d2a45; --bs: #3b5b78; --ic: color-mix(in srgb, var(--c) 85%, #10283f); --sw: min(200px, 56%);
              --gr: #c9a27a; --gl: #e4c7a2; }
    .banner.r-laundry { background: #eaf0f3; --gr: #b9c1c8; --gl: #d3d9de; }
    .banner.r-desk { background: #eceef5; --gr: #8d6748; --gl: #b08560; }
    .banner.r-living { background: #f3ece2; --gr: #b98a5e; --gl: #d4ab82; }
    .banner.r-garage { background: #e4e6e9; --gr: #9aa1a9; --gl: #b5bbc2; }
    .banner.r-rack { background: #e5e9ef; --gr: #8c959d; --gl: #a9b1b8; }
    .banner.r-wall { background: #eef1f4; --gr: #c4ad8f; --gl: #dcc8ad; }
    .banner.r-garden { background: #dcecf7; --gr: #6faa5c; --gl: #8cc07c; }
    .banner.night { background: #232a2f; --bt: #fff; --bs: rgba(255,255,255,.78); --ic: color-mix(in srgb, var(--c) 72%, #fff); --gr: #4a3a2c; --gl: #5d4a38; }
    .banner.night.r-laundry { background: #222a30; --gr: #3a4249; --gl: #4a535b; }
    .banner.night.r-desk { background: #1d2333; --gr: #4a3626; --gl: #5d4632; }
    .banner.night.r-living { background: #272320; --gr: #4f3a28; --gl: #634a34; }
    .banner.night.r-garage { background: #24272b; --gr: #2c3035; --gl: #3a4048; }
    .banner.night.r-rack { background: #1e232a; --gr: #2a3038; --gl: #383f48; }
    .banner.night.r-wall { background: #23272c; --gr: #4a4034; --gl: #5c5042; }
    .banner.night.r-garden { background: #142036; --gr: #24402c; --gl: #2f5238; }
    .lvl-idle .banner, .lvl-offline .banner { --ic: #6b7680; }
    .lvl-idle .banner.night, .lvl-offline .banner.night { --ic: #a7b0b8; }
    .banner .head { position: relative; z-index: 1; flex: 1; min-width: 0; height: 80px; box-sizing: border-box;
                    padding: 0 calc(var(--sw) + 4px) 0 14px; flex-wrap: nowrap; }
    .banner .head::after { content: none; }
    .banner .badge { position: relative; color: var(--ic); background: rgba(255,255,255,.62); box-shadow: inset 0 0 0 1px rgba(13,42,69,.12); }
    .banner.night .badge { background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); }
    .banner .title { color: var(--bt); }
    .banner .subt { color: var(--bs); font-size: 13px; }
    .banner .tt { min-width: 0; flex: 1 1 auto; }
    .banner .room { position: absolute; right: 0; bottom: 10px; width: var(--sw); height: calc(80px * var(--sk, 1)); }
    .banner .ground { position: absolute; left: 0; right: 0; bottom: 0; height: 10px; background: var(--gr); box-shadow: inset 0 2px 0 var(--gl); }
    /* The mini card's expand / collapse button: 24 px, frosted, 5 px from the banner's top right corner. */
    .banner .zoom { position: absolute; z-index: 2; top: 5px; right: 5px; width: 24px; height: 24px; margin: 0; color: #33506b;
                    background: rgba(255,255,255,.55); box-shadow: inset 0 0 0 1px rgba(255,255,255,.7); -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px); }
    .banner.night .zoom { color: #fff; background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
    .banner .zoom:hover { background: rgba(255,255,255,.75); color: #33506b; }
    .banner.night .zoom:hover { background: rgba(255,255,255,.22); color: #fff; }
    /* Status pill right after the title (see pdPlacePill). */
    .trow { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .trow > .title { flex: 0 1 auto; min-width: 0; }
    .trow > .bpill, .trow > .pill { flex: none; max-width: none; }
    :host([hide-title]) .trow .title { visibility: hidden; }
    .head:has(.trow) { flex-wrap: nowrap; }
    .head:has(.trow)::after { content: none; }
    .bpill { display: inline-flex; align-items: center; gap: 4px; min-width: 0; box-sizing: border-box; overflow: hidden;
             white-space: nowrap; padding: 1px 8px; border-radius: 12px; font-size: 11px; font-weight: 500; line-height: 16px;
             background: color-mix(in srgb, var(--c) 18%, rgba(255,255,255,.78)); color: color-mix(in srgb, var(--c) 45%, #0d2a45); }
    .banner.night .bpill { background: color-mix(in srgb, var(--c) 30%, rgba(8,18,38,.55)); color: color-mix(in srgb, var(--c) 35%, #ffffff); }
    .bdot { width: 7px; height: 7px; border-radius: 50%; background: var(--c); flex: none; }
    .bpt { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    /* The live power (#59): never cut, the state's words shrink first; folded to the dot, it stays beside it. */
    .bps, .bpw { flex: none; }
    .bpw { font-variant-numeric: tabular-nums; }
    [data-wrap] .trow { display: contents; }
    [data-wrap] .trow > .bpill, [data-wrap] .trow > .pill { order: 9; align-self: flex-start; max-width: 100%; margin-top: 3px; }
    .banner[data-wrap] .trow > .bpill { max-width: calc(100cqw - 80px); }
    [data-wrap] .subt { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    [data-dot] .bpill { padding: 0; background: none; }
    [data-dot] .bpt, [data-dot] .bps, [data-dot] .trow > .pill .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    [data-dot] .trow > .pill { padding: 0; width: 18px; height: 18px; justify-content: center; background: none; }
    [data-dot] .trow > .pill::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    @container (max-width: 200px) {
      .bpill { padding: 0; background: none; }
      .bpt, .bps, .trow > .pill .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
      .trow > .pill { padding: 0; width: 18px; height: 18px; justify-content: center; background: none; }
      .trow > .pill::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    }
    /* The mini card: the banner alone, its readings as chips on the wall. */
    ha-card.bn { padding: 0; }
    ha-card.bn > .banner { margin: 0; --sw: min(200px, 46%); }
    /* Narrower cards: the room is drawn smaller (75 %, 62 %, then 50 % of its height, its left part cropped). */
    @container (max-width: 420px) { .banner, ha-card.bn > .banner { --sw: 150px; --sk: .75; } }
    @container (max-width: 340px) { .banner, ha-card.bn > .banner { --sw: 112px; --sk: .62; } }
    @container (max-width: 260px) { .banner, ha-card.bn > .banner { --sw: 70px; --sk: .5; } }
    .banner .rs { display: flex; flex-wrap: wrap; gap: 4px; height: 20px; margin: 3px 0 0 -2px; min-width: 0; overflow: hidden; }
    .banner .r { flex: none; line-height: 20px; padding: 0 7px; color: var(--bt); background: rgba(255,255,255,.62); }
    .banner .r.pill { color: color-mix(in srgb, var(--c) 60%, #10283f); background: rgba(255,255,255,.78); }
    /* The mini card's power button: 40 px, as on the other mini cards. */
    .pw.sm { width: 40px; height: 40px; align-self: center; }
    .pw.sm svg { width: 22px; height: 22px; }
    /* Without the banner: the zoom button keeps the top right corner, the power button sits under it. */
    ha-card:has(.mini > .pw.sm) .head > .zoom { position: absolute; top: 0; right: 0; margin: 0; }
    .mini:has(> .pw.sm) { min-height: 64px; }
    .mini > .pw.sm { align-self: flex-end; }
    /* On the banner: the readings as lines under it, the power button at their right (like the other mini cards). */
    .mbody { display: flex; align-items: center; gap: 12px; padding: 10px 12px 10px 16px; min-height: 60px; box-sizing: border-box; }
    .mlines { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
    .ml { display: flex; align-items: center; gap: 8px; min-width: 0; font-size: 13px; color: var(--secondary-text-color); }
    .ml ha-icon { --mdc-icon-size: 16px; flex: none; color: var(--secondary-text-color); }
    .ml span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .banner.night .r { background: rgba(10,20,40,.4); }
    .banner.night .r.pill { color: color-mix(in srgb, var(--c) 45%, #fff); background: rgba(10,20,40,.55); }
  `;
}
