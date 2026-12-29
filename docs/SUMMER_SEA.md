# 夏 · 夏威夷海岛 + 海底: hand-off

## 2026-12-29 画面定稿

用户决定草帽湾沿用重绘前的原画（607ed4d），含市集、旅舍内外、更衣室、岸边、海底、摊位。见[草帽湾实机图册](https://github.com/OMEN-2778/Desktop-Buddy/blob/2e4ee2deeaa14cfa48e58f804ad495cbf6dedf3d/map-gallery/bay/README.md)。旅舍仍用固定预设，保留原边框及装饰，避免多画一层家具阴影。英语和玩家可用的旅行家具保留。`tools/check_residence_presets.js` 按像素比较旅舍和原图。

## 历史记录

State on 2026-10-31: **art only**, round 3 (sea), waiting for the owner's review. The owner
will also draw their own scene sketches; follow them when they arrive. Nothing is
in the game yet. Shared rules: `AGENTS.md`. The model for this doc is `docs/SPRING_FARM.md`.

## Owner decisions · 2026-11-04 (summer update)
- Work in the web test page (`/map-test/`) first: settle ideas and gameplay there before the formal release.
- Release unlock: 草帽湾 opens from the first summer after the player updates; flights only in summer and autumn, other seasons show 「本季暂无航班」.

## Owner's brief
- A short holiday map in Hawaiian style.
- A small Hawaiian house as the hostel. Inside it is simple and compact: living room,
  kitchen, bathroom, bedroom.
- The main map is a big ocean you can dive in. The owner's reference is the feeling of a
  diving game; build our own original sea, creatures, mechanics and art.
- Route: changing room (choose bikini or wetsuit) → walk a stretch → switch to the ocean.
- Swimming: Buddy swims to wherever the player clicks. The camera follows her smoothly and
  slowly, always easing her back to the centre.
- While diving, the picture becomes **twice as tall** (342×236). The UI above the house
  moves up with it.
- The sea life must be rich and highly interactive.
- **No invisible walls**: the map's own design closes it off.
- Everything must be refined, Hawaiian and lively.

## Owner feedback, round 1 → round 2 (rules)
- Everything was too plain and the map too empty.
- Land must be lush (枝繁叶茂): jungle backdrop, palm clusters, banana, heliconia,
  monstera, hibiscus everywhere.
- The beach has **loungers Buddy can lie on**, plus umbrellas.
- **Many NPCs swimming and snorkelling** at the surface (and NPC scuba divers in the sea).
- The dive map is **smaller and fuller**: now 1026×354. Mostly reef, weed forest and
  structures, little empty water.

## Round 3 (sea): rich, layered, flat 2D (owner: like a diving game, but not 3D)
- Depth comes from flat layers scrolled at different speeds (`PARALLAX`):
  - `sea_far2` ×0.35 and `sea_far1` ×0.6: hazy reef ranges;
  - the map ×1;
  - `sea_front` ×1.25: a dark rim of rock, coral and kelp silhouettes along the bottom.
- Live layers:
  - `sea_caustic_0/1`: sunlight dapples on the shallow rock; alternate them;
  - `sea_rays`: god rays;
  - `sea_snow`: marine snow drifting.
- Overhanging ledges with corals on top and fans below (`ledge_corals`).
- Big fish: grouper, ulua, whitetip reef shark (harmless), spotted eagle ray.
- Shoals of 20.
- Review `sea_view_<shallows|garden|wreck|arch>.png`: exactly what the 342×236 dive view
  shows there, parallax included. `build_v2` is the round-2 build, kept for reference.

## Build / review
```
PYTHONPATH=tools python3 -m pixelkit build art/src/concept/summer_isle.py art/src/concept/summer_sea.py
```
- The sea takes about 15 s to build.
- Review: `summer_shore_panorama.png`, `summer_lodge_inside.png`, `sea_preview.png` (the
  whole sea at 1x, every layer and creature composited) and `sea_creatures.png`.
- `sea_preview` has off-palette colours on purpose (the god rays are blended in). Game
  layers stay clean.

## Files and layout
- `art/src/concept/summer_isle.py`: the shore. Screens are 342×118 and feet are at y=103.
  - Three screens: `lodge` 旅舍 | `beach` 海滩 (4 loungers, 2 umbrellas, towels, cooler,
    sandcastle, lifeguard tower, swimmers) | `cabana` 更衣室. Swimmer NPC sprites:
    `swimmer(kind)` — snorkel, swim, kid in a float ring, paddleboard, duck-dive.
  - `lodge` 旅舍:
    - plantation cottage at x 96–232, door x=164 (`LODGE_DOOR`); tin roof, lanai, louvred
      windows, rattan chairs, surfboards, ukulele, lei;
    - palms, hibiscus, plumeria, tiki torches, a surfboard-shaped sign;
    - a volcanic ridge behind.
  - `cabana` 更衣室:
    - thatched bamboo hut, doors at `CABANA_DOORS` (bikini x=96, wetsuit x=142), each
      with an icon plaque;
    - gear rack, outdoor shower, outrigger canoe;
    - the shallows, and a pier (`PIER` x 228–342) with a dive flag. Walking off the
      right edge goes to the sea.
  - Palms are separate 2-frame sway layers: `summer_<zone>_palms_<0|1>`.
  - Below the lane is a tropical border (ferns, ti leaves, hibiscus).
  - `lodge_inside()`: one storey, 262×62. Rooms left to right:
    - bedroom: koa bed with a red appliqué quilt, rattan lamp;
    - living room: rattan sofa for three, coffee table with a pineapple, monstera,
      surfboard on the wall;
    - kitchen: koa counter, shelf, bananas;
    - bath: shower, toilet.
- `art/src/concept/summer_sea.py`: the dive map, `OW×OH` = 1026×354 (3 × 1.5 dive
  views). Surface at `SURF`=24. Seabed profile: `KEYS` → `FLOOR[x]`.
  - Layers, back to front:
    1. `sea_water` (dithered depth gradient)
    2. `sea_far` (parallax silhouettes; scroll it slower)
    3. `sea_terrain`
    4. `sea_decor`
    5. creatures
    6. `sea_front` (fronds the diver passes behind)
    7. `sea_rays` (god rays and caustics, low alpha, sliding slowly)
  - Zones, left to right:
    1. 浅滩 seagrass shallows on the beach slope
    2. 珊瑚花园 coral garden with big coral heads (`bommie`)
    3. drop-off wall with fans and sponges
    4. 沉船谷 the wreck in a tall seaweed forest, an old anchor
    5. 珊瑚尖塔 a coral pinnacle rising from the valley
    6. 熔岩拱门 lava arch with a sunken tiki and pillow lava
    7. 礁墙 the reef wall, rising to rocks that break the surface
  - Boundaries made by design: the beach slope on the left (swim up it to go ashore),
    the surface on top, the reef wall on the right, the seabed everywhere below.
  - Creatures (2 frames each): yellow tang, humuhumunukunukuāpuaʻa, Moorish idol,
    parrotfish, butterflyfish, a silver school, honu (turtle), manta, heʻe (octopus),
    jellyfish, moray, hermit crab, Hawaiian monk seal, bubbles, and NPC scuba `diver`
    (suit and skin colours vary).
  - `SPAWNS` gives each creature a box to live in.
  - `HOTSPOTS`: 11 interactive spots — turtle cleaning rock, giant clam pearl, coral photo
    spot, octopus den, wreck chest, anchor crab, trench manta, swim through the arch, tiki
    wish, moray crevice, seal rock.

## Not done yet / next (one commit each, after the owner approves the art)
- [ ] Owner review of this first round.
- [ ] 造型室 swimwear: a bikini and a wetsuit (with mask and fins) for the doll, so the
      changing room can switch outfits.
- [ ] A swimming pose and animation for Buddy (horizontal, kicking), bubbles from her.
- [ ] The place module:
  - shore screens and the hostel inside;
  - the dive view: canvas height ×2, the UI above moves up;
  - click-to-swim target, a camera that eases after her and keeps her centred, clamped
    to the map;
  - parallax for `sea_far`.
- [ ] Creatures moving inside `SPAWNS`; hotspot interactions and their texts (diary lines,
      moodlets); maybe a breath/oxygen rhythm (ask the owner).
- [ ] Summer-only gate; keep it off in the 试玩版.


## Owner sketch: one seamless beach -> sea map (2026-10-31)
- Owner drew a side cross-section: land cut open on the left (sand, tan, dark earth),
  palms and a grey mountain behind, the slope running on under the water as the seabed.
  Style reference: a flat gouache beach painting (cumulus with pale-blue facets, teal/rust
  boulders, white foam). Buddy walks off the sand into the water, swims at the surface,
  and dives when the player clicks below it.
- `art/src/concept/summer_bay.py`: `bay_preview` (1368x450) = one 342px beach screen +
  the dive map, one sky. Waterline `WL`, walkable ground `GROUND[x]` (land part, then the
  seabed). The earth ends under the sea along a slanted fault line; the reef rock goes on.
- `bay_view_*`: what the camera shows (beach 342x118, shore and dive 342x236).
- Art only; the old separate beach zone in `summer_isle.py` stays until the owner decides.
- Round 2 (owner: floor too busy, use a real gradient for the water, smoother shore, add
  远景): water is a smooth vertical gradient (`WATER_STOPS`; the page should draw it as a
  canvas gradient, so its colours are off-palette on purpose); depth fog tints everything
  in the water except the cut-open earth (`EARTH`); far reef ranges are flat silhouettes;
  decor and life are a few grouped pieces (`calm_decor`, `calm_life`); one smooth beach
  curve (`JOIN`) runs into the seabed, with wet sand, a foam wash and a pale shallow wedge;
  远景 = a pale far-sea band above the waterline with distant islands and a sailboat.
- Round 3 (owner: one seamless map 旅舍 -> 更衣室 -> 沙滩 -> 水底): `bay_preview` is now
  2052x450. `PRE`=684: 旅舍 screen 0-342 (lodge door at x=164, `SI.LODGE_DOOR`), 更衣室
  screen 342-684 (doors at 342+96 / 342+142), beach 684-1026 (`LAND`), then the sea.
  Same side-view and ground line everywhere (feet on `GROUND[x]`); the lawn round the
  lodge fades into sand; one grey ridge and one jungle strip run behind all land; rocks
  close the map at x=0. Lodge/cabana art reused from `summer_isle.py`, lifted by `DY`.
  Views: `bay_view_{lodge,cabana,beach,shore,dive}`.
- Round 4 (owner: flat cabana, plain round trees, stiff slope, rough far rocks, a seam
  in the jungle, rough mountains, plain clouds). New `_bay_parts.py`: anime cumulus towers
  standing on the horizon (`cumulus`), fluted Hawaiian ridges + a pale far range
  (`mountains`), leafy broadleaf `canopy` trees in a hazy back row and a front row drawn
  straight onto the big map (no more 342px pieces, so no seam), `cabana3d` (deck, side
  wall, hip roof, eave shadow), `sea_stack` closing the map on the right. Beach profile
  is a smooth Hermite curve through `_beach_keys()` (berm, shallow run, sandbar,
  drop-off) to `JOIN` = LAND+250; the earth ends along a line slanting down-right.
- Round 5: owner found the cumulus towers fake; the sky now uses the game's own drifting
  clouds (`beach.cloud(i)`, the sprites the page drifts). `BP.cumulus` is unused.
- Round 6: owner found the slanted earth/reef line stiff. The earth strata now run on
  under the whole seabed (like the owner's sketch); steep faces get a bare-rock skin.

## Web walk-through (owner request, 2026-10-31)
- Fixed URL: https://omen-2778.github.io/Desktop-Buddy-Releases/summer/
- `prototype/summer/index.src.html` + `viewer.js`; build with
  `PYTHONPATH=tools python3 tools/make_summer_preview.py` -> minified
  `desktop/dist/summer/index.html` (assets embedded; preview.yml builds it).
- Walk on land, swim at the surface, click under water to dive, click the surface or
  land to come up; view grows 118 -> 236 in the sea, camera eases after Buddy. Lodge door
  opens the interior. Creatures swim back and forth; clouds drift.
- Gameplay round (owner: 完善交互玩法和走路逻辑):
  - Outfits drawn on the bare doll in `make_summer_preview.outfit()`: clothes, blue bikini,
    slate wetsuit; sheet cells 0-3 walk, 4-5 float stroke, 6-7 dive kick, 8 lying.
  - Cabana curtains: Buddy goes behind the curtain (~1s) and comes out changed; the same
    curtain again changes back. In clothes she only wades (depth 5) and is told to change.
  - Breath: bikini = snorkel, 20s under water; wetsuit = tank, 90s; bar top-left; at 0
    she surfaces by herself; refills at the surface. (Owner can retune; was an open question.)
  - Solid mask (`solid_mask()`): ground, reef rocks, sea stack; Buddy slides along rock,
    the arch keeps its hole. Map edges: rocks on the left, the sea stack on the right.
  - 11 hotspots (twinkle until found) + 8 kinds of sea life are clickable: Buddy swims
    there and a line pops up; counter 发现 n/19. Shoals scatter when she swims close.
  - Loungers: click to lie in the sun. Splash on entering the water, ripples while
    floating, bubbles while diving.
  - Debug build: `BUDDY_NO_MINIFY=1` (never for the public page).
- Backdrop: `summer_bay.bay(clouds=False, life=False)`.
- Round (owner: sea too small again; swimwear looked silly, boys and girls must differ; call
  it 泳衣 not 比基尼): sea enlarged: `SPLIT`/`EXT` insert a 684px stretch before the reef
  wall (海草草甸 + 深蓝海沟 down to the new bottom) and `DEEP` adds 110 rows; old dive-map x
  map through `smap()`, layers through `stitch()`, solids from `seabed_mask()`, creatures
  in `LIFE`, hotspots (14) in `HOTSPOTS`. Map is now 2736x560.
  Swimwear redrawn as doll-role grids (`SWIM` in make_summer_preview): girl = one-piece with
  hibiscus dots and a frilled skirt; boy = rash guard + board shorts; wetsuit with a chest
  panel and booties. Suits are clothes / swim (泳衣) / wetsuit; the page has 换成男生/女生.
  The cabana's 泳衣 door sign is a swim ring now.
- Owner: no lying on loungers. The loungers became front-facing beach chairs (`BP.beach_chair`,
  `CHAIRS`); clicking one seats Buddy in it, facing us (sheet cell 8 = sit).
- Chairs made smaller (owner). New refined sea-life sprites, ART ONLY, waiting on the owner:
  `art/src/concept/sea_life.py` (9 fish/large animals, 3 schools, 10 floor creatures, 11
  corals/plants; a shared side-view `fish()` engine), labelled sheet via
  `python3 tools/make_sea_life_sheet.py`. Once approved, swap them into `summer_bay.LIFE`
  and `calm_decor` (keep the floor calm, grouped).

## Game-shell test page (2026-10-31)

Owner requested actual game-shell testing, **not formal-version integration**. See
[SEASON_GAME_TEST.md](SEASON_GAME_TEST.md) for the separate `/map-test/` build, hooks,
validation and remaining gaps. Standalone reviews remain available.

### Owner decisions / test-page polish · 2026-10-31
- Expand diveable water at least 2×, enrich scenery; implemented 3.06× free collision-mask
  area, 4446×700 bay, coral/kelp/sand habitats and refined CC sea-life sprites.
- Remove oxygen HUD and breath restriction. Dive more slowly (12 world px/s), smooth
  camera, remove swimmer blue box; one resize per water-mode transition.
- Entire changing hut clickable: LEFT door in, choose swimsuit/wetsuit/clothes, RIGHT
  door out. Sand-contact foundation; pixel dialog. No individual-door costume guessing.
- Actual swimmers/divers belong to `/map-test/` native social adapter, not painted props.
  Removed decorative diver from shared LIFE. All changes remain previews/test-only.
- See `SEASON_GAME_TEST.md` for implementation, test commands and remaining limitations.

### Owner decisions · 2026-11-01 (15-point motion/art pass)
- Full scenic-window wardrobe; remove “从左门进入，换好后由右门离开”. Cabana itself
  lowered another 5px; keep physical left-in/right-out paths.
- Redo swimmers with connected arm/leg strokes and knee flexion; abundant bubble trails,
  expanding surface ripples for BOTH player/NPC, depth-weighted blue sprite-only tint.
- ALL live reef species now use refined eight-phase motion (`sea_life_motion.py`),
  individually phased schools + profile narrowing on turns. Original generated art.
- Rolling waves/shore foam, shallow caustics/sun shafts, rooted long swaying kelp.
- Clouds behind every non-sky layer. All land vegetation exported individually and
  asynchronously deformed with rooted trunks; palms move more than shrubs.
- Fine granular mixed soil boundaries replace rigid strata. Rain/heavy rain/snow/heavy
  snow supported (incl. visual test selector). Indoor doors have a two-phase fade and
  accessible exit. Implementation/tests/build limits: `SEASON_GAME_TEST.md` living pass.

### Owner correction · 2026-11-01: original doll swimming ONLY
- Rejected the elongated, independently drawn limbs/torso of the living-world pass.
- Keep the original 20×28 body, head, proportions and outfit. Alternate a **one-pixel**
  shortening/restoration of each lower leg; hands reuse the native dance wave poses
  (280ms cadence). No procedural limb skeleton, stretched body or separately rotated head.
- Surface actor stays upright; diving rotates the intact doll as one piece, as before.
  Actual player/NPC skin ramps recolor the existing outfit skin pixels, cached per look.
- Applies to player, NPCs and standalone summer. Bubbles/ripples/depth tint remain;
  attachment offsets/hit areas adjusted to the restored small body. Still test-only.

### Owner correction · 2026-11-01: pixel effects, never smooth vectors
Owner rejected smooth vector waves, kelp, bubbles/ripples and sun rays. All dynamic sea
FX now paint on logical 1× intermediate layers using pixel glyphs, integer stair-step
contours, exact sea/teal/porcelain/sky-soft palette colours and discrete opacity bands.
Nearest-neighbour composition into the existing high-resolution game view. No arcs,
ellipse/stroke paths or Canvas gradients. Kelp has shaded pixel stalks/leaflets; waves
use stepped crests/foam; bubbles use 3–4px outline glyphs; caustics use broken pixel lines.
Rain/snow corrected too. Motion timing remains continuous; camera/other art unchanged.

### Owner correction: sea light, intact animals, sparse bubbles (2026-11-01)
- Pixel sun openings have seeded unequal spacing/width/reach, narrow and fade downward;
  no repeated inverted cones. Broken caustics follow the local seabed with varied gaps.
- Fish keep their full aspect ratio even while turning. No whole-body squash or canvas
  rotation. Tail motion uses connected inverse-sampled poses; fine dorsal streamers and
  tentacles remain attached. Schools have padded separate lanes, no clipped members.
- Water actors emit roughly 1–3 bubbles/sec while moving, staggered among head/hands/feet;
  idle releases are slower. Bubbles carry their waterline, disappear before reaching it,
  and cannot render above it. Source positions follow movement; no single-point hose.
- Regression: `PYTHONPATH=tools python tools/check_sea_life_motion.py` (all frames),
  `node tools/check_season_living_world.js` (includes a minute of five emitters and
  unchanged fish widths through turns), `node tools/check_season_polish.js`.
- Applies only to `/summer/` and `/map-test/`; does not enable formal game seasonal maps.

Owner 2026-11-01: irregular randomized fish schools (no rectangular ranks), rock avoidance; female bikini and male bare-chested briefs for hero and NPC alike. Test-only.

### Owner request · 2026-11-03: redraw every fish and coral (v2), bigger sea
- Owner: the playable sea is still too small and life too sparse; redraw ALL fish and corals,
  lively and refined, a diving-game feel (reference for feel only: big readable sprites, vivid
  colours; all art original). **Keep the seaweeds** (`sea_life.seagrass / limu / sargassum`).
- New: `art/src/concept/reef.py` (fish engine with round shading, fin rays, cartoon eyes;
  11 small reef fish, 10 big animals, 4 schools, 14 corals/floor life) + 12 `reef_*` ramps in
  `tools/pixelkit/palette.py`. Review: `tools/make_sea_life_sheet.py out.png reef 3`,
  scene mock `tools/make_reef_scene.py`; combined board `docs/design/reef-v2-preview.png`.
- NOT wired in: waiting on the owner. After approval: swap `sea_life`/`sea_life_motion` users to
  reef.py (motion bend works on any Sprite), then enlarge the sea (EXT/DEEP in summer_bay.py).
- Owner (2026-11-03): keep the ORIGINAL seabed (summer_bay strata/sand, smooth join with the
  beach). The flat sand in `make_reef_scene.py` is only a mock; v2 replaces fish and corals only.
- Owner (2026-11-03): v2 approved and wired in; old small floor creatures (urchin, hermit crab, cowry,
  cucumber, xmas worms, old corals, red algae) removed. Every swimmer now comes from reef.py through
  `sea_life_motion.frames` (8-pose bend: tail sweep scales with size; manta wings beat; turtle flippers
  stroke). `calm_decor` places reef corals/floor life on the seabed (`put`); old summer_sea corals gone,
  seaweeds kept. Life is denser (a fish every 60 px in the new stretch, schools every other).
- Owner (2026-11-03): the middle ridge (u≈1130) is now 最深海沟, the deepest and darkest place:
  DEEP 250→380, basin depths kept as absolute rows, trench floor ≈712; water and earth sink to
  reef_night below WL+470. Hotspot 海扇坡地 -> 最深海沟. Board: docs/design/summer-sea-v2.png.
- Owner (2026-11-03): "我的海草呢" — the sea_life seaweeds had been dropped with the old coral list; restored.
  The straight 海草 (`SL.seagrass`) is the owner's favourite: two clumps in every garden plus five by
  the old reef; 红藻/马尾藻 one per garden. Static swimmers are clamped above the seabed (shark/grouper
  sat inside the earth).
- Owner (2026-11-03): pieces floated on steep slopes. `calm_decor.put` now slides each piece to the
  flattest spot within ±40 px and skips it if the footprint still drops more than max(4, w/5); it sits
  on the lowest point of its footprint. Swimmers start clear of the floor under their whole width.
  Treasure + 最深海沟底 hotspot moved to the trench bottom (u 1130), 海沟边缘 at u 980.
