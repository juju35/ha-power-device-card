# ha-power-device-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-power-device-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-power-device-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-power-device-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-power-device-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-power-device-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-power-device-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-power-device-card)](https://github.com/juju35/ha-power-device-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-power-device-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/images/icon.svg" alt="Power Device Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-power-device-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<p align="center">
  <a href="https://www.tp-link.com/"><img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/images/tplink.png" alt="TP-Link" width="48"></a>&nbsp;&nbsp;
  <a href="https://www.shelly.com/"><img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/images/shelly.png" alt="Shelly" width="48"></a>&nbsp;&nbsp;
  <a href="https://www.home-assistant.io/integrations/zha/"><img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/images/zha.png" alt="Zigbee Home Automation" width="48"></a>&nbsp;&nbsp;
  <a href="https://csa-iot.org/all-solutions/matter/"><img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/images/matter.png" alt="Matter" width="48"></a>&nbsp;&nbsp;
  <a href="https://www.tuya.com/"><img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/images/tuya.png" alt="Tuya" width="48"></a>&nbsp;&nbsp;
  <a href="https://github.com/rospogrigio/localtuya"><img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/images/localtuya.png" alt="Local Tuya" width="48"></a>&nbsp;&nbsp;
  <a href="https://www.meross.com/"><img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/images/meross_lan.png" alt="Meross" width="48"></a>&nbsp;&nbsp;
  <a href="https://sonoff.tech/"><img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/images/sonoff.png" alt="Sonoff" width="48"></a>&nbsp;&nbsp;
  <a href="https://tasmota.github.io/"><img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/images/tasmota.png" alt="Tasmota" width="48"></a>
</p>

An illustrated Lovelace card for **any appliance on a smart plug or a power meter**: an air fryer, a kettle, a washing machine with no integration of its own, a PC, a homelab rack… A power sensor is all it needs. It shows the power, whether the appliance runs and for how long, when its cycle ended, its last 24 hours as a curve, this cycle's and today's energy and cost, and the plug's switch.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-power-device-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| [Power device](#power-device) | `custom:power-device-card` | The appliance illustrated, its power and state, the 24-hour curve, three tiles, its cycles and the plug's switch. |
| [Power device mini](#power-device-mini) | `custom:power-device-mini-card` | The same appliance on its illustrated banner: the state, the power and today's energy, a zoom to the full card. |
| [Power device overview](#power-device-overview) | `custom:power-device-overview-card` | The appliances of a room or of the home, one illustrated tile each: what they draw, their button, unfolded into their full card. |

| Running | Done | Standby | Mini |
|---|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-airfryer.gif" alt="Running" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-washer.png" alt="Done" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-monitor-dark.png" alt="Standby" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-airfryer.png" alt="Mini" width="400"> |

The cards share the look of the other ha-* cards (illustrated header with a status pill, tinted tiles), a visual editor covering every option, labels in 22 languages following the Home Assistant language, light and dark themes, and come in a single Marketplace install with no dependency.

## Features

### Power device

`custom:power-device-card` — The appliance of `entity`: its power sensor, or the switch of its smart plug (the first smart plug of the home when none is set).

- **States**, from the power alone: **running** (orange) at or above `threshold`, **standby** (blue) at or above `standby`, **off** (grey) below it, **done** (green) for 15 minutes after a cycle of a minute or more ends, *offline* when the plug cannot report. A plug switched off draws nothing, whatever its sensor last said; one that does not measure its power is on or off
- **Cycles**: stretches at or above the threshold, read from the last 24 hours of history. A short drop under it does not end a cycle — a washing machine soaks, a dishwasher dries: the pause allowed is 5 minutes for a washing machine or a dryer, 10 for a dishwasher, 20 for a bread maker (the dough rises almost without power), 10 for an oven (its thermostat), 5 for a cooktop (a pan moved), 5 for a dehumidifier (a defrost), 5 for an e-bike's charge (its trickle at the end), 2 for a coffee maker, an air fryer, a microwave, a fan, a PC, a rack or a TV, 1 for the rest (`cycle_gap` in minutes sets it)
- **The big reading**: the power (*0.8 W*, *186 W*, *1.2 kW*) and what it means — *Running for 18 min*, *Done 6 min ago*, *Standby*, *Plug on* (switched on, drawing nothing: green, the power button lit), *Off*. A tap opens the sensor's dialog
- **The 24-hour curve**: the power as steps (a plug reports on change), its area, the running threshold dashed (*on ≥ 10 W*), in the state's colour (`show_graph: false` hides it)
- **Three tiles**: this cycle's energy (or the last cycle's), today's energy (the device's daily energy sensor, else worked out from the power since midnight), today's cost (with `price`, a fixed price — `0.1684` or `"0,1684"` —, or `price_entity`, a price sensor: each of its changes today prices the power used while it was in force, so peak and off-peak hours, Tempo or a spot price are counted right; in Home Assistant's currency), else the curve's peak
- **Chips**: today's cycles, their average length, how long ago the last one ended
- **The plug's switch**: a round button turns the appliance on and off (the plug's switch, found on its device, or `switch`; `show_controls: false` removes it). On a wall tablet, `power_button_mode: confirm` asks before switching, so that a stray tap does not cut the fridge
- **Auto-off timer** (`timer`, a Home Assistant timer entity): its countdown is drawn as a ring around the power button and the big reading says *Turns off in 23 min* (*Timer paused · 12 min left* when paused). The small hourglass on the button opens a popup at the top of the card: presets to start or restart it (15 min, 30 min, 1 h, 2 h; `timer_presets` sets them), −/+ 15 min, pause, resume, cancel. While the timer is idle, only the hourglass shows. The [blueprint](#auto-off-timer) turns the device off when the timer ends
- **Illustrated header**: a 90 px banner with the appliance drawn in its room — on a kitchen worktop, in a laundry, on a desk, in a living room, a garage or a server corner — on a ground strip edge to edge; the name, the area and the state on the wall at the left — the status pill also carries the live power (*Heating · 980 W*, *Cooling · 96 W*) whenever the power sensor reads, so you see what the plug draws without opening the card; folded to its dot on a narrow card, the pill keeps the power beside it — beside a round badge whose icon (the appliance's) takes the state's colour. Running, the appliance comes alive: steam rises from the air fryer, the kettle and the coffee maker, frost twinkles by a cooling fridge, wine cooler or freezer, coffee drips into the filter coffee maker's jug, dough rises in the bread maker's window, then its loaf bakes in a warm glow, the toaster's slots glow, the drum of the washing machine or the dryer turns, the PC's fans spin, the rack's LEDs blink, notes rise from the piano; a halo in the state's colour shows behind it. Screens light up on standby too. By night (with a dark Home Assistant theme; `illustration_theme: day | night` forces it) the room is dark. `illustration: false` brings back the classic header
- **Fridges and freezers**: their compressor runs in short cycles all day, so they never show as *done* — **cooling** (blue, frost twinkles while it runs) or *compressor off*, and the **duty cycle** over the last 24 hours (the share of the time the compressor ran) as the first tile. With a `temperature` sensor (and `freezer_temperature` for a fridge-freezer), the temperature is the big reading. **Alerts** (red): the door left open (`door`, a door sensor: the door is drawn open, the inside lit), **too warm** (above `max_temp`: 8 °C for a fridge, 18 °C for a wine cooler, −12 °C for a freezer by default; −12 °C for a fridge-freezer's freezer), **no power** (the plug switched off, or no compressor cycle for 3 hours while drawing nothing — under `standby`, 1 W by default: a wine cooler idling in a cool cellar on its electronics' standby power is not a power cut, [#54](https://github.com/juju35/ha-power-device-card/issues/54); a compressor that fails while the electronics stay on is told by **too warm**, so give it a `temperature` sensor; `alert_when_off: false` makes a plug switched off on purpose plainly *Off* — a spare fridge, a wine cellar, a freezer unplugged for the summer, [#39](https://github.com/juju35/ha-power-device-card/issues/39)), **running non-stop** (the compressor running for 2 hours without a pause — a door ajar, a failing seal; `long_run` in minutes sets it)
- **Radiators** (electric radiators, oil-filled radiators, towel rails): their thermostat heats in cycles all day, so they never show as *done* — **heating** (orange, the columns glow from the bottom up and heat rises), **at temperature** (green) when its thermostat says so (`hvac_action: idle`) or the room is within a degree of its target, else **at rest** (grey): nothing drawn only tells that it does not heat, and the **duty cycle** over the last 24 hours as the first tile. With a `temperature` sensor the room's temperature is the big reading, to one decimal. **With its thermostat or pilot wire** (`climate`: a `climate` entity, or a pilot wire `select` as in [ha-heating-card](https://github.com/juju35/ha-heating-card)): the room's temperature and its target (*18.4 °C → 19°*), the order as a chip (*Comfort*, *Eco*, *Frost protection*, *Off*) and the radiator's glow in its colour (orange comfort, green eco, blue frost protection). **Alerts** (red): **window open** while it heats (`window`, a window sensor), **too cold** (below `min_temp`)
- **Filter coffee maker** (`model: filter`): **brewing** for its first 10 minutes (coffee drips into the jug, the jug fills; `brew_time` in minutes sets it), then **keeping warm** (the plate glows red, steam rises), and when it turns itself off (`auto_off`, 40 minutes after it started by default; `auto_off: false` hides it)
- **Models** (`model`): a fridge is `single` (one door), `combi` (a fridge-freezer), `american` (side by side, with its dispenser), `multi_door` (French door with two drawers) or `wine` (a wine cooler); a freezer `drawers` (upright) or `chest`; a coffee maker `espresso` or `filter`; a rice cooker `rice` or `multicooker`; an oven `built_in` or `freestanding` (a cooker, its hob on top); a radiator `column`, `oil` (oil-filled, on its casters) or `towel` (a towel rail); a water heater `vertical` or `horizontal`; a fan `fan` (a pedestal fan) or `ac` (a portable air conditioner); an e-bike `bike` or `scooter`. `auto` finds it from the name (*Frigo combiné*, *American fridge*, *Cave à vin*, *Congélateur coffre*, *Cafetière filtre*, *Cookeo*, *Cuisinière*, *Bain d'huile*, *Sèche-serviettes*, *Cumulus horizontal*, *Clim mobile*, *Trottinette*…), else the first one
- **Wine cooler** (`model: wine` of a fridge, found from the name: *Wine cooler*, *Wine cellar*, *Cave à vin*, *Weinkühlschrank*, *Weinklimaschrank*, *Vinoteca*, *Cantinetta*, *Wijnklimaatkast*, *Vinkyl*, *Винный шкаф*…; not a bare cellar — *Cave*, *Cantina*, *Weinkeller* stay a plug —, nor a fridge kept in the cellar, *Frigo cave*): a dark cabinet with a tinted glass door, its bottles lying on wooden shelves in a soft light, its temperature on the display. A fridge in every other way (cooling, duty cycle, the same alerts), but warmer: **too warm** above **18 °C** by default (`max_temp` sets it: e.g. `max_temp: 14` for a serving cabinet). The subtitle says *Wine cooler* and the header's icon is a wine glass (`mdi:glass-wine`)
- **Outbuildings** (`kind: outbuilding`: a garden shed, a workshop, an annex, a pool house — a CT clamp or a meter on its circuit): drawn at the bottom of the garden, in four models (`model: shed | workshop | studio | pool_house`, found from the name: *Abri de jardin*, *Atelier*, *Garage*, *Dépendance*, *Studio*, *Pool house*…). What it draws comes and goes with the day, so it has no cycles and never shows as *done*: **in use** (orange) above `threshold`, *standby* above `standby`, *nothing on* below. Its windows light up with what it draws — dimly on standby, brightly in use — and in use it comes alive: the shed's lamp flickers, the workshop's vent turns, smoke rises from the studio's chimney, the pool's water ripples. The tiles: today's energy, today's cost and **the last 7 days** (the recorder's daily statistics of its energy sensor, else of its power). A `temperature` sensor shows as a chip. **Alerts** (red): the **door** (`door`) or the **window** (`window`) left open (drawn open), **frost risk** (below `min_temp`, 3 °C by default with a `temperature` sensor; frost forms on the glass), **on at night** (drawing power during `quiet_hours`, e.g. `23:00-06:00`), **power cut** (`always_on: true` when something there always draws power — a fridge, a router —: nothing drawn for 5 minutes). Set `threshold` above what it draws on standby (a router, a fridge), e.g. `threshold: 100`
- **Microwave** (`kind: microwave`, found from the name: *Microwave*, *Micro-ondes*, *Mikrowelle*, *Microondas*, *Magnetron*…): on the kitchen worktop. **Running**, its inside is lit, the dish turns on its plate and the display counts down; on **standby** (the few watts its clock draws), the display shows the time (24 h, or 12 h where the language counts that way); *done* and *off*, the door shut and the inside dark. Its cycles allow 2-minute pauses (`cycle_gap`), for a defrost or the door opened to stir
- **Network switch** (`kind: network_switch`, found from the name: *Network switch*, *Switch réseau*, *PoE switch*, *Netzwerk-Switch*, *Netgear GS308*…; not a bare *switch*): an eight-port switch in the server corner, with its patch cables. **On** from 1 W, as a small one draws 2 to 5 W: its power LED is lit and its links blink. The LEDs are a decoration: the state of each port is in [Switch Card](https://github.com/juju35/ha-switch-card)
- **TV & media** (`kind: tv`: a TV, a TV box, a game console, a soundbar or a projector on a plug, found from the name: *TV*, *Télé*, *Téléviseur*, *Fernseher*, *Televisor*, *Home cinéma*, *Soundbar*, *Barre de son*, *Vidéoprojecteur*, *Beamer*, *Apple TV*, *Freebox Player*, *PlayStation*, *Xbox*, *Console de jeux*…): on a low TV stand in the living room, a box and a console beside its foot. It is **on** (orange) or not, with no cycles and never *done*: turned off, it goes back to *standby* (above `standby`; a small red LED lit, the screen black) or *off* (nothing lit). **On**, its screen shows a picture whose sky and light change slowly, and its bluish glow lights the wall around it — the whole room by night. The big reading says *On for 1 h 20*, and a chip **how long it stayed on today** (its stretches on since midnight); the tiles: today's energy, today's cost and the peak. Its stretches on allow 2-minute pauses (`cycle_gap`), for a box restarting or an input changing
- **Rice cooker** (`kind: rice_cooker`, found from the name: *Rice cooker*, *Cuiseur à riz*, *Reiskocher*, *Arrocera*, *Rijstkoker*, *Рисоварка*…, and the multicookers: *Multicooker*, *Multicuiseur*, *Cookeo*, *Instant Pot*, *Slow cooker*, *Mijoteuse*, *Pressure cooker*, *Мультиварка*…): on the kitchen worktop, a **classic rice cooker** (`model: rice`, the default: a white drum under its domed lid, its *Cook* and *Warm* lights) or a **multicooker** (`model: multicooker`, also found from the name: a steel pot with its pressure valve and its display; its subtitle says *Multicooker*). Its two phases come from its power: **cooking** at or above `cook_power` (150 W by default; a soak at low power at the start counts as cooking), then **keeping warm** once the power stays below it for 2 minutes after at least 5 minutes of cooking — the short pulses of its keep-warm heater do not cook again. The big reading says *Cooking for 22 min*, then *Keeping warm for 50 min*; a chip says *Cooked in 32 min · ready at 7:20 PM* while it keeps warm. Cooking, steam puffs from the vent and the *Cook* light glows red (the multicooker's display counts the time since it started, *0:22*); keeping warm, a wisp of steam rises and the *Warm* light glows amber (the display shows *L* and the time kept warm, *L0:50*; *OFF* on standby). Under the 24-hour curve, a ribbon shows each cycle of the day: orange while it cooked, green while it kept warm. Its cycles allow 10-minute pauses (`cycle_gap`), between the pulses of its keep-warm heater
- **Bread maker** (`kind: bread_maker`, found from the name: *Bread maker*, *Machine à pain*, *Brotbackautomat*, *Panificadora*, *Macchina del pane*, *Broodbakmachine*, *Хлебопечка*…, but not a toaster): on the kitchen worktop, its loaf seen through the window of its lid. Its phases come from its power: **kneading & rising** (its motor kneads at 50–150 W, its element warms the dough in short pulses as it rises: pale dough swells in the window), then **baking** once its power holds at or above `bake_power` (300 W by default) for 3 minutes (the element bakes at 400–700 W: a golden loaf glows warm and steam leaves the vent), with how long each has lasted (*Kneading & rising for 48 min*, *Baking for 12 min*). Once its power stays under `bake_power` for 5 minutes after baking (off, or keeping the loaf warm), it is **done** (*Done 8 min ago*, the golden loaf in a dark window). Its cycles allow 20-minute pauses (`cycle_gap`), as the dough rises almost without power
- **Oven** (`kind: oven`, found from the name: *Oven*, *Four*, *Backofen*, *Horno*, *Forno*, *Piekarnik*, *Духовка*, *Φούρνος*…, and the cookers: *Cuisinière*, *Herd*, *Range cooker*…; not a microwave oven, a toaster oven, a *mini four* nor a cooker hood; typically a CT clamp on its circuit, which sees its power and energy only): built into a kitchen column (`model: built_in`, the default) or a **freestanding cooker** on its feet, its hob on top (`model: freestanding`, also found from the name). Its elements draw their full power or nothing — its thermostat —, its fan and light a few tens of watts, so its phases come from the shape of its power: **preheating**, its first stretch at full power (half its cycle's peak, 400 W at least) until the thermostat's first cut — 4 minutes at least, else there was no preheat; **baking**, the thermostat's cycles; **keeping warm** once it has baked 20 minutes and its elements heat less than 15 % of the last 20 minutes, **baking** again once they heat a quarter of them or more. Its cycle lasts while its elements heat (400 W at least, whatever `threshold`): its lamp alone (the door opened) is no cycle, and once it is switched off its cooling fan no longer keeps it running — it is *Done*. The status pill and the big reading say *Preheating for 6 min*, *Baking for 59 min*, *Keeping warm for 48 min*; a chip says *Preheated in 11 min*; its display shows the phase's time (*End* once done, the time on standby). In its window, the grill element under the roof and the round element around the fan glow red while they draw and turn grey when the thermostat cuts them — the drawing follows the clamp —, the fan turns while it runs and the window glows amber while it keeps warm. Under the 24-hour curve, a ribbon shows each cycle of the day: red while it preheated, orange while it baked, green while it kept warm. Its cycles allow 10-minute pauses (`cycle_gap`), across its thermostat's cuts. These are estimates: the clamp cannot tell the set temperature, the door opened or a grill programme — a long grill at full power reads as one long preheat
- **Induction cooktop** (`kind: cooktop`, found from the name: *Cooktop*, *Hob*, *Induction hob*, *Plaque induction*, *Plaque de cuisson*, *Table de cuisson*, *Kochfeld*, *Placa de inducción*, *Piano cottura*, *Kookplaat*, *Płyta indukcyjna*, *Варочная панель*…, not a cooker hood, an induction charger nor an induction lamp; typically a CT clamp on its circuit): flush on the worktop, black glass with its 1 to 4 ringed zones (`zones`, 4 by default; 1 for a single induction plate) and a hood above. The clamp sees only the **total** power, never which zone draws it, so what is drawn is what is certain: its **level** 1–9 is the power's share of `max_power` (its rated power, 7400 W — 32 A — by default), lit on the touch strip's 9 segments; **one zone** glows while it cooks, brighter at a higher level, a **second** only when the power is more than one zone can draw (3700 W, boost included), a third above twice that, and so on — never more than certain, never more than `zones`. **Boost**: above 3000 W while a single zone is certain (3000–3700 W), a *P* on that zone and on the strip and *Boost* in the status pill (*Boost for 3 min*); above 3700 W two zones are certain and no boost is told, as two zones at a high level draw that much too; a cooktop rated 3700 W or less (`max_power`) is never told in boost, as two of its zones may draw 3000 W. Otherwise *Cooking for 16 min*. Two pans on low may light one zone only: their total is all the card knows
- **E-bike or e-scooter** (`kind: ebike`, found from the name — not an exercise bike (*Vélo d'appartement*, *Home trainer*): *E-bike*, *Vélo électrique*, *VAE*, *Pedelec*, *Bicicleta eléctrica*, *Elektrische fiets*, *Rower elektryczny*, *Trottinette*, *E-Scooter*, *E-Roller*, *Patinete*, *Monopattino*, *Hulajnoga*…; its charger too — *Chargeur vélo*, *E-bike charger* —, on a smart plug): in the garage, its charger on the floor plugged into the wall socket, an e-bike (`model: bike`, the default: its battery on the down tube) or an e-scooter (`model: scooter`, its battery on the stem; also found from the name). **Charging** (orange), the battery's bars fill one after the other under a bolt and the charger's light blinks; **charged** (green) once the charge ends, the battery full and green; then *standby* while the charger alone draws its few watts, or *off*. The big reading says *Charging for 2 h 10*, then *Charged 12 min ago*; the first tile is **this charge**'s energy (*last charge* after it), and the chip says when the last charge ended. A battery's charge ends in a long trickle at low power: under the 10 W `threshold` for less than 5 minutes (`cycle_gap`) it is still charging, and a charger that draws more than 10 W on its own once charged needs a higher `threshold`
- **Christmas tree** (`kind: tree`, found from the name: *Christmas tree*, *Sapin de Noël*, *Weihnachtsbaum*…; a tree or its string of lights on a smart plug): drawn in the living room with presents at its feet. It is **lit** (orange) or *off*, with no cycles: lit at or above `threshold` — **3 W** by default for a tree, as a string of LEDs draws a few watts. When lit, its bulbs glow in their colours and twinkle one after the other and its star shines. The big reading says *Lit for 1 h 40*. The tiles: **lit today** (how long it stayed lit since midnight), today's energy and today's cost. Under the curve, **the season's calendar** (`season`, `MM-DD/MM-DD`, from Advent to Epiphany by default: `12-01/01-06`): one square per day, more orange the longer the tree stayed lit (the recorder's hourly statistics of its power sensor; today from the history), today ringed, Christmas Day dotted, the days to come pale. Above it, the season's energy and its cost (at today's price). Outside the season, the calendar is hidden
- **Water heater** (`kind: water_heater`, found from the name: *Water heater*, *Immersion heater*, *Chauffe-eau*, *Cumulus*, *Ballon thermodynamique*, *Boiler*, *Warmwasserspeicher*, *Untertischspeicher*, *Termo eléctrico*…, but not a heating, gas, oil, wood or pellet boiler, a boiler room, a pool or aquarium heater, a pump, a coffee machine's or a tea boiler, a kettle, a hot water dispenser or tap; an electric water heater on a smart plug or a meter): on the laundry's wall, a **vertical** tank (`model: vertical`, the default) or a **horizontal** one on wall brackets (`model: horizontal`, also found from the name). It is **heating** (orange) above `threshold`, then **at temperature** (green) once its thermostat cuts it off; it never shows as *done*. Heating, its element glows in its window, the tank warms from the bottom up, heat rises and its indicator blinks. The chips: today's heat-ups, the average heat-up (full ones only: not top-ups under 10 minutes, nor those cut short), and the thermostat's cut-off — when it is due (that average's length) while it heats, else when the last heat-up ended (not when the plug was switched off). A heat-up cut by the end of the off-peak hours (the contactor's doing) leaves it **Off-peak ended** (grey), not *at temperature*: the tank may be lukewarm. **Off-peak hours** (`off_peak`: `"22:00-06:00"`, a list of windows in YAML, or an on/off entity such as a `binary_sensor` or a `schedule`, on meaning off-peak): drawn as bands on the 24-hour curve. With them, an alert (red) **Didn't heat during off-peak hours** when no heat-up happened for more than 36 hours, through the last two off-peak windows (a tripped breaker, a failed off-peak contactor) — the card reads 72 hours of history for it, so that each window counted is wholly covered. A tank with no hot water drawn may rightly skip a night (it is still hot), so one missed night is not told: the alert comes the morning after the second one. `no_heat_alert: false` turns it off. A window during which the plug's switch was off (its history), or mostly spent unavailable (the plug unreachable: no data), does not count — but a plug an automation switches on for the off-peak hours only, off now, still gets the alert. With `no_heat_alert: false`, the card reads 24 hours of history only. The missed window turns red on the curve, a red badge blinks by the tank, frost shows and its dial reads cold; it clears with the next heat-up. Without `off_peak`, no such alert
- **Fan** (`kind: fan`, found from the name: *Fan*, *Ventilateur*, *Ventilo*, *Ventilator*, *Ventilador*, *Wentylator*, *Вентилятор*, *Ανεμιστήρας*…; or a portable air conditioner: *Clim mobile*, *Climatiseur*, *Air conditioner*, *Portable AC*, *Klimagerät*, *Aire acondicionado portátil*, *Condizionatore portatile*, *Mobiele airco*, *Кондиционер*, *Κλιματιστικό*… — but a fan heater or a *Heizlüfter* stays a radiator, a heat pump (*Pompe à chaleur*, *PAC*) is not one, and a PC's or a server's fan stays with the PC or the rack): in the living room, a **pedestal fan** (`model: fan`, the default) or a **portable air conditioner** (`model: ac`, also found from the name), its exhaust hose out through the window. It is switched on and off rather than run in cycles: **on** (orange) above `threshold`, *off* below — never *done*. The big reading says *On for 40 min*; a chip, how long it stayed **on today**; the tiles: today's energy, today's cost and the peak. On, the fan's blades turn — at three speeds, from its power against the day's peak (its speed lit on its base) — with lines of breeze; the air conditioner blows cold air and snowflakes from its louvre. Off, both stand still. Its cycles allow 2-minute pauses (`cycle_gap`), as you change its speed
- **Dehumidifier** (`kind: dehumidifier`, found from the name: *Dehumidifier*, *Déshumidificateur*, *Luftentfeuchter*, *Deshumidificador*, *Deumidificatore*, *Luchtontvochtiger*, *Osuszacz*, *Avfuktare*, *Осушитель*, *Αφυγραντήρας*… — all 22 languages; a *humidifier* is not one): on the laundry floor, a box with its grille on top, a display and its water tank below with a window on the level. It is **drying** (orange) while its compressor runs — at or above `threshold`, **40 W** by default for a dehumidifier, as its fan alone (the room dry, or a defrost) draws a few tens of watts; a small Peltier dehumidifier that draws less needs `threshold: 10` —, its cycles allowing 5-minute pauses for a defrost (`cycle_gap`). Its humidistat stops and starts it all day, so it never shows as *done*: between two runs it is *compressor off*, or **target reached** (green) when the room's humidity is within 5 points of its target. Drying, air rises from the grille, drops fall into the tank and its level creeps up. The tiles: the **duty cycle** over the last 24 hours, today's energy and cost. With a **`humidity`** sensor (the room's humidity), the humidity and its target are the big reading (*63 % → 55 %*, `target_humidity`, 55 % by default) and show on its display, and an alert (red) **Tank full?** tells when, after drying in the last 24 hours, it has not dried for more than 10 minutes — on standby or drawing nothing, its plug on — while the room is more than 5 points above its target (*Not drying at 71 % — tank full?*): the tank is drawn full and its lamp blinks red. No alert without a `humidity` sensor, nor while the plug is switched off
- **Your own picture** (`image: /local/my-appliance.png`): shown only without the illustrated header (`illustration: false`) — beside the big reading, whole and standing on its bottom edge, on the full card; in place of the round icon on the mini card (a rounded square in the state's tint). The 90 px banner always keeps its drawn appliance: with it, the picture shows nowhere
- `animations: false` stops the illustration (also when the system asks for reduced motion)

The appliance's kind decides its illustration and its room; it is found from the name (in any of the card's languages: *Air fryer*, *Bouilloire*, *Waschmaschine*, *Lave-vaisselle*, *Gaming PC*, *Baie homelab*, *Frigo*, *Gefriertruhe*, *Radiateur*…), else set with `kind`:

| `kind` | Appliance | Room |
|---|---|---|
| `airfryer` | Air fryer | Kitchen |
| `microwave` | Microwave | Kitchen |
| `rice_cooker` | Rice cooker (classic rice cooker, multicooker) | Kitchen |
| `oven` | Oven (built-in, freestanding cooker) | Kitchen |
| `cooktop` | Induction cooktop | Kitchen |
| `bread_maker` | Bread maker | Kitchen |
| `kettle` | Kettle | Kitchen |
| `toaster` | Toaster | Kitchen |
| `coffee` | Coffee maker (espresso or filter) | Kitchen |
| `fridge` | Fridge (single door, fridge-freezer, American, French door, wine cooler) | Kitchen |
| `freezer` | Freezer (upright with drawers, chest) | Kitchen |
| `beer` | Beer tap (PerfectDraft…) | Kitchen |
| `dishwasher` | Dishwasher | Kitchen |
| `washer` | Washing machine | Laundry |
| `dryer` | Tumble dryer | Laundry |
| `ebike` | E-bike or e-scooter on charge (bike, scooter) | Garage |
| `tools` | Tool battery charger | Garage |
| `charger` | Phone charger | Desk |
| `homelab` | Homelab rack | Server corner |
| `network_switch` | Network switch | Server corner |
| `laptop` | Laptop | Desk |
| `monitor` | Computer screens | Desk |
| `pc` | Desktop PC | Desk |
| `piano` | Digital piano | Living room |
| `tv` | TV & media (TV, box, console, soundbar, projector) | Living room |
| `fan` | Fan (pedestal fan, portable air conditioner) | Living room |
| `radiator` | Radiator (column, oil-filled, towel rail) | Living room |
| `multiplug` | Power strip | Living room |
| `outbuilding` | Outbuilding (garden shed, workshop, annex, pool house) | Garden |
| `tree` | Christmas tree | Living room |
| `water_heater` | Water heater (vertical, horizontal) | Laundry |
| `dehumidifier` | Dehumidifier | Laundry |
| `plug` | Smart plug (any other appliance) | Wall |

| Garden shed | Workshop | Studio | Pool house |
|---|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-outbuilding.gif" alt="Garden shed" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-outbuilding-workshop.gif" alt="Workshop" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-outbuilding-studio.gif" alt="Studio" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-outbuilding-pool.gif" alt="Pool house" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-outbuilding-dark.gif" alt="Garden shed, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-outbuilding-workshop-dark.gif" alt="Workshop, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-outbuilding-studio-dark.gif" alt="Studio, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-outbuilding-pool-dark.gif" alt="Pool house, dark" width="400"> |

### Power device mini

`custom:power-device-mini-card` — The appliance on the same 90 px illustrated banner (two lines with `illustration: false`): the state and the live power as the status pill after the name (*Cooling · 96 W*, *Door open · 110 W*, *Heating · 980 W*…), then a fridge's, a freezer's or a radiator's temperature (and its target) or a dehumidifier's humidity (and its target), how long it has run or since it finished, and today's energy as chips. The **zoom** button (top right) opens the full card in place, a click anywhere else folds it back (`zoom: false` removes the button). With a `switch`, the banner keeps the name and the status pill and the readings move to two lines under it — the figure and the state's line, then today's energy — with the plug's on / off button at their right, like the other mini cards (`show_controls: false` removes the button and puts the chips back on the banner). With `illustration: false`, your own picture (`image`) shows at the right of the row, before the on / off button, in a rounded square in the state's tint, the round icon staying at the left; with the banner, it is not shown (the banner always keeps its drawing).

### Power device overview

`custom:power-device-overview-card` — The appliances of `entities`, else those on the smart plugs of `area`, else of the whole home, one tile each (a power meter with no switch is added in `entities`).

- **On a tile**: the appliance drawn in its state, its power (or its state when it draws nothing), its share of the total as a bar, and its plug's button; a tap on the rest unfolds the **full card** under its row, folded back by its cross, a second tap or a click elsewhere; a long press opens its dialog
- **In order**: what draws the most first, or the order of `entities` when it is given
- **Illustrated header**: the appliance that draws the most in its room (an alert comes first), how many are running, their total power and energy today, and a button that turns them all off, in two taps; `illustration: false` for the plain header
- **Never by mistake**: a fridge and a freezer have no button on their tile, and neither they, a homelab, a network switch nor an appliance with `always_on: true` are turned off with the others. `power_button_mode: confirm` asks before switching one of them, or all of them
- **A single appliance** gets a header of its own, with its button, rather than a list of one

| Overview | Unfolded | A single appliance |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-overview-room.png" alt="The appliances of a living room" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-overview-open.png" alt="The TV unfolded" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-overview-single.png" alt="The only appliance of a room" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-overview-room-dark.png" alt="The appliances of a living room, dark theme" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-overview-open-dark.png" alt="The TV unfolded, dark theme" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-overview-single-dark.png" alt="The only appliance of a room, dark theme" width="400"> |

| `illustration: false` | A single appliance, `illustration: false` |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-overview-plain.png" alt="The overview without its picture" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-overview-single-plain.png" alt="A single appliance without its picture" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-overview-plain-dark.png" alt="The overview without its picture, dark theme" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-overview-single-plain-dark.png" alt="A single appliance without its picture, dark theme" width="400"> |

| Confirmation (`power_button_mode: confirm`) |
|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-overview-confirm.png" alt="The question before a TV is turned off" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-overview-confirm-dark.png" alt="The question before a TV is turned off, dark theme" width="400"> |

## Supported integrations

Any integration giving a **power sensor** (a `sensor` with the `power` device class, in W or kW) works; the plug's switch and its energy sensor are found on the same device. Among them:

| Integration | Plugs and meters |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/images/shelly.png" alt="" width="16"> [Shelly](https://www.home-assistant.io/integrations/shelly/) (built in) | Shelly Plug S, Plus Plug S, Plug US, 1PM, Pro 1PM, EM, Pro 3EM |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/images/tplink.png" alt="" width="16"> [TP-Link Smart Home](https://www.home-assistant.io/integrations/tplink/) (built in) | Tapo P110, P115, Kasa KP115, HS110 |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/images/zha.png" alt="" width="16"> [Zigbee Home Automation](https://www.home-assistant.io/integrations/zha/) (built in) | Zigbee plugs with metering (Nous A1Z, Ikea Inspelning, Aqara, Tuya…) |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/images/zigbee2mqtt.png" alt="" width="16"> [Zigbee2MQTT](https://www.zigbee2mqtt.io/guide/usage/integrations/home_assistant.html) (MQTT) | The same Zigbee plugs |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/images/matter.png" alt="" width="16"> [Matter](https://www.home-assistant.io/integrations/matter/) (built in) | Matter plugs with energy measurement |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/images/tuya.png" alt="" width="16"> [Tuya](https://www.home-assistant.io/integrations/tuya/) (built in) and <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/images/localtuya.png" alt="" width="16"> [Local Tuya](https://github.com/rospogrigio/localtuya) (Marketplace) | Tuya and Smart Life plugs with power |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/images/meross_lan.png" alt="" width="16"> [Meross](https://github.com/krahabb/meross_lan) (Marketplace), <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/images/sonoff.png" alt="" width="16"> [Sonoff](https://github.com/AlexxIT/SonoffLAN) (Marketplace), <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/images/tasmota.png" alt="" width="16"> [Tasmota](https://www.home-assistant.io/integrations/tasmota/) (built in), <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/images/esphome.png" alt="" width="16"> [ESPHome](https://www.home-assistant.io/integrations/esphome/) (built in) | Their plugs and meters |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/images/home_assistant.png" alt="" width="16"> [Template](https://www.home-assistant.io/integrations/template/) and <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/images/home_assistant.png" alt="" width="16"> [Integration](https://www.home-assistant.io/integrations/integration/) (built in) | A power sensor of your own (a CT clamp, a calculated power) |

When the card picks the wrong switch or energy sensor, set it with `switch` / `energy`, and open an issue with the plug's entities so that the discovery learns it.

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-power-device-card&category=plugin)

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-power-device-card` — Type: **Dashboard**
3. Open **Power Device Card** and click **Install**
4. Clear your browser cache and refresh

The Marketplace registers the dashboard resource for you: `/local/community/ha-power-device-card/ha-power-device-card.js`.

### Manual

1. Download `ha-power-device-card.js` and the `ha-power-device-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-power-device-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → Resources** → Add resource:
   - URL: `/local/ha-power-device-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

Every option is in the visual editor. In YAML:

```yaml
type: custom:power-device-card
entity: sensor.air_fryer_power

# A washing machine on a plug, with the price of the kWh
type: custom:power-device-card
entity: sensor.washing_machine_power
price: 0.2516

# A PC: running above 30 W, on standby above 2 W, the price from a sensor
type: custom:power-device-card
entity: sensor.gaming_pc_power
threshold: 30
standby: 2
price_entity: sensor.electricity_price

# Your own picture beside the big reading (classic header: the banner keeps its drawing)
type: custom:power-device-card
entity: sensor.espresso_power
kind: coffee
illustration: false
image: /local/espresso.png

# A fridge-freezer with its two thermometers and a door sensor
type: custom:power-device-card
entity: sensor.fridge_power
kind: fridge
model: combi
temperature: sensor.fridge_temperature
freezer_temperature: sensor.freezer_temperature
door: binary_sensor.fridge_door

# A wine cooler kept for serving: too warm above 14 °C (18 °C by default)
type: custom:power-device-card
entity: sensor.wine_cooler_power
kind: fridge
model: wine
temperature: sensor.wine_cooler_temperature
max_temp: 14

# A radiator with its pilot wire (as in ha-heating-card) and a window sensor
type: custom:power-device-card
entity: sensor.office_radiator_power
kind: radiator
climate: select.office_radiator_pilot_wire
window: binary_sensor.office_window

# An electric water heater on a Zigbee plug, heated in the off-peak hours
type: custom:power-device-card
entity: sensor.water_heater_power
kind: water_heater
model: horizontal
off_peak: "22:30-06:30"
price: 0.2068

# A freestanding cooker on the CT clamp of its circuit (e.g. a Shelly Pro 3EM): its power and energy only
type: custom:power-device-card
entity: sensor.oven_power
kind: oven
model: freestanding

# An induction cooktop with three zones, rated 7.2 kW, on its own clamp
type: custom:power-device-card
entity: sensor.cooktop_power
kind: cooktop
zones: 3
max_power: 7200

# A TV on a plug, with an auto-off timer (see "Auto-off timer" below)
type: custom:power-device-card
entity: switch.living_room_tv
timer: timer.tv_auto_off
timer_presets: [30, 60, 90]

# On a phone dashboard
type: custom:power-device-mini-card
entity: sensor.kettle_power

# The appliances of the living room
type: custom:power-device-overview-card
area: living_room

# The appliances of a list, in its order
type: custom:power-device-overview-card
title: Kitchen
entities:
  - sensor.oven_power
  - entity: sensor.old_fridge_power
    name: Spare fridge
    kind: fridge
    model: american
  - entity: sensor.router_power
    always_on: true
```

| Option | Type | Default | Description |
|---|---|---|---|
| `entity` | string | the first smart plug found | The appliance's power sensor, or the switch of its smart plug |
| `title` | string | the device's name | Card title |
| `show_title` | boolean | `true` | Show the title |
| `navigation_path` | string | | A tap on the header opens this dashboard path |
| `kind` | string | `auto` | The appliance (see the table above); `auto` finds it from the name |
| `model` | string | `auto` | Both: a fridge's, a freezer's, a coffee maker's, a radiator's, a water heater's, a rice cooker's, an oven's, a fan's, an e-bike's or an outbuilding's look — `single`, `combi`, `american`, `multi_door`, `wine`; `drawers`, `chest`; `espresso`, `filter`; `column`, `oil`, `towel`; `vertical`, `horizontal`; `rice`, `multicooker`; `built_in`, `freestanding`; `fan`, `ac`; `bike`, `scooter`; `shed`, `workshop`, `studio`, `pool_house`; `auto` finds it from the name |
| `image` | string | | Both: your own picture of the appliance (`/local/…`, a URL), shown only without the illustrated header (`illustration: false`) — beside the big reading on the full card, at the right of the row on the mini card (the round icon kept); it never replaces the banner's drawing. Full card: `auto` shows the drawn appliance there, large, as in a tile unfolded on the overview |
| `switch` | string | the plug's | The switch that turns the appliance on and off |
| `timer` | entity | | Both: a `timer` entity — its countdown around the power button, set from the card (see [Auto-off timer](#auto-off-timer)) |
| `timer_presets` | list | `[15, 30, 60, 120]` | YAML: the timer popup's presets, in minutes (up to 6) |
| `energy` | string | the device's | An energy sensor; a daily one (*today*, *jour*, *heute*…) gives today's energy, else it is worked out from the power (see `energy_daily`) |
| `energy_daily` | boolean | — (from the sensor's name) | Both, and an item of the overview's `entities`: whether the energy sensor is already today's total. `true`: it is, whatever its name — its 0 stays 0 kWh, and while it has no value, today's energy is worked out from the power's history and marked as estimated (≈), with the cost and the totals it counts in. `false`: it is not, today's energy is always worked out from the power |
| `threshold` | number | `10` (`1` for a network switch, `3` for a tree, `40` for a dehumidifier) | Watts at or above which the appliance runs (a tree is lit, a dehumidifier dries) |
| `standby` | number | `1` | Watts at or above which it is on standby (below `threshold`) |
| `cycle_gap` | number | by kind | YAML: minutes under the threshold that do not end a cycle |
| `price` | number or string | | The price of a kWh, for today's cost (a decimal comma is fine: `"0,1684"`) |
| `price_entity` | entity | | Both: a sensor (or an `input_number`) with the current price of a kWh, in place of `price`; its changes during the day price each part of the day's energy |
| `quiet_hours` | string | | Both: an outbuilding's alert when it draws power during these hours, `HH:MM-HH:MM` (across midnight: `23:00-06:00`) |
| `off_peak` | string or list | | Both: a water heater's off-peak hours — `HH:MM-HH:MM` (`22h30-6h30` and `22.30-06.30` too; across midnight: `22:00-06:00`), several as a YAML list (`["22:30-06:30", "12:30-14:00"]`) or separated by commas, or an on/off entity (`binary_sensor`, `input_boolean`, `schedule`; on meaning off-peak): bands on the 24-hour curve (overlapping windows merged), and a *Didn't heat during off-peak hours* alert when it did not heat during them. An entity and hours in the same list both count. `24:00` is allowed as an end only. Hours that do not parse are told on the card |
| `no_heat_alert` | boolean | `true` | Both: a water heater's *Didn't heat during off-peak hours* alert, with `off_peak` (after two off-peak windows in a row, over 36 hours, with no heat-up); `false` turns it off |
| `cook_power` | number | `150` | Both: a rice cooker's watts at or above which it cooks; below them (2 minutes, after 5 minutes of cooking), it keeps warm |
| `humidity` | entity | | Both: a dehumidifier's room humidity sensor, shown big with its target; with it, the *Tank full?* alert |
| `target_humidity` | number | `55` | Both: a dehumidifier's target humidity (%); not drying for more than 10 minutes while the room is more than 5 points above it raises the *Tank full?* alert (with `humidity`) |
| `always_on` | boolean | `false` | Both: an outbuilding where something always draws power: nothing drawn for 5 minutes is a power cut |
| `season` | string | `12-01/01-06` | YAML: a Christmas tree's season, `MM-DD/MM-DD` (across the new year when the end comes first), drawn as its calendar |
| `temperature` | string | | Both: a fridge's, a freezer's or a radiator's room temperature sensor, shown big; an alert above `max_temp` (below `min_temp` for a radiator) |
| `freezer_temperature` | string | | Both: a fridge-freezer's second sensor, for its freezer (an alert above −12 °C) |
| `max_temp` | number | `8` (fridge), `18` (wine cooler), `-12` (freezer) | Both: the temperature above which a too-warm alert shows |
| `alert_when_off` | boolean | `true` | Both: a fridge or a freezer whose plug is switched off is a *no power* alert; `false` shows it plainly *Off* (grey, door shut, no frost) with no alert while the plug is off — switched on, it is watched as usual (no power after 3 hours without a compressor cycle, too warm, running non-stop) ([#39](https://github.com/juju35/ha-power-device-card/issues/39)) |
| `door` | string | | Both: a door sensor (`binary_sensor`): an alert while the door stays open |
| `climate` | string | | Both: a radiator's thermostat (`climate`) or pilot wire (`select`): the room's temperature, its target and its order |
| `window` | string | | Both: a window sensor (`binary_sensor`): an alert while the radiator heats with the window open, or while an outbuilding's window stays open |
| `min_temp` | number | | Both: the temperature below which a radiator shows a too-cold alert, or an outbuilding a frost risk (3 by default) |
| `long_run` | number | `120` | YAML: minutes a fridge's compressor may run without a pause before a *running non-stop* alert |
| `brew_time` | number | `10` | YAML: minutes a filter coffee maker brews before it keeps warm |
| `bake_power` | number | `300` | Both: watts at or above which a bread maker's power holds for 3 minutes while it bakes; below, it kneads and the dough rises |
| `zones` | number | `4` | Both: a cooktop's zones, as drawn — `1` to `4`; never more of them glow |
| `max_power` | number | `7400` | Both: a cooktop's rated power (W), for its level 1–9 (the power's share of it) |
| `auto_off` | number or `false` | `40` | YAML: minutes after which a filter coffee maker turns itself off (`false`: not shown) |
| `illustration` | boolean | `true` | Both: the illustrated header (`false`: the classic header) |
| `illustration_theme` | string | `auto` | Both: `auto` (follows the Home Assistant theme: night with a dark theme, day with a light theme), `day` or `night` |
| `active_color` | string | orange | Both: the colour of a running appliance (header icon, status pill, 24-hour curve, halo of the illustration) in place of orange; the phase ribbons under the curve (cooking, keep warm…) and the Christmas tree's season calendar keep their own colours — a Home Assistant colour name (`green`, `light-blue`, `teal`…), a CSS colour (`#2e9d5a`, `rgb(46, 157, 90)`, `var(--my-color)`) or `[r, g, b]`; picked in the visual editor |
| `show_graph` | boolean | `true` | The 24-hour curve |
| `animations` | boolean | `true` | Steam, drums, fans and LEDs. `false` stops everything that moves in this card, its transitions too |
| `show_controls` | boolean | `true` | The plug's switch |
| `power_button_mode` | string | `immediate` | Both, and the overview: what the power button does — `immediate` (switches at once), `confirm` (asks first, in a popup at the top of the card; Cancel, Escape or a tap elsewhere sends nothing, and the question goes when the connection to Home Assistant is lost) or `inform` (switches at once, then says so for 5 seconds once Home Assistant took the command). On the overview, `confirm` also asks before turning everything off, in place of the second tap; an item of `entities` can have its own |
| `power_max_age` | number / string | — (no limit) | Both, and the overview: seconds (or `HH:MM:SS`) past which a power reading no longer tells the appliance runs. An older reading at or above `threshold` makes it **Unknown**, with how long ago it was read, and is left out of the totals; a lower one still counts, a plug that stays at 0 W sending nothing new — but for a radiator or a water heater, whose thermostat may have started again since: **Unknown** too. The age is that of `last_reported` when the dashboard has it, else of `last_updated`, which only moves when the value changes: leave it unset for a sensor that reports on change only |
| `zoom` | boolean | `true` | Mini card: the zoom button |
| `language` | string | Home Assistant's | Advanced: one of the [languages](#translations) |

The options of the overview (`both` above is the full card and the mini card; an item of `entities` takes any option of the full card, which its unfolded card then has too):

| Option | Type | Default | Description |
|---|---|---|---|
| `area` | string | the whole home | The room whose smart plugs are shown |
| `entities` | list | the smart plugs found | The appliances shown, by their power sensor or their switch. An item is an entity id, or an object with `entity` and its options: `name`, `kind`, `model`, `hidden: true` (kept in the list, not shown), `always_on: true` (never turned off with the others), `threshold`, `price`, `energy_daily`… |
| `exclude` | list | | Appliances left out of the ones found (YAML only) |
| `title` | string | the room's name | Card title |
| `sort` | string | `power`, or `config` with `entities` | `power` (what draws the most first), `config` (the order of the list), `name` or `state` (what is running first). The tiles keep their places for a minute after they moved or the card was touched, and while one is unfolded: never under a finger about to tap again. |
| `columns` | number | `2` | Tiles in a row, 1 to 4; one on a very narrow card |
| `fold` | boolean / `auto` | — | Folds the card on its header, with the button of the mini cards: `true` folded, `false` unfolded, `auto` unfolded when an appliance is running, or something is wrong. A single device then has the header of a list. Not set, nothing folds. **YAML only** |
| `illustration`, `illustration_theme`, `animations`, `power_button_mode`, `power_max_age`, `language` | | | As above |

### Auto-off timer

The card counts the timer down and drives it (`timer.start`, `timer.change`, `timer.pause`, `timer.cancel`); turning the device off when it ends is done by Home Assistant, so that it happens even with no dashboard open:

1. Create a timer: **Settings → Devices & services → Helpers → Create helper → Timer** (e.g. `timer.tv_auto_off`, *Restore* on so a restart does not lose it).
2. Import the blueprint and create an automation from it — the timer, the switch to turn off, and optionally: start the timer when the device is turned on (with its duration), cancel it when the device is turned off.

   [![Open your Home Assistant instance and show the blueprint import dialog with a specific blueprint pre-filled.](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fjuju35%2Fha-power-device-card%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fpower_device_auto_off.yaml)

3. Set `timer: timer.tv_auto_off` on the card (or pick it in the visual editor).

Without the blueprint, the same automation in YAML:

```yaml
triggers:
  - trigger: event
    event_type: timer.finished
    event_data:
      entity_id: timer.tv_auto_off
actions:
  - action: homeassistant.turn_off
    target:
      entity_id: switch.living_room_tv
```

## Screenshots

| Running (air fryer) | Done (washing machine) | Running (PC) |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-airfryer.png" alt="Air fryer running" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-washer.png" alt="Washing machine done" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-pc.png" alt="PC running" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-airfryer-dark.png" alt="Air fryer running, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-washer-dark.png" alt="Washing machine done, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-pc-dark.png" alt="PC running, dark" width="400"> |

| Plug on (kettle) | Standby (screens) | Offline |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-kettle.png" alt="Kettle, plug on" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-monitor.png" alt="Screens on standby" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-offline.png" alt="Offline" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-kettle-dark.png" alt="Kettle, plug on, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-monitor-dark.png" alt="Screens on standby, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-offline-dark.png" alt="Offline, dark" width="400"> |

| By night | Without the curve (`show_graph: false`) | Your own picture (`image`, `illustration: false`) |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-pc-night.png" alt="By night" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-compact.png" alt="Without the curve" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-image.png" alt="Your own picture" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-pc-night-dark.png" alt="By night, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-compact-dark.png" alt="Without the curve, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-image-dark.png" alt="Your own picture, dark" width="400"> |

| Auto-off timer | Timer popup | Confirmation (`power_button_mode: confirm`) |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-timer.png" alt="Auto-off timer" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-timer-popup.png" alt="Timer popup" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-confirm.png" alt="Confirmation" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-timer-dark.png" alt="Auto-off timer, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-timer-popup-dark.png" alt="Timer popup, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-confirm-dark.png" alt="Confirmation, dark" width="400"> |

| Fridge, cooling | Fridge-freezer, compressor off | American fridge | French door, door open |
|---|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-fridge.png" alt="Fridge cooling" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-fridge-combi.png" alt="Fridge-freezer, compressor off" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-fridge-american.png" alt="American fridge" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-fridge-door.png" alt="French door fridge, door open" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-fridge-dark.png" alt="Fridge cooling, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-fridge-combi-dark.png" alt="Fridge-freezer, compressor off, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-fridge-american-dark.png" alt="American fridge, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-fridge-door-dark.png" alt="French door fridge, door open, dark" width="400"> |

| Wine cooler, cooling |
|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-fridge-wine.png" alt="Wine cooler cooling" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-fridge-wine-dark.png" alt="Wine cooler cooling, dark" width="400"> |

| Chest freezer | Upright freezer | Filter coffee, brewing | Filter coffee, keeping warm |
|---|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-freezer-chest.png" alt="Chest freezer" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-freezer-drawers.png" alt="Upright freezer" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-coffee-filter.png" alt="Filter coffee maker brewing" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-coffee-filter-warm.png" alt="Filter coffee maker keeping warm" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-freezer-chest-dark.png" alt="Chest freezer, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-freezer-drawers-dark.png" alt="Upright freezer, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-coffee-filter-dark.png" alt="Filter coffee maker brewing, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-coffee-filter-warm-dark.png" alt="Filter coffee maker keeping warm, dark" width="400"> |

| Radiator, heating | Oil-filled, at temperature | Towel rail | Pilot wire, eco | Window open |
|---|---|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-radiator.png" alt="Radiator heating" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-radiator-oil.png" alt="Oil-filled radiator at temperature" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-radiator-towel.png" alt="Towel rail heating" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-radiator-climate.png" alt="Radiator on its pilot wire, eco" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-radiator-window.png" alt="Radiator, window open" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-radiator-dark.png" alt="Radiator heating, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-radiator-oil-dark.png" alt="Oil-filled radiator at temperature, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-radiator-towel-dark.png" alt="Towel rail heating, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-radiator-climate-dark.png" alt="Radiator on its pilot wire, eco, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-radiator-window-dark.png" alt="Radiator, window open, dark" width="400"> |

| Garden shed, in use | Workshop, in use | Studio, window open | Pool house, in use | Shed, door open | Workshop, frost risk |
|---|---|---|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-outbuilding.png" alt="Garden shed, in use" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-outbuilding-workshop.png" alt="Workshop, in use" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-outbuilding-studio.png" alt="Studio, window open" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-outbuilding-pool.png" alt="Pool house, in use" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-outbuilding-door.png" alt="Shed, door open" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-outbuilding-frost.png" alt="Workshop, frost risk" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-outbuilding-dark.png" alt="Garden shed, in use, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-outbuilding-workshop-dark.png" alt="Workshop, in use, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-outbuilding-studio-dark.png" alt="Studio, window open, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-outbuilding-pool-dark.png" alt="Pool house, in use, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-outbuilding-door-dark.png" alt="Shed, door open, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-outbuilding-frost-dark.png" alt="Workshop, frost risk, dark" width="400"> |

| Microwave, heating |
|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-microwave.png" alt="Microwave heating" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-microwave-dark.png" alt="Microwave heating, dark" width="400"> |

| Network switch |
|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-network-switch.png" alt="Network switch" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-network-switch-dark.png" alt="Network switch, dark" width="400"> |

| TV, on in the evening | TV, on standby |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-tv.png" alt="TV on" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-tv-standby.png" alt="TV on standby" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-tv-dark.png" alt="TV on, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-tv-standby-dark.png" alt="TV on standby, dark" width="400"> |
| Rice cooker, cooking | Rice cooker, keeping warm | Multicooker, keeping warm |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-rice-cooker.png" alt="Rice cooker cooking" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-rice-cooker-warm.png" alt="Rice cooker keeping warm, its cycles on the ribbon under the curve" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-multicooker-warm.png" alt="Multicooker keeping warm" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-rice-cooker-dark.png" alt="Rice cooker cooking, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-rice-cooker-warm-dark.png" alt="Rice cooker keeping warm, its cycles on the ribbon under the curve, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-multicooker-warm-dark.png" alt="Multicooker keeping warm, dark" width="400"> |
| E-bike, charging | E-scooter, charged |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-ebike.png" alt="E-bike charging" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-ebike-scooter.png" alt="E-scooter charged" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-ebike-dark.png" alt="E-bike charging, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-ebike-scooter-dark.png" alt="E-scooter charged, dark" width="400"> |

| Water heater, heating in the off-peak hours | Horizontal water heater, didn't heat during off-peak hours |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-water-heater.png" alt="Water heater heating" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-water-heater-alert.png" alt="Horizontal water heater, didn't heat during off-peak hours" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-water-heater-dark.png" alt="Water heater heating, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-water-heater-alert-dark.png" alt="Horizontal water heater, didn't heat during off-peak hours, dark" width="400"> |

| Bread maker, baking | Bread maker, kneading & rising |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-bread-maker.png" alt="Bread maker baking" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-bread-maker-rising.png" alt="Bread maker kneading and rising" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-bread-maker-dark.png" alt="Bread maker baking, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-bread-maker-rising-dark.png" alt="Bread maker kneading and rising, dark" width="400"> |

| Oven, baking (preheated, then its thermostat's cycles) | Freestanding cooker, keeping warm |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-oven.png" alt="Oven baking, its phases on the ribbon under the curve" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-oven-warm.png" alt="Freestanding cooker keeping warm" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-oven-dark.png" alt="Oven baking, its phases on the ribbon under the curve, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-oven-warm-dark.png" alt="Freestanding cooker keeping warm, dark" width="400"> |

| Induction cooktop, two zones certain | Induction cooktop, boost on one zone |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-cooktop.png" alt="Induction cooktop cooking on two zones" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-cooktop-boost.png" alt="Induction cooktop in boost" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-cooktop-dark.png" alt="Induction cooktop cooking on two zones, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-cooktop-boost-dark.png" alt="Induction cooktop in boost, dark" width="400"> |
| Fan, on | Portable air conditioner, on |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-fan.png" alt="Fan, on" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-fan-ac.png" alt="Portable air conditioner, on" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-fan-dark.png" alt="Fan, on, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-fan-ac-dark.png" alt="Portable air conditioner, on, dark" width="400"> |
| Dehumidifier, drying | Dehumidifier, tank full? |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-dehumidifier.png" alt="Dehumidifier drying" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-dehumidifier-full.png" alt="Dehumidifier, tank full?" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-dehumidifier-dark.png" alt="Dehumidifier drying, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-dehumidifier-full-dark.png" alt="Dehumidifier, tank full?, dark" width="400"> |

| Christmas tree, lit, its season |
|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-tree.png" alt="Christmas tree, lit, its season" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-tree-dark.png" alt="Christmas tree, lit, its season, dark" width="400"> |

**Animations**: while the appliance runs, the air fryer steams, the microwave's dish turns in its lit inside while the display counts down, a charging e-bike's battery bars fill one after the other, a TV's picture changes and its glow lights the wall, steam puffs from a cooking rice cooker's vent while its *Cook* light blinks (from the multicooker's valve), a wisp rises while it keeps warm, the bread maker's dough rises in its window, then its loaf bakes in a warm glow as steam leaves the vent, an oven's fan turns behind its elements glowing red while they draw (its window amber while it keeps warm), a cooktop's lit zones glow and heat rises from them, the washing machine's drum turns, the PC's fans spin and the rack's LEDs blink; frost twinkles by a cooling fridge, wine cooler or freezer, an open fridge door's light and alert halo blink, coffee drips into the filter coffee maker's jug, then its plate glows while it keeps warm, a heating radiator's columns glow and heat rises from it, a lit Christmas tree's bulbs twinkle, a heating water heater's element glows and heat rises from it, one that did not heat blinks its alert, a fan's blades turn (faster at a higher speed) and its breeze blows, cold air and snowflakes blow from a portable air conditioneralert, air rises from a drying dehumidifier and drops fall into its tank, one whose tank is full blinks its lamp (still with `animations: false`, or when the system asks for reduced motion).

| Air fryer | Washing machine | Desktop PC | Homelab rack |
|---|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-airfryer.gif" alt="Air fryer animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-washer.gif" alt="Washing machine animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-pc.gif" alt="PC animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-homelab.gif" alt="Rack animation" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-airfryer-dark.gif" alt="Air fryer animation, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-washer-dark.gif" alt="Washing machine animation, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-pc-dark.gif" alt="PC animation, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-homelab-dark.gif" alt="Rack animation, dark" width="400"> |

| Fridge, cooling | Fridge, door open | Wine cooler, cooling | Chest freezer, cooling |
|---|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-fridge.gif" alt="Fridge animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-fridge-door.gif" alt="Fridge door open animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-fridge-wine.gif" alt="Wine cooler animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-freezer-chest.gif" alt="Chest freezer animation" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-fridge-dark.gif" alt="Fridge animation, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-fridge-door-dark.gif" alt="Fridge door open animation, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-fridge-wine-dark.gif" alt="Wine cooler animation, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-freezer-chest-dark.gif" alt="Chest freezer animation, dark" width="400"> |

| Filter coffee, brewing | Filter coffee, keeping warm |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-coffee-filter.gif" alt="Filter coffee brewing animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-coffee-filter-warm.gif" alt="Filter coffee keeping warm animation" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-coffee-filter-dark.gif" alt="Filter coffee brewing animation, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-coffee-filter-warm-dark.gif" alt="Filter coffee keeping warm animation, dark" width="400"> |

| Radiator, heating | Towel rail, heating | Pilot wire, eco |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-radiator.gif" alt="Radiator animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-radiator-towel.gif" alt="Towel rail animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-radiator-climate.gif" alt="Radiator on its pilot wire animation" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-radiator-dark.gif" alt="Radiator animation, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-radiator-towel-dark.gif" alt="Towel rail animation, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-radiator-climate-dark.gif" alt="Radiator on its pilot wire animation, dark" width="400"> |

| Microwave, heating |
|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-microwave.gif" alt="Microwave animation" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-microwave-dark.gif" alt="Microwave animation, dark" width="400"> |

| Network switch, on |
|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-network-switch.gif" alt="Network switch animation" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-network-switch-dark.gif" alt="Network switch animation, dark" width="400"> |

| TV, on |
|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-tv.gif" alt="TV animation" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-tv-dark.gif" alt="TV animation, dark" width="400"> |
| Rice cooker, cooking | Rice cooker, keeping warm | Multicooker, cooking |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-rice-cooker.gif" alt="Rice cooker cooking animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-rice-cooker-warm.gif" alt="Rice cooker keeping warm animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-multicooker.gif" alt="Multicooker cooking animation" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-rice-cooker-dark.gif" alt="Rice cooker cooking animation, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-rice-cooker-warm-dark.gif" alt="Rice cooker keeping warm animation, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-multicooker-dark.gif" alt="Multicooker cooking animation, dark" width="400"> |
| E-bike, charging |
|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-ebike.gif" alt="E-bike charging animation" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-ebike-dark.gif" alt="E-bike charging animation, dark" width="400"> |

| Water heater, heating | Water heater, didn't heat |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-water-heater.gif" alt="Water heater animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-water-heater-alert.gif" alt="Water heater alert animation" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-water-heater-dark.gif" alt="Water heater animation, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-water-heater-alert-dark.gif" alt="Water heater alert animation, dark" width="400"> |

| Bread maker, baking | Bread maker, kneading & rising |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-bread-maker.gif" alt="Bread maker baking animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-bread-maker-rising.gif" alt="Bread maker kneading and rising animation" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-bread-maker-dark.gif" alt="Bread maker baking animation, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-bread-maker-rising-dark.gif" alt="Bread maker kneading and rising animation, dark" width="400"> |

| Oven, baking | Freestanding cooker, keeping warm |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-oven.gif" alt="Oven baking animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-oven-warm.gif" alt="Freestanding cooker keeping warm animation" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-oven-dark.gif" alt="Oven baking animation, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-oven-warm-dark.gif" alt="Freestanding cooker keeping warm animation, dark" width="400"> |

| Induction cooktop, cooking | Induction cooktop, boost |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-cooktop.gif" alt="Induction cooktop animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-cooktop-boost.gif" alt="Induction cooktop boost animation" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-cooktop-dark.gif" alt="Induction cooktop animation, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-cooktop-boost-dark.gif" alt="Induction cooktop boost animation, dark" width="400"> |
| Fan, on | Portable air conditioner, on |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-fan.gif" alt="Fan animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-fan-ac.gif" alt="Portable air conditioner animation" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-fan-dark.gif" alt="Fan animation, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-fan-ac-dark.gif" alt="Portable air conditioner animation, dark" width="400"> |
| Dehumidifier, drying | Dehumidifier, tank full? |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-dehumidifier.gif" alt="Dehumidifier animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-dehumidifier-full.gif" alt="Dehumidifier tank full animation" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-dehumidifier-dark.gif" alt="Dehumidifier animation, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-dehumidifier-full-dark.gif" alt="Dehumidifier tank full animation, dark" width="400"> |

| Christmas tree, lit |
|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-tree.gif" alt="Christmas tree animation" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-tree-dark.gif" alt="Christmas tree animation, dark" width="400"> |

### Power device mini

| Running | Done | Power button | Zoomed in |
|---|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-airfryer.png" alt="Mini, running" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-washer.png" alt="Mini, done" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-microwave-power.png" alt="Mini, power button" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-zoom.png" alt="Mini, zoomed in" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-airfryer-dark.png" alt="Mini, running, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-washer-dark.png" alt="Mini, done, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-microwave-power-dark.png" alt="Mini, power button, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-zoom-dark.png" alt="Mini, zoomed in, dark" width="400"> |

| Fridge, door open | Chest freezer | Filter coffee, brewing | Radiator, pilot wire |
|---|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-fridge-door.png" alt="Mini, fridge door open" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-freezer-chest.png" alt="Mini, chest freezer" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-coffee-filter.png" alt="Mini, filter coffee brewing" width="320">  <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-radiator-climate.png" alt="Mini, radiator on its pilot wire" width="320"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-fridge-door-dark.png" alt="Mini, fridge door open, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-freezer-chest-dark.png" alt="Mini, chest freezer, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-coffee-filter-dark.png" alt="Mini, filter coffee brewing, dark" width="320">  <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-radiator-climate-dark.png" alt="Mini, radiator on its pilot wire, dark" width="320"> |

| Outbuilding (a clamp on its circuit) | Christmas tree | Water heater, didn't heat | Rice cooker, keeping warm |
|---|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-outbuilding.png" alt="Mini, outbuilding" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-tree.png" alt="Mini, Christmas tree" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-water-heater-alert.png" alt="Mini, water heater, didn't heat" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-rice-cooker-warm.png" alt="Mini, rice cooker keeping warm" width="320"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-outbuilding-dark.png" alt="Mini, outbuilding, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-tree-dark.png" alt="Mini, Christmas tree, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-water-heater-alert-dark.png" alt="Mini, water heater, didn't heat, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-rice-cooker-warm-dark.png" alt="Mini, rice cooker keeping warm, dark" width="320"> |
| Outbuilding (a clamp on its circuit) | Christmas tree | Water heater, didn't heat | Wine cooler |
|---|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-outbuilding.png" alt="Mini, outbuilding" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-tree.png" alt="Mini, Christmas tree" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-water-heater-alert.png" alt="Mini, water heater, didn't heat" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-fridge-wine.png" alt="Mini, wine cooler" width="320"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-outbuilding-dark.png" alt="Mini, outbuilding, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-tree-dark.png" alt="Mini, Christmas tree, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-water-heater-alert-dark.png" alt="Mini, water heater, didn't heat, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-fridge-wine-dark.png" alt="Mini, wine cooler, dark" width="320"> |
| Outbuilding (a clamp on its circuit) | Christmas tree | Water heater, didn't heat | Dehumidifier, tank full? |
|---|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-outbuilding.png" alt="Mini, outbuilding" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-tree.png" alt="Mini, Christmas tree" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-water-heater-alert.png" alt="Mini, water heater, didn't heat" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-dehumidifier-full.png" alt="Mini, dehumidifier, tank full?" width="320"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-outbuilding-dark.png" alt="Mini, outbuilding, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-tree-dark.png" alt="Mini, Christmas tree, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-water-heater-alert-dark.png" alt="Mini, water heater, didn't heat, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-dehumidifier-full-dark.png" alt="Mini, dehumidifier, tank full?, dark" width="320"> |

| Oven, preheating | Induction cooktop, boost | Your own picture (`image`, `illustration: false`) |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-oven.png" alt="Mini, oven preheating" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-cooktop-boost.png" alt="Mini, induction cooktop in boost" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-image.png" alt="Mini, your own picture" width="320"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-oven-dark.png" alt="Mini, oven preheating, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-cooktop-boost-dark.png" alt="Mini, induction cooktop in boost, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-power-device-card/main/screenshots/pd-mini-image-dark.png" alt="Mini, your own picture, dark" width="320"> |

## How it works

- **Appliance**: `entity`, else the first power sensor of a device that also has a switch (a smart plug), else the first power sensor of the home
- **On its device**: the power sensor (when `entity` is the switch), the switch (when `entity` is the sensor) and an energy sensor, a daily one first; diagnostic entities (a plug's own temperature) are left out
- **Off-peak hours** (a water heater with `off_peak`): its hours, and an on/off entity's history (fetched again every 5 minutes), both counted when given together; with the alert on, over the last 72 hours with the power and the plug's switch history (24 hours without it). The alert looks at the off-peak windows that closed since the last heat-up and that the power history covers whole (one begun before the history may have heated unseen), not those mostly spent with the switch off or unavailable
- **Rice cooker's phases**: from the power history of each cycle — cooking from its start, keeping warm from the first time the power stays below `cook_power` for 2 minutes once it has drawn at least that for 5 minutes in all; nothing after that point cooks again
- **Oven's phases**: from the power history of each cycle — full power at or above half the cycle's peak (400 W at least); preheating from its start until the thermostat's first cut after its first stretch at full power (4 minutes of it at least, else none), baking from there, keeping warm from the last cut still preceded by baking once its elements have heated less than 15 % of a 20-minute window, after 20 minutes of baking at the soonest, baking again once they heat 25 % of it or more; a cycle over before its first cut baked (no preheat); a break in the history is no thermostat's cut
- **Cooktop's estimate**: from its live power alone — level = ⌈power ÷ `max_power` × 9⌉ (1 to 9), zones lit = ⌈power ÷ 3700 W⌉ (at least 1, at most `zones`), boost when that is a single zone above 3000 W on a cooktop rated above 3700 W. These constants are fixed: a zone's maximum (boost included) on common 7.4 kW induction hobs, and the power no single zone reaches without its boost
- **Unavailable stretches**: the power sensor unavailable or unknown counts no energy and no cycle, and its last reading is not carried across
- **Season** (a Christmas tree): the power sensor's hourly mean statistics from the recorder (`recorder/statistics_during_period`) since the season's first day, fetched again every 30 minutes; an hour counts as lit by the share of the brightest hour's mean it reached
- **History**: the last 24 hours of the power sensor from Home Assistant's recorder (`history/history_during_period`), fetched again every 5 minutes, closed by the live reading (the reading taken before the 24 hours carried to their start); the durations move on by the minute, *24 h+* for one already running before the 24 hours
- **Energy**: the power held until its next report, summed (a plug reports on change); today's from midnight in Home Assistant's browser time
- **Actions**: `turn_on` / `turn_off` on the plug's switch (never on a sensor); nothing else

## Development

```bash
npm install
npm run build        # stamps the version of package.json into dist/ha-power-device-card.js
npm run check        # builds and checks the bundle (run in CI)
npm test             # unit tests
npm run screenshots  # renders the cards with mock appliances into screenshots/ (and the GIFs, needs ffmpeg)
```

The source is split into ES modules under `src/power-device-card/` (entry `src/power-device-card/index.js`), `src/shared/` (entry `src/shared/index.js`); `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built files to the release, which is where the Marketplace installs them from.

### Releasing

1. Bump `version` in `package.json`
2. Add a `## <version>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-power-device-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog section as notes, and attaches `ha-power-device-card.js` and its translation files

## Translations

The card auto-detects the language from your Home Assistant settings. Currently supported:

| Language | Code |
|---|---|
| English | `en` |
| Français | `fr` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-power-device-card/blob/main/LICENSE)
