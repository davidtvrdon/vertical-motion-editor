# Component catalog

Preview everything without footage: `npm run studio`, then compositions **GalleryShort** / **GalleryLong** (every scene and overlay), **StylePreview** (8 frames that show the theme at a glance) and **PostRoll** (the outro).
Text props take any language (use the font's character set). All sizes adapt to 9:16 and 16:9 automatically. Colours, font, box style and backdrops come from the brand theme (style-guide.md).
Code: `src/components/scenes/index.tsx` (full-frame) and `src/components/overlays/index.tsx` (on top of the face).

## Scenes: full-frame cutaways

Used as `{"type": "scene", "scene": "<Name>", "props": {...}}` in `cuts[]`. `tone` is `secondary` (the deep brand colour, with the theme's secondary backdrop) | `paper` | `primary` (the accent colour as a field) | `dark`.
Captions stay on over scenes (scenes keep the caption band clear); set `"captions": false` on a cut only for a deliberate silent moment.

| Scene | Use when the speaker… | Props (★ = required) | Good length |
|---|---|---|---|
| `BigNumber` | says one striking number | ★`value` (number), `prefix`, `suffix` (" €", "×", " %"), `label`, `decimals`, `from`, `tone`, `count` (default `true`; `false` = the exact value lands at once: use it for real prices and results) | 1.5–2.5 s |
| `KineticTitle` | states the core claim | ★`text` (≤ 7 words), `highlight` (array of words to box), `tone` (default primary) | 2–3 s |
| `Versus` | compares two things | ★`left` / ★`right` = `{label, value?, image?}`, `title`, `tone` | 2.5–3.5 s |
| `BarChart` | compares 2–5 quantities (bars grow; value labels show only the real values) | ★`bars` = `[{label, value}]`, `title`, `unit`, `highlight` (index), `tone` | 3–4 s |
| `ListScene` | enumerates 2–5 items | ★`items` (strings ≤ 3 words), `title`, `tone` (default primary) | 2.5–4 s |
| `ProductShowcase` | names a product (hero moment) | ★`image`, ★`name`, `detail`, `price`, `tone` | 2–3 s |
| `QuoteCard` | quotes someone | ★`quote` (≤ 90 chars), `author`, `tone` (default dark) | 3–4 s |
| `ChapterCard` | (long form) starts a new topic | ★`title`, `number`, `tone`, `sound` (optional audio file) | 2.5 s |
| `LogoSting` | logo reveal: your logo (or brand name) drops in, optional tagline | `text` (overrides the logo/name), `tagline` (default: brand tagline), `tone`, `sound` | 2.5 s |
| `ChatMock` | describes prompting / chatting with an AI | ★`messages` = `[{from: "user"\|"ai", text, instant?}]` (user messages type out, AI shows thinking dots then answers; `instant` = already on screen, for continuing a chat in a later cut), `title` (window name, e.g. "ChatGPT"), `tone` (default secondary), `placeholder` | 2–4 s |
| `FlowDiagram` | explains a chain / cause → effect / process | ★`nodes` (2–4, ≤ 12 chars each), `labels` (text on each arrow), `title`, `highlight` (index, default last), `tone` | 2–3 s |
| `BigQuestion` | raises an open question | ★`text` (the question, ≤ 7 words), `tone` | 2–3 s |

`KineticTitle` also takes `highlightStyle: "box" | "marker"` (marker = a felt-pen swipe behind the word). `ListScene` dims earlier items as each new one lands.

### Schematic build-up scenes (`src/components/scenes/schematics.tsx`)

**Prefer these over text cards.** Each one shows *how* something works in 2–4 steps: an element lands, then connects, then the result appears.
Map the content to a mechanism first ("what would a whiteboard sketch of this sentence look like?"), then pick one.

| Scene | Shows | Props (★ = required) | Good length |
|---|---|---|---|
| `DecisionCard` | an input (message, request) gets checked step by step, then a timer proves speed | ★`input`, `inputLabel`, ★`checks` = `[{q, a, hot?}]` (q ≤ 12 chars), `timer` ("0,4 s"), `instant` (n checks already resolved: continue the card in a later cut), `tone` | 2.5–3.5 s |
| `SortingPipeline` | items stream into a processor and get routed into bins (automation, triage) | ★`box`, ★`bins` (2–3, ≤ 9 chars), `items`, `itemLabel` (emoji), `tone` (secondary) | 3 s |
| `Blockers` | obstacles stack up, get struck through, then the result lands | ★`blockers` (1–3, ≤ 11 chars), ★`result`, `title`, `tone` | 3–3.5 s |
| `GrowthCurve` | an exponential curve draws itself; release dots crowd together | `title`, `label`, `dots`, `tone` (secondary) | 3–4 s |
| `IntervalTimeline` | a vertical timeline where the gaps shrink (things arriving faster) | ★`gaps` (e.g. ["years","months","weeks","days"]), `title`, `start`, `end`, `tone` | 3–4 s |
| `ReleaseRace` | new releases land before the "testing" bar of the previous one fills | ★`interval` ("7–9 days"), `models`, `human`, `tone` | 4–5 s |
| `Outgrow` | a person and an AI column; the column grows past the head ("over their head") | `label`, `human`, `tone` (secondary) | 3.5–4 s |
| `PredictionCard` | a checklist: fulfilled items ticked, the open one pulses with a marker | ★`title`, ★`items` = `[{text, done?}]` (≤ 3 items, ≤ 16 chars), `tone` | 3–4.5 s |
| `Trajectory` | a path from "today" heading to a flagged destination (risk, goal) | ★`to`, `from`, `tone` (dark) | 3–4 s |
| `Gauge` | a needle moving (threat rising, speed slowing) | ★`label`, `from`/`to` (0–1), `low`, `high`, `tone` | 3–3.5 s |

### Media scenes (`src/components/scenes/media.tsx`): the user's own photos and clips, shown unaltered

Paths are inside the project (`assets/…`). Pass `aspect` (width/height of the file) so the card fits. They skip the film look, and a cut with a photo or clip can also carry `"raw": true` (no grain, no tint).

| Scene | Shows | Props (★ = required) | Good length |
|---|---|---|---|
| `PhotoStack` | 2–4 prints tossed onto the table one after another, taped, each with its label | ★`photos` = `[{src, label?, aspect?, fit?}]`, `title`, `aspect`, `tone` | 3–4.5 s |
| `Callouts` | one photo with labelled parts: ring, leader line, label landing one by one | ★`src`, ★`callouts` = `[{x, y, label, dx?, dy?}]` (x, y = 0–1 of the photo), `aspect`, `title`, `tone` | 2.5–4 s |
| `ZoomLens` | a loupe grows on one spot and magnifies it ("look at this detail") | ★`src`, ★`focus` = `{x, y}`, `zoom` (2.6), `label`, `aspect`, `tone` | 3–4 s |
| `ScreenClip` | a product video / screen recording playing in a card with a label | ★`src` (mp4), `trim`, `rate`, `aspect`, `label`, `tone` | 3–5 s |
| `Lineup` | a film strip of product shots; the one in focus grows and gets its label | ★`photos` = `[{src, label, aspect?}]`, `title`, `aspect`, `tone` | 3–4.5 s |
| `DocumentHighlight` | "the document says so": a page (article, press release, filing; screenshot or PDF page as PNG) tilted on a dark desk, pushing in toward the marked line; highlighter strokes sweep the lines that carry the claim, then the key words/number are reset in big type under the page | ★`src`, `marks` = `[{x, y, w, h}]` (0–1 of the page, x/y = top left of the line), `pull` (≤ ~24 chars), `pullSub`, `aspect` (0.75), `tilt` (−1.5), `tone` (`black`) | 3–4.5 s |
| `Hero` | one photo edge to edge (or whole, on paper) with a slow push, or a pan across a wide picture, and ONE big label: prefer it over any diagram when a photo of the subject exists | ★`src`, `label`, `sub`, `fit`, `pan` = [x0, x1], `focusY`, `aspect`, `labelAt`, `tone` | 2.5–4 s |

### Object scenes (`src/components/scenes/devices.tsx`): one physical idea drawn in code

| Scene | Shows | Props (★ = required) | Good length |
|---|---|---|---|
| `LockedGrid` | a grid of app tiles: the first ones open, the rest get locked, a stamp lands ("not open yet") | ★`open` (names), `locked` (count), `stamp`, `title`, `tone` | 3.5–4.5 s |
| `SignalBars` | the Wi-Fi symbol drops arc by arc, a stamp lands ("problem") | `label`, `verdict`, `tone` | 3–3.5 s |
| `PortPlug` | a device with a row of ports; a cable clicks into the right one or bounces off a missing socket | ★`device`, ★`ports` = `[{label, ok}]`, ★`plug` (label of the port), `note`, `tone` | 3.5–4.5 s |
| `Thermometer` | a thermometer fills with the accent colour until the label lands ("overheated") | `label`, `verdict`, `tone` | 3.5–4 s |

### Web scenes (`src/components/scenes/web.tsx`)

| Scene | Shows | Props (★ = required) | Good length |
|---|---|---|---|
| `LookAlike` | one website mock-up changes brand (name + colour) every 20 % of the cut while the layout never moves; tags land on the repeated traits, then a stamp ("same site") | `skins` = `[{name, accent}]` (3 defaults), `tags` (≤ 3, default "3 columns", "round corners", "soft shadows"), `stamp`, `tone` (secondary) | 4.5–5 s |
| `SiteWall` | a wall of sites appearing faster and faster: everyone can make one now, all the same layout, different brand | `cols`, `rows`, `tone` | 3–4 s |
| `SiteBuild` | "vibe coding": a prompt types out in a bar, then the site assembles itself below it | `prompt`, `skin`, `tone` | 3.5–4.5 s |
| `ImageWipe` | two images of the same thing; a wipe sweeps from `a` to `b` (plain → "AI look", before → after) | ★`a`, ★`b`, `aspect`, `labels` = [left, right], `tone` | 3–4 s |

### Story scenes (`src/components/scenes/stories.tsx`)

For news-style statements: who wins, who lags, who overtakes, who plugs in, few vs. everyone.

| Scene | Shows | Props (★ = required) | Good length |
|---|---|---|---|
| `Crowd` | a few highlighted people (big), then the grid fills with everyone ("for the masses", "anyone could") | ★`toLabel`, `fromLabel`, `few`, `tone` (secondary) | 3.5–5 s |
| `Verdict` | winner/loser of the month: 🏆 or 👎 drops, the name lands on a podium, and the reasons tick in | ★`name`, `kind` ("winner"/"loser"), `reasons` (≤ 3, ≤ 18 chars), `title`, `tone` | 3–4 s |
| `RankSwap` | a ranking where the challenger's bar grows and overtakes the leader, then gets the crown | ★`title`, ★`items` (2–4), `challenger` (index), `tone` | 3–4 s |
| `Hub` | an ecosystem opens: the lock springs open, and third parties fly in and plug into the centre | ★`center`, ★`satellites` (3–6, ≤ 9 chars), `caption`, `tone` | 3–4 s |
| `LaggardRace` | lanes on a track: the leaders sprint, the laggard crawls (🐌), and a stamp lands | ★`leaders` (2–3), ★`laggard`, `label`, `tone` (dark) | 4–5 s |
| `OrgChart` | span of control: one boss with a handful of named reports (short tree), then another boss with `count` people wired straight to them while a counter runs up; the first tree dims, a stamp lands ("60 ľudí priamo pod šéfom") | ★`top` = `{name, reports}` (3–6, ≤ 9 chars), ★`bottom` = `{name, count}` (≤ 80), `label`, `tone` (paper) | 4–5 s |

### World scenes (`src/components/scenes/worlds.tsx`)

Familiar objects and places for recurring tech-news moments. Each has its own visual language, so use them to keep consecutive videos from looking alike.

| Scene | Use when the speaker… | Props (★ = required) | Good length |
|---|---|---|---|
| `PhoneNotification` | announces a launch or news; "a notification arrived" | ★`notifications` = `[{app?, title, text?}]` (1–3; newest last), `time`, `tone` | 3–4 s |
| `EventTimeline` | tells a history: "in 2017… then… today" | ★`events` = `[{date, label}]` (2–4), `title`, `highlight` (index, default last) | 3.5–5 s |
| `MoneyFlow` | an investment, a payment or a deal: "Company A invested 13 billion in Company B" | ★`from`, ★`to`, ★`amount`, `prefix`, `suffix`, `decimals`, `label`, `coin` ("€"/"$") | 3–4 s |
| `Balance` | weighs pros and cons: "is it worth it?" | ★`left`/★`right` = `{label, items?}`, `heavier` ("left"/"right"), `title` | 3.5–4.5 s |
| `SearchBar` | "when you google…", people search for X | ★`query`, `results` (≤ 3), `engine` (plain text, no logos) | 3–4 s |
| `PriceTag` | talks about a price or a price change | ★`product`, ★`newPrice`, `oldPrice` (struck out), `note` ("per month") | 2.5–3.5 s |
| `CalendarDate` | names a date: a launch day, a deadline | ★`day`, ★`month`, `label`, `flips` | 2.5–3.5 s |
| `WorldMap` | names countries or regions (US vs China, Europe, Estonia) | ★`pins` = `[{label, place}]` (place: usa, europe, canada, brazil, uk, germany, france, china, japan, korea, india, israel, africa, australia, … (Slovak and Czech names work too)) or `{label, x, y}` (0–1), `connect`, `title` | 3–4 s |
| `LayerStack` | explains layers: chip → model → app, a tech stack | ★`layers` (bottom → top, 2–4), `highlight`, `title` | 3–4 s |
| `BeforeAfter` | an upgrade or improvement: "it took 8 hours, now 8 minutes" | ★`before`/★`after` = `{title, lines?}`, `labels` | 3–4 s |
| `Newspaper` | big news, "officially confirmed" | ★`headline`, `paper`, `sub`, `date`, `stamp` ("Official", "Breaking") | 3–4 s |
| `Battery` | battery life, or anything draining or filling up | ★`to`, `from` (default 100), `label`, `suffix` | 2.5–3.5 s |
| `Terminal` | code, AI agents, developers, "you type a command" | ★`lines` = `[{t: "cmd"\|"out", text}]` (2–4), `title` | 3–4.5 s |
| `Acquisition` | "X buys Y", a merger | ★`buyer`, ★`target`, `price` | 3–3.5 s |
| `SocialPost` | quotes a post by someone | ★`name`, ★`text` (≤ 90 chars), `handle`, `likes`, `reposts` | 3.5–4.5 s |
| `Spreadsheet` | talks about tables, Excel / Google Sheets, tracking work in a sheet | ★`columns` (2–3, ≤ 9 chars), ★`rows` (2–4 rows of short strings), `title` (window name, plain text, no logos), `highlight` (row index, default last; fills red at the end), `tone` | 2.5–3.5 s |

**Variety across videos:** `validate_plan.py` warns when a scene type was already used in 2 of your last 3 videos, or twice in the same video. Treat it as a cue to pick a different scene for the same idea. Most ideas fit 2–3 scenes: a price change → `PriceTag` / `BeforeAfter` / `BigNumber`; a history → `EventTimeline` / `CalendarDate` / `Newspaper`.

Timing inside scenes is proportional to the cut length, so shorten or lengthen the cut to land the key step on its word.
Keep text short: scene text is set at 70–110 px, so long strings wrap.

## Topical scene kits

Scenes built for particular subjects. Their texts are props, so they work for any story on the subject; check the defaults
in the Gallery (`npm run studio` → Gallery) before using one.

### Space scenes (`src/components/scenes/space.tsx`)

| Scene | Use when the speaker… | Props (★ = required) | Good length |
|---|---|---|---|
| `VoyagerFlight` | talks about a probe far away: the Voyager drawn in code glides through a parallax starfield, a dashed trail grows behind it, a distance counter runs up to `distance` and a years counter to `years`, a badge lands at the end | `distance` (25), `unit` ("mld km"), `years` (50), `since` ("1977"), `note` ("≈ 1 light day"), `label` ("Voyager 1"), `tone` (black) | 4–5 s |

### Moon, rocket and Voyager scenes (`moonScenes.tsx`, `rocketScenes.tsx`, `voyagerScenes.tsx`, kit in `spaceKit.tsx`)

All drawn in code in the brand look (flat fills, black outlines, hard shadows), on their own dark-space or paper backgrounds: **no blue tones, no `tone`/`bg` props**. Drawing primitives live in `spaceKit.tsx` (`Stars`, `MoonDisc`, `Ground`, `Reactor`, `RocketShape`, `Flag`, `Burst`, `Earth`, `Trefoil`, `Tag` labels). **If the speaker mentions a rocket or a reactor, draw one** (`RocketShape`, `Reactor`).

| Scene | Shows | Props | Length |
|---|---|---|---|
| `MoonDayNight` | the Moon with a lit and a dark half, a 28-day ring, temperatures on each side | `day`, `night`, `dayTemp`, `nightTemp` | 3.5–4.5 s |
| `CraterReactor` | a crater in shadow, a dead solar panel (struck out), a reactor glowing on the floor | `label`, `sub` | 4–5 s |
| `SunlightFalloff` | Sun on top, planets down the page, a sunlight bar shrinking 100 % → 1 % | `upTo` (3 = to Jupiter, 4 = Saturn), `instant` (planets already shown: continue in a later cut) | 3–5 s |
| `ReactorPowers` | one reactor feeds base, rover, drill and heating through glowing lines | `label` | 4–5 s |
| `PoleRace` | the Moon with its south pole; two landers race, the first plants a flag | `label` | 3.5–4.5 s |
| `LunarRules` | a signpost with boards swinging out: what may be mined, norms, movement | `rules`, `title` | 4–5 s |
| `LunarLanding` | a lander with a folded reactor touches down, the reactor unfolds, year counts up | `year`, `from`, `label` | 4–5 s |
| `TwoBases` | lunar bases each with a reactor; `show: ["usa","cn"]`, `instant: ["usa"]` continues | `show`, `instant`, `usaLabel`, `cnLabel`, `cnSub` | 4–5 s |
| `RocketLaunch` | a rocket with a reactor capsule on its tip lifts off and bursts apart | `label` | 4–4.5 s |
| `ReactorFall` | the capsule falls, hits the ground, cracks open and glows | `label` | 4–4.5 s |
| `Fallout` | top view: a cloud spreads from the impact; houses in its path turn red | `label` | 4–5 s |
| `OneInAHundredThousand` | a dot field zooms out until one red dot is lost in it | `big`, `label` | 4–5 s |
| `WeighIt` | a scale: reactor on one pan, explosion on the other | `title`, `left`, `right` | 3.5–4 s |
| `RiskEquation` | RISK = CHANCE × CONSEQUENCES, each term with its own icon | `chance`, `note` | 4 s |
| `VoyagerPair` | Voyager 1 and 2 gliding, a "1977" stamp; `top` reserves room for a name card | `year`, `top` | 4–5 s |
| `SolarSystemExit` | orbits seen from above, the probe's path passes the giant planets and leaves | `out` | 4–5 s |
| `RTGDiagram` | a plutonium generator in cutaway: heat → electricity → computer, radio, instruments | `title` | 4–5 s |
| `FirmwareUpload` | data packets travel from Earth to Voyager, a progress bar fills | `label`, `distance` | 4–5 s |
| `SignalPing` | a pulse takes a light-day out and back | `oneWay`, `title`, `end` | 4–5 s |

### Orbital data-centre scenes (`orbitScenes.tsx`, an episode)

Drawn in code in the same flat brand look, on dark space or paper backgrounds (no `tone`/`bg`). `Sat` (a satellite with two solar wings) is exported for reuse.

| Scene | Shows | Props | Length |
|---|---|---|---|
| `SunBake` | the Sun fires rays at a satellite, its body turns red, a temperature tag climbs | `label`, `temp`, `unit` | 3.5–4.5 s |
| `NoAirCooling` | top: on Earth air molecules carry heat off a pot, it cools; bottom: vacuum, the chip stays red despite −270 °C | `top`, `bottom`, `outside`, `verdict` | 4–5 s |
| `RadiatorPanel` | "1 kW = 2 notebooky", a radiator unfolds tile by tile, area counter to 2,5 m² | `power`, `area`, `unit` | 4–5 s |
| `PitchRadiator` | a football pitch from above turns into a radiator, a tiny circled satellite at its corner, tons tag | `label`, `tons` | 4–5 s |
| `CarAnalogy` | hatchback vs sports car with price bars and a ratio, then labels flip to Earth / Space | `left`, `right`, `ratio`, `leftAfter`, `rightAfter`, `ratioAfter`, `flip` (fraction; >1 = no flip), `instant` (continue in a later cut) | 3–5 s |
| `PermitOrbit` | a building permit gets a REJECTED stamp, a satellite lifts off to an orbit arc | `doc`, `stamp`, `to` | 4–5 s |
| `BoxToSwarm` | one big data-centre box cracks into dozens of satellites that settle into a laser-linked swarm | `before`, `after`, `stage` (`all` / `box` = only the box / `swarm` = continue from the box) | 4–5 s |
| `SatelliteShell` | the Earth with a shell of satellites filling up while a counter runs | `from`, `to`, `label`, `split` (when the count starts) | 4–5 s |
| `BoosterLanding` | a booster drops on its flame onto a ship in the sea, legs out, touchdown | `label`, `ship` | 4–5 s |
| `LaunchCadence` | a year strip with a few launches vs a strip packed with launches, flight counter | `now`, `need`, `flights`, `flightsLabel` | 4.5–5 s |
| `OrbitPass` | low orbit around the Earth, the satellite hands its link from one ground station to the next | `period`, `stations`, `label` | 4–5 s |
| `LatencyRace` | Berlin → Frankfurt and back vs Berlin → satellite and back, ms counters, verdict | `city`, `ground`, `groundMs`, `orbitMs`, `verdict` | 5 s |
| `FiberVsVacuum` | light in a glass fibre vs in vacuum, the vacuum pulse wins | `top`, `bottom`, `gain` | 4–5 s |

### AI-filmmaking scenes (`src/components/scenes/filmScenes.tsx`)

Drawn in code on paper (flat fills, black outlines, hard shadows). No `tone` prop; `bg` per cut still works.

| Scene | Use when the speaker… | Props | Length |
|---|---|---|---|
| `CroppedPhoto` | says everyone takes nice photos / AI output looks fine but misses something: a phone snaps a person (flash), the frame cuts them at the shins, the missing legs appear dashed below, a red loop circles the crop, the verdict lands | `title` ("Nice photo"), `label` ("feet cut off") | 4–5 s |
| `CarGlitch` | describes an AI-video physics error: a car drives in, the driver sits in the window, legs poke out through the door with an RGB glitch, a red loop and the verdict | `title` ("AI video"), `label` ("legs through the car") | 4–5 s |
| `RefsToScene` | explains reference images → generator → scene: 3 reference cards (street, characters, a prop) drop in and slide into the generator box, a progress bar fills, a film strip of shots rolls out | `refs` (3 labels), `engine` ("Seedance"), `result` ("30 s · several shots") | 4–5 s |
| `BurningCash` | calls something a waste of money ("burning money", buying credits/ads): a banknote with the amount lands, catches fire from the bottom edge and burns away, then a stamp lands | `amount` ("1 000 €"), `label` ("kredity"), `stamp` ("burning money") | 3.5–4.5 s |

`GuestCard` (overlay): the guest's name on a primary-colour box and "role · company" on a dark box, one line each, auto-fit; put it in the first 3 s (`{"name": "Jane Doe", "role": "Guest", "company": "Acme Labs"}`). Add `"free": true` when it sits on top of a full-frame scene.

**Captions are always one line**: the type shrinks until the chunk fits the safe width.

### Orbit, swarm and launch scenes (`swarmScenes.tsx`, `launchScenes.tsx`, kit in `orbitKit.tsx`)

Data centres in space, drawn in code in the brand look (flat fills, black outlines, red accents, no blue, generic rockets with no real logos or liveries). Like the Moon/rocket scenes they bring their own space or paper background: **no `tone`/`bg` props**. Kit: `Sat` (compute satellite, `state` ok/dead/new), `DataHall`, `Laser`, `Booster`, `HeavyRocket`, `EarthLimb`, `swarmPoints`. Every prop has a Slovak default.

| Scene | Shows | Props | Length |
|---|---|---|---|
| `BoxOnRocket` | a factory-sized data hall strapped on a rocket strains, tilts; NOT REALISTIC stamp | `title`, `label` | 3–4 s |
| `BoxBurstSwarm` | a data hall over the Earth bursts into small satellites that spread into a laser-linked swarm | `label`, `n`, `instant` (start as swarm) | 3.5–4.5 s |
| `DroneShow` | night skyline; lit drones rise and form a satellite outline | `label` | 3.5–4.5 s |
| `SatCount` | the Earth with orbit rings filling with satellites, counter `from` → `to` | `from`, `to`, `label`, `note` | 3.5–4.5 s |
| `ProvenTech` | a satellite shrugs off radiation behind a shield; checklist ticks | `items`, `label` | 3.5–4.5 s |
| `PlantTimer` | a nuclear plant built block by block, years counter to 10+, a data hall waiting with a loose plug | `years`, `label`, `wait` | 3.5–4.5 s |
| `PanelFactory` | a conveyor turns out solar panels; "panels for one data centre" bar barely moves | `label`, `note` | 3–4 s |
| `FarPlant` | camera pans from the data hall along a pylon line to a distant plant | `label` | 3–4 s |
| `SolarOrbit` | top: satellite in constant sun, full bar; bottom: ground panel under clouds and night, low bar; 5–8× | `mult`, `label` | 3.5–4.5 s |
| `NoNeighbours` | protest signs around a data hall in a field → the satellite alone in orbit, house and water crossed out | `signs`, `label` | 4–5 s |
| `ThrowawayRockets` | three rockets launch; spent stages and banknotes fall into the sea | `label` | 3.5–4.5 s |
| `BoosterReturn` | a booster descends on its flame, legs out, lands on a sea platform | `label` | 3.5–4.5 s |
| `ShuttleGap` | timeline: winged orbiter 1981–2011, hatched gap, returning booster 2015 | `from`, `end`, `back`, `gap` | 4–5 s |
| `LaunchCalendar` | a year with a few launches marked → a 24 h dial filling with launches | `now`, `need` | 4–5 s |
| `LaunchTally` | launches from one pad faster and faster, counter to `target` flights | `target`, `label` | 3–4 s |
| `NoPitStop` | a broken satellite heads for a PIT board with crew in orbit; big red X | `label` | 3–4 s |
| `SwapOut` | 3×3 linked swarm: the middle one dies and drifts off, a new one flies in, links return | `label` | 3.5–4.5 s |
| `Deorbit` | a dead satellite nudged down, glows in the atmosphere, burns up into sparks | `label` | 3–4 s |
| `JunkOrbit` | dead satellites clump on a parking orbit; a rocket comes to collect them | `label` | 3.5–4.5 s |
| `ServiceArm` | a robotic arm reaches a cracked radiator panel, welds, tick | `label` | 3.5–4.5 s |
| `ModularLink` | an older and a newer satellite swap data over one shared plug standard | `left`, `right`, `label` | 3–4 s |

### Maps & topical machines (`src/components/scenes/maps.tsx`, `topical.tsx`)

Times named `at` / `…At` are **seconds from the scene start**, so each step lands on its word (look the word up in `transcript.json`). All of them also work inside the `Explainer` card.

| Scene | Use when the speaker… | Props (★ = required) | Good length |
|---|---|---|---|
| `CountryMap` | names concrete countries/regions: real Natural Earth borders, the named countries light up / get hit / get ruled out on their word; arcs for deliveries or routes | `view` ("gulf", "europe", "central-europe", "world" or `[lonMin, latMin, lonMax, latMax]`), ★`marks` = `[{country, label?, at?, style: "highlight"\|"hit"\|"no"\|"pin", dx?, dy?}]` (Slovak or English names; `"EU"` = the 27 members), `routes` = `[{from, to, at?, label?}]`, `title`, `tone` | 3.5–5 s |
| `CloudCrash` | "put it in the cloud, nothing will happen" → it happened: racks fly into a cloud; at `crashAt` it cracks, LEDs go red, `crash` stamp lands | `promise`, `crash`, `crashAt`, `label` ("cloud"), `instant` (already uploaded: continuation), `tone` (blue) | 3–4.5 s |
| `DataCenters` | data centres / regions / zones; strikes, outages, lost data; restore progress that fails | ★`centers` = `[{label, sub?, at?, subAt?, hitAt?}]` (1–3; `-1` = already there/hit), `title`, `status` = `{text, at, fail?, result?}`, `tone` | 3–5 s |
| `RecordingGlasses` | camera glasses, covert filming, privacy: a REC light, a viewing cone, viewfinder brackets lock onto people, `stamp` | `people` (3), `frameAt`, `stamp` = `{text, at}`, `label`, `tone` (black) | 3–4.5 s |
| `Rename` | a product gets a nickname / is rebranded: official name, comments pop, name struck (`strikeAt`), new name drops (`toAt`), gloss (`sub`) | ★`from`, ★`to`, `brand`, `comments`, `commentsAt`, `strikeAt`, `toAt`, `sub`, `subAt`, `instant`, `tone` | 3–4 s |
| `Interview` | "they asked X in interviews": microphones fly in at a person, a question types out at `qAt` | ★`name`, `question`, `qAt`, `mics` (3), `tone` (blue) | 3–5 s |
| `Dodge` | someone dodges a question / avoids an answer: a "?" flies at them, they lean out of the way at `dodgeAt` | ★`name`, `question` ("?"), `dodgeAt`, `label` ("dodged the question"), `tone` (red) | 2.5–3.5 s |
| `Cluster` | "X thinks like A and B, not like C and D": the subject slides next to one group, the other dims (≈ / ≠) | ★`subject`, ★`near` / ★`far` = `{label?, items[]}`, `moveAt`, `farAt`, `tone` | 3–4.5 s |
| `Deal` | a deal / agreement (confirmed or guessed): two parties meet, a contract drops, a signature draws, a stamp ("?" / "✓") lands; `"EU"` draws the EU flag | ★`left`, ★`right`, ★`doc`, `stamp`, `docAt`, `stampAt`, `tone` | 3–4.5 s |

**Variety across videos:** `validate_plan.py` warns when a scene type was already used in 2 of your last 3 videos, or twice in the same video. Treat it as a cue to pick a different scene for the same idea. Most ideas fit 2–3 scenes: a price change → `PriceTag` / `BeforeAfter` / `BigNumber`; a history → `EventTimeline` / `CalendarDate` / `Newspaper`.

Timing inside scenes is proportional to the cut length, so shorten or lengthen the cut to land the key step on its word.
Keep text short: scene text is set at 70–110 px, so long strings wrap.

### 2026 scenes (`src/components/scenes/run2026.tsx`, an episode)

| Scene | Shows | Props (★ = required) | Good length |
|---|---|---|---|
| `ThreadZoom` | a screenshot of a post and its reply on a card; the camera pushes into each post in turn, a marker sweeps the key words, the logo-poster cursor clicks, a name tag swaps. **Shown unaltered (RAW).** | ★`src`, `aspect` (w/h, default 595/626), `beats` = `[{at (0–1 of the scene), x, y, zoom, label, sub, marks: [{x,y,w,h}], click: {x,y}}]` (all coordinates are fractions of the screenshot; a zoom above ~1.4 gets soft on small screenshots, and text lines that span the full width need zoom ≈ 1) | 4–5 s |
| `ReelDuo` | one or two silent video clips (a person each) as tilted cards with name tags and a joiner (`vs`, `×`); one clip alone is centred. **RAW.** | ★`a`, `b` = `{src, label, sub, trim, aspect}`, `joiner` | 3–4 s |
| `WindowStack` | app windows drop one onto another, dashed lines connect them to an agent icon, a badge lands | ★`windows` = `[{label, icon}]` (≤ 4; icon = a file in `brand/post-roll`, e.g. `chat-dots`, `monitor`, `laptop`), `badge`, `agent` | 3.5–4.5 s |
| `AutoBadges` | an app wireframe; check-badges fly in from the sides and stamp onto it | ★`badges` (≤ 4, ≤ 18 chars), `app`, `title` | 3–4 s |

Prepare user clips first: crop to a square around the person, scale to ~640 px, 30 fps, drop the audio, trim to the part you need (`ffmpeg -an -vf "crop=…,scale=640:640,fps=30"`), and put them in `assets/`. Never alter the picture itself (no tint, no grain).

### 2026 poster look: icons, backdrop, face window

| Piece | What | Props |
|---|---|---|
| `bg: "poster"` / `plan.sceneBg: "poster"` | beige drifting dot lattice + 3D icons floating, bobbing, tilting at the edges (none in the caption band) | per cut `icons: ["robot","chip",…]` (names in `public/brand/post-roll/`: battery bell bulb chat chat-dots chat-red chip cloud cursor gamepad globe headphones heart laptop logo mic monitor phone play play-red robot server terminal watch wifi) |
| `IconFlow` scene | chain of big 3D icons with labels joined by arrows | ★`nodes` = `[{icon, label}]` (2–4), `labels` (text on arrows), `title`, `highlight`, `tone` |
| `IconStat` scene | one big icon + a number counting up | ★`icon`, ★`value`, `prefix`, `suffix`, `label`, `decimals`, `tone` |
| `IconPop` overlay | icon pops in beside a brand box, in the band above the face window | ★`icon`, ★`text`, `sub`, `color`, `side` ("left"/"right") |
| `plan.faceCard` | the talking head in a smaller framed window on the poster backdrop, always | `{w: 0.88, h: 0.44, bottom: 0.622}` fractions of the frame |
| `focusTrack[].region` | in a side-by-side two-shot show only one person's half | `{x0, x1, y}` (0–1 of the source; keep x0 ≥ 0.5 + a margin for the right half) |
| `cut.brightness` | lift dark b-roll after the tint | number, 1.9 for dark stock |

### Split-screen overlays (two speakers stacked)

The on-face overlays are **skipped** during split-screen so both people stay visible. These live **on the seam** between the halves (they cover only a shoulder strip) and get `speaker` ('top' | 'bottom' = who talks, from `layout.speakers`) automatically. They are drawn only inside a split-screen stretch (the validator warns otherwise).

| Overlay | Use | Props (★ = required) |
|---|---|---|
| `VsSeam` | "A vs B" between the two people: name chips either side of a black VS block; the talker's chip is red | ★`left`, ★`right` (≤ 12 chars), `vs` |
| `SeamTicker` | a full-width black tape across the seam naming the topic, scrolling; optional 3D icon at the left | ★`text` (≤ 60), `icon` |
| `NameTags` | name plates at the outer sides of the seam; the talker's plate is red and lifts. Once at the start of a split | ★`top`, ★`bottom` |
| `SeamBadge` | one compact keyword/number on the seam | ★`text` (≤ 14), `sub`, `color` |

Other ways to put a graphic into a split-screen: `props.seam: true` on any on-face overlay (forced to `position: seam`, no tilt), `props.panel: true` (a panel covering the **listener's** half, the speaker stays visible), `props.free: true` (drawn as is, over a full-frame cut), or a full-frame cutaway. Prefer seam overlays when the idea is a label, a vs, a topic or a name; prefer a cutaway when the idea is a diagram.

### Fresh scenes (`src/components/scenes/fresh.tsx`)

| Scene | Shows | Props | Length |
|---|---|---|---|
| `PriceDrop` | two bars: what it costs to make vs. the retail price, the second lower, a stamp ("below cost") | `top`, `bottom`, `stamp`, `tone` | 3–4 s |
| `CallLog` | a big counter (calls per week) above a list of outgoing calls to one destination | `title`, `to`, `value`, `suffix`, `tone` | 3–4 s |
| `LeakPipe` | a source on a vertical pipe; drops leak out sideways towards a destination; a stamp lands | `source`, `leak`, `out`, `stamp`, `tone` | 3.5–4.5 s |
| `NeedleGrid` | a grid of dots, one call = one dot; a single highlighted dot is found ("1 in 100,000") | `title`, `hit`, `caption`, `tone` | 3.5–4.5 s |
| `Myth` | a claim on a card is struck through, a MYTH stamp lands, the real explanation appears below | `claim`, `verdict`, `note`, `strikeAt`, `stampAt`, `noteAt`, `tone` | 3.5–4.5 s |
| `MemoryWall` | a clock counts while holes appear in a wall ("the world's memory"), the gaps remain | `title`, `after`, `seconds`, `tone` | 3.5–4.5 s |
| `GameTitle` | a game-style title card rising out of the water with a subtitle and a badge | `title`, `sub`, `badge`, `tone` | 3–4 s |
| `TvApps` | a TV app-store grid: the app arrives platform by platform with dates, the last one marked NEW | `apps` = [{name, date}], `brand`, `times`, `tone` | 3.5–4.5 s |
| `StretchBar` | a big number (e.g. max. video length) with a progress bar that stretches, plus a stamp | `title`, `from`, `to`, `unit`, `stamp`, `tone` | 3–4 s |
| `Tombstone` | an R.I.P. tombstone for a product (years, epitaph), then a "second try" banner rises | `name`, `from`, `to`, `epitaph`, `reborn`, `riseAt`, `tone` | 3.5–4.5 s |
| `AlarmClock` | an alarm clock with a time and a price sticker ("$200 for an alarm") | `time`, `price`, `note`, `stickerAt`, `noteAt`, `tone` | 3–4 s |
| `SleepPhases` | a sleep-stage graph (awake / REM / light / deep); a marker shows where the alarm wakes you | `levels`, `alarm`, `tone` | 3.5–4.5 s |

### Icon originals (`src/components/scenes/originals.tsx`)

| Scene | Shows | Props | Length |
|---|---|---|---|
| `Meltdown` | one big icon heating up: a temperature counts from `from` to `to`, the label tells what broke | `icon`, `from`, `to`, `unit`, `label`, `caption`, `tone` | 3–4 s |
| `AdStrike` | a device icon with ad tags flying in, struck out; the final label lands ("ad-free") | `icon`, `tags`, `finalLabel`, `tone` | 3–4 s |
| `IconGrid` | a big grid of the same icon (the plan: thousands), only a few light up (reality) | `icon`, `total`, `hot`, `title`, `allLabel`, `hotLabel`, `tone` | 3.5–4.5 s |

Icons: any name from `src/components/Icon.tsx` (`ICON_NAMES`); they are drawn in code in the theme's colours.

## Outro (end card, `plan.postRoll`)

`"postRoll": {"duration": 2.5}`: appended after `plan.duration` (the composition grows by `duration`; the edit and its audio stop at `plan.duration`).
`quick_plan.py` adds it to every short unless the brand's outro style is `none` or the source already ends on its own end card. Everything
defaults to the brand's outro (`brand/brand.json` → `outro`, set up in the onboarding); the plan can override per video:

| key | meaning |
|---|---|
| `duration` | seconds, 0.5–15 (default: `outro.duration`, 2.5) |
| `style` | `logo-card` · `follow-card` · `minimal` · `custom` |
| `cta` | the call to action text |
| `platforms` | `[{"kind": "instagram", "handle": "@me"}, …]`, kinds: youtube, instagram, tiktok, x, linkedin, facebook, spotify, apple, website |
| `sound` | audio file inside the project (e.g. `brand/outro/sound.wav`), or `false` to mute the brand sound |

| Style | Layout |
|---|---|
| `logo-card` | logo drops in (or the brand name in a box) → call-to-action box lands → handle → platform badges pop in one by one |
| `follow-card` | small logo → big call to action → one box per platform with its handle, sliding in from the left |
| `minimal` | the call to action in a box (or the logo) and the handle, nothing else |
| `custom` | your own image or short video (`outro.file`), optionally with the call to action on top |

- Background and colours come from the theme (`outro.tone`, default `secondary`); the platform glyphs are simplified shapes drawn in the component, so no brand files ship with the repo.
- Layout is for 9:16 (content shifted up to clear the bottom platform UI); on 16:9 it scales to fit.
- Code: `src/components/PostRoll.tsx`; preview alone with `npm run studio` → **PostRoll**, or render a still: `npx remotion still src/index.ts PostRoll out/outro.png --frame=45`.
- Don't add an outro to a clip that already ends on an end card baked in by another tool (`layout.outro`); the validator warns.

## Look: texture & imperfection (`plan.look`, `src/components/Look.tsx`)

Every scene is wrapped in `SceneLook` and every b-roll/image in `FootageLook` (see motion-principles B1–B2):
on-twos animation, gate weave + exposure flicker, light chromatic aberration, paper mottling + drifting halftone + grain, vignette.
Defaults come from the theme's `look` (each style preset ships its own: `pulse` is light, `block` and `editorial` are tactile, `clean` is almost clean). Full set: `{"grain": 0.5, "texture": 0.5, "onTwos": true, "jitter": true, "aberration": 1, "vignette": 0.3, "footage": true}`.
Override per plan (`"look": {"texture": 0.3}`) or switch off entirely (`"look": false`). The talking head is never treated.

Helpers for new components: `Marker` (felt-marker swipe behind text), `Scribble` (hand-drawn circle / arrow / underline /
strike with edge boil), `ScreenTreatment` (scan lines + refresh flicker for UI mockups).

## Scene backgrounds (`bg` per cut, `sceneBg` per plan)

Every scene is drawn on a backdrop that takes its colours from the scene's `tone`. Set `"sceneBg": "auto"` on the plan (`quick_plan.py` does this) and the renderer rotates the backdrops across the scene cuts. Each video starts at a different point in the rotation, so consecutive videos don't open on the same background. To pin one scene, set `"bg"` on that cut. The validator warns when every scene still uses the classic background.

| `bg` | Look | Suits |
|---|---|---|
| `classic` | the theme's signature background: hatched slab (`block`), soft drifting shapes (`pulse`), faint rings and crop marks (`clean`), magazine rules (`editorial`) | anything |
| `circuit` | circuit traces with round pads | AI and tech topics |
| `grid` | blueprint graph paper, slow pan, crop marks | explainers, how it works, stacks, diagrams |
| `dots` | halftone dots fading in from two corners | numbers, stats, print feel |
| `rays` | slowly turning sunburst | winners, big reveals, "breaking" moments |
| `rings` | radio-wave rings pulsing from the centre | announcements, notifications, signals |
| `collage` | torn paper scraps in the palette  | titles, opinions, media topics |
| `shapes` | outline shapes drifting at the edges, snapping on twos | questions, lighter topics |
| `split` | diagonal two-tone split with a primary-colour edge line | comparisons, before/after, versus |
| `tape` | two scrolling tape bands with your brand name and tagline | news, episode plugs, CTAs |
| `icons` | dot grid with code-drawn icons drifting along the top and bottom edges | products, services, devices |
| `dotfield` | a light dot field drifting slowly, a faint band of primary-colour dots sweeping across now and then | calm explainers, a consistent batch |
| `iconfield` | the dot field with icons floating, bobbing and tilting at the edges | product worlds, lighter topics |
| `poster` | dot lattice + floating icons (pick them per cut with `icons: ["robot", "chip", …]`), kept out of the caption band | the poster look (SKILL.md §2d) |

`sceneBg` on the plan: `auto` (rotate), `classic`, `field` (alternates `iconfield` / `dotfield`, scene tones turn light) or `poster` (every scene).

Backdrops stay low-contrast behind the content. Keep the busiest ones (`collage`, `tape`) for scenes with little text.

## Cut media (b-roll / image)

`{"type": "broll", "src": "assets/x.mp4", "trim": 1.0, "rate": 1, "motion": "in", "fit": "cover"}`
`{"type": "image", "src": "assets/x.jpg", "motion": "in|out|left|right|none", "fit": "cover|contain"}`
- `tint: "duo" | "primary"` recolours the clip into the brand palette (duotone dark/paper, or dark → the primary colour). Use it to unify mismatched stock or hide a low-quality image.
- `fit: "contain"` places the image whole on the paper background with a hard shadow. Use it for logos, screenshots, packshots and charts.
- `motion` defaults: images `in` (slow push, Ken Burns); b-roll `none`.
- `rate` 0.5–0.8 = slow-mo for calm moments. 1.2–1.5 for energy (the clip must be long enough: validator checks).
- `brightness` lifts (> 1) or darkens (< 1) the footage after the tint: 1.6–1.9 for dark stock on a light theme.
- `source: "IDC, Q3 2026"` (any cut, scenes too) draws a small source tag inside the cut, so it moves with the transition: bottom-left above the caption band on scenes, top-right on footage. Every real figure gets one; `"reported by …"` for reported, unconfirmed claims (SKILL.md §2c).

## Transitions (per cut, `transition`)

| value | feel | auto SFX |
|---|---|---|
| `cut` | default, cleanest | none |
| `whip` | fast horizontal push with motion blur, energetic | whoosh |
| `slide` | slides up from the bottom | whoosh |
| `zoom` | punches in from 135 % | whoosh |
| `flash` | white flash, a reveal/impact | thud |
| `box` | rectangle opens from the center: the signature reveal, 1–2× per short | whoosh |
| `iris` | a circle opens from the centre: the "click" reveal, after the speaker says "click", "start", "launch" | whoosh |
| `dip` | a 4-frame dip to dark into a hard cut: a punchline or a hard topic change | none |
| `dots` | halftone wipe: a grid of dots swells until it fills the frame and shrinks away on exit; slower than the others so it is seen | whoosh |
| `squares` | growing squares: a square grows from the bottom-left corner until it covers the frame, two outline squares (primary, secondary) run ahead of its edge; reversed on exit | whoosh |

Use 3–5 kinds per video, each motivated by something on screen.

## Overlays: on top of the talking head

Used in `overlays[]`: `{"start", "end", "component": "<Name>", "props": {...}}`.
`position` is `top` (default: the band above the head on 9:16) | `upper` | `center` | `lower` | `seam` (split-screen: box bottom sits on the seam between the two speakers).
Captions always render above overlays. Avoid `lower` on shorts (caption band).

| Overlay | Use | Props (★ = required) |
|---|---|---|
| `HookTitle` | first 1–3 s of a short | ★`text` (≤ 6 words), `highlight` (substring drawn white-outlined), `color`, `position` |
| `KeywordPop` | the workhorse: 1–3 words that matter right now | ★`text` (≤ 22 chars), `sub`, `color` (primary/white/dark/paper/secondary), `position`, `align`, `tilt` |
| `StatBadge` | number while the face stays on | ★`value`, `prefix`, `suffix`, `label`, `decimals`, `from`, `position`, `color`, `count` (`false` for exact figures); `source` on the overlay is bookkeeping for facts.md |
| `ProductCard` | product mentioned while talking | ★`image`, ★`name`, `detail` (price/spec), `side` (left/right), `position` |
| `ListOverlay` | building list over the face | ★`items`, `title`, `stagger` (frames), `position` |
| `LowerThird` | name + role (guest intro) | ★`name`, `title` |
| `Sticker` | emoji reaction ("🤯" "✅" "❌" "🤔" "🔥") | ★`text`, `x`, `y` (0–1 within safe area), `size` |
| `ProgressBar` | retention bar for the whole short | none (set start 0, end = duration) |
| `CTA` | the last seconds | ★`text`, `sub`, `position` (default center) |
| `Explainer` | **the default graphic over the face**: any scene above, live, inside a brand card, so the face stays on while the mechanism is shown | ★`scene` (any scene name), `props` (that scene's props; `at` times count from the overlay start), `band`: `top` (above the eyes, ~430 px, default) · `half` (covers the upper half: in split-screen it sits over the **listening** speaker) · `seam`, `height`, `label` (small black tab), `bg` (default `grid`), `boost` (type size, default 2) |
| `IconBurst` | one 3D icon on a paper sticker + a short label: "a cloud", "a chip", "an AI" | ★`icon` (`cloud` `chip` `robot` `wifi` `monitor` `laptop` `phone` `headphones` `mic` `server` `chat` `chat-dots` `globe` `play` `bulb` `bell` `heart` `watch` `cursor`), `text` (≤ 16), `color`, `position` |
| `NewsTicker` | a fresh announcement: tilted black tape with a red tag and a scrolling headline | ★`text` (≤ 70), `tag` (default NOVINKA), `position` |
| `QuoteBubble` | quoting someone: speech bubble with a tail + name tag (the sharpest ≤ 8 words, not the caption) | ★`text` (≤ 48), `who`, `side` (left/right), `position` |
| `MeterBar` | a value that fills: risk, battery, hype, trust | ★`label`, ★`value` (0–100), `suffix`, `color`, `position` |
| `Pointer` | label + thick arrow pointing at what's being said (left / right / down) | ★`text` (≤ 18), `to`, `color`, `position` |

## Face layer

- `zooms[]`: `{"start", "end", "scale": 1.12, "ease": "snap"|"smooth", "x"?, "y"?}`. Snap = jump-cut reframing (use on each return from a cutaway). Smooth = slow push-in (hook, emotional line). Keep scale ≤ 1.2 on 1080p sources (quality).
- `source.focusX/focusY` (0–1): crop center when a 16:9 recording is made vertical. Put focusX on the speaker's face.

## Captions

`captions: {enabled, file: "transcript.json", emphasis: [...], maxWords: 3, style: "outline"|"white"|"plain"|"clean"}` (omit `style` to follow the theme)
- `outline` (the `pulse` / `block` default): heavy white text with a thick outline in the line colour; the spoken word turns the primary colour; `emphasis` words get a primary-colour box.
- `clean` (the `clean` / `editorial` default; always on 16:9): smaller, soft shadow, `emphasis` words still get the box.
- `white`: heavy white text with a thicker dark outline and no accent colour at all: the most legible on busy footage; `emphasis` is ignored.
- `plain` (goes with the poster look): UPPERCASE in the brand language's casing rules, airy letter-spacing, smaller (54 px), longer lines, a soft dark shadow; `emphasis` is ignored.
- On every style a chunk stays on one line: the type shrinks until the whole chunk fits the safe width.
- Chunks break on punctuation and pauses > 0.35 s.
