# The Long Run Home

A hand-crafted stick-figure running game for the browser. **Mila** (stick girl) and **Arlo**
(stick boy) have one day to get home across six stages, from a sunrise meadow to a frozen
mountain pass at dawn. Then a postcard arrives, and chapter two takes them round the world in six
more. Chapter three climbs through wild places to a summit under falling stars and down the other
side to a turquoise lake, and chapter four runs down to the sea, ending at a bonfire on the beach. Chapter five brings them home again,
to the same cabin on a summer evening, and chapter six follows a poster on the gate to the harvest
fair, three valleys over. Chapter seven brings the first snow, and ends in the town square on
midwinter night, and chapter eight follows a kite east to a festival by the sea. Chapter nine
follows a caravan across the desert to a night market under the stars, and chapter ten goes into
the rainforest, ending at the Great Tree with every lantern lit. Chapter eleven goes to the blue
coast for a festa on the quay, chapter twelve takes the night train to the last stop, chapter
thirteen spends a day in the big city, and chapter fourteen sails to the bottom of the world, to
base camp under the midnight sun. Chapter fifteen climbs to a castle on a green hill, chapter sixteen
crosses the red outback to a camp under the biggest sky, chapter seventeen hops from island to
island to the last lighthouse, chapter eighteen ends with fireworks over the pier at the
biggest fun fair of the year, and in chapter nineteen the runners ride: a bicycle through the
country, then a motorbike with a sidecar (and a dog in it) to the drive-in. In chapter twenty a
little yellow submarine dives from the harbour to a station glowing on the sea floor. Chapter
twenty-one rides a rocket to a moon base, chapter twenty-two rides a baby long-neck dinosaur through
a hidden valley, chapter twenty-three runs through Candy Land to a cake castle, and in chapter
twenty-four the runners are shrunk to the size of a toy in a giant bedroom. The long way round is an
endless road through all one hundred and forty-seven.
It plays
on desktop (keyboard or gamepad) and on phones (touch). One or two players can play, in a gentle **Kids** mode or a
faster **Teen / Adult** mode. Kids can crash three times (a hit or a fall into a pit) and the fourth
crash restarts the stage; Teen / Adult get one crash of grace and the second restarts it.

![Title screen](docs/screenshots/title.jpg)

| | |
|---|---|
| ![Whispering Pines](docs/screenshots/pines.jpg) | ![Red Canyon](docs/screenshots/canyon.jpg) |
| ![Old Town Rooftops](docs/screenshots/rooftops.jpg) | ![Harbor Storm](docs/screenshots/harbor.jpg) |
| ![Frozen Pass](docs/screenshots/frozen-pass.jpg) | ![Home](docs/screenshots/home.jpg) |

## Play it

**Online:** <https://play.tanilancc.com/> (deployed by GitHub Pages from `main`; the old `tanilancc.github.io/stickgirlrun/` address redirects there).

**Locally:** there is no build step and no dependencies. ES modules need to be served over HTTP:

```bash
npm start
```

Then open <http://localhost:8080>. Any static server works too (`python3 -m http.server`).
You need Node.js 22 or newer for `npm start` and `npm test`; there is nothing to `npm install`
and no `.env` to configure.

**Test:** `npm test` runs every suite, including the autopilot through all 147 stages on both
difficulties (about a minute).

**Try any stage without playing through:** add `?unlock=all` to the address, for example
<https://play.tanilancc.com/?unlock=all> or <http://localhost:8080/?unlock=all>.
It opens every stage and the endless road on both difficulties, keeps any stars already earned,
and is saved in that browser, so it lasts after you take it off the address again. To start
over, clear the site's data in the browser.

### Deployment

`.github/workflows/pages.yml` runs `npm test` on every push and pull request. When the tests
pass on `main`, it publishes only the playable files (`index.html`, `privacy.html`, `terms.html`,
`css/`, `src/`) to GitHub
Pages. All paths are relative, so the game works from the `/stickgirlrun/` sub-path. It needs a
one-time setting: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Chapter one: The Long Run Home

| # | Stage | Time of day | What gets in your way |
|---|-------|-------------|-----------------------|
| 1 | Dawn Meadow | sunrise | logs, hay bales, fences, creeks, rolling hay |
| 2 | Whispering Pines | misty morning | stumps, low boughs, fallen trunks, streams, rolling logs |
| 3 | Red Canyon | midday | cacti, chasms between ledges, mine timbers, rolling boulders |
| 4 | Old Town Rooftops | sunset into dusk | alleys between roofs, chimneys, laundry lines, AC units |
| 5 | Harbor Storm | night, rain and lightning | crates, swinging cargo hooks, barrels, open water |
| 6 | Frozen Pass | night into dawn | crevasses, falling icicles, snowballs, then the cabin |

## Chapter two: Postcards from Away

Clearing the Frozen Pass opens a second chapter on the map: six places round the world, each with
its own ground, props, weather, ambience and musical mode.

| # | Stage | Time of day | What gets in your way |
|---|-------|-------------|-----------------------|
| 7 | Sand Sea | morning | clay pots, market awnings, ruined walls, sand pits, rolling urns |
| 8 | Monsoon Terraces | warm rain at noon | rice sheaves, bamboo fences and racks, straw stacks, the drop to the next paddy |
| 9 | Jungle Ruins | humid afternoon | fallen columns, carved doorways, fig roots, swinging stones, rolling stone wheels |
| 10 | Canal City | golden hour | planters, benches, café awnings, wellheads, canals between the quays, swinging lamps |
| 11 | Savanna | sunset | thorn scrub, acacia limbs, termite mounds, rolling boulders |
| 12 | Lantern Festival | night | drums, gift boxes, lantern strings, food stalls, big swinging lanterns, then the river |

| | |
|---|---|
| ![Sand Sea](docs/screenshots/sand-sea.jpg) | ![Monsoon Terraces](docs/screenshots/monsoon-terraces.jpg) |
| ![Jungle Ruins](docs/screenshots/jungle-ruins.jpg) | ![Canal City](docs/screenshots/canal-city.jpg) |
| ![Savanna](docs/screenshots/savanna.jpg) | ![Lantern Festival](docs/screenshots/lantern-festival.jpg) |

The trip ends by the river with fireworks, at a spot somebody saved:

![Worth the trip](docs/screenshots/worth-the-trip.jpg)

## Chapter three: Under Open Skies

Clearing the Lantern Festival opens the third chapter: nine wild places, from spring blossom to a
mountain top at night, and then the long way down the next day.

| # | Stage | Time of day | What gets in your way |
|---|-------|-------------|-----------------------|
| 13 | Blossom Orchard | spring morning | beehives, wheelbarrows of apples, blossom boughs, hay carts, rolling cart wheels |
| 14 | Lavender Fields | summer noon | lavender bundles, dry-stone walls, vine arbours, lavender carts, rolling cheese wheels |
| 15 | Fire Island | smoky afternoon | basalt and pumice, rock arches, basalt columns, lava pits, rolling lava bombs, glowing rocks falling from overhangs |
| 16 | Cloud Forest | misty morning | mossy logs, tree ferns, moss-bearded trunks, giant stumps, drops into the cloud, swinging stones |
| 17 | Maple Gorge | autumn afternoon | pumpkins, maple limbs, log piles, a river gorge, rolling pumpkins |
| 18 | Starlight Summit | clear night | cairns, fairy-light strings, crevasses, rolling boulders, the observatory |
| 19 | Cowbell Pasture | sunrise | woodpiles, zigzag rail fences, milk churns, a gate hung with cowbells, firewood stacks, rolling cheese wheels |
| 20 | Cliff Path | morning | scree, chain posts, an overhanging cliff, rocks with iron rungs, gaps over the gorge, rolling boulders |
| 21 | Turquoise Lake | noon | upturned boats, drowned roots, pine boughs, a jetty, rolling logs, then the boathouse |

| | |
|---|---|
| ![Blossom Orchard](docs/screenshots/blossom-orchard.jpg) | ![Lavender Fields](docs/screenshots/lavender-fields.jpg) |
| ![Fire Island](docs/screenshots/fire-island.jpg) | ![Cloud Forest](docs/screenshots/cloud-forest.jpg) |
| ![Maple Gorge](docs/screenshots/maple-gorge.jpg) | ![Starlight Summit](docs/screenshots/starlight-summit.jpg) |

The summit has the Milky Way overhead and a meteor shower that builds as you reach the
observatory, where someone has the telescope out:

![The top of the world](docs/screenshots/top-of-the-world.jpg)

The next morning the peaks turn pink over a pasture full of cowbells. The path down is cut into
a cliff, with a waterfall across the gorge, and it ends at a lake so blue it looks painted:

| | |
|---|---|
| ![Cowbell Pasture](docs/screenshots/cowbell-pasture.jpg) | ![Cliff Path](docs/screenshots/cliff-path.jpg) |
| ![Turquoise Lake](docs/screenshots/turquoise-lake.jpg) | ![The long way down](docs/screenshots/the-long-way-down.jpg) |

## Chapter four: Down to the Sea

Clearing the summit opens the last chapter: down from the mountains to the coast, and a fire on
the beach where everybody is waiting.

| # | Stage | Time of day | What gets in your way |
|---|-------|-------------|-----------------------|
| 22 | Mirror Flats | dawn | salt piles, salt bricks, pennant lines, brine pools, rolling tumbleweed |
| 23 | Palm Beach | late morning | sandcastles, coolers, surfboards, beach umbrellas, a lifeguard tower, rolling beach balls |
| 24 | Mangrove Lagoon | hot noon | crab traps, rope coils, canoes, mangrove roots, stilt huts, swinging nets, open water |
| 25 | Glow Caves | low tide, underground | glowing crystals, low cave roofs, rock columns, rolling geodes, falling stalactites |
| 26 | Stilt Village | golden hour | lobster pots, nets drying, bait sheds, swinging pots, rolling buoys, open water |
| 27 | Bonfire Point | night | driftwood, dunes, a shell-hung driftwood arch, then the fire on the beach |

| | |
|---|---|
| ![Mirror Flats](docs/screenshots/mirror-flats.jpg) | ![Palm Beach](docs/screenshots/palm-beach.jpg) |
| ![Mangrove Lagoon](docs/screenshots/mangrove-lagoon.jpg) | ![Glow Caves](docs/screenshots/glow-caves.jpg) |
| ![Stilt Village](docs/screenshots/stilt-village.jpg) | ![Bonfire Point](docs/screenshots/bonfire-point.jpg) |

On the Mirror Flats a skin of water turns the salt into a mirror: the mountains, flamingos and the
runners themselves are reflected in it. The trip ends at a bonfire under a lighthouse:

![Everyone, together](docs/screenshots/everyone-together.jpg)

## Chapter five: Home Again

Clearing Bonfire Point opens the last chapter: six more places on the way back, ending where the
story began, at the cabin from chapter one, now on a summer evening.

| # | Stage | Time of day | What gets in your way |
|---|-------|-------------|-----------------------|
| 28 | Geyser Basin | steamy morning | sinter mounds, boiling vents, trail signs, travertine terraces, hot springs, rolling logs |
| 29 | Bamboo Forest | green noon | bamboo bundles, cut stumps, leaning culms, bamboo platforms, a swinging bucket |
| 30 | Painted Hills | hot afternoon | balanced rocks, sagebrush, striped arches and buttes, rolling boulders |
| 31 | Tulip Fields | spring evening | crates of tulips, parked bikes, flower arches, a flower cart, canals, rolling cheese |
| 32 | Glacier Bay | blue dusk | ice chunks, ice arches, seracs, crevasses, rolling snowballs, falling icicles |
| 33 | Home Again | summer evening | a picnic basket, the old fence, the bench, washing on the line, a log pile, then home |

| | |
|---|---|
| ![Geyser Basin](docs/screenshots/geyser-basin.jpg) | ![Bamboo Forest](docs/screenshots/bamboo-forest.jpg) |
| ![Painted Hills](docs/screenshots/painted-hills.jpg) | ![Tulip Fields](docs/screenshots/tulip-fields.jpg) |
| ![Glacier Bay](docs/screenshots/glacier-bay.jpg) | ![Home Again](docs/screenshots/home-again.jpg) |

A geyser erupts every few seconds in the basin; the windmills turn over the tulips. At the end the
porch lights are on and the table is laid outside:

![Home again](docs/screenshots/home-again-ending.jpg)

## Chapter six: The Harvest Fair

Back home, a poster on the gate: the harvest fair, three valleys over. Six autumn places lead
there, from frosty pumpkin fields at sunrise to the fair itself at night.

| # | Stage | Time of day | What gets in your way |
|---|-------|-------------|-----------------------|
| 34 | Pumpkin Patch | frosty sunrise | heaps of pumpkins, a scarecrow (and his crow), hay bales, a pick-your-own banner, a hay wagon, rolling pumpkins |
| 35 | Mill Stream | autumn morning | flour sacks, brambles, the mill flume, stacked sacks, a swinging sack, rolling millstones, falling conkers |
| 36 | Heather Moor | windy afternoon | peat stacks, gorse, stone walls, a dolmen, granite tors, rolling boulders |
| 37 | The Viaduct | late afternoon | milk churns, luggage, a brazier, a signal gantry, a goods wagon, missing spans, rolling cable drums |
| 38 | Vineyard Hills | golden hour | crates of grapes, vine rows, barrels, the cellar gateway, barrel racks, rolling casks |
| 39 | The Harvest Fair | night | prize vegetables, a coconut shy, pumpkins, a balloon seller, an organ wagon, a swing boat, then the gate |

| | |
|---|---|
| ![Pumpkin Patch](docs/screenshots/pumpkin-patch.jpg) | ![Mill Stream](docs/screenshots/mill-stream.jpg) |
| ![Heather Moor](docs/screenshots/heather-moor.jpg) | ![The Viaduct](docs/screenshots/the-viaduct.jpg) |
| ![Vineyard Hills](docs/screenshots/vineyard-hills.jpg) | ![The Harvest Fair](docs/screenshots/harvest-fair.jpg) |

The mill wheel turns on its stream, a steam train crosses the far side of the valley below the
viaduct, and thistledown blows across the moor. At the end the big wheel lights up over the gate:

![All the lights of the fair](docs/screenshots/harvest-fair-ending.jpg)

## Chapter seven: First Snow

The morning after the fair it snows. Six winter places lead to the town square on the longest
night of the year, where the great tree is about to be lit.

| # | Stage | Time of day | What gets in your way |
|---|-------|-------------|-----------------------|
| 40 | Birch Wood | frosty morning | loaded sledges, snowy logs, holly, a birch bowed over by snow, a deer feeding rack, rolling snowballs |
| 41 | Skating Lake | bright noon | skate benches, fishing holes behind flags, ice blocks, bunting, fishing huts, holes in the ice |
| 42 | Reindeer Road | polar night, northern lights | sledges, reindeer corrals, drifts, fish drying racks, a herder's cargo sled |
| 43 | Ski Hill | blue afternoon | snowmen, ski racks, the start gate, a piste groomer, rolling snowballs |
| 44 | Snow Sculpture Park | dusk | blocks of snow, ice crystals lit blue, a snow bridge, a snow castle, rolling balls of glowing ice |
| 45 | Midwinter Square | longest night | presents, sledges, holly, garlands of lights, a chestnut cart, then the great tree |

| | |
|---|---|
| ![Birch Wood](docs/screenshots/birch-wood.jpg) | ![Skating Lake](docs/screenshots/skating-lake.jpg) |
| ![Reindeer Road](docs/screenshots/reindeer-road.jpg) | ![Ski Hill](docs/screenshots/ski-hill.jpg) |
| ![Snow Sculpture Park](docs/screenshots/snow-sculpture-park.jpg) | ![Midwinter Square](docs/screenshots/midwinter-square.jpg) |

Skaters go round on the lake, the chairlift carries people up the ski hill, the northern lights
move over the reindeer road, and when you reach the square every light on the tree comes on:

![The longest night](docs/screenshots/the-longest-night.jpg)

## Chapter eight: Where the Kites Fly

Spring at last, and a kite arrives in the post with a map drawn on it. Six places east lead to a
kite festival on a hill above the sea.

| # | Stage | Time of day | What gets in your way |
|---|-------|-------------|-----------------------|
| 46 | Balloon Valley | sunrise | balloon baskets, stone chimneys, a balloon lifting off over the path, cave houses, rolling boulders |
| 47 | Karst River | misty morning | bamboo rafts, cormorant perches, baskets, a woven awning, limestone pillars, the river |
| 48 | Endless Steppe | windy noon | rolls of felt, a cairn hung with blue scarves, a painted gateway, a yurt packed on a cart, tumbleweed |
| 49 | Prayer Flag Pass | thin-air afternoon | prayer wheels, mani stones, strings of prayer flags, white monastery walls, rolling boulders |
| 50 | Stepwell City | golden hour | water pots, cactus, a carved arch, stone pavilions, stepwells, rolling brass pots |
| 51 | Kite Hill | spring evening | reels of string, half-built kites, a line of kites across the path, a kite stall, then the dragon kite |

| | |
|---|---|
| ![Balloon Valley](docs/screenshots/balloon-valley.jpg) | ![Karst River](docs/screenshots/karst-river.jpg) |
| ![Endless Steppe](docs/screenshots/endless-steppe.jpg) | ![Prayer Flag Pass](docs/screenshots/prayer-flag-pass.jpg) |
| ![Stepwell City](docs/screenshots/stepwell-city.jpg) | ![Kite Hill](docs/screenshots/kite-hill.jpg) |

Balloons drift up over the valley, prayer flags snap in the wind and the sky over the last hill is
full of kites. At the top, the great dragon kite goes up:

![A sky full of kites](docs/screenshots/a-sky-full-of-kites.jpg)

## Chapter nine: The Desert Road

When the dragon kite comes down, there is a little brass lamp tied to its string and a note:
follow the caravan. Six desert places lead from a dry riverbed at dawn to a market that only opens
after dark.

| # | Stage | Time of day | What gets in your way |
|---|-------|-------------|-----------------------|
| 52 | Dry Riverbed | dawn | camel saddles, thorn bushes, low acacia boughs, black goat-hair tents, tumbleweed |
| 53 | Palm Oasis | morning | water jars, reed fences, palms leaning over the path, a domed well house, the spring, rolling melons |
| 54 | Mud-Brick Kasbah | hot noon | stacks of mud bricks, bread ovens, carpets hung across the lane, kasbah walls, rolling rugs |
| 55 | Valley of Arches | windy afternoon | sandstone slabs, yuccas, rock arches, balanced rocks, slot canyons, rolling boulders |
| 56 | The White Desert | late afternoon | chalk blocks and spires, chalk ledges, giant chalk mushrooms, rolling balls of chalk |
| 57 | Star Market | night | sacks of spices, racks of lamps, strings of lanterns, tea stalls, rolling drums, then the caravan's camp |

| | |
|---|---|
| ![Dry Riverbed](docs/screenshots/dry-riverbed.jpg) | ![Palm Oasis](docs/screenshots/palm-oasis.jpg) |
| ![Mud-Brick Kasbah](docs/screenshots/mud-brick-kasbah.jpg) | ![Valley of Arches](docs/screenshots/valley-of-arches.jpg) |
| ![The White Desert](docs/screenshots/the-white-desert.jpg) | ![Star Market](docs/screenshots/star-market.jpg) |

A caravan walks the far bank at dawn, a water wheel turns in the oasis, dust devils skate through
the arches and a fennec fox watches from the chalk. At the end of the market, the caravan has a
fire going and a place saved:

![More stars than sky](docs/screenshots/more-stars-than-sky.jpg)

## Chapter ten: Into the Green

In the morning a green parrot lands on the tent pole with a leaf in its beak, and flies off south.
Six rainforest places lead from a walkway in the treetops at dawn to the Great Tree at night.

| # | Stage | Time of day | What gets in your way |
|---|-------|-------------|-----------------------|
| 58 | Canopy Walkway | misty dawn | supply baskets, rattan thorns, curtains of lianas, lookout platforms, rolling papayas |
| 59 | Thunder Falls | morning | mossy boulders, jagged rocks, a low rope bridge, a lookout hut, rolling logs |
| 60 | Riverboat Landing | hot noon | banana crates, fish traps and nets, a swinging cargo hoist, stacked cargo, rolling barrels |
| 61 | Flooded Forest | still afternoon | dugout canoes, spiny palms, a fallen trunk, fishing platforms, rolling Brazil-nut pods |
| 62 | Firefly Creek | dusk | giant fallen leaves, heliconia, one enormous leaf bowed over the path, buttress roots, rolling cacao pods |
| 63 | The Great Tree | night | log benches, glowing mushrooms, lantern vines, root stairs, rolling mangoes, then the Great Tree |

| | |
|---|---|
| ![Canopy Walkway](docs/screenshots/canopy-walkway.jpg) | ![Thunder Falls](docs/screenshots/thunder-falls.jpg) |
| ![Riverboat Landing](docs/screenshots/riverboat-landing.jpg) | ![Flooded Forest](docs/screenshots/flooded-forest.jpg) |
| ![Firefly Creek](docs/screenshots/firefly-creek.jpg) | ![The Great Tree](docs/screenshots/the-great-tree.jpg) |

Toucans cross between the giant trees, a rainbow hangs in the spray of the falls, a river steamer
puffs past the landing, a pink river dolphin surfaces in the flooded forest and the fireflies come
out along the creek. At the end, a whole village of lanterns is waiting in the Great Tree:

![A village in a tree](docs/screenshots/a-village-in-a-tree.jpg)

## Chapter eleven: The Blue Coast

In the morning the hammock swings, and a postcard falls out of the Great Tree's branches: a white
village above a blue sea. Six summer places by the sea lead from an olive grove at dawn to the
festa on the quay at midnight.

| # | Stage | Time of day | What gets in your way |
|---|-------|-------------|-----------------------|
| 64 | Olive Grove | dawn | olive crates, prickly pears, harvest nets strung between the trees, dry-stone walls, rolling amphorae |
| 65 | Lemon Terraces | morning | lemon crates, agaves, vine pergolas, terrace walls, rolling lemons |
| 66 | The White Village | hot noon | flower pots, bougainvillea, washing lines across the lane, white houses, rolling pomegranates |
| 67 | Fishing Port | afternoon | fish crates, buckets of sea urchins, drying nets, boats pulled up on the quay, rolling glass floats |
| 68 | Sea Caves | sunset | limestone blocks, sea urchins, cave arches, sea stacks, rolling conches |
| 69 | Festa on the Quay | night | long tables, sparklers, arches of lights, the bandstand, rolling tambourines, then the fireworks |

| | |
|---|---|
| ![Olive Grove](docs/screenshots/olive-grove.jpg) | ![Lemon Terraces](docs/screenshots/lemon-terraces.jpg) |
| ![The White Village](docs/screenshots/the-white-village.jpg) | ![Fishing Port](docs/screenshots/fishing-port.jpg) |
| ![Sea Caves](docs/screenshots/sea-caves.jpg) | ![Festa on the Quay](docs/screenshots/festa-on-the-quay.jpg) |

Sails cross the bay, a ferry heads for the islands, a cat sleeps on a wall and strings of bulbs
sway over the quay. At the end of the quay, the first rocket goes up:

![Fireworks over the bay](docs/screenshots/fireworks-over-the-bay.jpg)

## Chapter twelve: Night Train

When the plates are cleared there is a ticket tucked under one: one berth on the night train. Six
places along the line lead from a prairie halt at dawn to the last stop at night.

| # | Stage | Time of day | What gets in your way |
|---|-------|-------------|-----------------------|
| 70 | Prairie Halt | dawn | steamer trunks, barbed wire, the water tower's spout, a boxcar in the siding, rolling milk churns |
| 71 | Grand Station | morning | stacks of suitcases, ticket gates, the departures board, the newspaper kiosk, rolling hatboxes |
| 72 | Trestle Bridge | noon | tool chests, spilled railway spikes, a signal arm, stacks of sleepers, rolling railway wheels |
| 73 | Mountain Tunnels | afternoon | coal sacks, rockfalls, an avalanche shed, a coal tender, rolling lumps of coal |
| 74 | Sleeping City | late evening | parcels for the night mail, broken slates, tram wires, rooftop water tanks, rolling paint pots |
| 75 | Last Stop | night | the porter's trolley, steam grates, the platform canopy, the signal box, rolling tea urns |

| | |
|---|---|
| ![Prairie Halt](docs/screenshots/prairie-halt.jpg) | ![Grand Station](docs/screenshots/grand-station.jpg) |
| ![Trestle Bridge](docs/screenshots/trestle-bridge.jpg) | ![Mountain Tunnels](docs/screenshots/mountain-tunnels.jpg) |
| ![Sleeping City](docs/screenshots/sleeping-city.jpg) | ![Last Stop](docs/screenshots/last-stop.jpg) |

The night train runs alongside all the way: past the grain elevators, waiting under the great
station clock, out across the trestle and out of the mountain tunnels, while windows go dark one by
one in the sleeping city. At the last stop the kettle is already on:

![The kettle at the last stop](docs/screenshots/the-kettle-at-the-last-stop.jpg)

## Chapter thirteen: Big City

In the morning a bus stops outside the station, its sign lit up: CITY CENTRE. Six places in one
big city lead from the flower market at dawn to the top of the tallest tower at night.

| # | Stage | Time of day | What gets in your way |
|---|-------|-------------|-----------------------|
| 76 | Flower Market | early morning | buckets of flowers, a barrow of thorny roses, striped awnings, the florist's van, rolling cabbages |
| 77 | City Park | morning | park benches, lawn sprinklers, the monkey bars, the fountain, rolling footballs |
| 78 | Subway | noon, underground | bundles of newspapers, a sparking cable, hanging signs, an old subway car, rolling tokens |
| 79 | Construction Site | afternoon | cement bags, capped rebar, a steel beam on the crane hook, the site office, rolling cable reels |
| 80 | Skyscraper Rooftops | sunset | air-conditioning units, pigeon spikes, a window cleaner's cradle, lift houses, rolling basketballs |
| 81 | Top of the Tower | night | coin-op binoculars, lightning rods, a neon sign, the foot of the spire, rolling globe lamps |

| | |
|---|---|
| ![Flower Market](docs/screenshots/flower-market.jpg) | ![City Park](docs/screenshots/city-park.jpg) |
| ![Subway](docs/screenshots/subway.jpg) | ![Construction Site](docs/screenshots/construction-site.jpg) |
| ![Skyscraper Rooftops](docs/screenshots/skyscraper-rooftops.jpg) | ![Top of the Tower](docs/screenshots/top-of-the-tower.jpg) |

Taxis go by under the townhouses, kites dance over the park, a train roars through the subway
without stopping, tower cranes swing their loads and red lights blink on every rooftop. At the very
top, the whole city is lit up below:

![All the lights of the city](docs/screenshots/all-the-lights-of-the-city.jpg)

## Chapter fourteen: Polar Expedition

Down in the harbour there is a ship with a red hull, loading up for the bottom of the world, and two
spare bunks. Six places on the ice lead from the pack ice to base camp under the midnight sun.

| # | Stage | Time of day | What gets in your way |
|---|-------|-------------|-----------------------|
| 82 | Pack Ice | morning | pressure ridges, jagged floes, ice overhangs, grounded icebergs, rolling ice boulders |
| 83 | Penguin Colony | late morning | pebble nests (with a penguin on each), icy rocks, survey flags, nesting rocks, tobogganing penguins |
| 84 | Research Station | polar evening | supply crates, drill bits, a heating pipe, red field huts, rolling gas bottles |
| 85 | Ice Caves | under the glacier | blocks of clear ice, ice crystals, curtains of hanging ice, ice columns, rolling ice marbles |
| 86 | Whale Bay | afternoon | buoys and rope, barnacled rocks, a whale's tail, an upturned boat, rolling trawl floats |
| 87 | Midnight Sun | midnight | camp boxes, tent pegs, expedition bunting, the mess tent, rolling snow globes |

| | |
|---|---|
| ![Pack Ice](docs/screenshots/pack-ice.jpg) | ![Penguin Colony](docs/screenshots/penguin-colony.jpg) |
| ![Research Station](docs/screenshots/research-station.jpg) | ![Ice Caves](docs/screenshots/ice-caves.jpg) |
| ![Whale Bay](docs/screenshots/whale-bay.jpg) | ![Midnight Sun](docs/screenshots/midnight-sun.jpg) |

Icebergs drift past the stuck ship, lines of penguins waddle down to the sea, weather balloons go up
under the aurora, water drips in the blue caves and whales spout and dive all over the bay. Over the
last ridge, the sun has not set:

![The sun that never sets](docs/screenshots/the-sun-that-never-sets.jpg)

## Chapter fifteen: Castle Country

On the way home the red ship puts in under a green hill with a castle on top, and a herald is
pinning up a notice on the quay: a fair at the castle, all welcome. Six places lead from the gate up
the hill to a banquet on the battlements.

| # | Stage | Time of day | What gets in your way |
|---|-------|-------------|-----------------------|
| 88 | Castle Gate | morning | hay carts, thistles, the portcullis, the gatehouse wall, runaway cart wheels |
| 89 | Jousting Fair | noon | straw stacks, lance racks, banner arches, striped tents, rolling shields |
| 90 | Enchanted Wood | afternoon | toadstool rings, brambles, arching roots, hollow stumps, rolling acorns |
| 91 | The Moat | sunset | mossy blocks, reeds, the chain bridge, tower bases, rolling buckets |
| 92 | The Great Hall | evening, indoors | feast benches, rows of candles, chandeliers, the high table, rolling cheeses |
| 93 | The Battlements | night | cannonballs, braziers, banner poles, turrets, a rolling crown |

| | |
|---|---|
| ![Castle Gate](docs/screenshots/castle-gate.jpg) | ![Jousting Fair](docs/screenshots/jousting-fair.jpg) |
| ![Enchanted Wood](docs/screenshots/enchanted-wood.jpg) | ![The Moat](docs/screenshots/the-moat.jpg) |
| ![The Great Hall](docs/screenshots/the-great-hall.jpg) | ![The Battlements](docs/screenshots/the-battlements.jpg) |

Pennants snap on every tower, knights trot along the lists, wisps drift through the wood, swans glide
round the moat and the hearth roars in the hall. At the top of the tallest tower the table is laid:

![The banquet on the battlements](docs/screenshots/the-banquet-on-the-battlements.jpg)

## Chapter sixteen: The Outback

At the feast a royal messenger, very dusty, hands over a postcard from the other side of the world:
red earth, a windmill and the biggest sky you ever saw. Six places lead from a red dust road at dawn
to a camp under the stars.

| # | Stage | Time of day | What gets in your way |
|---|-------|-------------|-----------------------|
| 94 | Red Dust Road | dawn | swag rolls, spinifex, a road-sign gantry, water tanks, rolling spinifex balls |
| 95 | The Billabong | morning | paperbark logs, pandanus, low gum branches, sandstone slabs, rolling paddy melons |
| 96 | Termite Towers | noon | young termite mounds, spinifex rings, mulga boughs, cathedral mounds, rolling emu eggs |
| 97 | Cattle Station | afternoon | troughs, star pickets and wire, the station gate, wool bales, rolling oil drums |
| 98 | Dust Storm | sunset | saltbush, dead branches, a flapping tarp, a parked ute, tumbleweeds |
| 99 | Big Sky Camp | night | swags, tent stakes, fairy lights, a camper trailer, a runaway billy |

| | |
|---|---|
| ![Red Dust Road](docs/screenshots/red-dust-road.jpg) | ![The Billabong](docs/screenshots/the-billabong.jpg) |
| ![Termite Towers](docs/screenshots/termite-towers.jpg) | ![Cattle Station](docs/screenshots/cattle-station.jpg) |
| ![Dust Storm](docs/screenshots/dust-storm.jpg) | ![Big Sky Camp](docs/screenshots/big-sky-camp.jpg) |

A road train rumbles past, kangaroos bound beside the road, pelicans float on the billabong, emus
wander between the mounds, the windpump turns and a wall of red dust rolls in. Then the sky clears:

![More stars than anyone knew](docs/screenshots/more-stars-than-anyone-knew.jpg)

## Chapter seventeen: Island Hopping

In the morning a little seaplane lands on the claypan to drop off the mail, and there is room for
everyone if nobody minds sitting on the parcels. Six warm islands lead from a coral atoll at sunrise
to a lighthouse lit for the very last time.

| # | Stage | Time of day | What gets in your way |
|---|-------|-------------|-----------------------|
| 100 | Coral Atoll | sunrise | coral heads, sea urchins, low palm fronds, coral blocks, rolling coconuts |
| 101 | Outrigger Race | morning | upturned canoes, paddles in the sand, a drying sail, the canoe shed, rolling floats |
| 102 | Volcano Lagoon | afternoon | lava rocks, steaming vents, curtains of vines, basalt columns, rolling pumice |
| 103 | Turtle Beach | sunset | nest mounds, crabs, drying nets, a grassy dune, a runaway bucket |
| 104 | Night Market on Stilts | evening | fruit crates, fish-hooks, lantern awnings, stacked stalls, rolling mangoes |
| 105 | The Last Lighthouse | night | cray pots, barnacled rocks, signal flags, the keeper's hut, rolling buoys |

| | |
|---|---|
| ![Coral Atoll](docs/screenshots/coral-atoll.jpg) | ![Outrigger Race](docs/screenshots/outrigger-race.jpg) |
| ![Volcano Lagoon](docs/screenshots/volcano-lagoon.jpg) | ![Turtle Beach](docs/screenshots/turtle-beach.jpg) |
| ![Night Market on Stilts](docs/screenshots/night-market-on-stilts.jpg) | ![The Last Lighthouse](docs/screenshots/the-last-lighthouse.jpg) |

Fish leap in the lagoon, canoes race with their paddles flashing, the volcano smokes and parrots
flap across, turtles hatch and scramble for the sea, and lantern boats come in from every island.
At the top of the headland the keeper lights the lamp:

![The last light on the last island](docs/screenshots/the-last-light-on-the-last-island.jpg)

## Chapter eighteen: Fairground

On the boat home somebody has pinned up a flyer by the gangway: the biggest fun fair of the year,
down by the pier, this weekend only. Six places lead from the gates in the morning to fireworks at
night.

| # | Stage | Time of day | What gets in your way |
|---|-------|-------------|-----------------------|
| 106 | The Fairground Gates | morning | popcorn carts, turnstiles, the entrance arch, ticket booths, rolling candy floss |
| 107 | The Gallopers | noon | carousel horses, brass poles, the carousel canopy, the fair organ, a runaway brass ring |
| 108 | Under the Big Top | afternoon | circus pedestals, juggling clubs, a trapeze rig, the clown car, rolling circus balls |
| 109 | Coaster Hill | sunset | crates of bolts, spare rails, a dip in the track, the foot of the lift hill, rolling coaster wheels |
| 110 | The Hall of Mirrors | evening | mirrors, glass prisms, neon arches, mirror walls, a rolling disco ball |
| 111 | Fireworks Night | night | the hook-a-duck tank, rocket racks, strings of bulbs, a big-wheel gondola, rolling toffee apples |

| | |
|---|---|
| ![The Fairground Gates](docs/screenshots/the-fairground-gates.jpg) | ![The Gallopers](docs/screenshots/the-gallopers.jpg) |
| ![Under the Big Top](docs/screenshots/under-the-big-top.jpg) | ![Coaster Hill](docs/screenshots/coaster-hill.jpg) |
| ![The Hall of Mirrors](docs/screenshots/the-hall-of-mirrors.jpg) | ![Fireworks Night](docs/screenshots/fireworks-night.jpg) |

The big wheel turns, the gallopers rise and fall, chair swings fly out, an acrobat walks the high
wire, coaster cars race over the track and the funhouse mirrors make you tall and thin. At the end
of the pier the band strikes up:

![Fireworks over the pier](docs/screenshots/fireworks-over-the-pier.jpg)

## Chapter nineteen: Two Wheels

The raffle ticket from the fair wins a bicycle with a basket on the front. For four stages the
runners ride it, from the lanes at first light to a trail through the pines. Then an old mechanic
hands over a motorbike with a sidecar, and a dog who will not leave it, for the coast road at sunset
and the drive-in at night.

| # | Stage | Time of day | Riding | What gets in your way |
|---|-------|-------------|--------|-----------------------|
| 112 | The Country Lane | dawn | bicycle | milk churns, thistles, a low oak bough, a trailer of bales, rolling hay |
| 113 | The Village Race | morning | bicycle | crowd barriers, traffic cones, the 1 km arch, a team car, a dropped bottle |
| 114 | The Sunflower Hills | noon | bicycle | beehives, bean canes, a vine pergola, an old tractor, rolling sunflower heads |
| 115 | The Forest Trail | afternoon | bicycle | stacked logs, roots, a fallen pine, the ranger's hut, a giant pine cone |
| 116 | The Coast Road | sunset | motorbike and sidecar | jerry cans, gorse, a railway bridge, petrol pumps, a runaway tyre |
| 117 | The Drive-In | night | motorbike and sidecar | snack crates, speaker posts, the height barrier, a big old car, a film reel |

| | |
|---|---|
| ![The Country Lane](docs/screenshots/the-country-lane.jpg) | ![The Village Race](docs/screenshots/the-village-race.jpg) |
| ![The Sunflower Hills](docs/screenshots/the-sunflower-hills.jpg) | ![The Forest Trail](docs/screenshots/the-forest-trail.jpg) |
| ![The Coast Road](docs/screenshots/the-coast-road.jpg) | ![The Drive-In](docs/screenshots/the-drive-in.jpg) |

Riding changes the pictures, not the controls. Jump is a bunny-hop (a backflip with the bike on a
double jump), slide is a tuck flat along the frame that stays under anything overhead, the pedals
turn with the road and the wheels roll at its speed. Every runner in the cast gets a machine in
their own colours. In the sidecar the dog ducks too. At the finish the machine is parked:

![Riding: pedalling, tucking under a pergola, parked at the finish, and the sidecar on the coast road](docs/screenshots/riding.jpg)

Chimney smoke drifts over the hamlet, the crowd waves flags at the barriers, bees work the hives,
deer graze by the ranger's hut, a sailing boat crosses the bay and the film plays on the big screen.
In the front row there is room for one motorbike, one sidecar and one dog:

![The front row at the drive-in](docs/screenshots/the-front-row-at-the-drive-in.jpg)

## Chapter twenty: Ocean Deep

The film at the drive-in was about the sea, and in the morning there is a little yellow submarine
in the harbour with the runner's name painted on the side. Six stages take it down, from the
harbour wall in the morning to a station on the sea floor where the sun never reaches.

| # | Stage | Time of day | What gets in your way |
|---|-------|-------------|-----------------------|
| 118 | The Harbour Dive | morning | lobster pots, sea urchins, a moored boat's keel, harbour blocks, a loose buoy |
| 119 | The Kelp Forest | noon | boulders, moon jellies, a raft of kelp, a kelp rock, a rolling urchin |
| 120 | The Coral Reef | afternoon | brain coral, fire coral, a coral arch, a table coral, a pufferfish |
| 121 | The Shipwreck | sunset light | a sea chest, an anchor, a fallen mast, the bow of the wreck, a cannonball |
| 122 | Whale Song | evening | giant clams, anemones, a rock ledge, basalt columns, a sand dollar |
| 123 | The Deep Station | night | a cable reel, warm vents, an air pipe, a station pod, a glowing comb jelly |

| | |
|---|---|
| ![The Harbour Dive](docs/screenshots/the-harbour-dive.jpg) | ![The Kelp Forest](docs/screenshots/the-kelp-forest.jpg) |
| ![The Coral Reef](docs/screenshots/the-coral-reef.jpg) | ![The Shipwreck](docs/screenshots/the-shipwreck.jpg) |
| ![Whale Song](docs/screenshots/whale-song.jpg) | ![The Deep Station](docs/screenshots/the-deep-station.jpg) |

The submarine is ridden like the bicycle, with the same controls. She sits under a glass dome with
her legs inside the hull; to slide she leans down to the console and the dome settles low like a
hatch, so she still fits under anything overhead. Over a trench an orange buoy on a line floats her
up instead of the umbrella. The propeller turns with the speed, bubbles trail behind, and in the
dark stages the lamp on the nose throws a beam ahead. Nobody climbs out at the finish; she waves
from her seat:

![The submarine: cruising, ducking under a coral arch, and waving at the station](docs/screenshots/submarine.jpg)

Bubbles drift up in the bright stages and marine snow falls in the deep ones. Boats rock on the
surface far overhead, kelp sways, a turtle rows over the reef, fish swim in and out of the wreck, a
humpback and her calf swim over, and at the bottom lantern fish and jellies carry their own light.
Every window of the station is lit:

![Every window lit on the sea floor](docs/screenshots/every-window-lit-on-the-sea-floor.jpg)

## Chapter twenty-one: To the Moon

On the wall of the deep station there was a poster of the moon, and the next morning a little rocket
is waiting on a launch pad. Six stages take it from the pad at dawn up above the clouds, past the
space station and the asteroid belt to the grey Sea of Tranquility and a moon base at night.

| # | Stage | Time of day | What gets in your way |
|---|-------|-------------|-----------------------|
| 124 | The Launch Pad | dawn | fuel drums, safety cones, the gantry's swing arm, the crawler, a runaway fuel tank |
| 125 | Above the Clouds | morning | firm little clouds, ice crystals, a weather balloon, a low contrail, a cloud tower, a hailstone |
| 126 | The Space Station | orbit | tool chests, antennas, a solar wing, an airlock pod, a lost helmet |
| 127 | The Asteroid Belt | deep space | space rocks, glowing crystals, a floating rock, a boulder stack, a little asteroid |
| 128 | The Sea of Tranquility | earthrise | moon rocks, an old lander, a crater lip, a moon boulder, a dust ball |
| 129 | The Moon Base | night | supply crates, antennas, a walk tube, a parked moon truck, a lost helmet |

| | |
|---|---|
| ![The Launch Pad](docs/screenshots/the-launch-pad.jpg) | ![Above the Clouds](docs/screenshots/above-the-clouds.jpg) |
| ![The Space Station](docs/screenshots/the-space-station.jpg) | ![The Asteroid Belt](docs/screenshots/the-asteroid-belt.jpg) |
| ![The Sea of Tranquility](docs/screenshots/the-sea-of-tranquility.jpg) | ![The Moon Base](docs/screenshots/the-moon-base.jpg) |

The rocket rides like the submarine: she sits under a glass dome in a white hull with a red nose and
fins, ducks down to the controls to slide, and a red and white parachute floats her over a gap. The
flame grows with the speed and a smoke trail drifts behind. Steam rolls off the pad, a jumbo jet and
a hot air balloon go by over the clouds, astronauts wave on their tethers, rocks tumble under a
ringed planet with shooting stars overhead, and the whole blue Earth rises over the moon:

![The rocket: cruising, ducking under a floating rock, and landed at the moon base](docs/screenshots/rocket.jpg)

![Earthrise over the moon base](docs/screenshots/earthrise-over-the-moon-base.jpg)

## Chapter twenty-two: Dinosaur Valley

The rocket comes down in the wrong valley, a hidden one nobody has found, and a baby long-neck
dinosaur pokes its head out of the ferns to make friends. Six stages ride it from the morning mist
to the volcano at sunset.

| # | Stage | Time of day | What gets in your way |
|---|-------|-------------|-----------------------|
| 130 | The Hidden Valley | morning | cycads, thorn bushes, hanging vines, a mossy log, a big pine cone |
| 131 | The Long-Neck Herd | midday | grass tussocks, a pile of bones, a grown-up's neck dipping down to say hello, a sleeping three-horn, a seed pod |
| 132 | The Tar Pits | afternoon | tar bubbles, an old thigh bone, a ribcage arch, a tar boulder, a ball of tar |
| 133 | The River Crossing | late afternoon | river stones, reeds, a fallen trunk, a giant turtle, a river pebble |
| 134 | The Nest | evening | speckled eggs, a twig pile, a nest branch, a nest mound, a rolling egg |
| 135 | The Volcano at Sunset | sunset | cinders, a steaming vent, an obsidian overhang, an ash cone, a glowing rock |

| | |
|---|---|
| ![The Hidden Valley](docs/screenshots/the-hidden-valley.jpg) | ![The Long-Neck Herd](docs/screenshots/the-long-neck-herd.jpg) |
| ![The Tar Pits](docs/screenshots/the-tar-pits.jpg) | ![The River Crossing](docs/screenshots/the-river-crossing.jpg) |
| ![The Nest](docs/screenshots/the-nest.jpg) | ![The Volcano at Sunset](docs/screenshots/the-volcano-at-sunset.jpg) |

She sits on a blanket on the little dinosaur's back. Its legs stride with the speed, its tail swishes,
and to slide it lowers its head and she lies flat along its neck. Nobody climbs off at the finish.
Pterosaurs glide overhead, the herd's necks swing as they graze, tar bubbles blurp, turtles sun on
the rocks, a mum watches over the nests, and at the end the whole herd sits round a campfire with a
baby just out of its egg:

![The dinosaur: trotting, ducking under a long neck, and at the herd's camp](docs/screenshots/dinosaur.jpg)

![Sunset with the herd](docs/screenshots/sunset-with-the-herd.jpg)

## Chapter twenty-three: Candy Land

Over the hill from the valley the trees are lollipops and the stones are gumdrops. Off the dinosaur
and on foot again, six stages run from the lollipop wood in the morning to a cake castle at night.

| # | Stage | Time of day | What gets in your way |
|---|-------|-------------|-----------------------|
| 136 | The Lollipop Wood | morning | gumdrops, candy canes, licorice ropes, a giant cupcake, a jawbreaker |
| 137 | The Chocolate River | midday | chocolate bars, chocolate drops, a wafer bridge, a block of fudge, a truffle |
| 138 | Gingerbread Village | afternoon | iced cookies, a peppermint fence, a shop awning, a gingerbread house, a peppermint |
| 139 | The Cotton Candy Clouds | late afternoon | marshmallows, rock candy, a candy rainbow, a floss tower, a gumball |
| 140 | The Gummy Cave | evening | gummy bears, jelly crystals, a gummy worm, a jelly block, a jelly bean |
| 141 | The Cake Castle | night | macarons, birthday candles, a frosting bridge, a whole cake, a glacé cherry |

| | |
|---|---|
| ![The Lollipop Wood](docs/screenshots/the-lollipop-wood.jpg) | ![The Chocolate River](docs/screenshots/the-chocolate-river.jpg) |
| ![Gingerbread Village](docs/screenshots/gingerbread-village.jpg) | ![The Cotton Candy Clouds](docs/screenshots/the-cotton-candy-clouds.jpg) |
| ![The Gummy Cave](docs/screenshots/the-gummy-cave.jpg) | ![The Cake Castle](docs/screenshots/the-cake-castle.jpg) |

Lollipops spin on their sticks, chocolate pours down a waterfall, the gingerbread chimneys puff
sugar smoke, a hard-candy rainbow arches over the floss, jellies glow in the cave, and every tower
of the cake castle has a candle lit:

![A candle on every tower](docs/screenshots/a-candle-on-every-tower.jpg)

## Chapter twenty-four: Toy Town

One bite of the very last cake and everything goes whoosh: the runners are the size of a toy on a
bookshelf in a big sunny bedroom. Six stages find the way down and across the room to a party by
the night-light.

| # | Stage | Time of day | What gets in your way |
|---|-------|-------------|-----------------------|
| 142 | The Bookshelf | morning | toy blocks, pencils, a fallen book, a stack of books, a marble |
| 143 | The Train Set | midday | a goods wagon, jacks, a track bridge, a wind-up engine, a wooden wheel |
| 144 | Block City | afternoon | building bricks, drawing pins, a plank across two towers, a tower of blocks, a bouncy ball |
| 145 | The Dollhouse | late afternoon | a tea set, a hairbrush, a curtain, a doll's bed, a ball of yarn |
| 146 | Under the Bed | evening | a lost slipper, a comb, a bed slat, a shoebox, a ball of fluff |
| 147 | The Night-Light Party | night | a toy drum, crayons, a paper chain, the toy box, a glow ball |

| | |
|---|---|
| ![The Bookshelf](docs/screenshots/the-bookshelf.jpg) | ![The Train Set](docs/screenshots/the-train-set.jpg) |
| ![Block City](docs/screenshots/block-city.jpg) | ![The Dollhouse](docs/screenshots/the-dollhouse.jpg) |
| ![Under the Bed](docs/screenshots/under-the-bed.jpg) | ![The Night-Light Party](docs/screenshots/the-night-light-party.jpg) |

A wind-up train chuffs round the rug, toy cars drive through block city, the dollhouse clock ticks,
a pair of eyes blinks under the bed (only the cat), and at the end the toys dance by the night-light
while the teddy bear keeps a seat at the table:

![The toys stay up late](docs/screenshots/the-toys-stay-up-late.jpg)

Each stage is hand-tuned data (palette, hazards, weather, music) fed to a seeded generator, so a
stage is identical every time you play it and can be learned. Finish a stage to unlock the next.
You earn up to three stars for coins collected and for running clean.

## The cast

Mila and Arlo are the ink-silhouette heroes of the story, but anyone in the cast can run. **Choose
from the cast** on the title screen opens a picker with eight more runners drawn from stick-figure
portraits: round heads with faces, their own hair (messy, swept, braids, curls, waves, a bob, a
ponytail), glasses, bindis, earrings, a beard, and the clothes from their pictures, from a printed
shirt and a striped polo to a cardigan, a blazer, a pinafore, a polka-dot tutu and a blue dress
with gold dots. Pick one runner for each of the two spots; solo play uses either spot, and duo uses
both. A new player starts with Nini and Tami; Mila and Arlo are always in the cast. The runners are Nini, Tami, Porr and Nimi, Narn and Prut, Sree and Ahi. Every runner can
be renamed on that screen, and the names a player types stay on their own device.

![The cast](docs/screenshots/cast.jpg)

They use the same skeleton, IK and physics as Mila and Arlo, so any runner can clear every stage.
Ponytails, braids and long hair are verlet chains that stream and bounce as they run. Faces and
clothes are lit by the stage, so they darken at night and pick up the outline in the dark stages.
The children in the cast are drawn a little smaller. The title screen's attract mode shows your
runner (or pair) first, then random cast members, one or two at a time to match "Who runs".

![Two of the cast in Canal City](docs/screenshots/cast-canal.jpg)

## Endless: The Long Way Round

Clearing stage 6 opens the endless postcard on the map, and a **Keep running** button on the
ending screens. It is one unbroken road through all one hundred and forty-seven landscapes, in order, over and over:

![Crossing from the meadow into the pines](docs/screenshots/endless-crossing.jpg)

- Every 12,000 units (about 20 seconds) the road hops a gap into the next landscape, past a
  hand-lettered signpost. The sky, weather, music and ambience cross-fade as you go.
- Speed keeps climbing landscape after landscape, then holds at a cap a person can still react
  to: 690 for Teen / Adult and 500 for Kids.
- An endless run ends the same way as a stage: the fourth crash for Kids, the second for
  Teen / Adult.
- Your score is the distance in metres. Your best is saved per difficulty and planted as a
  **BEST** flag on the road, so you can see yourself beat it.
- The road is generated a few seconds ahead of the runners and forgotten behind them, so memory
  stays flat (about 100 live objects) however far you run.

## Who it is for

|  | Kids | Teen / Adult |
|---|---|---|
| Speed | about 20% slower, gentle ramp | full speed, ramps up through the stage |
| Hazards | fewer and further apart, no moving hazards | denser patterns, rollers, falling icicles |
| Jumping | every tap is a full jump | tap for a hop, hold for a full jump |
| Getting hit | spill a few coins, keep going | the run ends; **Try again** restarts the stage (in duo, either runner's hit ends it) |
| Falling in a pit | float back up under an umbrella | the run ends, same as a hit |

## Controls

| | Keyboard | Touch | Gamepad |
|---|---|---|---|
| Jump (hold = higher) | `Space` / `↑` / `W` | tap the right 60% | A / D-pad up |
| Double jump (flip) | jump again in the air | tap again | A again |
| Slide (in the air: dive) | `↓` / `S` | hold the left 40%, or swipe down | B / D-pad down |
| Pause · sound | `Esc` · `M` | pause button | Start |

**Two players on one keyboard:** Mila uses `W`/`S` and Arlo uses `↑`/`↓`. On touch, the left half
of the screen is Mila and the right half is Arlo (top = jump, bottom = slide). Two gamepads also work.

## How it is made to feel hand-made

- **Procedural animation, not sprites.** The run cycle is phase-locked to ground speed, with
  2-bone inverse kinematics for the legs, so planted feet never skate. Arms drive in opposition,
  the hips bob, the body leans with speed and squashes on landing. Jumps tuck, double jumps flip,
  slides are a proper baseball slide, and hits make the runner stumble. States cross-fade into each other.
  On a bicycle the feet ride the pedals by the same IK, and the machine turns with the body.
- **Secondary motion.** Mila's ponytail and Arlo's scarf are verlet chains. They are simulated in
  the runner's frame with a head-wind and a little shape memory, so they stream and bounce at any
  frame rate.
- **Atmospheric perspective.** Every background layer is generated procedurally from periodic
  noise, so tiles loop with no seams. Layers are tinted toward the haze colour with distance,
  lit by slope, and separated by drifting fog. Far layers are painted at lower resolution so they
  soften naturally.
- **Light and weather.** Sun glow, god rays, lamp light, lightning, an aurora, lit windows,
  fireworks, the Milky Way, shooting stars, lava glow, pollen, leaves, blossom petals, sand,
  volcanic ash and embers, rain, warm drizzle, drifting mist, butterflies, sky lanterns, glow-worms,
  fireflies, a lighthouse, a bonfire, an erupting geyser, turning windmills, mirror reflections on
  wet salt, and snow. A final pass adds grading, a vignette and film grain.
- **Sound.** Everything is synthesized with Web Audio: footsteps per surface, birdsong, wind,
  rain, surf, thunder, and a quiet plucked-string score (Karplus–Strong) in a generated room
  reverb. There are no audio files.
- **Typography-led UI.** Fraunces, Barlow Condensed and Caveat set the type, the stage map is a
  row of postcards, and results appear on a paper card.

## Fair by construction

Every hazard is placed from the runner's real jump arc at the speed it will be met. The coin
trails follow the exact path of a full jump, so they double as a hint for when to jump.
`tests/autopilot.test.js` drives an autopilot through **every stage on both difficulties** and
requires it to finish with **zero hits and zero falls**. `tests/endless.test.js` does the same for
more than one full lap of the endless road, and checks that it is deterministic, cycles through
all one hundred and forty-seven landscapes, keeps every gap jumpable and keeps memory flat. `tests/level.test.js`
also checks that every stage only names props that exist. The autopilot does not know the level:
it simulates candidate button presses with the same physics the player gets. So the generator can
never ship an impossible sequence. The same autopilot runs the title-screen attract mode.

```bash
npm test
```

## Project layout

```
index.html, css/style.css   screens, HUD and styling
privacy.html, terms.html    privacy policy and terms of use (static, no external loads)
src/config.js               physics + difficulty constants, jump math
src/stages.js               chapter one + chapters: palettes, hazards, weather, music
src/stages-world.js         chapter two, round the world
src/stages-skies.js         chapter three, under open skies
src/stages-alpine.js        chapter three, the long way down
src/stages-sea.js           chapter four, down to the sea
src/stages-return.js        chapter five, home again
src/stages-fair.js          chapter six, the harvest fair
src/stages-winter.js        chapter seven, first snow
src/stages-kites.js         chapter eight, where the kites fly
src/stages-desert.js        chapter nine, the desert road
src/stages-green.js         chapter ten, into the green
src/stages-med.js           chapter eleven, the blue coast
src/stages-train.js         chapter twelve, night train
src/stages-city.js          chapter thirteen, big city
src/stages-polar.js         chapter fourteen, polar expedition
src/stages-castle.js        chapter fifteen, castle country
src/stages-outback.js       chapter sixteen, the outback
src/stages-islands.js       chapter seventeen, island hopping
src/stages-fairground.js    chapter eighteen, fairground
src/stages-wheels.js        chapter nineteen, two wheels (stages name a machine with `ride`)
src/stages-ocean.js         chapter twenty, ocean deep (`ride: 'sub'`)
src/stages-moon.js          chapter twenty-one, to the moon (`ride: 'rocket'`)
src/stages-dino.js          chapter twenty-two, dinosaur valley (`ride: 'dino'`)
src/stages-candy.js         chapter twenty-three, candy land
src/stages-toys.js          chapter twenty-four, toy town
src/level.js                seeded level generator + spatial queries   (pure, tested)
src/runner.js               runner physics                              (pure, tested)
src/bot.js                  simulation-based autopilot                  (tested)
src/endless.js              endless road: streams + prunes the level, landscape legs
src/game.js                 World: speed, scoring, hearts, rescue, finish
src/cast.js                 who can run: Mila, Arlo and the portrait cast
src/figure.js               skeleton, IK, poses, hair/scarf, cast faces and clothes, the bicycle and sidecar, drawing
src/backgrounds.js          procedural parallax layers, sky, sun, aurora
src/backgrounds-world.js    chapter two landscapes, fireworks
src/backgrounds-skies.js    chapter three landscapes, Milky Way, meteors
src/backgrounds-alpine.js   the way down: pasture, gorge and waterfall, the lake
src/backgrounds-sea.js      chapter four landscapes, reflections
src/backgrounds-return.js   chapter five landscapes
src/backgrounds-fair.js     chapter six landscapes, mill wheel, train, big wheel
src/backgrounds-winter.js   chapter seven landscapes, skaters, chairlift, the great tree
src/backgrounds-kites.js    chapter eight landscapes, balloons, kites, prayer flags
src/backgrounds-desert.js   chapter nine landscapes, caravans, a water wheel, dust devils, market lamps
src/backgrounds-green.js    chapter ten landscapes, toucans, the falls, a steamer, a river dolphin, tree lanterns
src/backgrounds-more.js     registry for chapters eleven on: their landscapes and moving parts
src/backgrounds-med.js      chapter eleven landscapes, sails, the ferry, a cat, festa bulbs
src/backgrounds-train.js    chapter twelve landscapes, the night train, steam, the station clock
src/backgrounds-city.js     chapter thirteen landscapes, traffic, kites, the subway, cranes, searchlights
src/backgrounds-polar.js    chapter fourteen landscapes, icebergs, penguins, balloons, whales, flags
src/backgrounds-castle.js   chapter fifteen landscapes, pennants, carts, knights, wisps, swans, fires
src/backgrounds-outback.js  chapter sixteen landscapes, a road train, a windpump, kangaroos, emus, dust
src/backgrounds-islands.js  chapter seventeen landscapes, canoes, fish, parrots, hatchlings, lantern boats
src/backgrounds-fairground.js chapter eighteen landscapes, the big wheel, gallopers, coaster cars, neon
src/backgrounds-wheels.js   chapter nineteen landscapes, bunting and crowds, deer, a sailing boat, the drive-in screen
src/backgrounds-ocean.js    chapter twenty seascapes, boats overhead, kelp, fish, a turtle, whales, jellies, lantern fish
src/backgrounds-moon.js     chapter twenty-one launch site, clouds, the Earth from orbit, asteroids, the moon and its base
src/backgrounds-dino.js     chapter twenty-two tree ferns, the herd, tar pits, the river, the nests, the volcano
src/backgrounds-candy.js    chapter twenty-three lollipops, chocolate, gingerbread houses, floss, jelly, the cake castle
src/backgrounds-toys.js     chapter twenty-four the giant bedroom: shelves, the train set, blocks, the dollhouse, under the bed
src/art.js                  ground, obstacles, movers, decor, coins, finish, cabin
src/art-world.js            chapter two ground, props, movers, decor, pavilion
src/art-skies.js            chapter three ground, props, movers, decor, observatory
src/art-alpine.js           the way down: ground, props, the boathouse
src/art-sea.js              chapter four ground, props, movers, decor, bonfire
src/art-return.js           chapter five ground, props, decor, the cabin in summer
src/art-fair.js             chapter six ground, props, movers, decor, the fair gate
src/art-winter.js           chapter seven ground, props, decor, the tree lighting
src/art-kites.js            chapter eight ground, props, rollers, the dragon kite
src/art-desert.js           chapter nine ground, props, rollers, the caravan's camp
src/art-green.js            chapter ten ground, props, rollers, the Great Tree
src/art-more.js             registry for chapters eleven on: ground, props, rollers, finales
src/art-kit.js              shared drawing helpers for chapters eleven on
src/art-med.js              chapter eleven ground, props, rollers, the festa
src/art-train.js            chapter twelve ground, props, rollers, the last stop
src/art-city.js             chapter thirteen ground, props, rollers, the sky deck
src/art-polar.js            chapter fourteen ground, props, rollers, base camp
src/art-castle.js           chapter fifteen ground, props, rollers, the banquet
src/art-outback.js          chapter sixteen ground, props, rollers, the camp
src/art-islands.js          chapter seventeen ground, props, rollers, the lighthouse
src/art-fairground.js       chapter eighteen ground, props, rollers, the pier
src/art-wheels.js           chapter nineteen ground, props, rollers, the drive-in
src/art-ocean.js            chapter twenty sea floor, props, rollers, the deep station
src/art-moon.js             chapter twenty-one ground, props, rollers, the moon base
src/art-dino.js             chapter twenty-two ground, props, rollers, the herd's camp
src/art-candy.js            chapter twenty-three ground, props, rollers, the party at the cake castle
src/art-toys.js             chapter twenty-four ground, props, rollers, the night-light party
src/fx.js                   particles, weather, grade/vignette/grain
src/renderer.js             camera + frame composition
src/audio.js                synthesized sound and music
src/input.js                keyboard, touch, gamepad
src/storage.js              saved progress (falls back gracefully)
src/main.js                 game loop, screens, attract mode
scripts/serve.mjs           zero-dependency static server
tests/                      node:test suites
```

## Project docs

- [`docs/PRD.md`](docs/PRD.md): who it is for, the goal, what it deliberately is not, and every slice.
- [`docs/TSD.md`](docs/TSD.md): stack, architecture, the save format, testing and deployment.
- [`docs/SECURITY.md`](docs/SECURITY.md): what data exists (only on the player's device), third
  parties, threats and mitigations, with children as a core audience.
- [`docs/DECISIONS.md`](docs/DECISIONS.md): the decision log.
- [`privacy.html`](privacy.html) and [`terms.html`](terms.html): the privacy policy and terms of use,
  linked from the title screen. The game collects nothing; everything stays on the player's device.
- [`docs/superpowers/specs/2026-11-08-long-run-home-design.md`](docs/superpowers/specs/2026-11-08-long-run-home-design.md):
  the original design brief, kept as history.

## License

Apache-2.0, see [LICENSE](LICENSE).
