# Decisions

Earlier entries were written up on 2026-11-18 from the commit history; from now on, entries are
added when the decision is made.

## 2026-11-08: Plain browser game, no engine, no build, no dependencies
Context: the game had to run on phones and desktops, be easy to host, and look hand-made.
Options: a game engine (Phaser, Unity web export), a bundler with npm packages, or plain ES modules and Canvas 2D.
Decision: plain ES modules and Canvas 2D, with nothing to install.
Consequences: everything (drawing, physics, audio) is written by hand; there is no supply chain to
attack and no build to break, and the repo runs straight from a static server.

## 2026-11-08: Everything drawn and synthesized in code, no image or audio assets
Context: the brief asked for a look that is realistic and not "AI-coded".
Options: sprite sheets and recorded audio, or procedural art and synthesized sound.
Decision: procedural backgrounds with atmospheric haze, IK-animated stick figures, Web Audio sound.
Consequences: the art can be tuned from data per stage and stays tiny, but each new prop or place
costs code, and visual quality is checked by eye in headless screenshots.

## 2026-11-08: Seeded levels, with an autopilot as the fairness test
Context: hand-placing every obstacle does not scale, but random levels can be unfair.
Options: hand-built levels, or random generation with no guarantee.
Decision: a seeded generator that places hazards from the real jump arc, plus an autopilot that must
clear every stage on both difficulties with zero hits and zero falls in `npm test`.
Consequences: a stage is the same on every play and can be learned; the generator can never ship an
impossible sequence, at the cost of a slower test suite as stages are added.

## 2026-11-08: Two difficulties, one of them with no game over
Context: the players range from young kids to adults.
Options: one difficulty curve, or separate modes.
Decision: Kids (slower, wider gaps, no moving hazards, hits only spill coins) and Teen / Adult
(hearts, moving hazards). A test keeps kids levels under 0.85 of the adult hazard rate.
Consequences: each new stage's pattern weights sometimes need tuning to keep that test green.

## 2026-11-09: Endless mode as one streamed road through every landscape
Context: players wanted to keep running after the last stage.
Options: random endless levels, or one road cycling through the stages in order.
Decision: one deterministic road, 12,000 units per landscape, streamed ahead and pruned behind.
Consequences: memory stays flat; the endless test's time budget grows with the number of stages.

## 2026-11-09: GitHub Pages deployed by GitHub Actions, tests first
Context: the game needed a public link with no running costs.
Options: Netlify or Vercel, Pages from a branch, or Pages from an Actions workflow.
Decision: an Actions workflow that runs `npm test` and deploys `index.html`, `css/` and `src/` only from `main`.
Consequences: a red test blocks publishing; the repo had to be public for free Pages.

## 2026-11-10: Cast runners drawn from the owner's pictures, names kept on the device
Context: the owner shared stick-figure pictures of real people for a playable cast.
Options: commit the pictures and real names, or redraw the figures in code with placeholder names.
Decision: redraw them in code; names are placeholders, and names typed in the game stay in localStorage.
Consequences: no personal images or names in the public repo; real names wait on the owner's say-so.

## 2026-11-10: One module trio per group of stages
Context: each chapter adds a lot of art, and one file per kind of thing would grow without limit.
Options: keep growing `art.js` and `backgrounds.js`, or split per chapter.
Decision: `stages-X.js`, `backgrounds-X.js` and `art-X.js` per chapter; the core files try each in turn.
Consequences: a chapter is easy to find and review; the fallback chains in `art.js` grow by one entry per chapter.

## 2026-11-12: Saves keyed by stage id, so stages can be inserted mid-game
Context: three stages were added inside chapter three, which would have shifted saved stars by position.
Options: only ever append stages, or store saves by id.
Decision: saves record their stage order; saves without one are mapped by id from the order before the insert.
Consequences: stages can now go anywhere without corrupting progress; `INSERTED_STAGES` must list any future mid-game inserts made before saves carried an order (none needed since).

## 2026-11-18: `?unlock=all` for trying any stage
Context: the owner wanted to test new chapters without playing through 45 stages first.
Options: a hidden key combo, a console snippet, or a URL parameter.
Decision: `?unlock=all` opens every stage and the endless road on both difficulties and keeps stars.
Consequences: anyone who knows the address can skip ahead in their own browser; acceptable for a
single-player game with no rankings (see SECURITY.md). On 2026-11-30 the owner confirmed it stays public.

## 2026-11-18: Project docs in `docs/`
Context: the project grew to eight chapters with only a README and the first design brief.
Decision: PRD, TSD, SECURITY and DECISIONS in `docs/`, updated in the same commit as the code they
describe. The original brief stays in `docs/superpowers/specs/` as history.
Consequences: every future change has to touch the docs too.

## 2026-11-18: Privacy policy and terms as static pages on the site
Context: the game's audience includes children, so it needs a clear privacy policy and terms.
Options: a section in the README, a third-party policy generator, or pages written from this game's own data inventory.
Decision: `privacy.html` and `terms.html`, written from SECURITY.md's data inventory, linked from the
title screen and deployed with the game; they use system fonts so they load nothing external.
Consequences: the policy must change in the same commit as any change to what data exists; the
pages are not a lawyer's work and should be reviewed before wide promotion.

## 2026-11-27: Content-Security-Policy as a meta tag
Context: the launch check found no security headers, and GitHub Pages cannot send custom headers.
Options: move to a host that sets headers, or a CSP `<meta>` tag on each page.
Decision: a strict CSP `<meta>` on all three pages; the few inline `style` attributes in `main.js` became CSS classes so no `'unsafe-inline'` is needed.
Consequences: injected scripts and outside connections are blocked; frame protection and HSTS still need a header-capable host. Editing a legal page's `<style>` means updating its hash.

## 2026-11-27: A custom 404 page
Context: the launch check found no custom error page; wrong addresses showed GitHub's generic 404.
Decision: a small static `404.html` in the game's colours with a link back to the game, deployed with the site, with its own CSP.
Consequences: its links are absolute to `/stickgirlrun/`, so they must change if the site moves to a custom domain.

## 2026-11-27: Terms governed by Virginia law; no imprint
Context: the launch check flagged the missing governing-law clause and missing business details (an EU imprint).
Decision: the owner is in Virginia, USA, so the terms name Virginia law and keep players' home-country consumer rights. No imprint, since US law has none for a free, non-commercial site and the game collects no personal information.
Consequences: if the game ever sells anything, collects data, or targets EU players directly, revisit the contact details with a lawyer.

## 2026-11-27: Self-hosted fonts instead of Google Fonts
Context: the launch check flagged that Google Fonts received every visitor's IP address before any consent, which some EU courts have ruled unlawful; the game's audience includes children.
Options: keep Google Fonts and disclose it, switch to system fonts, or self-host the same fonts.
Decision: self-host the same three families (WOFF2, Latin and Latin Extended subsets, about 0.5 MB) with their OFL license, and tighten the CSP to `font-src 'self'`.
Consequences: GitHub Pages is the only third party and the privacy policy says so; the look is unchanged. Characters outside Latin and Latin Extended (for example Cyrillic names) fall back to system fonts.

## 2026-11-28: A contact email on the legal pages
Context: parents with a privacy question rarely have a GitHub account, and the policy gave issues as the only route.
Decision: `privacy.html` and `terms.html` give the owner's business address, info@tanilancc.com, first, with GitHub issues as a public alternative. The owner's personal address is never used on the site.
Consequences: the inbox needs watching; a change of address means updating both pages and their effective dates.

## 2026-11-28: Pinch-zoom allowed outside the play area
Context: the launch check flagged `user-scalable=no`, which stops people with low vision zooming the menus and text (WCAG 1.4.4).
Decision: drop `user-scalable=no`; the page uses `touch-action: manipulation` (pinch-zoom on, double-tap zoom off) and the game canvas keeps `touch-action: none`, so taps and swipes in play never zoom.
Consequences: a pinch on the menus zooms them; a pinch on the running game does nothing, as before.

## 2026-11-28: A social preview image from the game itself
Context: links to the game shared in chats and social apps showed no picture.
Decision: `og-image.jpg` (1200×630, about 125 KB) is a capture of the title scene with the menus hidden and a one-line pitch, plus Open Graph and Twitter card tags in `index.html` with absolute URLs.
Consequences: the tags name `https://tanilancc.github.io/stickgirlrun/`, so they change with a custom domain; the image is redrawn by hand when the title scene changes.

## 2026-11-28: sitemap.xml and robots.txt
Context: the launch check found neither file.
Decision: `sitemap.xml` lists the game, privacy and terms pages; `robots.txt` allows everything and names the sitemap. Both are deployed.
Consequences: crawlers read `robots.txt` only at a domain's root, so on `tanilancc.github.io/stickgirlrun/` it has no effect until the game has its own domain; until then the sitemap is submitted in Google Search Console and Bing Webmaster Tools. Both files hold absolute URLs that change with a custom domain, and `lastmod` should be bumped when those pages change.

## 2026-11-29: Separate build and deploy jobs for Pages
Context: 2 of 4 deploys failed with "No artifacts named github-pages were found", although tests and the upload had succeeded: the deploy step asked for the artifact a second after uploading it, in the same job, and a re-run failed the same way.
Decision: follow GitHub's Pages starter workflow: a `build` job collects and uploads the site, and a `deploy` job (needing `build`) configures Pages and deploys. The deploy job holds only `pages: write` and `id-token: write`.
Consequences: one more short job per deploy; the deploy no longer races the artifact listing.

## 2026-11-29: The game moves to play.tanilancc.com
Context: the launch check's last item was a custom domain; the owner already has tanilancc.com on Cloudflare.
Decision: a CNAME `play` → `tanilancc.github.io` at Cloudflare with the proxy off ("DNS only"), the custom domain set in the repo's Pages settings, `tanilancc.com` verified on GitHub, and HTTPS enforced. Every absolute link (preview tags, sitemap, robots.txt) and the 404 page's root-relative links now use the new address; the site is served at `/`, not `/stickgirlrun/`.
Consequences: robots.txt now sits at a domain root, so crawlers read it. Old `tanilancc.github.io/stickgirlrun/` links redirect. A test keeps the old address out of the shipped pages.

## 2026-11-29: Teen / Adult is one-hit
Context: the owner expected a hit to end the run and send the player back to the start; Teen / Adult allowed 3 hits (5 in duo), and Kids never ends a run.
Options: keep the rules and explain them, add a separate one-hit mode, make Teen / Adult one-hit, or make every mode one-hit.
Decision: Teen / Adult becomes one-hit: the first hit or fall ends the run (either runner's, in duo), and **Try again** restarts the stage from the beginning. This also applies on the endless road. Heart pickups no longer appear in Teen / Adult. Kids is unchanged: gentle, no game over.
Consequences: Teen / Adult is much harder; the autopilot test still proves every stage can be cleared without a single hit. Adult levels shift slightly because heart pickups no longer draw from the seeded generator.

## 2026-11-29: The cast get the owner's names
Context: the eight cast runners showed descriptive placeholders while the owner decided on names and whether they may be public.
Decision: the owner chose first names and matched each to its card: Narn (Blue Shirt), Prut (Navy Polo), Sree (Curly), Ahi (Headband), Nini (Tutu), Tami (Pinafore), Porr (Blue Dress), Nimi (Braids). Ids, and so saves and any names players typed, are unchanged.
Consequences: these first names are now in the public repo and on the live site, at the owner's request. Photos and surnames stay out.

## 2026-11-30: Nini and Tami are the default pair
Context: the owner wanted their own cast on the title screen instead of Mila and Arlo, without duplicate names.
Decision: `DEFAULT_TEAM` is Nini (tutu) and Tami (pinafore). Mila and Arlo stay the story's heroes and stay in the cast. A save still holding the old default pair moves to the new one unless the player picked a runner in the cast screen (`settings.teamChosen`).
Consequences: the intro text and endings still tell Mila and Arlo's story; players who chose Mila and Arlo themselves keep them.

## 2026-11-30: Privacy policy made precise after an outside review
Context: a review found the policy's headline ("collects no personal information") inaccurate, because GitHub Pages logs visitors' IP addresses for security, which can be a persistent identifier under COPPA; it also flagged the public GitHub issue tracker as a privacy contact route, an over-broad worldwide-compliance claim, and missing GDPR notice details.
Decision: rewrite `privacy.html` to say exactly what happens (nothing sent to the owner, data saved on the device, host logs IPs for security), add a UK/EU section with purpose, lawful basis, recipients, transfer, retention, rights and complaint route, note the Virginia CDPA thresholds, and make email the only privacy contact. The terms and the title-screen line ("progress stays on your device") now match.
Consequences: the pages still are not a lawyer's work and say so. On 2026-11-30 the owner gave the business name, Tanilan CC, which both pages now name as the operator (and the policy as controller).

## 2026-12-02: Chapter nine, The Desert Road
Context: the owner asked for the next stage and chose a desert and oasis theme.
Decision: six stages after Kite Hill (52 to 57): Dry Riverbed, Palm Oasis, Mud-Brick Kasbah, Valley of Arches, The White Desert and Star Market, ending at a caravan's camp. Dunes and a salt flat were left out because chapters two and four already have them. New module trio `stages-desert.js`, `backgrounds-desert.js`, `art-desert.js`; Kite Hill's ending now opens chapter nine.
Consequences: 57 stages; moving background parts need names unique across chapters (`waterwheel` and `lamp` already existed, so the desert uses `noria` and `soukLamp`); the autopilot and kids-gentleness tests cover the new stages, and the Dry Riverbed's weights were tuned to keep Kids gentler.

## 2026-12-03: Missing security headers accepted, not added through Cloudflare
Context: the second launch check found no HSTS, `X-Content-Type-Options` or frame-protection headers; GitHub Pages cannot send custom headers.
Options: accept and document the platform limit, or proxy `play.tanilancc.com` through Cloudflare and add the headers there.
Decision: accept. HTTPS is already forced by redirect, the site has no logins, cookies or forms to hijack, and the CSP meta tag blocks injected scripts. Proxying through Cloudflare would make it a second processor of every player's traffic, which the children's privacy policy deliberately avoids.
Consequences: SECURITY.md lists this as an accepted risk. Revisit if the game ever adds accounts, payments or forms, or moves to a host that can set headers.

## 2026-12-03: Title small print made readable over bright stages
Context: the second launch check measured the controls hint and the Privacy/Terms line (13–14px, 55% opacity) at 2.58:1 over the Salt Flat and about 3:1 over other bright stages in the title demo, below WCAG AA's 4.5:1. On phones the sound button also covered the end of the Privacy/Terms line.
Decision: a soft dark fade along the bottom of the title screen, those two lines at 82% opacity, and extra bottom padding on narrow screens so the small print clears the sound button.
Consequences: measured worst case is now 7.38:1 across seven bright stages; the title screen's look is otherwise unchanged.

## 2026-12-08: Chapter ten, Into the Green

Decision: six rainforest stages after Star Market (58 to 63): Canopy Walkway, Thunder Falls, Riverboat Landing, Flooded Forest, Firefly Creek and The Great Tree, ending at a village of lanterns in the Great Tree. Jungle ruins, stilt villages, mangroves, cloud forest, bamboo and glow caves were left out because earlier chapters already have them. New module trio `stages-green.js`, `backgrounds-green.js`, `art-green.js`; Star Market's ending now opens chapter ten.
Consequences: 63 stages. The chapter's decor reuses props from earlier chapters, so its palettes carry the `leaves` and `lamp` colours those props read. Background trees take a fixed seed rather than drawing from the stage's random stream, so the copy drawn across the tile seam matches the original. The kids gentleness weights for all six stages were found with a small search, since nudging one weight reshuffles the seeded layout.

## 2026-12-08: Chapters eleven to fourteen, and a registry for new chapters
Context: after chapter ten the owner asked for the next theme, was offered four (a Mediterranean coast, a night train journey, a big city, a polar expedition) and asked for all four, one after another.
Decision: four chapters of six stages each, 64 to 87: The Blue Coast (ending at a festa on the quay), Night Train (ending at the last stop), Big City (ending on the sky deck of the tallest tower) and Polar Expedition (ending at base camp under the midnight sun). Each ending opens the next chapter. Rather than wiring a fifth, sixth, seventh and eighth chapter into `art.js` and `backgrounds.js` by hand, those files now call one registry each (`art-more.js`, `backgrounds-more.js`) that tries every chapter module from eleven on. Common drawing code moved into `art-kit.js`. All four chapters went into one pull request with one commit per chapter.
Consequences: 87 stages. Adding a chapter now means writing its three modules and adding one import line to each registry. Names still have to be unique across chapters, checked with a search before use (`teapot`, `melon`, `cableDrum`, `iceSpikes` and `netFloat` were taken, so the new chapters use `teaUrn`, `cabbage`, `wireReel`, `iceDaggers` and `trawlFloat`). The kids gentleness weights for nine of the stages were found with the same small search as chapter ten. Polar mountains use a softer slope shading than earlier ranges, because snow from foot to summit made the usual contrast read as vertical stripes.


## 2026-12-08: A dark panel behind the stage caption

**Context.** Launch check 3 measured the stage caption (cream text with a soft shadow) over every stage. On bright skies it fell far below WCAG AA: Grand Station about 1.7:1 (worst pixel 1:1), Flower Market 2.1, Pack Ice 2.2, and about a dozen more under the 3:1 needed for large text. The 13px gold stage number needs 4.5:1.

**Decision.** Give `#caption` a soft rounded panel, `rgba(14, 10, 8, 0.78)`, that fades in and out with it. 0.78 rather than a lighter 0.68, because at 0.68 the gold number over a white sky reaches only about 3.9:1.

**Evidence.** Against the brightest background pixel under the caption on each of the 87 stages, worst case is now 8.8:1 for the caption text and 5.5:1 for the gold stage number. No stage fails.

**Trade-off.** The caption reads as a card rather than text floating on the scene. It is on screen for 4.2 seconds per stage, so readability wins.

## 2026-12-09: The map paints the cards you can see first

**Context.** Launch check 5 found that the 88 map postcards are painted strictly top to bottom, one every frame or so. On an emulated iPhone 13 the last one appeared about 6.5 seconds after the map opened, so a player who had unlocked everything and jumped to the bottom saw empty dark cards with no sign anything was coming.

**Decision.** An IntersectionObserver (400px margin) queues the cards on or near the screen, and the paint loop takes those first, then fills in the rest top to bottom as before. Until it is painted, each card shows a soft sky-and-ground gradient in its stage's own colours. The Endless postcard is a collage of every stage's postcard, so painting it early would block the menu while all 87 are drawn at once: it always goes last, and in the meantime it shows slanted stripes, one per stage in its sky colour.

**Evidence.** Jumping straight to the bottom of the phone map, stage 87 is painted after 83ms (live site before the change: about 6,100ms). The longest main-thread task while painting is 133ms. 211 tests pass.

## 2026-12-09: Chapters fifteen to eighteen

Context: the owner asked for the next theme, was offered four (Castle Country, The Outback, Island Hopping, Fairground) and asked for all four, one after another.
Decision: four chapters of six stages each, 88 to 111: Castle Country (ending at a banquet on the battlements), The Outback (ending at a camp under the Milky Way), Island Hopping (ending at the last lighthouse, lit for the last time) and Fairground (ending with fireworks over the pier). Each ending opens the next; the last one keeps the "That is every stage" note. Each chapter is its own module trio added to the two registries, with one commit per chapter and one pull request for all four. The Fairground chapter is a seaside fun fair (big wheel, gallopers, big top, coaster, hall of mirrors) so it does not repeat chapter six's country harvest fair, and its stage ids avoid the existing `fair`, `carousel`, `mirrors` and `fireworks`.
Consequences: 111 stages. Names taken elsewhere were swapped before use (`cartWheel`, `lobsterPots`, `organWagon`, `toolChest` and `neonSign` became `oxcartWheel`, `crayPots`, `steamOrgan`, `railCrate` and `neonArch`). Kids gentleness weights for eight stages were found with the same small search as before. The Milky Way band from chapter three is now exported from `backgrounds-skies.js` so the outback night camp can reuse it, and the last island stage reuses the existing lighthouse beam. The social preview image was regenerated with the new count.

## 2026-12-09: Chapter nineteen, riding
Context: the owner asked for a riding theme: a bicycle, then a motorcycle with a sidecar for the last two stages.
Decision: riding is a drawing, not a new movement model. A stage names a machine with `ride: 'bike' | 'moto'`; `figure.js` swaps the run, air, flip, slide and glide poses for seated ones (feet on the pedals by the same IK, a tuck flat along the frame for a slide, a backflip with the machine for a double jump) and draws the machine in the body's own frame, so flips and wobbles carry it. The physics, hitboxes and level generator are unchanged, so kids gentleness, the autopilot and every stage's feel hold as they are. The sidecar is drawn on the near side, in front of the rider's legs, because on the far side it hid behind her. The passenger is a dog rather than a cast member, so no real person's likeness is added. Riding plants no footsteps; a little dust comes off the back tyre instead, and the bike stages tick as they freewheel while the motorbike stages putter.
Consequences: 117 stages. `tests/ride.test.js` keeps the tuck under the 43-unit overhead clearance on both machines (the motorbike tuck was lowered to pass with room). Skin names already taken (`milkChurns`, `hayWagon`, `bramblePatch`, `logPile`) were swapped for `churnStand`, `balesTrailer`, `beanCanes` and `stackedLogs`, and the stage id `lavender` was already in use, so the noon stage is `sunflowers`. One stage's gentleness weights were found with the same small search as before.

## 2026-12-10: Chapter twenty, the submarine
Context: the owner asked for the next theme and chose Ocean Deep from four offered: a little yellow submarine diving from the harbour to a station on the sea floor.
Decision: the submarine is a third machine for the riding added in chapter nineteen, `ride: 'sub'`, so the physics, hitboxes and generator stay as they are and the controls do not change. She sits under a glass dome with her legs in the hull; the slide leans her down to the console and settles the dome low and forward, which keeps her head under the 43-unit overhead clearance. A rig marked `cabin` is never parked at the finish (she waves from her seat) and floats out of trenches on an orange buoy instead of the umbrella. The trail behind is bubbles off the propeller rather than dust. Two new weathers, `bubbles` and `marinesnow`, carry the bright and the deep stages; the light comes from a sun glow at the top of the screen with the existing light rays. The drive-in ending now opens chapter twenty, and the deep station ending keeps the "That is every stage" note.
Consequences: 123 stages. `tests/ride.test.js` covers the submarine tuck and that it is never parked. Skin names already taken (`lobsterPots`, `mossyBoulder`, `pipeBridge`, and `cableDrum` as a roller) became `creelPots`, `pinkBoulder`, `airPipe` and `cableReel`. Three stages' gentleness weights were found with the same small search as before.

## 2026-12-10: A crash allowance for both modes
Context: the owner wants a run to stop after more than three crashes for Kids, and after one crash of grace for Teen / Adult, and the stage to restart. Kids never ended a run (a hit only spilled coins) and Teen / Adult ended on the first hit.
Decision: a fixed allowance of hearts. Kids have 4: three crashes are forgiven and the fourth ends the run. Teen / Adult have 2: one crash is forgiven and the second ends it. A hit and a fall into a pit both count. It is the same solo, in duo (the team shares it) and on the endless road. When the run ends, **Try again** restarts the stage from the beginning. Heart pickups are dropped everywhere so the allowance never refills (the generator still places them first, so no layout changes). Kids still earn the third star on coins alone; Teen / Adult need a run without a crash.
Consequences: Kids now see hearts in the HUD and can see the "Out of breath" screen. A crash in Teen / Adult no longer ends the run on its own: the runner stumbles, or is floated out of a pit, and carries on. `tests/rules.test.js` covers both allowances.

## 2026-12-11: Chapters twenty-one to twenty-four
Context: the owner asked for the next theme, was offered To the Moon, Dinosaur Valley, Candy Land and Toy Town, and asked for all four. They were built in the order offered, one commit per chapter, in one pull request.
Decision: two new machines for the riding added in chapter nineteen. `ride: 'rocket'` is the submarine's cabin rig in a white hull with a red nose and fins, a flame that grows with the speed, a smoke trail and a red and white parachute over gaps. `ride: 'dino'` is a baby long-neck with striding legs and a swishing tail; she sits on a blanket on its back and lies along its neck to slide. Both are marked to stay mounted at the finish. Physics, hitboxes and the generator are unchanged, as before. Candy Land and Toy Town are on foot. Space stages use a black sky with the existing stars and shooting stars; Toy Town paints its "sky" as the bedroom wall, with a sunny window for the light. Each chapter's last ending opens the next, and Toy Town's keeps the "That is every stage" note.
Consequences: 147 stages. `tests/ride.test.js` keeps the rocket and dinosaur tucks under the 43-unit overhead clearance and checks neither is parked. Skin names already taken became `asteroidArch`, `baseCrates`, `cycadClump`, `seedPod`, `mossTrunk`, `cinderHeap`, `fumarole`, `obsidianArch` and `emberRock`. Where a stage was too busy for Kids, a nearby seed was chosen (eight stages) or the weights were searched as before (three stages).
