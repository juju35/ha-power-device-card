# Changelog

## 1.22.0 - 2027-01-02

### Features
- **`energy_daily`** on the card, the mini card and each appliance of the overview: `true` says the energy sensor is already today's total, whatever its name. Its 0 stays 0 kWh, and while it has no value, today's energy is worked out from the power and marked as estimated (≈), with its cost and the overview's total. `false` says it is not. Not set, it is told from the sensor's name as before (#86).

## 1.21.0 - 2027-01-01

### Features
- **Radiators**: *At temperature* is said only when the thermostat says so (`hvac_action: idle`) or the room is within a degree of its target. Otherwise a radiator that draws nothing is *At rest*, in grey, and *Off* when its plug is off (#86).
- **`power_max_age`**: for a radiator or a water heater, an old reading below the threshold is *Unknown* too, as its thermostat may have started heating again since (#86).

## 1.20.2 - 2027-01-01

### Fixes
- **`power_button_mode: confirm`**: the question goes when the connection to Home Assistant is lost, and nothing is sent. Once it is back, the button is to be pressed again (#86).

## 1.20.1 - 2027-01-01

### Fixes
- **`animations: false`** stops everything that moves in the card: its transitions too, and what still moved outside the illustrated header. Its states and its buttons stay.

## 1.20.0 - 2027-01-01

### Features
- **Overview**: `power_button_mode` works there too. `confirm` asks before a tile's button, on the tile, and before turning everything off; `inform` tells what was sent. For the whole overview, or for one appliance in `entities`. Two taps still turn everything off without it (#86).
- **`power_max_age`** on the card, the mini card and the overview: a power reading older than this no longer tells the appliance runs, it is *Unknown* with the time since the last reading. No limit by default (#86).

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.19.0 - 2026-12-30

### Features
- **`power_button_mode`**: what the power button of the card and of the mini card does. `confirm` asks before switching, in a popup at the top of the card, so that a stray tap on a wall tablet does not cut the fridge; `inform` switches at once and says so for 5 seconds. `immediate`, the default, changes nothing. Also in the visual editor.

### Performance
- **Mini card**: an update of another device of the house no longer writes to it (the detail button's label and icon were set again each time).

## 1.18.1 - 2026-12-29

### Fixes
- **Overview in a room of House Card** (`fold`): a single device has the same header as several, with its state, its name and the fold button, instead of a header of its own beside the others. Nothing changes without `fold`.

## 1.18.0 - 2026-12-29

### Features
- **Overview**: a tile unfolds with its appliance drawn large beside the power, in the state it is in. On the full card without its illustrated header (`illustration: false`), `image: auto` does the same.
- **`fold`**: the overview folds on its header, with the button of the mini cards. `auto` unfolds it when an appliance is running. House Card (1.12.0 or later) uses it for the open rooms; nothing changes without it.
- The picture of a plug can be chosen from House Card (1.12.0 or later), among all the appliances and their models.

## 1.17.0 - 2026-12-29

### Features
- **Network switch** (`kind: network_switch`): an eight-port switch with its patch cables, its links blinking while it is on. Found from the name (*Network switch*, *Switch réseau*, *PoE switch*, *Netgear GS308*…), on from 1 W, and never turned off with the other appliances of the overview card.

### Fixes
- **Overview**: the button of a plug is round, outlined and its icon in its middle, as in the other overviews; on a phone it is beside the bar.

## 1.16.1 - 2026-12-29

### Fixes
- A smart plug that does not measure its power (IKEA TRÅDFRI…) was said to be offline: it is on or off, by its switch, in the three cards.

## 1.16.0 - 2026-12-29

### Features
- **Power Device Overview** (`custom:power-device-overview-card`): the appliances on the smart plugs of a room (`area`), of a list (`entities`) or of the whole home, one illustrated tile each: what each one draws, its share of the total and its plug's button. A tap on the rest of the tile unfolds the full card under its row.
- What draws the most comes first, or the order of the list. The header is illustrated like the other cards' (`illustration: false` for the plain one), with how many appliances are running, their total power and their energy today, and a button that turns them all off in two taps — never a fridge, a freezer, a homelab or an appliance with `always_on: true`.
- A room with a **single appliance** gets that appliance's own header, with its button, rather than a list of one.
- Its visual editor lists the appliances: drag them in the order you want, tap a picture to choose another appliance or model, hide one with its eye.
- The page never jumps: a card unfolds under the row of its tile, and the tiles keep their places for a minute after they moved or the card was touched.

## 1.15.1 - 2026-12-27

### Fixes
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.

## 1.15.0 - 2026-12-19

### Features
- **`active_color`**: the colour of a running appliance in place of orange — the header icon, the status pill, the 24-hour curve and the illustration's halo (the phase ribbons and the tree's season calendar keep their colours) — so that the card matches other cards (for example green for *running*). A Home Assistant colour name (`green`, `light-blue`…), a CSS colour or `[r, g, b]`, picked in the visual editor of both cards (#69).

## 1.14.0 - 2026-12-19

### Features
- Mini card without the banner (`illustration: false`): your own picture (`image`) now shows at the right of the row, before the on / off button, and the round icon stays at the left, like the full card's picture beside its reading (#67). The banner still always keeps its drawing.

## 1.13.2 - 2026-12-15

### Fixes
- **Your own picture on the mini card** (`image`, #65): with `illustration: false`, the compact mini card shows it again, in place of the round icon — a rounded square in the state's tint, the picture whole and standing on its bottom edge, dimmed when the appliance is off. Like the full card, the picture shows only without the illustrated header: the 90 px banner keeps its drawn appliance. Without `image`, the icon is unchanged. The visual editor's help says where the picture shows, in every language.

## 1.13.1 - 2026-12-14

### Fixes
- **Names**: a Greek kitchen appliance (*Ψυγείο κουζίνας*, a kitchen fridge) is no longer taken for an oven — only an electric or a freestanding *κουζίνα* is a cooker —, and an induction charger or lamp no longer for a cooktop. Found now: the Nordic compounds (*Indbygningsovn*, *Inbyggnadsugn*), the freestanding cookers in every language of the card (*Cocina independiente*, *Fogão*, *Aragaz*, *Готварска печка*, *Шпорет*…) and a second oven (*Four 2*); not a NAS's bays (*Four bay NAS*), an egg cooker, nor a cooker hood in any of the cooktop's languages. *Orange* no longer reads as a freestanding *range*.
- **Oven**: keeping warm only after 20 minutes of baking and when its elements heat less than 15 % of the last 20 minutes (a low oven was taken as keeping warm), baking again once they heat a quarter of them. Its cycle lasts while its elements heat (400 W at least): its lamp alone is no cycle, and its cooling fan once it is switched off no longer keeps it baking — it is done. A break in the history is no thermostat's cut; a cycle over before its first cut baked, it was not all preheat.
- **Oven**: its phases are kept between redraws and computed in one pass, no longer a hundred milliseconds on every update with a clamp reporting every few seconds.
- **Cooktop**: `zones: 1` for a single induction plate (1 to 4, out of range back to 4); no boost told on a cooktop rated 3700 W or less, where two zones may draw that much.
- The 24-hour curve of an oven or a rice cooker keeps its ribbon's row with no cycle in the 24 hours (the card no longer changes height), and a phase that ends now stays inside the curve.

## 1.13.0 - 2026-12-14

### Features
- **Oven** (`kind: oven`, #61): for an oven on the CT clamp of its circuit, which sees its power and energy only. Its phases come from the shape of its power, like the rice cooker's: **preheating** (its first stretch at full power until the thermostat's first cut, 4 minutes at least), **baking** (the thermostat's cycles), then **keeping warm** once it has baked 20 minutes and its elements heat less than a quarter of the last 20 minutes. The pill and the big reading say the phase and how long it has lasted, a chip *Preheated in 11 min*, its display the phase's time; under the 24-hour curve, a ribbon shows each cycle's phases in red, orange and green. Its window shows the grill element and the round element glowing red while they draw and grey when the thermostat cuts them, the fan turning, an amber glow while it keeps warm. Built into a kitchen column (`model: built_in`, the default) or a freestanding cooker with its hob on top (`model: freestanding`). Its cycles go on across the thermostat's cuts under 10 minutes. Found from the name in the card's languages (*Oven*, *Four*, *Backofen*, *Horno*, *Cuisinière*…), not a microwave oven, a toaster oven nor a mini oven.
- **Induction cooktop** (`kind: cooktop`, #61): its level 1–9 from its power against `max_power` (7400 W by default) on the touch strip, one zone glowing while it cooks and another only when the power is more than one zone can draw (3700 W) — never more zones than certain, nor than `zones` (2, 3 or 4, as drawn; 4 by default) —, and **Boost** above 3000 W on a single zone (*P* on the zone, *Boost* in the pill). A hood above it as decor. Found from the name (*Cooktop*, *Hob*, *Plaque induction*, *Kochfeld*, *Placa de inducción*…), not a cooker hood.
- The phases of the 24-hour curve are a ribbon under it, one solid segment per phase (preheating red, cooking orange, keeping warm green; a short phase stays visible), in place of the pale bands behind the curve, which a dense curve hid. The rice cooker's and the multicooker's cooking and keeping-warm bands become this ribbon too. The curve of any other kind is unchanged.
- The visual editor offers both kinds, the oven's models, and the cooktop's `zones` and `max_power`; every language of the card has their words.

### Fixes
- The visual editor's help for *Model* read garbled in every language (*a rice cookerheater*); it now lists every appliance with a model.

## 1.12.0 - 2026-12-13

### Features
- The illustrated header's status pill carries the live power (*Heating · 980 W*), on the full and the mini card, whatever the main reading — a fridge's or a radiator's temperature, a dehumidifier's humidity, an alert (#59). When the pill folds to its dot (a long title, a narrow card), the power stays beside the dot. The mini no longer repeats the power under its header.

## 1.11.2 - 2026-12-13

### Fixes
- The power button's icon of a card placed under another one no longer jumps down by a pixel and back at random (#57). On each redraw a card keeps its height for two frames, and it kept it rounded to the whole pixel: a card 248.7 px high was held at 249 px, pushing the cards under it down by a fraction of a pixel, enough for their icons to snap a pixel lower until it was released. It now keeps its exact height. No visible change otherwise.

## 1.11.1 - 2026-12-13

### Fixes
- A fridge, freezer or wine cooler drawing its standby power (its electronics, e.g. 1.1 W) is no longer shown as a power cut when it has not cooled for hours, as a wine cooler in a cool cellar; only nothing drawn at all is (#54).

## 1.11.0 - 2026-12-12

### Features
- **Mini card, same layout as the other mini cards**: with a plug (`switch`), the banner keeps the badge, the name and the status pill, and a body under it shows the readings on two lines — the figure (power, temperature or humidity) with the state's line, then today's energy — with the plug's on / off button (40 px) at their right, like the climate-air and smart-appliance mini cards. The button no longer sits in the middle of the banner. Without a switch, or with `show_controls: false`, the banner stays alone with its chips.
- **Option `show_power` removed**: the power button is always on the mini card when it has a switch (`show_controls: false` removes it). An old `show_power` in a configuration is ignored; the visual editor no longer offers it.

## 1.10.3 - 2026-12-12

### Fixes
- **Translations loaded on demand**: once its language file is in, every card and editor configured so far is redrawn, attached to the page or not. Cards built before being shown (masonry view, a cached view, a cold start of the iOS app) used to stay in English. A language file that fails to load is fetched again after 1, 2, 4, 8 then 16 s, and the language picked in Home Assistant is fetched at start alongside the page's. The visual editor builds its form again with the translated labels.
- **Your own picture** (`image`): no longer drawn in the illustrated header. The 90 px banner always keeps its drawn appliance; the picture now shows beside the big reading, whole and standing on its bottom edge (dimmed when the appliance is off), and only without the banner (`illustration: false`) — never on the compact mini card (its expanded view without the banner shows it). Existing configurations keep working: the option is still accepted, it is simply not shown while the banner is on. The visual editor's help says so in every language.
- Design consistency with the other cards: no filled button any more. The plug's power button (also the mini card's `show_power` button) and the timer popup's buttons (presets, −/+, pause, resume, cancel) have a see-through face with a 1 px outline at 18 % of the text colour and a light accent tint on hover, at the same size; on, the power button's outline and icon take the state's colour (on the banner, the small power button keeps the frosted face of the zoom button beside it, with the same outline). The three tiles under the curve have the 10 px corner radius of the other tiles (12 px before).

## 1.10.2 - 2026-12-12

### Fixes
- A plug switched on with nothing drawn no longer looks like a switched-off one. It said *Off* in grey, and the power button, tinted in the state's grey, hardly differed from its off look: you could not tell whether the plug was on. It now says **Plug on** (pill and big reading, in every language of the card), in green, with the power button lit green and the generic plug's ring green on the banner; a switched-off plug still says *Off* in grey. Full card and mini card.

## 1.10.1 - 2026-12-10

### Fixes
- Status pill: placed again whenever the card's width changes, even by a fraction of a pixel. The width was rounded, so a card crossing a CSS breakpoint by a quarter of a pixel (the dot alone at 226 px, its label at 226.25 px) kept the old placement, the title cut beside the label.
- Status pill: a title cut by less than a pixel no longer keeps the pill on the title row with the title ending in « … » (*Multicook…* + *Keeping warm*). The title's and the label's whole widths are now measured from their text (fractional), not from the whole-pixel scroll and client widths, which missed a cut under one pixel; the pill then goes under the subtitle (or shows its dot alone when its label is still cut there).
## 1.10.0 - 2026-12-10

### Features
- **Mini card**: new option `show_power` (`false` by default, in the visual editor) — the plug's on / off button also on the folded card, a 36 px round button after the title (on the banner's wall, or at the right of the two-line layout with `illustration: false`); tinted in the state's colour while the plug is on. Its click turns the plug on or off without opening `navigation_path` or folding the card; `show_controls: false` still removes it.

## 1.9.0 - 2026-12-10

### Features
- New **rice cooker** kind (`kind: rice_cooker`, found from the name: *Rice cooker*, *Cuiseur à riz*, *Reiskocher*, *Arrocera*, *Rijstkoker*, *Рисоварка*… in every language of the card, and the multicookers: *Multicooker*, *Multicuiseur*, *Cookeo*, *Instant Pot*, *Slow cooker*, *Mijoteuse*, *Pressure cooker*…): drawn on the kitchen worktop, a classic rice cooker by default (white drum, domed lid, *Cook* / *Warm* lights) or a multicooker (`model: multicooker`, also found from the name: a steel pot with its pressure valve and its display; its subtitle says *Multicooker*). Its phases come from its power: **cooking** at or above the new option `cook_power` (150 W by default; a soak at low power counts as cooking), then **keeping warm** once the power stays below it for 2 minutes after at least 5 minutes of cooking — the pulses of its keep-warm heater do not cook again. *Cooking for 22 min*, then *Keeping warm for 50 min* and a chip *Cooked in 32 min · ready at 7:20 PM*; steam and the red *Cook* light while it cooks, a wisp of steam and the amber *Warm* light while it keeps warm; the multicooker's display counts the time since it started, then *L* and the time kept warm (*OFF* on standby). On the 24-hour curve, the day's cycles are banded orange while cooking and green while keeping warm. Its cycles allow 10-minute pauses, between its keep-warm pulses; icon `mdi:rice`; `cook_power` in the visual editor (#47).
- New **TV & media** kind (`kind: tv`, found from the name: *TV*, *Télé*, *Téléviseur*, *Fernseher*, *Televisor*, *Home cinéma*, *Soundbar*, *Barre de son*, *Vidéoprojecteur*, *Beamer*, *Apple TV*, *Freebox Player*, *PlayStation*, *Xbox*, *Console de jeux*… in every language of the card — not computer screens, a gaming PC, a media server, a controller's charger, a record player or a bare console — a console table): a TV on a low TV stand in the living room, a box and a console beside its foot. On (orange), its screen shows a picture whose sky and light change slowly and its bluish glow lights the wall — the whole room by night; on standby, the screen black and a small red LED lit; off, nothing lit. No cycles and never *done*: turned off, it goes back to standby or off. The big reading says *On for 1 h 20*, a chip how long it stayed on today; tiles: today's energy, today's cost and the peak. Its stretches on allow 2-minute pauses (a box restarting, an input changing).
- New **bread maker** kind (`kind: bread_maker`, found from the name: *Bread maker*, *Machine à pain*, *Brotbackautomat*, *Panificadora*, *Macchina del pane*, *Broodbakmachine*, *Хлебопечка*… in every language of the card — not a toaster): drawn on the kitchen worktop, its loaf seen through the window of its lid. Its phases come from its power: **kneading & rising** (pale dough swells in the lit window), then **baking** once its power holds at or above the new option `bake_power` (300 W by default, in the visual editor) for 3 minutes (a golden loaf glows warm, steam leaves the vent), each with how long it has lasted (*Baking for 12 min*); **done** once its power stays under `bake_power` for 5 minutes after baking (off, or keeping the loaf warm), the golden loaf in a dark window. Its cycles allow 20-minute pauses, as the dough rises almost without power; icon `mdi:bread-slice-outline`.
- New fridge model **`model: wine`**, a wine cooler, found from the name in every language (*Wine cooler*, *Wine cellar*, *Cave à vin*, *Weinkühlschrank*, *Weinklimaschrank*, *Vinoteca*, *Cantinetta*, *Wijnklimaatkast*, *Chłodziarka do wina*, *Vinkyl*, *Винный шкаф*, *Borhűtő*, *Vinotéka*, *Ψυγείο κρασιών*…; a bare cellar — *Cave*, *Cantina*, *Weinkeller* — stays a plug): a dark cabinet with a tinted glass door, bottles lying on wooden shelves in a soft light, its temperature on the display, frost while the compressor runs, the glass door drawn open on the door alert. Subtitle *Wine cooler*, icon `mdi:glass-wine`; **too warm above 18 °C** by default (`max_temp` still sets it).
- New **`kind: fan`**, found from the name (*Fan*, *Ventilateur*, *Ventilo*, *Ventilator*, *Ventilador*, *Wentylator*, *Вентилятор*, *Ανεμιστήρας*…, or *Clim mobile*, *Climatiseur*, *Air conditioner*, *Portable AC*, *Klimagerät*, *Condizionatore portatile*, *Mobiele airco*, *Кондиционер*… — all 22 languages; a fan heater or a *Heizlüfter* stays a radiator, a heat pump is not one, a PC's or a server's fan stays with the PC or the rack), drawn in the **living room** as a **pedestal fan** (`model: fan`) or a **portable air conditioner** (`model: ac`, its exhaust hose out through the window, also found from the name). Switched on and off rather than run in cycles: **On** / *On for 40 min*, never *done*, a chip with how long it stayed **on today**; on, the fan's blades turn at three speeds (its power against the day's peak) with lines of breeze, the air conditioner blows cold air and snowflakes. `cycle_gap` 2 min; icons `mdi:fan` / `mdi:air-conditioner`.
- New **`kind: dehumidifier`**, found from the name (*Dehumidifier*, *Déshumidificateur*, *Luftentfeuchter*, *Deshumidificador*, *Deumidificatore*, *Luchtontvochtiger*, *Osuszacz*, *Avfuktare*, *Осушитель*, *Αφυγραντήρας*… — all 22 languages; a humidifier is not one), drawn on the **laundry** floor: **drying** while its compressor runs (air rises from the grille, drops fall into the tank, its level creeps up), *compressor off* or **target reached** between two runs — never *done*; `threshold` defaults to **40 W** (its fan alone is not drying), `cycle_gap` to **5 min** (a defrost); duty cycle as the first tile. New options **`humidity`** (the room's humidity, shown big with its target: *63 % → 55 %*) and **`target_humidity`** (55 % by default), in the visual editor: with them, a red **Tank full?** alert when, after drying in the last 24 hours, it has not dried for more than 10 minutes while the room is more than 5 points above its target (*Not drying at 71 % — tank full?*), the tank drawn full, its lamp blinking red. Icon `mdi:air-humidifier`; labels translated in every language of the card.
- New **`kind: ebike`**, an e-bike or an e-scooter on charge, found from the name in every language of the card (*E-bike*, *Vélo électrique*, *VAE*, *Pedelec*, *Trottinette*, *E-Scooter*, *E-Roller*, *Patinete*, *Monopattino*, *Hulajnoga*…) — its charger too (*Chargeur vélo*, *E-bike charger*), while *Chargeur téléphone* stays a phone charger and an exercise bike is none. Drawn in the **garage**, its charger on the floor plugged into the wall: `model: bike` (default, battery on the down tube) or `model: scooter` (battery on the stem, also found from the name). **Charging**: the battery's bars fill one after the other under a bolt; **charged**: a full green battery; *Charging for 2 h 10*, *Charged 12 min ago*, **This charge** / **Last charge** tile, last charge as a chip. `cycle_gap` defaults to 5 min for the trickle at the end of a charge. Icons `mdi:bicycle-electric` / `mdi:scooter-electric`.

### Fixes
- **Done** (every kind): a cycle whose pause allowed (`cycle_gap`) is 15 minutes or more now shows as *done* for 15 minutes after that pause, instead of never.

## 1.8.0 - 2026-12-05

### Features
- New **water heater** kind (`kind: water_heater`, found from the name: *Water heater*, *Immersion heater*, *Chauffe-eau*, *Cumulus*, *Boiler*, *Warmwasserspeicher*, *Termo eléctrico*… in every language of the card — not a heating, gas, oil or wood boiler, a boiler room, a pool or aquarium heater, a pump, a coffee machine's boiler or a kettle): drawn on the laundry's wall, a vertical tank by default or a horizontal one (`model: horizontal`). Heating (orange), its element glows in its window, the tank warms from the bottom up and heat rises; then at temperature (green) once its thermostat cuts it off, never *done*. Chips: today's heat-ups, the average full heat-up and the thermostat's cut-off (when it is due while it heats); *Off-peak ended* (grey) after a heat-up cut by the end of the off-peak hours. New option `off_peak` (`"22:00-06:00"`, a list of windows, an on/off entity, or both): the off-peak hours as bands on the 24-hour curve, and a red **Didn't heat during off-peak hours** alert when it has not heated for more than 36 hours, through two off-peak windows in a row, each wholly covered by the 72 hours of history it reads (a night skipped with the tank still hot is not told; a window the plug's switch spent off, or the plug unreachable, does not count), the missed windows highlighted on the curve; `no_heat_alert: false` turns it off (#44).

### Fixes
- **24-hour curve** (every kind): the curve now starts from the last power reading taken before the 24-hour window, carried to its start, instead of starting empty until the first reading inside it — a device that stayed at the same power since yesterday no longer shows a blank start; one running since before reads *Running for 24 h+*.
- **Unavailable stretches** (every kind): while the power sensor is unavailable or unknown, its last reading is no longer carried across — no energy, no cycle, no running time counted for a plug that could not report.

## 1.7.0 - 2026-12-05

### Features
- New **microwave** kind (`kind: microwave`, found from the name: *Microwave*, *Micro-ondes*, *Mikrowelle*, *Microondas*, *Magnetron*… in every language of the card): drawn on the kitchen worktop. Running, its inside lights up, the dish turns on its plate and the display counts down; on standby, the display shows the time (24 h, or 12 h where the language counts that way); done or off, the door shut and the inside dark. Its cycles allow 2-minute pauses, for a defrost or the door opened to stir (#42).

## 1.6.0 - 2026-12-05

### Features
- **`alert_when_off`** (fridges and freezers): `false` shows a fridge or a freezer whose plug is switched off on purpose plainly *Off* — grey, door shut, no frost, no *no power*, too-warm or door alert — instead of a red *no power* alert; switched on, it is watched as usual (no power after 3 hours without a compressor cycle, too warm, running non-stop). For a spare fridge, a wine cellar, a freezer unplugged for the summer. On by default; in the visual editor (#39).

## 1.5.2 - 2026-12-03

### Fixes
- **Outlets as child devices**: 1.5.1 looked for the plug of an outlet through `via_device_id`, the hub a device is connected through, while Home Assistant links a child device to its parent with `parent_device_id`. Outlets now really find the power, energy and area of their plug, and a device connected through a hub (a bridge, a coordinator) no longer takes the hub's sensors or area. An outlet never takes the plug's own switch (which may turn every outlet off): only its power and energy sensors.

## 1.5.1 - 2026-12-03

### Fixes
- **Outlets as child devices** (Home Assistant 2026.12: multi-outlet plugs of Matter, ZHA, HomeKit and UniFi): an outlet shown on its own finds the power and energy sensors of the plug it belongs to when it has none of its own, and the area of the plug when it has none.

## 1.5.0 - 2026-12-03

### Features

- Christmas tree (`kind: tree`, found from the name: *Christmas tree*, *Sapin de Noël*…): drawn in the living room with presents at its feet, its bulbs twinkling while it is lit. It is *lit* or *off*, with no cycles, lit from 3 W by default (`threshold` still wins). The tiles show how long it stayed lit today, today's energy and today's cost. Under the curve, the season's calendar (`season`, `12-01/01-06` by default) shows each day more orange the longer the tree stayed lit (the recorder's hourly statistics of its power sensor), today ringed, with the season's energy and cost above it

## 1.4.0 - 2026-12-02

### Features

- Auto-off timer (#33): `timer` (a timer entity) draws its countdown as a ring around the power button with *Turns off in …* as the big reading's line; the hourglass on the button opens a popup at the top of the card to start it from presets (`timer_presets`, 15 min / 30 min / 1 h / 2 h by default), add or remove 15 minutes, pause, resume or cancel it; idle, only the hourglass shows. A blueprint (`blueprints/automation/power_device_auto_off.yaml`) turns the device off when the timer ends, and can start the timer when the device is turned on

## 1.3.5 - 2026-11-27

### Fixes
- Updates of Home Assistant no longer rewrite the whole card: it is brought up to date in place, so the page no longer jumps under you, the animations no longer start over and the focus, hover and inner scroll stay.
- Compact card: the zoom button follows the view without being redrawn.

## 1.3.4 - 2026-11-27

### Fixes
- Tiles have the 10 px corner radius shared by the ha-* cards.

## 1.3.3 - 2026-11-24

### Maintenance
- The card source is split into ES modules: `src/power-device-card/` (entry `src/power-device-card/index.js`), `src/shared/` (entry `src/shared/index.js`), cut at its sections, with the translations in one file per language (`i18n/<lang>.js`). `scripts/bundle.mjs` concatenates them back, in their original order, into the same single file and per-language files as before; the tests evaluate that bundle.

## 1.3.2 - 2026-11-22

### Performance
- Card picker: the previews are back (`preview: true`), and light. Each card's preview is drawn only once it scrolls into view of Home Assistant's card picker, which otherwise builds the preview of every card at once: until then it holds Home Assistant's state (no render, no history request, no animation). On a dashboard or in the card editor the card is drawn as before.

## 1.3.1 - 2026-11-22

### Performance
- Card picker: the cards no longer ask Home Assistant for a live preview (`preview: false` in `window.customCards`). The picker drew every card at once (history requests, animations), which made the list slow to open; it now shows each card's description instead.

## 1.3.0 - 2026-11-21

### Features
- **Outbuildings** (`kind: outbuilding`, #17): a garden shed, a workshop or garage, an annex or studio, a pool house (`model: shed | workshop | studio | pool_house`, found from the name in every language), drawn at the bottom of a new garden scene, day and night. Its windows light up with what it draws; in use, the shed's lamp flickers, the workshop's vent turns, smoke rises from the studio's chimney, the pool's water ripples. No cycles and never *done*: **in use**, *standby* or *nothing on*.
- Outbuildings' tiles: today's energy, today's cost and **the last 7 days** (the recorder's daily statistics); the temperature as a chip.
- Outbuildings' **alerts**: the door or the window left open (drawn open), **frost risk** below `min_temp` (3 °C by default), **on at night** during `quiet_hours`, **power cut** with `always_on`. `quiet_hours` and `always_on` in the visual editor of both cards.
- **Time-of-use cost**: with a price sensor, each of its changes today prices the power used while it was in force (peak and off-peak hours, Tempo, spot prices), instead of today's energy at the current price — for every kind.
- Screenshots and animations (light and dark) of the four outbuildings, the open door and the frost alert.

## 1.2.2 - 2026-11-21

### Fixes
- Today's cost shows with a price typed with a decimal comma (`price: 0,1684`, read as text by YAML) or followed by its currency (`0.25 €`), instead of no cost at all (#17).
- `price_entity`: the price sensor (or an `input_number`) gets its own entity picker in the visual editor; the fixed `price` is now a number field. `price: sensor.…` keeps working.

## 1.2.1 - 2026-11-20

### Fixes
- The mini card's detail button keeps its frosted glass on older Safari / iOS (`-webkit-backdrop-filter`).

### Performance
- About 410 lines of the shared base that this card never used (room discovery, toggle and rooms-panel cards, their editor fields and styles) are gone: the bundle shrinks from 306 KB to 285 KB (167 KB to 146 KB with the translations split).

## 1.2.0 - 2026-11-20

### Features
- **Radiators** (`kind: radiator`, #12), in three models drawn as in ha-heating-card (`model: column | oil | towel`): the thermostat's cycles from the power — **heating** (orange, the columns glow and heat rises) or **at temperature** (green), never *done* — and the **duty cycle** over the last 24 hours as the first tile; a `temperature` sensor shown big, to one decimal.
- **With its thermostat or pilot wire** (`climate`: a `climate` entity, or a pilot wire `select` as in ha-heating-card): the room's temperature and its target (*18.4 °C → 19°*), the order as a chip (*Comfort*, *Eco*, *Frost protection*, *Off*) and the radiator's glow in its colour.
- **Alerts** for radiators: the window open while it heats (`window`), too cold (`min_temp`).
- `climate`, `window` and `min_temp` in the visual editor of both cards; radiators and towel rails found from the name in every language.
- Screenshots and animations (light and dark) of the three radiator models, the pilot wire and the open window alert.

## 1.1.1 - 2026-11-19

### Fixes
- The page no longer jumps by a few pixels in Firefox when the card, scrolled above the viewport, updates with its 24-hour curve shown (#8): the curve is drawn to the minute, so the card is no longer rebuilt on every update, and a redraw keeps the card's height until the new content has settled.

## 1.1.0 - 2026-11-18

### Features
- **Fridges** (`kind: fridge`), in four models (`model: single | combi | american | multi_door`): the compressor's cycles from the power — **cooling** (blue, frost twinkles while it runs) or *compressor off*, never *done* — and its **duty cycle** over the last 24 hours as the first tile.
- **Freezers** (`kind: freezer`), upright with drawers or a chest (`model: drawers | chest`), with the same cycles and duty cycle.
- **Temperatures and alerts** for fridges and freezers: a `temperature` sensor (and `freezer_temperature` for a fridge-freezer) shown big; red alerts when the door stays open (`door` sensor; the door is drawn open, the inside lit, the halo blinks), when it gets too warm (`max_temp`, 8 °C for a fridge, −12 °C for a freezer), when the plug gives no power (switched off, or no compressor cycle for 3 hours) and when the compressor runs non-stop for 2 hours (`long_run`).
- **Filter coffee maker** (`kind: coffee`, `model: filter`): *brewing* (coffee drips into the jug, the jug fills), then *keeping warm* (the plate glows red), and when it turns itself off (`brew_time`, `auto_off`).
- `model`, `temperature`, `freezer_temperature`, `max_temp` and `door` in the visual editor of both cards; the kinds and models found from the name in every language.
- Screenshots and animations (light and dark) of every fridge model, both freezers and the filter coffee maker.

## 1.0.2 - 2026-11-18

### Fixes
- Editor: the `auto` illustration theme label no longer mentions the sun.

## 1.0.1 - 2026-11-18

### Fixes
- Illustrated header: `auto` now follows the Home Assistant theme alone — a light theme keeps the day picture after sunset, a dark theme still shows the night one.

## 1.0.0 - 2026-11-17

### Features
- **Power device card** (`custom:power-device-card`): any appliance on a smart plug or a power meter, from its power sensor alone — running, standby, off, done (for 15 minutes after a cycle), offline; a switched-off plug draws nothing.
- **Cycles** from the last 24 hours of history, short pauses merged by kind (a washing machine soaks, a dishwasher dries; `cycle_gap` sets them): *Running for 18 min*, *Done 6 min ago*, today's cycles, their average length and the last one's end.
- **24-hour curve**: the power as steps, its area and the running threshold dashed, in the state's colour (`show_graph`).
- **Three tiles**: this cycle's (or the last one's) energy, today's energy (the daily sensor, else worked out from the power), today's cost (`price`, a number or a sensor, in Home Assistant's currency), else the peak.
- **The plug's switch** as a round button (`show_controls`), found on the plug or set with `switch`.
- **Illustrated header**: a 90 px banner with the appliance drawn in its room (kitchen worktop, laundry, desk, living room, garage, server corner, wall) on a ground strip, the badge's icon in the state's colour and the status pill placed by measurement; 17 appliances found from the name in 22 languages or set with `kind` (air fryer, kettle, toaster, coffee maker, beer tap, dishwasher, washing machine, dryer, tool charger, phone charger, homelab rack, laptop, screens, desktop PC, digital piano, power strip, smart plug), each animated while it runs; `image` draws your own picture instead. Night mode with the sun below the horizon or the dark theme (`illustration_theme`); `illustration: false` for the classic header.
- **Power device mini card** (`custom:power-device-mini-card`): the banner with the state, the power, the running time and today's energy as chips, and a zoom to the full card.
- Visual editor for every option; labels in 22 languages, English in the bundle and the others loaded on demand.
