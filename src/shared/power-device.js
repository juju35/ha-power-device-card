// ── Power device ─────────────────────────────────────────────────────────────
// A power device is any appliance read through a smart plug or a power meter: its power sensor (W) is the entity,
// the plug's switch (on the same device, or `switch`) turns it on and off, an energy sensor on the device (or
// `energy`) counts today's kWh. Nothing else is needed: its state comes from the power alone — running above
// `threshold`, standby above `standby`, idle below, done for a while after a cycle ends; `offline` when it cannot report.
import { rcPerRegistry } from "./core.js";

// The kinds of appliance, each with its illustration; found from the name (any of the card's languages), else `plug`.
// Most specific first: a dishwasher is not a washer, a phone charger is not a laptop. A water heater comes after the
// coffee machine and the kettle (a coffee machine's boiler, a hot water kettle), and is none of what its exclusions
// name anywhere in the name: a heating, gas, oil, wood or pellet boiler, a boiler room, a pool or aquarium heater, a
// circulation pump, a tea boiler, a hot water dispenser or tap — nor a bare "termo" (a thermos, an Italian
// termosifone): those stay with their own kind or a plug.
// A TV and what plays on it (a box, a game console, a soundbar, a projector) comes after the media server (a homelab)
// and the phone charger (a controller's), before the computer screens and the desktop PC (a gaming PC), which name
// none of it; a record player is none, nor a bare console (a console table). A wine cooler is a fridge (`model:
// wine`): a wine word with a cabinet's, a cooler's or a cellar's — a bare cellar ("cave", "cantina", "adega",
// "Keller") stays a plug. A fan or a portable air conditioner comes after the radiator (a fan heater, a Heizlüfter, a
// heater are radiators) and the rack (a server's fans), before the laptop (a "climatiseur portable" is no laptop); it
// is not a computer's fan ("Ventilateur PC" stays a PC), nor a heat pump (pompe à chaleur, PAC, Wärmepumpe…). A
// dehumidifier comes before the radiator and the dryer (a laundry-drying mode in its name), and only with the prefix
// that undoes humidity: a humidifier is none. An e-bike or an e-scooter comes before the tools and the phone charger:
// its charger ("Chargeur vélo", "E-Bike Akku-Ladegerät") is the e-bike, not a charger — an exercise bike is none.
// A cooker hood, in the card's languages: neither a cooktop nor an oven.
export const PD_HOOD_WORDS = String.raw`hood|hotte|dunstabzug|abzugshaube|campana|cappa|afzuigkap|okap|\bhota\b|emh[æa]tte|k[öo]ksfl[äa]kt|вытяжк|аспиратор|витяжк|páraelsz|odsava[čc]|digestor|nap[ae]\b|tvaika|απορροφητ`;
// What "induction" also names: a charger (a phone's, wireless) or a lamp — no cooktop.
export const PD_NOT_HOB_WORDS = String.raw`phone|charg|ladeger|ladestation|cargador|caricabatter|oplader|ładowark|carregador|[iî]nc[aă]rc[aă]tor|laddare|зарядн|töltő|nabíja|nabíje|polnil|lādētāj|φορτιστ|wireless|sans.?fil|kabellos|\bqi\b|lamp|light|licht|leuchte|\bluz\b|lumi[eè]re|\bluce\b|ламп|светил|φως|λάμπ`;
export const PD_KIND_NAMES = [
  ["tree", /christmas.?tree|xmas.?tree|sapin|weihnachtsbaum|tannenbaum|christbaum|[aá]rbol de navidad|albero di natale|kerstboom|choink|[aá]rvore de natal|brad(ul)? de cr|juletr[æe]|julgran|[её]лк|елх|ялинк|јелк|jelka|kar[aá]csonyfa|strom[čc]ek|stromeček|egl[iī]t|χριστουγεννιάτικ/],
  ["dehumidifier", /d[eé][sz]?h?umidif|entfeuchter|ontvochtig|osuszacz|avfukt|affugt|изсушител|обезвлажн|влагоуловит|осушител|осушувач|одвлажив|odvla[žz]iv|p[aá]rament|odvlh[čc]ova|razvla[žz]il|sausin[aā]t|αφυγραντ/],
  ["radiator", /radiat|convecteur|convector|chauffage|(?<!water.?|pool.?|aquarium.?|immersion.?)heater|heizk[oö]rper|heizl[uü]fter|bain.?d.?huile|[oö]lradiator|s[eè]che.?serviette|towel|handtuch|toallero|scaldasalviette|toalheiro|radiador|calorifer|grzejnik|kaloryfer|радиатор|радіатор|радијатор|рушникосуш|полотенцесуш|fűtőtest|radiátor|καλοριφέρ|θερμαντ/],
  ["airfryer", /air.?fr[iy]|friteuse|fritteuse|freidora|friggitrice|frytkownic|fritadeira|friteuz|frituregryde|fritös|фритюр|olajsüt|fritéz|cvrtnik|frituras|φριτέζα/],
  ["microwave", /micro.?wave|micro.?ondes?|mikrowell|microondas|microonde|magnetron|mikrofal|microunde|mikrob[øo]lge|mikrov[aå]gs|микровълнов|микроволнов|мікрохвил|микроталас|mikrotalas|mikrohull|mikrovln|mikroval|mikroviļņ|μικροκυμ/],
  // A rice cooker before the kettle (a Greek "βραστήρας ρυζιού" is no kettle), and the multicookers with it: a
  // Cookeo, an Instant Pot, a slow cooker — never a bare "cooker" (a cooking range) nor "pressure" (a pressure washer).
  ["rice_cooker", /rice.?cooker|cuiseur.?(?:[aà]|de).?riz|cuit.?riz|reiskocher|arrocera|cuociriso|rijstkoker|panela (?:el[eé]trica )?de arroz|ry[żz]owar|g[aă]tit orez|riskoger|riskokare|оризовар|рисовар|апарат за пиринач|aparat za pirina[čc]|rizsf[őo]z|ry[žz]ovar|r[ýy][žz]ovar|kuhalnik za ri[žz]|r[iī]su v[aā]r[iī]t[aā]j|ρυζ|multi.?cook|multicuiseur|multikocher|multikoger|multikokare|multivarka|мультиварк|мултиварк|мултикукър|multiv[aā]r[aā]m|πολυμάγειρ|olla multifunci[oó]n|pentola multifunzione|panela multifun[cç][õo]es|multifunk[cč]n[ií] hrn|multifunk[cč]n[yý] hrn|multifunkci[oó]s f[őo]z|ve[čc]namenski kuhalnik|cookeo|instant.?pot|crock.?pot|slow.?cook|mijoteuse|schongarer|wolnowar|lass[uú]f[őo]z|pomal[yý] hrn|po[čc]asni kuhalnik|pressure.?cooker|autocuiseur/],
  // A bread maker before the toaster: "machine à pain" is not a "grille-pain", a "Brotbackautomat" no "Toaster".
  ["bread_maker", /bread.?(?:maker|machine)|machine [àa] pain|brot.?back|panificador|macchina (?:del|per il|da) pane|brood.?(?:bak)?machine|wypiekacz|automat do chleba|m[aá]quina de p[aã]o|ma[sșş]in[aă] de p[aâ]ine|br[øo]d.?bage|bagemaskin|bakmaskin|хлебопек|хлебопеч|хлібопіч|машина за хляб|пекач хлеба|peka[čc] (?:hleba|kruha)|keny[eé]rs[uü]t|pek[aá]re[nň]|pek[aá]rn|kruhomat|maizes (?:kr[aā]sn|cep)|αρτοπαρασκευαστ|ψωμιέρ/],
  ["kettle", /kettle|bouilloire|wasserkocher|hervidor|bollitore|waterkoker|czajnik|chaleira|fierb[aă]tor|elkedel|vattenkokare|чайник|vízforral|kanvica|rychlovarn|grelnik|tējkanna|βραστήρ/],
  ["toaster", /toast|grille.?pain|tostad|tostapane|torradeira|pr[aă]jitor|brødrister|brödrost|тостер|kenyérpirít|hriankova|topinkova|opeka|φρυγανιέρ/],
  // A cooktop before the oven (an induction "cuisinière" is drawn as a cooktop), both after the microwave ("four à
  // micro-ondes", "microwave oven"), the multicookers and the toaster ("toaster oven"); neither a cooker hood (the same
  // list for both, PD_HOOD_WORDS), an induction charger or lamp, a mini oven ("mini four"), a NAS's bays nor a numeral
  // ("four-way strip", "four-door fridge") — "Four 2", a second oven, is one. No bare Greek "κουζίνα": it is the kitchen
  // too ("ψυγείο κουζίνας", a kitchen fridge); only an electric or a freestanding one is a cooker.
  ["cooktop", new RegExp(String.raw`^(?!.*(?:${PD_HOOD_WORDS}|${PD_NOT_HOB_WORDS})).*(?:cook.?top|stove.?top|\bhobs?\b|induction|induktion|inducci|induzione|inductie|induk[cč]|indu[cç][ãa]o|induc[țt]ie|plaque|table de cuisson|kochfeld|herdplatte|ceranfeld|vitrocer[aá]mic|placa (?:de )?(?:cocina|cozinha|cocção|vitro)|piano (?:di )?cottura|fornell|kookplaat|p[łl]yt[ay] (?:grzewcz|ceramiczn|kuchenn|elektryczn)|kogeplade|spish[äa]ll|\bhäll\b|варочн|котлон|індукц|индукц|варильн|ploča za kuh|плоча за кув|f[őo]z[őo]lap|varn[aá] desk|kuhalna plo[šs][čc]|pl[iī]ts virsm|εστί)`)],
  ["oven", new RegExp(String.raw`^(?!.*(?:${PD_HOOD_WORDS}|\bmini|\bmicro|\bmikro|toast|pellet|kamin|chimenea|\bwood|\begg|\bnas\b)).*(?:oven|\bfour\b(?![- ]?(?:door|drawer|zone|burner|slot|way|outlet|socket|port|plug|gang|ring|bay|\d+[- ]?(?:door|zone|burner|slot|way|outlet|socket|port|plug|gang|ring|bay)))|cuisini[eè]re|backofen|\bofen\b|pizzaofen|\bherd\b|standherd|elektroherd|\bcooker\b|range.?cooker|electric (?:range|stove)|horno|\bforno\b|fornuis|piekarnik|kuchenka|cuptor|ovn\b|komfur|(?<!l)ugn\b|\bspis\b|cocina (?:el[eé]ctrica|independiente)|cucina (?:a libera|elettrica)|fog[aã]o|aragaz|фурн|духов|плит[аы](?![а-яё])|готварск|шпорет|рерн|\brern|šporet|\bs[üu]t[őo](?![a-z])|t[űu]zhely|r[úu]r[ae]\b|trouba|sporák|pe[čc]ica|[šs]tedilnik|cepe[šs]kr[āa]sn|pl[iī]ts\b|φούρν|φουρν|(?:ηλεκτρικ\S* |ελεύθερ\S* )κουζίν)`)],
  ["fridge", /wine.?(?:cell|cool|fridge|cabinet|chill|stor)|cave.{1,3}vins?\b|cave de (?:vieillissement|service|mise)|wein.?(?:klima|schrank|temperier)|vinot[eé][ck]a|cantinett|wijn.?(?:klimaat|kast)|ch[lł]odziark|winiark|garrafeira|adega.?(?:climat|el[eé]tr|de vinho)|cava (?:de|para) vinos?|enfriador de vino|r[aă]citor de vin|vin.?k[oø]le|vinsk[aå][bp]|vinkyl|винарск|витрин\S* за вино|винн\S* (?:шкаф|шаф|погр)|винен\S* (?:витрин|шкаф)|охладител за вино|vinsk\S* vitrin|vitrin\S* za vino|borh[uű]t|borkl[ií]m|v[iī]na (?:skap|dzes)|κρασι|fridge|frigo|r[eé]frig[eé]rat|refrigerator|k[uü]hl|nevera|frigor[ií]f|koelkast|lod[oó]wk|frigider|k[oø]leskab|kylsk[aå]p|хладилник|холодильник|хладњак|hladnjak|hűtő|chladni[cč]k|lednic|hladilnik|ledusskap|ψυγε/],
  ["freezer", /freez|cong[eé]la|gefrier|vriez|zamra[zż]ar|fryse|frys|морозил|фризер|замрзивач|zamrziva|fagyaszt|mrazni[cč]k|mraz[aá]k|zamrzoval|sald[eē]tav|καταψ/],
  ["coffee", /coffee|caf[eé]|espresso|kaffee|koffie|kawa|cafea|kaffe|кафе|кофе|кава|kávé|kávovar|kavni|kafij|καφ/],
  ["water_heater", /^(?!.*(?:heating|central|\boil\b|fioul|\bwood|\bbois|biomass|pellet|\broom\b|\bgas|\bgaz|\bgás|\bpool|piscine|aquarium|kettle|coffee|caf[eé]|kaffee|koffie|espresso|\btea\b|\bthee\b|\btee|pump(?!.*water.?heater)|pompe(?! [aà] chaleur)|dispenser|\btap\b|quooker|combi|kombi|steam|stoom|dampf|\bkook|zirkul|circul)).*(?:water.?heater|hot.?water|warmwasser|chauffe.?eau|cumulus|ballon.{0,4}eau|thermodynamique|immersion|boiler|hei[sß]wasserspeicher|durchlauferhitzer|untertischspeicher|kleinspeicher|calentador de agua|termo.?el[eé]ctrico|scaldabagno|scaldacqua|termoacumulador|esquentador|warmwaterboiler|bojler|podgrzewacz wody|termoplonjor|vandvarmer|varmtvandsbeholder|varmvattenberedare|varmvattenbehållare|бойлер|бојлер|водонагрев|водонагрів|ohřívač vody|ohrievač vody|vízmelegítő|ūdens sildītāj|θερμοσίφων)/],
  ["beer", /beer|bi[eè]re|tireuse|bier|kegerator|perfectdraft|cerveza|birra|piwo|cerveja|\bbere\b|\bøl\b|\böl\b|пиво|sör|pivo|alus|μπύρ/],
  ["dishwasher", /dish.?wash|lave.?vaisselle|sp[uü]lmaschine|lavavajillas|lavastoviglie|vaatwasser|zmywark|lavar loi[cç]a|sp[aă]lat vase|opvask|diskmaskin|съдомиял|посудомо|mosogatóg|umýva[cč]k|myčk|pomivaln|trauku|πλυντήριο πιάτων/],
  ["washer", /wash(ing)?.?machine|washer|lave.?linge|waschmaschine|lavadora|lavatrice|wasmachine|pralk|m[aá]quina de lavar|ma[sș]in[aă] de sp[aă]lat|vaskemaskine|tv[aä]ttmaskin|перал|стирал|пральн|mosógép|práčk|pračk|pralni|veļas|πλυντήριο/],
  ["dryer", /dryer|s[eè]che.?linge|trockner|secadora|asciugatrice|droger|suszark|tumble|usc[aă]tor|tørretumbler|torktumlare|сушил|szárító|sušičk|sušiln|žāvētāj|στεγνωτήρ/],
  ["ebike", /^(?!.*(?:appartement|home.?trainer|heimtrainer|exercise|stationary|spinning|ergom|elliptic|elliptique|indoor|hometrainer|cyclette|estática|estatica|stacjonar|rotoped|ergometr|велотренаж|кардио)).*(?:e.?bike|\bbike|bicycl|pedelec|scooter|v[ée]lo\b|\bvae\b|trott|fahrrad|\be.?roller|elektroroller|\broller\b(?!.?(?:shutter|blind|door|t[uü]r|laden))|bicicl|\bbici\b|monopattin|patinet|trotinet|fiets|\bstep\b|\brower|hulajnog|cykel|l[øo]behjul|велосипед|самокат|тротинет|бицикл|bicikl|kerékpár|bicyk|\b(?:elektro|e.?)?kolo\b|kolob[eě]ž|skiro|velosip[eē]d|skrejriten|ποδήλατ|πατίν)/],
  ["tools", /\btools?\b|outil|werkzeug|herramient|utensil|gereedschap|narz[eę]dzi|ferrament|unelt|værktøj|verktyg|инструмент|szerszám|náradi|nářadí|orodj|instrument|εργαλ|drill|perceuse|ryobi|makita|dewalt|akku.?lade/],
  ["charger", /phone|t[ée]l[ée]phone|chargeur|charger|ladeger|cargador|caricabatter|oplader|ładowark|carregador|[iî]nc[aă]rc[aă]tor|laddare|зарядн|töltő|nabíja|polnil|lādētāj|φορτιστ|ipad|tablet|iphone|smartphone/],
  // A network switch, before the rack: with a word of the network, or a maker's name that isn't its router's. Never a
  // bare "switch" (a plug's name, a Nintendo Switch).
  ["network_switch", /(?:network|ethernet|gigabit|\bpoe\b|\blan\b|netzwerk|netwerk|nätverks|netværks|(?:un)?managed|desktop|mrežni|мрежн?[иоа]\S*|сетев\S*|мережев\S*|síťov\S*|sieťov\S*|hálózati|tīkla|sieciow\S*)[- ]?(?:switch|svi[cč]|суич|свич|коммутатор|комутатор|přepínač|prepínač|kapcsoló|stikalo|komutators|przełącznik)|switch[- ]?(?:r[eé]seau|ethernet|gigabit|poe|netgear|sieciow|(?:de|di) (?:r[eé]seau|red\b|rete|rede|re[tț]ea))|przełącznik sieciow|omrežno stikalo|коммутатор|комутатор|(?:διακόπτης|switch) δικτύου|netgear(?!.*(?:router|routeur|orbi|nighthawk|modem|wi-?fi|\bnas\b))/],
  ["homelab", /home.?lab|\brack\b|server|serveur|\bnas\b|\bbaie\b|proxmox|servidor|сервер|szerver|serwer|διακομιστ/],
  ["tv", /(?<![a-z])tv(?![a-z])|smart.?tv|tvbox|(?<![а-яё])тв(?![а-яё])|t[eé]l[eé]v[ií][sz]|telewiz|t[eé]l[eé](?![a-zàâéèêëïîôûùç])|(?<![a-z])telly|(?<![a-z])teve(?![a-z])|tévé|fernseh|fjernsyn|телевиз|телевіз|τηλεόρασ|multim[eé]di|(?<![a-z])m[eé]dia|медиа|медіа|медиј|home.?(?:cin[eé]ma|theat(?:er|re))|heimkino|cine en casa|thuisbioscoop|kino domowe|hjemmebio|hemmabio|házimozi|dom[aá]c[ií] kino|кинотеатр|кінотеатр|домашно кино|sound.?bar|barre de son|barra de (?:sonido|som)|barra audio|bar[aă] de sunet|саундбар|zvočn[ae] vrstic|skaņas josl|μπάρα ήχου|(?<![a-z])hi.?fi(?![a-z])|projector|vid[eé]o.?proj|beamer|proyector|proiettore|projetor|proiector|projektor|проектор|пројектор|προβολέα|d[eé]codeur|decoder|set.?top|apple.?tv|chromecast|(?<![a-z])roku|fire.?(?:tv|stick)|(?<!record.?|vinyl.?|cd.?|mp3.?|cassette.?)player|blu.?ray|(?<![a-z])dvd|playstation|(?<![a-z])ps[2-5](?![a-z0-9])|xbox|nintendo|(?<![a-z])wii(?![a-z])|(?:game|gaming|jeux?|spiel|juegos|videojuegos|giochi|gioco|spel|gier|jogos|jocuri|spill|игр|ігр|hern|játék|igr|spēļu|παιχνιδ).{0,14}(?:consol|konsol|konzol|консол|конзол|κονσόλ)|(?:consol|konsol|konzol|консол|конзол|κονσόλ)\S*.{0,14}(?:game|gaming|jeux?|spiel|juegos|videojuegos|giochi|gioco|spel|gier|jogos|jocuri|spill|игр|ігр|hern|játék|igr|spēļu|παιχνιδ)/],
  ["fan", /^(?!.*(?:\bpc\b|computer|ordinat|desktop|gaming|rechner|komputer|компютър|компьютер|комп'ютер|számítógép|počítač|računalnik|dators|υπολογιστ|laptop|notebook|macbook|\bcpu\b|\bgpu\b|pompe [aà] chaleur|\bpac\b|heat.?pump|w[aä]rmepumpe|bomba de calor|pompa di calore|warmtepomp|pompa ciep|pomp[aă] de c[aă]ldur|varmepumpe|v[aä]rmepump|термопомп|теплов(ой|ий) насос|топлотн[аи] пумп|toplotn[ae] pump|hőszivatty|tepeln[eé] čerpadl|toplotna črpalk|siltumsūkn|αντλία θερμότητας)).*(?:\bfans?\b|ventil(?:ateur|ator|átor|ador|atore|ators|o\b)|ventoinha|wentylator|fl[aä]kt|bl[æa]ser|вентил[яа]тор|ανεμιστήρ|\bclim\b|climatiseur|climatizz|climatizador|air.?con|airco|portable.?a\.?c\b|mobile.?a\.?c\b|klimager[aä]t|klimaanl|aire acondicionado|condizionatore|ar condicionado|aer condi[tț]ionat|klimatyz|klima.?ure[dđ]aj|klimatizac|klimatiz[aá]ci|klímaberendez|kl[ií]ma\b|légkondi|klimatska|kondicionier|luftkonditioner|климатик|кондиционер|кондиціонер|клима уређ|κλιματιστικ)/],
  ["laptop", /laptop|\bportable\b|notebook|macbook|port[aá]til|portatile|ноутбук|лаптоп|laptopa/],
  ["monitor", /monitor|[ée]cran|screen|display|bildschirm|pantalla|schermo|beeldscherm|ekran|ecr[aã]|sk[aæ]rm|монитор|képernyő|obrazovk|zaslon|ekrān|οθόν/],
  ["pc", /\bpc\b|computer|ordinat|desktop|gaming|tower|workstation|rechner|computador|calculator|komputer|компютър|компьютер|комп'ютер|számítógép|počítač|računalnik|dators|υπολογιστ/],
  ["piano", /piano|keyboard|clavier|synth|klavier|teclado|tastiera|pianino|klaver|пиано|фортепиано|zongora|klavír|klavir|klavieres|πιάνο/],
  ["outbuilding", /outbuilding|out.?house|\bshed\b|d[eé]pendance|\blocal\b|\babri\b|cabanon|\bannexe?\b|atelier|workshop|\bgarage\b|studio|pool.?house|gartenhaus|schuppen|werkstatt|nebengeb[aä]ude|poolhaus|caseta|cobertizo|\btaller\b|capanno|casetta|tuinhuis|schuur|werkplaats|poolhuis|altan[ae]|szopa|warsztat|domek|anexo|barrac[aã]o|oficina|magazi[ae]|\banex[aă]?\b|skur|udhus|v[æa]rk?st[eæ]d|f[oö]rr[aå]d|verkstad|uthus|friggebod|сарай|навес|флигел|майстерн|мастерск|работилниц|барака|шупа|радионица|kerti ház|fészer|műhely|melléképület|k[oô]ln[ae]|dieln[ae]|k[uů]ln[ae]|d[ií]ln[ae]|\blopa\b|delavnic|šķūn|darbnīc|αποθήκ|εργαστήρ|παράρτημα/],
  ["multiplug", /multiprise|power.?strip|steckdosenleiste|regleta|ciabatta|stekkerdoos|listwa|extens|prelungitor|stikdåse|grenuttag|разклонител|удлинител|подовжувач|elosztó|predlžova|prodlužova|podalj[sš]ek|pagarinātāj|πολύπριζο/],
];
export const PD_KINDS = [...PD_KIND_NAMES.map(([k]) => k), "plug"];
// Where each kind is drawn: the room behind it and the strip it stands on.
export const PD_ROOM = {
  water_heater: "laundry",
  dehumidifier: "laundry",
  radiator: "living",
  airfryer: "kitchen",
  microwave: "kitchen",
  rice_cooker: "kitchen",
  oven: "kitchen",
  cooktop: "kitchen",
  bread_maker: "kitchen",
  kettle: "kitchen",
  toaster: "kitchen",
  coffee: "kitchen",
  fridge: "kitchen",
  freezer: "kitchen",
  beer: "kitchen",
  dishwasher: "kitchen",
  washer: "laundry",
  dryer: "laundry",
  ebike: "garage",
  tools: "garage",
  charger: "desk",
  homelab: "rack",
  network_switch: "rack",
  laptop: "desk",
  monitor: "desk",
  pc: "desk",
  piano: "living",
  tv: "living",
  fan: "living",
  multiplug: "living",
  outbuilding: "garden",
  tree: "living",
  plug: "wall",
};
export const pdKindOf = (text) => PD_KIND_NAMES.find(([, re]) => re.test(String(text || "").toLowerCase()))?.[0] || "plug";

// The time as a kitchen appliance's display shows it: 14:05, or 2:05 where the language counts in 12 hours (no AM/PM).
export const pdClock = (lang, now = Date.now()) => {
  const d = new Date(now);
  let h12 = false;
  try {
    h12 = /^h1[12]$/.test(new Intl.DateTimeFormat(lang || "en", { hour: "numeric" }).resolvedOptions().hourCycle || "");
  } catch {
    h12 = false;
  }
  const h = d.getHours();
  return `${h12 ? h % 12 || 12 : String(h).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

// The looks a kind can take (`model`), the first being the default; found from the name too.
export const PD_MODELS = {
  radiator: [
    ["column", null],
    ["oil", /bain.?d.?huile|\boil\b|[oö]lradiator|[oö]lheiz|radiatore a olio|de aceite|a óleo|масл|olejow|cu ulei|λαδιού/],
    ["towel", /towel|s[eè]che.?serviette|handtuch|toallero|scaldasalviette|toalheiro|рушникосуш|полотенцесуш|lira za|sušač|sušiak|sušák|törölköző|ręcznik|πετσετ/],
  ],
  fridge: [
    ["single", null],
    // A wine cooler (a wine cellar, an ageing or serving cabinet): any wine word, as the name is already a fridge's.
    ["wine", /wine|wein|wijn|\bwin[ao]\b|winiark|\bv[iíī]n(?:[ao]|ho|s)?\b|vinot|vinsk|vink[oø]l|vinkyl|cantinett|garrafeira|adega|\bcava\b|cave.{1,3}vin|cave de|borh|borkl|вин(?:н|ар|ен|о(?![а-яё]))|κρασ|κάβα/],
    ["combi", /combi|fridge.?freezer|frigo.?cong|r[eé]frig[eé]rateur.?cong|k[uü]hl.?gefrier|kombi|koel.?vries|lod[oó]wko.?zamr|k[oø]le.?frys|kyl.?frys|двухкамер|двокамер|комбин|δίπορτ/],
    ["american", /am[eé]ric|side.?by|amerik|американ|америчк|αμερικ/],
    ["multi_door", /french|multi.?(door|porte|t[uü]r)|4.?(door|porte)|cross.?door|multiporte/],
  ],
  freezer: [
    ["drawers", null],
    ["chest", /chest|coffre|truhe|arc[oó]n|pozzetto|vrieskist|skrzyn|\barca\b|lad[aă]|kumme|frysbox|ракла|лар|скрин|láda|truhl|skrinj|lāde|μπαούλο/],
  ],
  outbuilding: [
    ["shed", null],
    ["workshop", /atelier|workshop|\bgarage\b|werkstatt|\btaller\b|officina|werkplaats|warsztat|oficina|v[æa]rkst[eæ]d|verkstad|майстерн|мастерск|работилниц|радионица|műhely|dieln|d[ií]ln|delavnic|darbnīc|εργαστήρ/],
    ["studio", /studio|d[eé]pendance|\bannexe?\b|g[iî]te|guest|bureau|office|nebengeb|g[aä]stehaus|anexo|casa de|dependenc|bijgebouw|gastenverblijf|gæstehus|gäststuga|флигел|гостев|melléképület|vendégház|παράρτημα|ξενών/],
    ["pool_house", /pool|piscin|schwimm|zwembad|basen|бассейн|басейн|басен|medence|baz[eé]n|baseins|πισίν/],
  ],
  water_heater: [
    ["vertical", null],
    ["horizontal", /horizontal|horizontale?|waagerecht|liegend|orizzontale|horizontaal|liggend|poziom|vodorovn|horizontáln|горизонт|хоризонт|vízszintes|horizontāl|οριζόντ/],
  ],
  rice_cooker: [
    ["rice", null],
    ["multicooker", /multi.?cook|multicuiseur|multikocher|multikoger|multikokare|multivarka|мультиварк|мултиварк|мултикукър|multiv[aā]r[aā]m|πολυμάγειρ|multifunk|multifunc|multifunz|ve[čc]namensk|cookeo|instant.?pot|crock.?pot|slow.?cook|mijoteuse|schongarer|wolnowar|lass[uú]f[őo]z|pomal[yý] hrn|po[čc]asni kuhalnik|pressure|autocuiseur|schnellkoch|presi[oó]n|pressione|snelkook|press[aã]o|szybkowar|скоровар/],
  ],
  // An oven built into a kitchen column (`built_in`), or a freestanding cooker, its hob on top (`freestanding`).
  oven: [
    ["built_in", null],
    ["freestanding", /free.?standing|cuisini[eè]re|\bherd\b|standherd|elektroherd|\bcooker\b|\brange\b|electric stove|cocina (?:el[eé]ctrica|independiente)|cucina (?:a libera|elettrica)|fog[aã]o|fornuis|kuchenka|aragaz|komfur|\bspis\b|плит[аы](?![а-яё])|печк|готварск|šporet|шпорет|[šs]tedilnik|t[űu]zhely|sporák|pl[iī]ts\b|κουζίνα/],
  ],
  fan: [
    ["fan", null],
    ["ac", /\bclim\b|climatiseur|climatizz|climatizador|air.?con|airco|portable.?a\.?c\b|mobile.?a\.?c\b|klimager[aä]t|klimaanl|aire acondicionado|condizionatore|ar condicionado|aer condi[tț]ionat|klimatyz|klima.?ure[dđ]aj|klimatizac|klimatiz[aá]ci|klímaberendez|kl[ií]ma\b|légkondi|klimatska|kondicionier|luftkonditioner|климатик|кондиционер|кондиціонер|клима уређ|κλιματιστικ/],
  ],
  ebike: [
    ["bike", null],
    ["scooter", /scooter|trott|roller|patinet|monopattin|\bstep\b|hulajnog|trotinet|l[øo]behjul|sparkcykel|самокат|тротинет|kolob[eě]ž|skiro|skrejriten|πατίν/],
  ],
  coffee: [
    ["espresso", null],
    ["filter", /filter|filtre|drip|goteo|americana|filtro|przelew|bryggare|шварц|капельн|крапельн|filteres|prekvapk|překap|na filter|filtra|φίλτρου/],
  ],
};
export const pdModelOf = (kind, model, text) => {
  const list = PD_MODELS[kind];
  if (!list) return null;
  if (model && list.some(([m]) => m === model)) return model;
  const t = String(text || "").toLowerCase();
  return list.find(([, re]) => re?.test(t))?.[0] || list[0][0];
};
// A rice cooker's cycle split in two: cooking from its start (a soak at low power counts as cooking), keeping warm
// from the first time its power stays below `cookW` for `afterMs` once it has drawn at least that for `cookMs` in all;
// the short pulses of its keep-warm heater do not cook again. { warmFrom } (null while it still cooks); null without a
// cycle.
export const pdCookPhases = (series, cycle, { cookW, cookMs, afterMs, now }) => {
  if (!series || !cycle) return null;
  let hot = 0;
  let below = null;
  const pts = series.filter((p) => p.t < cycle.end);
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const next = Math.min(pts[i + 1]?.t ?? now, cycle.end);
    if (next <= cycle.start) continue;
    const from = Math.max(p.t, cycle.start);
    if (p.w >= cookW) {
      hot += next - from;
      below = null;
    } else if (hot >= cookMs) {
      below ??= from;
      if (next - below >= afterMs) return { warmFrom: below };
    }
  }
  return { warmFrom: null };
};
// An oven: full power at or above half its cycle's peak, PD_OVEN_HEAT_MIN_W at least (under it, its fan and lamp only:
// no cooking, and a cooling fan once it is switched off ends its cycle); a preheat lasts this long at least (min);
// keeping warm, once it has baked PD_OVEN_WARM_MIN minutes, its elements heat less than PD_OVEN_WARM_DUTY of the last
// PD_OVEN_WARM_MIN minutes, and it bakes again once they heat PD_OVEN_BAKE_DUTY of them or more.
export const PD_OVEN_HEAT_MIN_W = 400;
export const PD_OVEN_PREHEAT_MIN = 4;
export const PD_OVEN_WARM_MIN = 20;
export const PD_OVEN_WARM_DUTY = 0.15;
export const PD_OVEN_BAKE_DUTY = 0.25;
// An induction cooktop: its rated power by default (W, 32 A), the most one zone draws (boost included), and a single
// zone above this is in boost.
export const PD_HOB_MAX_W = 7400;
export const PD_HOB_ZONE_W = 3700;
export const PD_HOB_BOOST_W = 3000;
// An oven read through a clamp: its elements draw their full power or nothing (its thermostat), its fan and light a few
// tens of watts. Full power: at or above `heat` W (half the cycle's peak, PD_OVEN_HEAT_MIN_W at least). Its cycle in
// three phases: preheating, from its start through its first stretch at full power until the thermostat's first cut —
// PD_OVEN_PREHEAT_MIN minutes at full power at least, else no preheat; a cycle over before any cut baked, it did not
// preheat —; baking, the thermostat's cycles; keeping warm once it has baked PD_OVEN_WARM_MIN minutes and the share of
// the time at full power over the last PD_OVEN_WARM_MIN minutes falls under PD_OVEN_WARM_DUTY — from the last cut in
// those minutes still preceded by baking —, until that share is back at PD_OVEN_BAKE_DUTY (baking again). A break in
// the history is no thermostat's cut. { start, end, preEnd (the cycle's start without a preheat, its end while it still
// preheats), warmFrom (null while it bakes), heat }; null without a cycle.
export const pdOvenPhases = (series, cycle, { now, end = Math.min(cycle?.end ?? now, now) } = {}) => {
  if (!series || !cycle) return null;
  // The cycle's steps, each as [from, to, watts, break], clipped to it, from the last point at or before its start.
  let lo = 0;
  let hi = series.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (series[mid].t <= cycle.start) lo = mid + 1;
    else hi = mid;
  }
  const steps = [];
  for (let i = Math.max(0, lo - 1); i < series.length && series[i].t < end; i++) {
    const a = Math.max(series[i].t, cycle.start);
    const b = Math.min(series[i + 1]?.t ?? end, end);
    if (b > a) steps.push([a, b, series[i].gap ? 0 : series[i].w, !!series[i].gap]);
  }
  const peak = steps.reduce((m, x) => Math.max(m, x[2]), 0);
  const heat = Math.max(PD_OVEN_HEAT_MIN_W, peak * 0.5);
  const hot = (x) => !x[3] && x[2] >= heat;
  // Its first stretch at full power, until the thermostat's first cut (a break is none).
  const first = steps.findIndex(hot);
  const cut = first < 0 ? null : steps.find((x, i) => i > first && !x[3] && x[2] < heat);
  let preEnd = cut ? cut[0] : first >= 0 && end >= now ? end : cycle.start;
  if (cut && preEnd - steps[first][0] < PD_OVEN_PREHEAT_MIN * 60000) preEnd = cycle.start;
  // The time at full power from the cycle's start, step by step, so that any window's share is two lookups.
  const sum = [0];
  for (const x of steps) sum.push(sum.at(-1) + (hot(x) ? x[1] - x[0] : 0));
  const at = (t) => {
    let l = 0;
    let h = steps.length;
    while (l < h) {
      const mid = (l + h) >> 1;
      if (steps[mid][0] <= t) l = mid + 1;
      else h = mid;
    }
    return l;
  };
  const heatTo = (t) => {
    const n = at(t);
    return n ? sum[n - 1] + (hot(steps[n - 1]) ? Math.max(0, Math.min(t, steps[n - 1][1]) - steps[n - 1][0]) : 0) : 0;
  };
  const duty = (t0, t1) => (heatTo(t1) - heatTo(t0)) / (t1 - t0);
  const win = PD_OVEN_WARM_MIN * 60000;
  let warmFrom = null;
  if (cut) {
    const soonest = preEnd + win;
    for (let t = soonest; t <= end; t += 60000) {
      const d = duty(t - win, t);
      if (warmFrom == null && d < PD_OVEN_WARM_DUTY) {
        // From the last cut of that window still preceded by baking (its elements on a quarter of the 10 minutes before).
        const cuts = [];
        for (let i = Math.max(1, at(t - win) - 1); i < steps.length && steps[i][0] <= t; i++) {
          if (steps[i][0] >= t - win && !steps[i][3] && steps[i][2] < heat && hot(steps[i - 1])) cuts.push(steps[i][0]);
        }
        const from = cuts.findLast((x) => duty(x - win / 2, x) >= PD_OVEN_BAKE_DUTY) ?? cuts[0] ?? t - win;
        warmFrom = Math.max(from, soonest);
      } else if (warmFrom != null && d >= PD_OVEN_BAKE_DUTY) warmFrom = null;
    }
  }
  return { start: cycle.start, end, preEnd, warmFrom, heat };
};
// An induction cooktop read through a clamp: only its total power. Its level, 1 to 9, is that power's share of
// `maxW` (its rated power); the zones lit are those certainly on — one zone draws PD_HOB_ZONE_W at most, boost
// included, so a second is lit only above that, a third above twice that… (never more than `zones`); boost, a single
// zone above PD_HOB_BOOST_W, on a cooktop rated above what one zone draws (a smaller one is never in boost: two zones
// may draw that much). { level, lit, boost }; a level and zones of 0 under `threshold`.
export const pdHob = (w, { maxW = PD_HOB_MAX_W, zones = 4, threshold = 10 } = {}) => {
  if (!(w >= threshold)) return { level: 0, lit: 0, boost: false };
  const need = Math.ceil(w / PD_HOB_ZONE_W);
  return { level: Math.max(1, Math.min(9, Math.ceil((w / maxW) * 9))), lit: Math.max(1, Math.min(zones, need)), boost: need === 1 && w > PD_HOB_BOOST_W && maxW > PD_HOB_ZONE_W };
};
// A cooktop's zones from `zones`: 1 to 4 (a single induction plate to a full hob), 4 when unset or not a number.
export const pdHobZones = (zones) => {
  const n = Math.round(Number(zones));
  return zones == null || zones === "" || !Number.isFinite(n) || n < 1 ? 4 : Math.min(4, n);
};
// The energy (kWh) drawn between `t0` and `t1`, each point's power holding until the next one; a break counts nothing.
export const pdKwhBetween = (series, t0, t1) => {
  let kwh = 0;
  for (let i = 0; i < (series || []).length; i++) {
    const p = series[i];
    const a = Math.max(p.t, t0);
    const b = Math.min(series[i + 1]?.t ?? t1, t1);
    if (b > a && !p.gap) kwh += (p.w * (b - a)) / 3.6e9;
  }
  return kwh;
};
// Kinds that keep things cold: their compressor runs in short cycles all day, so they never show as done.
export const PD_COLD = new Set(["fridge", "freezer"]);
// Kinds kept warm by a thermostat: they heat in cycles all day too, so they never show as done either.
export const PD_WARM = new Set(["radiator"]);
// Buildings: what they draw comes and goes with the day, so they have no cycles and never show as done.
export const PD_BUILDING = new Set(["outbuilding"]);
// Water heaters: heated by a thermostat, often during the off-peak hours; they never show as done either.
export const PD_WATER = new Set(["water_heater"]);
// Dehumidifiers: their compressor stops and starts on their humidistat all day, so they never show as done; with the
// room's humidity, a tank full is told.
export const PD_DRY = new Set(["dehumidifier"]);
// The kinds that draw a few watts at work, a network switch: on at PD_NET_W.
export const PD_NETWORK = new Set(["network_switch"]);
// Batteries on charge (an e-bike, an e-scooter): charging, then charged; their cycles are charges.
export const PD_CHARGE = new Set(["ebike"]);
// Festive lights: lit or not (no cycles, never done), with how long they stayed lit and a season's calendar.
export const PD_FESTIVE = new Set(["tree"]);
// Switched on and off rather than run in cycles (a TV and what plays on it, a fan): on or off — never done: turned
// off, it goes back to standby or off —, with how long it stayed on today.
export const PD_ON_OFF = new Set(["tv", "fan"]);
// How long `series` stayed at or above `threshold` since `midnight` (ms): a tree lit today, a fan on today.
export const pdOnMs = (series, threshold, midnight, now) => {
  let ms = 0;
  for (const [i, p] of (series || []).entries()) {
    const from = Math.max(p.t, midnight);
    const end = Math.min(series[i + 1]?.t ?? now, now);
    if (!p.gap && p.w >= threshold && end > from) ms += end - from;
  }
  return ms;
};
// A fan's speed, 1 to 3, from its power against the 24 hours' peak (what its top speed draws): the blades turn faster.
export const pdSpeed = (w, peak) => {
  const r = peak > 0 ? (w ?? 0) / peak : 1;
  return r >= 0.85 ? 3 : r >= 0.6 ? 2 : 1;
};

// The season around `now` from `spec`, "MM-DD/MM-DD" (across the new year when the end comes first): its first day and
// each of its days (local midnights); null outside it or with a spec that does not parse.
export const pdSeason = (spec, now) => {
  const m = /^\s*(\d{1,2})-(\d{1,2})\s*\/\s*(\d{1,2})-(\d{1,2})\s*$/.exec(String(spec || ""));
  if (!m) return null;
  const [m1, d1, m2, d2] = m.slice(1).map(Number);
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const y = today.getFullYear();
  const across = m2 * 100 + d2 < m1 * 100 + d1;
  let from = new Date(y, m1 - 1, d1);
  let to = new Date(across ? y + 1 : y, m2 - 1, d2);
  if (across && today < from) {
    from = new Date(y - 1, m1 - 1, d1);
    to = new Date(y, m2 - 1, d2);
  }
  if (today < from || today > to) return null;
  const days = [];
  for (const d = new Date(from); d <= to && days.length < 120; d.setDate(d.getDate() + 1)) days.push(d.getTime());
  return { from: from.getTime(), to: to.getTime(), days };
};

// The hours lit and the energy of each day, from a power sensor's hourly mean statistics: an hour counts as lit by the
// share of the brightest hour's mean it reached (an hour lit for 20 minutes counts a third), none under `threshold`.
export const pdSeasonDays = (rows, threshold) => {
  const out = new Map();
  const list = (rows || [])
    .map((r) => ({ t: typeof r.start === "number" ? (r.start < 1e12 ? r.start * 1000 : r.start) : Date.parse(r.start), w: Number(r.mean) }))
    .filter((r) => Number.isFinite(r.t) && Number.isFinite(r.w));
  const full = Math.max(0, ...list.map((r) => r.w));
  for (const r of list) {
    const day = new Date(r.t).setHours(0, 0, 0, 0);
    const d = out.get(day) || { hours: 0, kwh: 0 };
    d.kwh += Math.max(0, r.w) / 1000;
    if (full >= threshold && r.w >= threshold) d.hours += Math.min(1, r.w / full);
    out.set(day, d);
  }
  return out;
};

export const pdNum = (st) => {
  const v = Number.parseFloat(st?.state);
  return Number.isFinite(v) ? v : null;
};
// A price typed by hand: a number, or text with a decimal comma or a currency ("0,1684", "0.25 €").
export const pdPrice = (v) => {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v !== "string") return null;
  const n = Number.parseFloat(v.trim().replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : null;
};
// A duration given as a number of seconds, "HH:MM:SS" or { hours, minutes, seconds }: in ms, null when there is none.
export const pdSpan = (v) => {
  let s = null;
  if (typeof v === "number") s = v;
  else if (typeof v === "string" && v.trim()) s = v.trim().split(":").reduce((n, part) => n * 60 + Number(part), 0);
  else if (v && typeof v === "object") s = Number(v.days || 0) * 86400 + Number(v.hours || 0) * 3600 + Number(v.minutes || 0) * 60 + Number(v.seconds || 0);
  return Number.isFinite(s) && s > 0 ? s * 1000 : null;
};
// When a sensor last reported: `last_reported` when the dashboard has it (the same value again counts), else its last
// change.
export const pdReadAt = (st) => {
  const at = Date.parse(st?.last_reported || st?.last_updated || "");
  return Number.isFinite(at) ? at : null;
};
// A power in W, an energy in kWh, whatever the sensor's unit.
export const pdWatts = (st) => {
  const v = pdNum(st);
  if (v == null) return null;
  const u = st.attributes.unit_of_measurement;
  return u === "kW" ? v * 1000 : u === "mW" ? v / 1000 : v;
};
export const pdKwh = (st) => {
  const v = pdNum(st);
  if (v == null) return null;
  const u = st.attributes.unit_of_measurement;
  return u === "Wh" ? v / 1000 : u === "MWh" ? v * 1000 : v;
};
export const pdLabel = (hass, id) => `${id} ${hass.states[id]?.attributes.friendly_name || ""}`;
export const pdDeviceOf = (hass, id) => hass.entities?.[id]?.device_id;
// Every visible entity of each device, in registry order.
export const pdDeviceEntities = rcPerRegistry((hass) => {
  const out = {};
  for (const [id, r] of Object.entries(hass.entities || {})) if (r.device_id && !r.hidden) (out[r.device_id] ||= []).push(id);
  return out;
});
export const pdIsPower = (hass, id) => {
  const st = hass.states[id];
  return !!st && id.startsWith("sensor.") && (st.attributes.device_class === "power" || ["W", "kW"].includes(st.attributes.unit_of_measurement));
};

// The power sensors of the home, most likely first: those of a device that also has a switch (a smart plug).
export const pdDevices = (hass) => {
  const ids = Object.keys(hass.states || {}).filter((id) => pdIsPower(hass, id) && !hass.entities?.[id]?.entity_category && !hass.entities?.[id]?.hidden);
  const plug = (id) => (pdDeviceEntities(hass)[pdDeviceOf(hass, id)] || []).some((e) => e.startsWith("switch."));
  return [...ids.filter(plug), ...ids.filter((id) => !plug(id))];
};

// The power sensor, the switch and the energy sensor of a device, from its `entity` (the power sensor or the plug's
// switch); `overrides` (`switch`, `energy`) win, `daily` telling whether the energy sensor is today's total (#86).
export const pdFind = (hass, entity, overrides = {}) => {
  const device = entity && pdDeviceOf(hass, entity);
  // An outlet of a multi-outlet plug is its own child device since Home Assistant 2026.12 (Matter, ZHA, HomeKit,
  // UniFi): its own entities first, then those of the plug it belongs to for the power and energy sensors of the whole
  // plug — never the plug's switch, which may turn every outlet off.
  const parent = device && hass.devices?.[device]?.parent_device_id;
  const own = (device && pdDeviceEntities(hass)[device]) || [];
  const ids = [...own, ...((parent && pdDeviceEntities(hass)[parent]) || [])];
  const plain = (id) => hass.states[id] && !hass.entities?.[id]?.entity_category;
  const isSwitch = (id) => /^(switch|input_boolean)\./.test(id);
  const power = entity && pdIsPower(hass, entity) ? entity : ids.find((id) => pdIsPower(hass, id) && plain(id)) || ids.find((id) => pdIsPower(hass, id));
  const sw = entity && isSwitch(entity) ? entity : own.find((id) => isSwitch(id) && plain(id));
  const energies = ids.filter((id) => hass.states[id]?.attributes.device_class === "energy");
  const daily = (id) => /today|daily|day|jour|heute|oggi|hoy|vandaag|dzi|hoje|azi|idag|i dag|днес|сегодня|сьогодні|ma\b|dnes|danes|šodien|σήμερα/i.test(pdLabel(hass, id));
  return {
    power: overrides.power || power,
    switch: overrides.switch || sw,
    energy: overrides.energy || energies.find(daily) || energies[0],
    dailyEnergy: typeof overrides.daily === "boolean" ? overrides.daily : overrides.energy ? daily(overrides.energy) : !!energies.find(daily),
  };
};

// Power history as points { t (ms), w (W) }, sorted, from Home Assistant's history (minimal response: `s` the state,
// `lu` the last update in seconds). With `breaks`, each unavailable or unknown stretch starts with a break { t, w: 0,
// gap: true }: no reading is carried across it, and it counts neither as energy nor as a cycle; without (a price's
// history), unavailable stretches are left out.
export const pdPoints = (rows, breaks = false) =>
  (rows || [])
    .map((r) => {
      const v = r.s ?? r.state;
      const t = Math.round((r.lu ?? Date.parse(r.last_updated ?? r.last_changed) / 1000) * 1000);
      return breaks && (v === "unavailable" || v === "unknown") ? { t, w: 0, gap: true } : { t, w: Number.parseFloat(v) };
    })
    .filter((p) => Number.isFinite(p.t) && Number.isFinite(p.w))
    .sort((a, b) => a.t - b.t);

// What the history says, up to `now`: the cycles (stretches at or above `threshold`, two of them merged when the power
// dropped below it for less than `gap` ms, as a washing machine soaks), each with its energy; the energy since
// `midnight`; and the curve's peak. Each point's power holds until the next one (a plug reports on change); a break
// (an unavailable stretch) counts nothing and ends a cycle for good.
export const pdAnalyse = (points, { now, threshold, gap, midnight }) => {
  const cycles = [];
  let today = 0;
  let peak = 0;
  let onMs = 0;
  let broken = false;
  const first = points[0]?.t ?? now;
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    if (p.gap) {
      broken = true;
      continue;
    }
    const end = Math.min(points[i + 1]?.t ?? now, now);
    if (end <= p.t) continue;
    peak = Math.max(peak, p.w);
    const from = Math.max(p.t, midnight);
    if (end > from) today += (p.w * (end - from)) / 3.6e9;
    if (p.w < threshold) continue;
    onMs += end - p.t;
    const kwh = (p.w * (end - p.t)) / 3.6e9;
    const last = cycles.at(-1);
    if (last && !broken && p.t - last.end < gap) {
      last.end = end;
      last.kwh += kwh;
    } else cycles.push({ start: p.t, end, kwh });
    broken = false;
  }
  // The share of the time at or above the threshold, over what the history covers.
  const duty = now > first ? onMs / (now - first) : null;
  return { cycles, today, peak, duty };
};

// A bread maker's phase in its running cycle `current`: baking from the first stretch the power held at or above
// `bake` (W) for `hold` ms or more — its element bakes the loaf in one long stretch; the short pulses of the element
// that warms the dough as it rises do not last — and from then on (the oven's thermostat may pause it); before that,
// kneading and rising. Once baked, the power under `bake` for `cool` ms (off, or keeping the loaf warm in short
// pulses well apart): done since it dropped. { phase, phaseSince } or { done: true, doneSince }.
export const pdBakePhase = (points, current, bake, now, hold = 3 * 60000, cool = 5 * 60000) => {
  let from = null;
  let baked = null;
  let high = null;
  for (let i = 0; i < (points || []).length; i++) {
    const p = points[i];
    const end = Math.min(points[i + 1]?.t ?? now, now);
    if (end <= current.start || p.t >= now) continue;
    if (p.gap || p.w < bake) {
      from = null;
      continue;
    }
    from ??= Math.max(p.t, current.start);
    if (baked == null && end - from >= hold) baked = from;
    // Once baked, a stretch goes on baking when it lasts or follows the last one closely (the oven's thermostat); a
    // short pulse well after it (keeping the loaf warm) does not.
    if (baked != null && (end - from >= hold || high == null || from - high <= cool / 2)) high = end;
  }
  if (baked == null) return { phase: "kneading", phaseSince: current.start };
  if (now - high >= cool) return { done: true, doneSince: high };
  return { phase: "baking", phaseSince: baked };
};

// Hours "HH:MM-HH:MM" as minutes since midnight { from, to } — "22h30-6h30", "22.30-06.30" and "22-6" too, "24:00" as
// an end; null when they do not parse.
export const pdHours = (hours) => {
  const m = /^\s*(\d{1,2})(?:[:h.](\d{2})?)?\s*[-–]\s*(\d{1,2})(?:[:h.](\d{2})?)?\s*$/i.exec(String(hours ?? ""));
  // 24:00 only as the end (midnight); no 24:30, no 24:00 as the start.
  if (!m || Number(m[1]) > 23 || Number(m[3]) > 24 || Number(m[2] || 0) > 59 || Number(m[4] || 0) > 59 || (Number(m[3]) === 24 && Number(m[4] || 0) > 0)) return null;
  return { from: Number(m[1]) * 60 + Number(m[2] || 0), to: Number(m[3]) * 60 + Number(m[4] || 0) };
};

// Whether `now` falls in `hours`, "HH:MM-HH:MM" (across midnight when the end comes first: "23:00-06:00").
export const pdQuiet = (hours, now) => {
  const h = pdHours(hours);
  if (!h) return false;
  const d = new Date(now);
  const t = d.getHours() * 60 + d.getMinutes();
  return h.from <= h.to ? t >= h.from && t < h.to : t >= h.from || t < h.to;
};

// Off-peak hours (`off_peak`): one "HH:MM-HH:MM" window or a list of them, each across midnight when its end comes
// first ("22:00-06:00"), the whole day when both ends are the same — or an on/off entity's id, alone or in a list with
// hours (both count).
const pdIsEntityId = (v) => typeof v === "string" && /^[a-z_]+\.\w+$/.test(v.trim());
const pdOffPeakParts = (spec) => (Array.isArray(spec) ? spec : String(spec ?? "").split(/[,;]/)).map((v) => String(v ?? "").trim()).filter(Boolean);
// The entity whose history gives windows (on meaning off-peak); null with hours alone.
export const pdOffPeakEntity = (spec) => pdOffPeakParts(spec).find(pdIsEntityId)?.trim() || null;
// The hours' windows as { from, to } minutes.
export const pdOffPeakHours = (spec) => pdOffPeakParts(spec).filter((v) => !pdIsEntityId(v)).map(pdHours).filter(Boolean);
// The parts that do not parse (neither hours nor the entity), to say so on the card.
export const pdOffPeakBad = (spec) => pdOffPeakParts(spec).filter((v) => !pdIsEntityId(v) && !pdHours(v));
// Windows { start, end } sorted, overlapping ones merged (new objects: the ones given are left as they are).
export const pdMergeWindows = (list) => {
  const merged = [];
  for (const w of [...list].sort((a, b) => a.start - b.start)) {
    const last = merged.at(-1);
    if (last && w.start < last.end) last.end = Math.max(last.end, w.end);
    else merged.push({ start: w.start, end: w.end });
  }
  return merged;
};

// Each time those windows open between `from` and `to` (ms): { start, end }, sorted, one that has begun but not ended
// included, overlapping ones merged. Local midnights, so a change of clock (summer time) keeps the hours as written.
export const pdOffPeak = (spec, from, to) => {
  const out = [];
  const hours = pdOffPeakHours(spec);
  if (!hours.length) return out;
  const day = new Date(from);
  day.setHours(0, 0, 0, 0);
  day.setDate(day.getDate() - 1);
  for (; day.getTime() < to; day.setDate(day.getDate() + 1)) {
    for (const h of hours) {
      const start = new Date(day).setHours(Math.floor(h.from / 60), h.from % 60, 0, 0);
      const close = new Date(day);
      if (h.to <= h.from) close.setDate(close.getDate() + 1);
      const end = close.setHours(Math.floor(h.to / 60), h.to % 60, 0, 0);
      if (end > from && start < to) out.push({ start, end });
    }
  }
  return pdMergeWindows(out);
};

// The stretches of an entity's history whose state passes `test`, as { start, end }, the one still going ending at
// Infinity.
export const pdSpans = (rows, test) => {
  const out = [];
  const steps = (rows || [])
    .map((r) => ({ t: Math.round((r.lu ?? Date.parse(r.last_updated ?? r.last_changed) / 1000) * 1000), on: test(r.s ?? r.state) }))
    .filter((p) => Number.isFinite(p.t))
    .sort((a, b) => a.t - b.t);
  for (const p of steps) {
    const last = out.at(-1);
    if (p.on && !(last && last.end === Infinity)) out.push({ start: p.t, end: Infinity });
    else if (!p.on && last && last.end === Infinity) last.end = p.t;
  }
  return out;
};
// The off-peak windows from an on/off entity's history (`on` meaning off-peak: a binary sensor, a schedule).
export const pdOnSpans = (rows) => pdSpans(rows, (s) => s === "on");
// The stretches a sensor's history spent unavailable or unknown.
export const pdGaps = (rows) => pdSpans(rows, (v) => v === "unavailable" || v === "unknown");
// How long `spans` cover of the window `w`, up to `now` (ms).
export const pdCover = (spans, w, now) => (spans || []).reduce((a, x) => a + Math.max(0, Math.min(x.end, w.end, now) - Math.max(x.start, w.start)), 0);

// A water heater stays hot a day or more: one with no hot water drawn may skip a night (its standby loss stays within
// its thermostat's hysteresis). Not heating is told only past this long without a heat-up.
const PD_NO_HEAT_MS = 36 * 3600000;

// A water heater that did not heat: no heat-up (power at or above `threshold`) for more than 36 hours, through the
// last two off-peak windows that closed — each wholly covered by the history (one it began before may have heated
// before the history starts), none excused: a window during which the plug's
// switch was off most of the time (`offs`, its stretches off; unknown when null) could not heat, and one mostly spent
// unavailable or unknown (`gaps`: the plug unreachable, its coordinator down — it may have heated unseen) has no data.
// Those windows since the last heat-up, oldest first; [] when it heated, or when it cannot be told.
export const pdMissed = (points, windows, { now, threshold, offs = null, gaps = null }) => {
  const first = points?.[0]?.t;
  if (first == null || !windows?.length) return [];
  let heat = null;
  for (let i = 0; i < points.length; i++) {
    const end = Math.min(points[i + 1]?.t ?? now, now);
    if (!points[i].gap && points[i].w >= threshold && end > points[i].t) heat = end;
  }
  const since = heat ?? first;
  if (now - since <= PD_NO_HEAT_MS) return [];
  const half = (spans, w) => pdCover(spans, w, now) * 2 > w.end - w.start;
  const closed = windows.filter((w) => w.end <= now && w.start > first && (heat == null || w.start >= heat));
  const lastTwo = closed.slice(-2);
  if (lastTwo.length < 2 || lastTwo.some((w) => half(offs, w) || half(gaps, w))) return [];
  return closed.filter((w) => !half(offs, w) && !half(gaps, w));
};

// The energy (kWh) and its cost from `from` to `now`: each step of the power history (W) priced at the price in force
// at the time (`prices`, a price sensor's history as {t, w} steps), a step split where the price changes. A tariff
// that changes during the day (peak and off-peak hours, Tempo, a spot price) is priced right, not at today's last price.
export const pdCostOf = (points, prices, from, now) => {
  let kwh = 0;
  let cost = 0;
  if (!points?.length || !prices?.length) return { kwh, cost };
  for (let i = 0; i < points.length; i++) {
    let t = Math.max(points[i].t, from);
    const end = Math.min(points[i + 1]?.t ?? now, now);
    while (t < end) {
      const k = prices.findLastIndex((p) => p.t <= t);
      const price = prices[Math.max(k, 0)].w;
      const until = Math.min(end, prices[k + 1]?.t ?? end);
      const e = (points[i].w * (until - t)) / 3.6e9;
      kwh += e;
      cost += e * price;
      t = until;
    }
  }
  return { kwh, cost };
};

// The status pill's place, decided by measurement after each render and each new width (the same rule on every
// ha-* card): on the title row, right after the title, only when the whole title and the pill's whole label fit there;
// otherwise on its own line under the subtitle; when the label is still cut there, or the text leaves the banner or
// runs over its ground strip, its dot alone on the title row. A card of 200 px or less shows the dot alone (CSS).
// A text's whole width (px, fractional), cut or not: its text measured by a range, which neither the ellipsis nor the
// box clips — scrollWidth and clientWidth are whole pixels, so a text cut by less than one went unseen.
export const pdTextWidth = (el) => {
  let w = 0;
  try {
    const range = el.ownerDocument.createRange();
    range.selectNodeContents(el);
    w = range.getBoundingClientRect().width;
  } catch {
    // No range (an old engine): the box's measures below.
  }
  return Math.max(w, el.scrollWidth > el.clientWidth ? el.scrollWidth : el.getBoundingClientRect().width);
};
export const pdPlacePill = (head, row, ground) => {
  if (!head) return;
  head.removeAttribute("data-wrap");
  head.removeAttribute("data-dot");
  const pill = row.querySelector(":scope > .bpill, :scope > .pill");
  const text = pill?.querySelector(".bpt, .pt");
  if (!text?.getBoundingClientRect || text.getBoundingClientRect().width <= 1) return;
  const name = row.querySelector(".title");
  const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
  const title = name ? pdTextWidth(name) + gap : 0;
  if (title + pill.getBoundingClientRect().width <= row.getBoundingClientRect().width + 0.05) return;
  head.setAttribute("data-wrap", "");
  const box = row.parentElement.getBoundingClientRect();
  const frame = head.getBoundingClientRect();
  const out = ground && (box.bottom > ground.getBoundingClientRect().top + 0.5 || box.top < frame.top - 0.5);
  if (pdTextWidth(text) > text.getBoundingClientRect().width + 0.05 || out) {
    head.removeAttribute("data-wrap");
    head.setAttribute("data-dot", "");
  }
};
