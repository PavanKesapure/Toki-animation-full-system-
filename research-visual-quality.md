# Visual Quality Research — Making Code-Generated SVG/GSAP 2D Animation Look Artist-Made

**Date:** 2026-12-15
**Context:** 16:9 explainer videos, HyperFrames + GSAP + SVG, mascot "Toki" (mint-green robot).
**User feedback addressed:** character doesn't look artist-made; backgrounds/assets weak; poses don't change during explanation; eyes need detail; effects/animation need upgrade; Kurzgesagt/TED-Ed feel like a character explaining *inside a rich world*.
**Scope:** Free/open techniques only. Paid/API-key tools found during research were skipped (noted where relevant).

**Method / limitation:** `social.search` was loaded and used, but it only covers Instagram/Facebook/Threads — it does **not** search Twitter/X. X material below was therefore found via web search (Thread Reader archives, and secondary reporting of X posts by @finnardley / @WaterrrMiao / @Cra1gRoberts). Instagram findings are labelled with handles. Treat viral X claims ("recreated Kurzgesagt in 10 minutes") as creator claims, not verified facts.

---

## 0. Diagnosis in one paragraph

Code-generated flat vector reads as "programmer art" for five repeatable reasons, and every source below attacks one of them: (1) **uniform everything** — one stroke weight, one flat fill, evenly spaced features, equal-size masses; (2) **no light** — no consistent light direction, so no cel shadow, rim, or contact shadow to give volume/grounding; (3) **no depth separation** — background, character and props share value/contrast/detail, so nothing sits *in* a world; (4) **no acting** — the rig idles instead of hitting a new storytelling pose per idea, eyes don't look at the subject; (5) **digital sterility** — perfect gradients/flat fills with no grain, vignette, glow or atmosphere. Kurzgesagt's look is the opposite on all five: flat shapes separated by colour/value (not outlines), a 6–7 colour palette, internal glow/rim, round characters whose eyes lead, layered depth, and "nothing is ever still" (idle bobbing, drifting particles) — diagrams live inside the world instead of on a slide.
Sources: http://contentroof.com/guides/how-to-make-kurzgesagt-style-videos ; https://www.whattoupload.com/blog/kurzgesagt-style-space-explainer-with-claude ; https://videocue.io/looks/kurzgesagt-flat-vector-icon

---

## 1. Character — proportions, line, cel shading, rim, texture, shadow

### 1.1 Silhouette first, shape language, unequal masses
- **Black-shape test:** fill Toki solid black; if identity/emotion don't read from outline alone (antenna, head shape, posture), fix outline before any detail. Push the 1–2 identifying shapes outward; separate limbs from torso so negative-space holes appear between arm/body and legs.
  Sources: https://characters.biz/character-design-101 ; https://madegooddesigns.com/character-design-basics/ ; https://pixeli.pebbly.space/knowledge/rules/36-character-design
- **Shape language:** circle = friendly/young/safe (mascots: Baymax, Kirby); square = stable/dependable; triangle = dynamic/dangerous. Pick one dominant shape and echo it in head, body, hands, props. For a mint robot explainer: dominant rounded-rect/circle with *one* triangular accent (antenna tip, chest light) for energy — don't mix equally.
  Sources: https://characters.biz/character-design-101 ; https://charmotion.app/guides/how-to-design-a-character
- **Three unequal masses:** head / torso / legs should be small–medium–large in some order, never three equal steps; push contrast until it looks wrong, then back off one step. Same for features: vary eye/mouth size and spacing — evenly spaced equal features = generic face.
  Source: https://pixeli.pebbly.space/knowledge/rules/36-character-design
- **Head-to-body ratio is characterisation:** fewer heads (big head) = young/cute/comic (mascots often ~1:1 to 1:2 head:body); more heads = adult/heroic. Exaggerate the *one* proportion that says the most (e.g. oversized head + big hands for gesturing) and keep the rest plain. Lock the ratio in a model sheet (turnaround, expressions, poses, colours) so Toki stays on-model across scenes.
  Sources: https://charmotion.app/guides/how-to-design-a-character ; https://madegooddesigns.com/character-design-basics/
- **Straight against curve:** one edge of a limb/torso a clean straight, opposite edge a curve. Pure symmetric capsules on both sides is a top "code-generated" tell. In SVG: hand-tune Bézier control points asymmetrically; avoid `<rect rx>` + `<circle>` assemblies for the hero character — draw one bespoke path per body part.
  Source: https://pixeli.pebbly.space/knowledge/rules/36-character-design
- **Palette discipline:** 2–3 colours + one accent per character; start in grayscale — if head/body/props separate by value, colour only helps. Kurzgesagt: deep muted background, few saturated accents, 6–7 colours for the whole video.
  Sources: https://charmotion.app/guides/how-to-design-a-character ; http://contentroof.com/guides/how-to-make-kurzgesagt-style-videos

### 1.2 Line weight variation (or deliberate no-line)
Two coherent routes — pick one, don't drift between them:
- **Route A (Kurzgesagt): no outlines.** Forms separated by colour/brightness; each object gets base + shadow tone + highlight. Rounded corners consistent everywhere.
  Sources: http://contentroof.com/guides/how-to-make-kurzgesagt-style-videos ; https://videocue.io/looks/kurzgesagt-flat-vector-icon
- **Route B (inked/cel): weighted line.** Outer contours heaviest (~3–4px equiv. at character scale), inner structure medium (~2px), detail lightest (~1px, often broken/implied); no line where soft forms meet. Line colour is off-black / dark warm brown (`#2b1d16`-ish), never pure `#000`; colour-holds (line tinted toward the fill) on some parts. Uniform stroke on every path is the single fastest amateur tell.
  Sources: https://promptgather.io/image/ZpBRz7HGzt ; https://mcpfield.com/en/skills/anime-animation-production ; https://www.agskills.dev/PHANTOMTONYT/motion-design-skills/hand-drawn-cartoon
- SVG implementation: since SVG strokes can't taper along a path, fake taper by drawing key outlines as *filled shapes* (variable-width ribbon paths) for head/body silhouette, and use strokes only for inner detail. Or duplicate silhouette path scaled slightly behind as an "ink hull" in dark colour.

### 1.3 Cel shading — 2–3 hard bands, hue-shifted shadows
- Cel shading = quantise light into **2–4 discrete value bands with hard edges**, not a smooth gradient. One shadow tone + optional second darker tone + one highlight shape. Soft airbrush gradients on the character = clip-art look; gradients belong in backgrounds/glows.
  Sources: https://mcpfield.com/en/skills/anime-animation-production ; https://domer.io/blog/ai-image-generators-anime-art-guide ; https://www.masterallarts.com/learn/threejs-from-zero/s4-09-stylized-npr/
- **Shadow colour shifts hue, not just value** (never toward grey): mint-green in shadow → deeper teal/blue-green; warm light → cool shadows and vice versa. Pick a light direction per scene (e.g. upper-left) and keep *every* shadow/highlight consistent with it — inconsistency reads as random decoration.
  Source: https://promptgather.io/image/ZpBRz7HGzt
- **Where shadows go (robot-friendly):** under chin/head onto torso, underside of arms, one side plane of head/body (a big designed shadow *shape* following form, clipped to silhouette via `<clipPath>`), ambient occlusion darkening at joints/neck/where arm overlaps torso.
- Instagram tutorial consensus (@nekorina_art, "How to better cell-shading"): flat cel looks bad when shadow edges are all equally hard/placed without form logic; soften *some* edges (30–70% opacity brush / slight blur on secondary shadows) while keeping primary shadow edge crisp.
  Source: https://www.instagram.com/p/DIllIrcoCEK/ (@nekorina_art)
- Specular highlights: chunky geometric highlight blocks (on head dome, chest light), not soft sheen.
  Source: https://mcpfield.com/en/skills/anime-animation-production

### 1.4 Rim light
- A 1–2px (at 1080p, ~3–6px) bright edge along the silhouette side facing/away from key light separates character from background — anime/Kurzgesagt use it in nearly every close-up; on dark scenes use soft glow + bright rims ("light from inside").
  Sources: https://promptgather.io/image/ZpBRz7HGzt ; https://www.masterallarts.com/learn/threejs-from-zero/s4-09-stylized-npr/ ; http://contentroof.com/guides/how-to-make-kurzgesagt-style-videos
- SVG: duplicate silhouette path, stroke in scene accent/cream, clip to inside of silhouette, offset toward light side, optionally `feGaussianBlur` 2–4px at 60–80% opacity. Recolour rim per scene (warm rim in warm scene, teal in cool scene) — this alone makes Toki feel *lit by the world* rather than pasted on it.

### 1.5 Texture / grain / "boil" — killing digital sterility
- **Film/paper grain overlay:** 3–6% opacity `feTurbulence` (`type="fractalNoise"`, `baseFrequency` ~0.8, `numOctaves` 2–3, fixed `seed` for determinism) over the whole frame, `mix-blend-mode: multiply` (light scenes) / `soft-light` (dark). Above ~12% it turns muddy. Grain also hides gradient banding. Keep it static or re-seed rarely; full-frame animated turbulence is expensive to rasterise.
  Sources: https://vibe-hub.org/en/film-grain ; https://webdesignerwall.com/trends/vector-illustration-trend ; https://believemy.com/en/glossaries/html-and-css/fe-turbulence
- **Grain inside shapes:** composite noise inside `SourceAlpha` (`feComposite in="in"`) merged over `SourceGraphic`, so texture follows the silhouette instead of a rectangular patch. Alpha multiplier ~0.28 is a starting point for a single shape; tune down for character.
  Source: https://perfectvector.com/blog/svg-feturbulence-grain
- **Line boil (hand-drawn route):** 3 slightly different `feDisplacementMap` filters (turbulence-fed) swapped every 2 frames (~12fps) on the ink layer makes lines feel redrawn; without it, inked style reads as clean vector. Paper ground + grain + soft vignette always present; shading = hatching or one flat darker tone, no character gradients. This is documented specifically for **SVG + GSAP in HyperFrames** at 16:9/9:16.
  Source: https://www.agskills.dev/PHANTOMTONYT/motion-design-skills/hand-drawn-cartoon
- TED-Ed breakdowns give the same advice: noise/grain overlay on flat colours "so it doesn't look like cheap clip art."
  Source: https://github.com/civicthesis/civicthesis.github.io/blob/HEAD/src/content/stories/internet-culture/how-to-recreate-ted-ed-style.mdx

### 1.6 Grounding / drop shadows (see also §5)
- No contact shadow = sticker floating on background. Minimum: dark tight **contact shadow** where feet meet ground + larger soft diffuse shadow; shadow stays on the ground plane while character bobs/jumps (shrinks + fades with height), never parented to the jumping body.
  Sources: https://www.pixel-monkey.com/posts/shadow-creation-composited-objects/ ; https://www.spritecook.ai/blog/2d-sprite-shadows-blob-drop-skewed ; https://grasp.study/courses/ec3078ef-7402-46b8-a293-27a1878029a2/modules/35153b4e-6a99-4045-9870-dfeca60c4a1f/lessons/147bea32-478c-46fc-adf7-df72e939d814

---

## 2. Poses & acting for an explainer mascot

### 2.1 Pose first, motion second
- "Great animation is built on SOLID POSES. No amount of slick movement can save weak posing." Plan shots with thumbnails; resist adding movement early. Animation is often about what you *don't* move; dialogue acting/gesture/expression matter more than mouth shapes (animate mouth last).
  Source: @Cra1gRoberts (Craig Roberts) 100 daily animation tips thread on X, archived: https://threadreaderapp.com/thread/1219473855166631936.html
- Studios that look best (Giant Ant, Buck, Kurzgesagt) treat the rig as the start: key every acting move by hand, swap drawings for hands/mouths/eyes, add smears/cel moments where a rig can't follow. A code rig makes it easy to rotate every joint a little every frame — that uniform wiggle is exactly what to avoid.
  Source: https://skillmd.com/skills/axeldiaza2g/animator
- Workflow that transfers directly to GSAP: (1) acting choices — 1 main idea / 1 key pose per phrase, accents on stressed syllables; (2) thumbnails — 4–8 candidate poses as stills, each reads in silhouette with C/S/I line of action + contrapposto; (3) stepped blocking — keys held, no interpolation, holds ≥6 frames; (4) breakdowns defining arcs/anticipation; (5) spline with named spacing; (6) polish — blinks, eye darts, moving holds, secondary motion.
  Source: https://skillmd.com/skills/axeldiaza2g/animator

### 2.2 Pose library to build for Toki (swap, don't tween everything)
Build as discrete SVG groups / path sets, swapped or cross-morphed on phrase accents:
`idle-talk` (contrapposto, one hand open), `point-at-subject`, `present-both-hands` (ta-da), `think` (hand to chin, eyes up), `surprised` (lean back, hands up, squash→stretch), `explain-count` (finger counting), `hold-prop`, `push/pull heavy thing` (lean + effort), `walk-in / hop`, `look-at-camera` (direct address for hook/payoff), `shrug`, `celebrate`. Each with 2–3 hand swaps (open / point / fist / hold) and mouth/eye swaps — hand/mouth/eye *drawing swaps* are how rigged shows fake hand-drawn acting.
Sources: https://skillmd.com/skills/axeldiaza2g/animator ; https://threadreaderapp.com/thread/1219473855166631936.html (@Cra1gRoberts)

### 2.3 Posing rules with numbers
- **Line of action first** (C, S or I curve head→toe), hang masses on it. **No twinning:** paired limbs differ by ≥8–15° and offset by 2–4 frames; tilt head/body. **Contrapposto:** weight on one leg, that hip rises, shoulder above drops (hip line ~4–8°).
  Source: https://skillmd.com/skills/axeldiaza2g/animator
- **Eyes lead, body follows:** character *sees* a thing before reacting; animate the thought a beat before the action. Eye dart 1–2 frames. Blink is an acting tool, not just biology — blink on thought changes / accents.
  Sources: https://soul-atlas.github.io/souls/animator/ ; https://threadreaderapp.com/thread/1219473855166631936.html (@Cra1gRoberts, tips 13/25/28)
- **Gesture timing:** preparation starts 4–6 frames before the stressed syllable, stroke lands *on* the accent, post-stroke hold 8–20 frames, retract to a *new* rest pose (not the same idle). Holds ≥6 frames or poses don't read. Camera/slow drifts stay smooth (on ones) while character can hold/step — contrast sells both.
  Source: https://skillmd.com/skills/axeldiaza2g/animator
- **Anticipation → action → settle** on every pose change; squash & stretch on accents (even 3–6% scale, volume-preserving: scaleX up = scaleY down). Contrast (still→fast, small→big) is the joke/explainer timing engine.
  Sources: https://soul-atlas.github.io/souls/animator/ ; https://threadreaderapp.com/thread/1219473855166631936.html
- **Hands express:** don't hide them; big readable hand silhouettes, fingers as grouped shapes not individual sticks.
  Source: https://threadreaderapp.com/thread/1219473855166631936.html (tip 31)
- Idle life between poses: breathing (torso scale 1–2%), antenna secondary lag (follow-through, delayed rotation), occasional weight shift, blink every 2.5–5s irregularly. "Nothing is ever still" — but idle must be *small* so accents read.
  Sources: http://contentroof.com/guides/how-to-make-kurzgesagt-style-videos ; https://soul-atlas.github.io/souls/animator/

---

## 3. Backgrounds — layered world, depth, props per scene

### 3.1 Depth planes with value/atmosphere separation
- **3–5 planes:** foreground framing (darkest, sharpest, sometimes cropped by frame edge) / midground (character + set pieces, highest clarity) / background 1 (buildings, trees, props) / background 2 (distant silhouettes) / sky-backdrop (flattest, lightest, lowest contrast). Each plane its own SVG `<g>` so value/blur/parallax adjust independently.
  Sources: https://www.styleframe.ai/blog/how-to-make-bg-objects-look-layered-in-procreate ; https://paintingproguide.com/how-to-paint-digital-backgrounds-tips/ ; https://islandclass.org/tag/foreground-midground-background/
- **Value separation is the strongest depth cue:** assign each plane a value band before drawing detail (e.g. sky 85–95% lightness, far bg 65–80%, mid-bg 40–65%, active layer full range, foreground 10–40% — invert logic for dark scenes: far = closer to bg colour, near = richest darks/contrast).
  Source: https://retrostyle-games1.artstation.com/blog/n73W8/2d-parallax-background-art-the-complete-guide
- **Atmospheric perspective:** distant planes lighter, cooler (day) / shifted toward scene haze colour, less saturated, softer edges. SVG fake: overlay rect of haze colour clipped to that plane at 10–25% opacity, increasing with distance; slight `feGaussianBlur` (1–3px) on far planes; foreground edges can be slightly soft too (lens feel).
  Sources: https://www.styleframe.ai/blog/how-to-make-bg-objects-look-layered-in-procreate ; https://retrostyle-games1.artstation.com/blog/n73W8/2d-parallax-background-art-the-complete-guide ; https://paintingproguide.com/how-to-paint-digital-backgrounds-tips/
- **Texture/detail density decreases with distance;** one shared light source + one shadow temperature across all planes, or layers won't unify into one lit scene. Overlap is the simplest depth signal — props overlapping Toki's plane and Toki overlapping bg props.
  Source: https://retrostyle-games1.artstation.com/blog/n73W8/2d-parallax-background-art-the-complete-guide
- **Paint beyond the frame:** every plane oversized ~10–20% past edges so camera moves/parallax never reveal gaps.
  Source: https://www.styleframe.ai/blog/how-to-make-bg-objects-look-layered-in-procreate

### 3.2 Parallax & camera
- Near layers move/scale more than far layers under one shared camera move; that difference *is* the depth. Typical ratios: sky 0–5%, far bg 10–20%, mid 30–50%, active 100%, foreground 110–150% of camera travel. Kurzgesagt code recreations use e.g. 3 star layers at parallax 0.1 / 0.35 / 0.6.
  Sources: https://retrostyle-games1.artstation.com/blog/n73W8/2d-parallax-background-art-the-complete-guide ; https://www.britewire.com/posts/build-a-parallax-depth-effect-in-html.html ; https://www.whattoupload.com/blog/kurzgesagt-style-space-explainer-with-claude
- GSAP implementation: one timeline, all layers same duration/ease, different `x/y/scale` deltas (`fromTo`, `transformOrigin: center`); animate transforms only, never top/left. Slow push-in or lateral pan per scene (camera always doing something, but slowly).
  Sources: https://www.britewire.com/posts/build-a-parallax-depth-effect-in-html.html ; https://gsap.brxprod.com/effects/scr-05/
- Foreground framing elements (branch, rock, doorway, blurred leaves at frame corners) instantly make a flat scene feel filmed inside a place — use sparingly, never hide the action.
  Sources: https://retrostyle-games1.artstation.com/blog/n73W8/2d-parallax-background-art-the-complete-guide ; https://islandclass.org/tag/foreground-midground-background/

### 3.3 Rich world per scene (the TED-Ed/Kurzgesagt difference)
- **Visual metaphor, not literal illustration:** narrator says "economy collapsed" → show a house of cards falling, not a graph. Every abstract claim gets a picture/metaphor within 1–2 seconds; the visual does the teaching.
  Sources: https://github.com/civicthesis/civicthesis.github.io/blob/HEAD/src/content/stories/internet-culture/how-to-recreate-ted-ed-style.mdx ; https://www.moonb.io/blog/animated-educational-videos
- **Diagrams inside the world:** bars grow from the ground, arrows fly through the scene, labels in rounded pills attached to objects — not slides/cards floating over a backdrop. Modular icon grammar: cells/planets/objects share one design language so new props feel native.
  Sources: http://contentroof.com/guides/how-to-make-kurzgesagt-style-videos ; https://videocue.io/looks/kurzgesagt-flat-vector-icon
- **Scene = place with props that change per beat:** ground plane with texture/detail (grass tufts, floorboards, circuit traces), mid props Toki interacts with (pushes, points at, stands on), bg landmarks, sky gradient (never flat solid — vertical gradient + soft low-opacity blobs/clouds/nebula), ambient particles. TED-Ed-style spec example: warm limited 5-colour palette per lesson, paper grain, slow pans/push-ins between layers, almost no text.
  Sources: https://24fps.dev/explainers ; https://www.whattoupload.com/blog/kurzgesagt-style-space-explainer-with-claude
- **Style frame + colour board first:** one finished still per scene locking palette/light/character before animating; storyboard beats as stills and review before render. TED-Ed case study workflow: moodboard → storyboard → colour board → design → animation, transitions designed as storytelling (match moves between locations).
  Sources: http://contentroof.com/guides/how-to-make-kurzgesagt-style-videos ; https://www.behance.net/gallery/201439753/The-Creative-Process-Behind-my-TED-Ed-film-Case-Study ; https://aimaker.substack.com/p/animated-explainer-video-ai
- Backgrounds richer than character is deliberate in cel tradition (flat character vs lush painted bg) — but keep bg contrast/detail *away* from Toki's silhouette area (quiet zone behind character) or readability dies.
  Sources: https://mcpfield.com/en/skills/anime-animation-production ; https://paintingproguide.com/how-to-paint-digital-backgrounds-tips/

---

## 4. Eyes — detailed, alive, still mascot-readable

User wants "more realistic/detailed" eyes. The craft answer: **layered stylised eyes**, not photoreal — detail in iris/highlight/lid structure while keeping big readable shapes. (Kurzgesagt birds are literally dot/big white eyes; detail must not shrink readability at 16:9 viewing distance.)
Sources: https://viducer.ai/blog/how-to-make-videos-like-kurzgesagt ; https://madegooddesigns.com/character-design-basics/

### 4.1 Anatomy stack (per eye, SVG group, clipped to eye aperture)
1. **Sclera:** off-white / very pale tint (not pure white, so highlights can be brighter), subtle gradient darker at corners/bottom; soft shadow under upper lid on the eyeball for volume.
2. **Iris:** tall oval, top tucked *under* upper lid (fully visible iris = shocked/fear). Base colour → dark gradient descending from top (lid shadow band — "single fastest way to make eyes look finished") → radial iris lines (thin, slightly random, darker) → bright crescent reflection at bottom opposite the shadow → darker rim/limbal ring, slightly soft edge.
3. **Pupil:** smaller oval, slightly above centre, near-black (not pure black).
4. **Highlights:** one large (upper, light-source side, overlapping pupil+iris edge, carved shape not perfect circle) + one small diagonally opposite lower. **Both eyes: same side, same position** — highlights must agree with scene light. Optional tiny coloured sparkles.
5. **Lids/lashes:** upper lash line = thickest, darkest line on face, tapering at inner corner, thickest middle/outer third — it sets mood. Lower lid = thin, often broken line. Lid crease line above, faint. Lash colour off-black tinted toward scene/character colour.
6. **Brows** (or robot equivalent: brow plate / LED brow): together eyes+brows carry most emotion; animate brow angle/height per expression.
Sources: https://gootaku.com/blog/how-to-draw-anime-eyes ; https://www.animefacelab.com/tutorials/how-to-draw-anime-eyes/ ; https://animeartacademy.com/p/how-to-draw-sparkly-anime-eyes ; https://tips.clip-studio.com/en-us/articles/11762

### 4.2 Robot adaptation for Toki
Keep the stack but translate materials: dark glossy visor/eye-screen with gradient, iris as glowing ring/disc with radial ticks, specular streak highlight across visor (one big soft diagonal sheen), small secondary dot highlight, upper-lid = visor shutter that slides/morphs for blink/expression, emissive glow (`feGaussianBlur` duplicate, screen blend) in dark scenes. This reads "detailed/realistic" (glass, light, depth) without uncanny human eyes on a robot.

### 4.3 Eye animation
- **Blink:** morph/clip aperture open → half → closed → open over ~8–12 frames total (close faster ~150ms ease-out, open ~200ms), lids meeting with a curved line, slight brow dip. Implementations: animate `clipPath` path `d`, scaleY of lid shapes from transform-origin, or swap 3 lid drawings. Irregular interval 2.5–5s; double-blink occasionally; blink on thought change.
  Sources: https://codepen.io/ledjay/embed/preview/PwLNKj?default-tab=result&editable=false ; https://codepen.io/jonathan/embed/preview/dYwLXK?default-tabs=html%2Cresult&amp ; https://milinddaraniya.com/blog/mesmerizing-eyelids-animation-using-svg-and-css ; https://www.instagram.com/reel/Dap13f6vHC2/ (@sainiartanimation, eye-blink cycle: open/half/closed lid shapes + brow movement)
- **Gaze:** iris/pupil group translates toward subject of narration (clipped inside aperture), 1–2 frame dart then settle; head follows slightly after. Mascot "eyes look at whatever matters" is a named Kurzgesagt ingredient. Pupil dilates slightly on surprise/interest (scale 1.1–1.25).
  Sources: https://www.whattoupload.com/blog/kurzgesagt-style-space-explainer-with-claude ; https://skillmd.com/skills/axeldiaza2g/animator ; https://webplatform.github.io/docs/svg/tutorials/smarter_svg_overview/
- **Expression swaps:** happy (^^ closed arcs / raised lower lid), worried (brows up-in, smaller iris), determined (upper lid lowered flat), dizzy (spiral/X swap for gag), hearts/stars swap sparingly. Lower-lid raise = genuine smile; upper-lid lower = calm/sleepy/contempt — lids do expression, iris does attention.

---

## 5. Effects — glow, particles, rays, shadows, camera

- **Glow (light from inside):** duplicate bright layer, blur (`feGaussianBlur` stdDeviation 8–30 at 1080p), add back on top with `mix-blend-mode: screen/plus-lighter` at 40–80%. Radial-gradient halos at ~1.2×/1.5×/1.8× radius with additive rings for suns/lamps/chest-light. Restraint: no lens flares, no glow on everything — glow marks what's important.
  Sources: http://contentroof.com/guides/how-to-make-kurzgesagt-style-videos ; https://www.whattoupload.com/blog/kurzgesagt-style-space-explainer-with-claude
- **Particles/atmosphere:** 2–3 particle layers (dust motes, stars, spores, snow) at different sizes/opacities/speeds, slow drift + twinkle (opacity oscillation), some 4-point sparkles. Particles in *foreground* (large, blurred, low opacity) are a cheap depth cheat. Deterministic seeded positions for render reproducibility.
  Sources: https://www.whattoupload.com/blog/kurzgesagt-style-space-explainer-with-claude ; http://contentroof.com/guides/how-to-make-kurzgesagt-style-videos
- **Light rays:** soft polygon wedges from window/sun, gradient fading along length, `screen` blend 8–20% opacity, very slow opacity/angle breathing; dust particles brighter inside ray. Painted on separate layer so intensity animates.
  Source: https://paintingproguide.com/how-to-paint-digital-backgrounds-tips/
- **Grounding shadow system:** contact shadow (dark, tight, sharp, multiply, along feet base) + cast shadow (shape skewed away from light, blurred, gradient-faded with distance) + ambient occlusion (large soft multiply 10–20% in crevices/under props). Blob shadow shrinks/fades as character lifts; keep shadow on ground, separate from body group. One shadow system per character — don't stack blob + drop.
  Sources: https://www.pixel-monkey.com/posts/shadow-creation-composited-objects/ ; https://www.spritecook.ai/blog/2d-sprite-shadows-blob-drop-skewed ; https://grasp.study/courses/ec3078ef-7402-46b8-a293-27a1878029a2/modules/35153b4e-6a99-4045-9870-dfeca60c4a1f/lessons/147bea32-478c-46fc-adf7-df72e939d814
- **Camera moves:** slow push-in (scale 1.0→1.08 over a beat), pan following action, pull-back reveal, slight handheld drift (tiny x/y noise, smooth) for organic feel vs locked-off CG. Match-move transitions: camera/character motion carries across scene cut. Oversize layers to allow moves (see §3.1).
  Sources: https://www.britewire.com/posts/build-a-parallax-depth-effect-in-html.html ; https://www.behance.net/gallery/201439753/The-Creative-Process-Behind-my-TED-Ed-film-Case-Study ; https://24fps.dev/explainers
- **Impact/accent effects (sparingly):** speed lines, starburst behind reveal, squash smear frame (stretched intermediate pose 1–2 frames), pop scale with overshoot ease (`back.out`) on props/labels, draw-on arrows (`stroke-dashoffset`) connecting cause→effect in-world.
  Sources: https://mcpfield.com/en/skills/anime-animation-production ; http://videocue.io/looks/motion-graphic-animated-icons-on-video
- **Vignette + grade:** soft radial vignette darkening corners 10–25%, one unifying colour grade per scene (warm/cool overlay `soft-light` 5–15%) so separately-drawn assets share one light. Grain on top (§1.5) unifies further.
  Sources: https://www.agskills.dev/PHANTOMTONYT/motion-design-skills/hand-drawn-cartoon ; https://vibe-hub.org/en/film-grain
- **Performance caution:** `feTurbulence`/`feGaussianBlur` over full frame are the expensive primitives; pre-render static grain/glow layers once, keep animated filters small/local, fixed seeds.
  Sources: https://believemy.com/en/glossaries/html-and-css/fe-turbulence ; https://webdesignerwall.com/trends/vector-illustration-trend

---

## 6. Composition — Kurzgesagt/TED-Ed scene grammar

- **One idea per shot, character inside the diagram:** Toki stands *in* the world at subject scale (next to the giant cell / planet / machine), reacting to it; subject is big, mascot small-ish — scale contrast is the Kurzgesagt frame. Eyes/gaze + pointing hand create a sight-line to the subject; audience looks where Toki looks.
  Sources: https://www.whattoupload.com/blog/kurzgesagt-style-space-explainer-with-claude ; http://contentroof.com/guides/how-to-make-kurzgesagt-style-videos
- **Value staging:** deep muted background vs warm saturated foreground subject; highest contrast/saturation reserved for focal subject + accent; quiet low-detail zone behind Toki. If everything pops, nothing does.
  Sources: https://videocue.io/looks/kurzgesagt-flat-vector-icon ; https://paintingproguide.com/how-to-paint-digital-backgrounds-tips/
- **Conflict/split composition (TED-Ed thumbnails & scenes):** two opposing forces in frame (small vs large, red vs black, before vs after); frame topic as question/paradox, not summary.
  Source: https://github.com/civicthesis/civicthesis.github.io/blob/HEAD/src/content/stories/internet-culture/how-to-recreate-ted-ed-style.mdx
- **Rule-of-thirds + lead room:** Toki off-centre (left third when presenting right-side subject), gaze/action direction gets more space; foreground framing element on opposite edge balances. Centre only for direct-address hook/payoff or symmetry gag.
  (General staging principle; applied via sources in §3.2/§2.1: https://soul-atlas.github.io/souls/animator/ — eye-trace, staging.)
- **Shot variety per video:** wide establishing (world + tiny Toki) → medium (Toki + subject interaction) → close-up (face reaction, detailed eyes pay off) → diagram-in-world → pull-back payoff. Same framing for 60s = slideshow feel regardless of asset quality.
  Sources: https://24fps.dev/explainers ; https://aimaker.substack.com/p/animated-explainer-video-ai (storyboard stills before animation; motion grammar: push-ins, drawing diagrams, 3D layers — not fading bullet lists)
- **Labels as objects:** rounded pill labels, counting numerals, scale bars attached in-scene; rounded geometric type, caps, generous letter-spacing; kinetic stat callouts on accents.
  Sources: https://viducer.ai/blog/how-to-make-videos-like-kurzgesagt ; https://videocue.io/looks/kurzgesagt-flat-vector-icon ; https://www.whattoupload.com/blog/kurzgesagt-style-space-explainer-with-claude
- **Every frozen frame is a finished picture:** first frame = stage + character + title-worthy composition; if a snapshot looks empty/flat, scene isn't done. One accent colour for the key subject/word, rest muted.
  Source: https://www.agskills.dev/PHANTOMTONYT/motion-design-skills/hand-drawn-cartoon
- **Look spec with real numbers:** the biggest difference between good code-animation prompts/specs and vague ones is every visual decision is a number (hex palette, parallax ratios, mascot size, gradient stops). Write the spec before scene code; reuse across episodes.
  Source: https://www.whattoupload.com/blog/kurzgesagt-style-space-explainer-with-claude

---

## 7. What indie animators / motion designers share on X & social

- **@Cra1gRoberts (X thread, 100 daily animation tips):** solid poses before movement; acting/gesture/expression over mouth; eyes tell the story; see-before-react; blink as acting; hands express; contrast for timing; thumbnail planning on Post-its; "software doesn't create the result, YOU do — push, pull, break, cheat."
  Source: https://threadreaderapp.com/thread/1219473855166631936.html
- **@finnardley (X, Oct 2026):** posted a free complete prompt recreating a Kurzgesagt-style 30s explainer in code (2D canvas + WebGL planets, named palette, mascot, word-timed narration, beat structure); claims 10 min / $0 — treat as claim. Lesson that transfers: *numeric look spec + beat structure*, not the hype.
  Sources: https://www.whattoupload.com/blog/kurzgesagt-style-space-explainer-with-claude ; https://aimaker.substack.com/p/animated-explainer-video-ai ; https://varg.ai/how-to/styles/trending
- **@WaterrrMiao / Miao Yang (X, 26 Oct 2026):** 11-min Kurzgesagt-style explainer built with Claude + HyperFrames, claimed ~2h / <$50, template offered by DM; ~357k views; Kurzgesagt publicly responded critically (3 Dec 2026) about style copying — borrow broad grammar (flat shapes, glow, palette), design own cast/world, don't clone characters/episodes.
  Sources: https://thescience360.com/kurzgesagt-vs-ai-copycats/ ; https://ipekli.dev/library/kurzgesagt-style-explainer-rebuilt-in-code-with-hyperframes-x-2114585876160455057 ; https://www.whattoupload.com/blog/kurzgesagt-style-space-explainer-with-claude
- **Instagram art-tutorial consensus:** @nekorina_art — cel shading fails when flat/hard everywhere; soften some shadow edges, lower opacity (https://www.instagram.com/p/DIllIrcoCEK/). @sainiartanimation — blink = 3 lid shapes (open/half/closed) + brow movement over ~10 frames (https://www.instagram.com/reel/Dap13f6vHC2/). @little_dchan / @dchanart — upgrading flat cel to richer render via added shadow/highlight layers (https://www.instagram.com/reel/DbLWfx6B1tq/). Paid cel-shader products promoted in several reels (e.g. @2kdoplr) were skipped per free-only scope (https://www.instagram.com/reel/DEp4P6yvt7o/).
- **Code-motion community (GitHub/skills, shared widely on social):** hand-drawn-cartoon skill for HyperFrames (line boil, paper grain, ink `#2b1d16`, 5–8px lines) https://www.agskills.dev/PHANTOMTONYT/motion-design-skills/hand-drawn-cartoon ; animator skill (pose library, stepped blocking, timing numbers) https://skillmd.com/skills/axeldiaza2g/animator ; explainer style catalogue incl. TED-Ed-like spec https://24fps.dev/explainers

---

## 8. Top 10 actionable techniques — ranked by impact / effort for SVG + GSAP

| # | Technique | Why it fixes the feedback | Effort | Implementation sketch |
|---|-----------|----------------------------|--------|------------------------|
| 1 | **Pose library + pose-per-phrase acting** (swap poses/hands/eyes on narration accents, holds ≥6f, gesture lands on stressed syllable) | Directly fixes "poses don't change"; biggest perceived-quality jump | Medium (one-time library, then cheap per video) | ~12 pose groups + hand/eye swaps; GSAP timeline keyed to word timings; anticipation/settle + 3–6% squash on accents (§2) |
| 2 | **Layered world: 4–5 depth planes + atmospheric perspective + parallax camera** | Fixes "weak backgrounds / not in a rich world" | Medium | Plane `<g>`s with value bands, haze overlays 10–25%, far blur 1–3px, foreground framing, camera push/pan with parallax 0.1/0.35/0.6/1.0/1.2 (§3) |
| 3 | **Cel shading + rim light with one consistent light direction** | Fixes "doesn't look artist-made" (volume + separation) | Low–Medium | Clipped shadow shape (hue-shifted, hard edge) + highlight block + rim stroke clipped inside silhouette, recoloured per scene (§1.3–1.4) |
| 4 | **Detailed layered eyes + gaze/blink acting** | Fixes "eyes more detailed"; eyes carry emotion/attention | Low | Sclera gradient, iris gradient+radial ticks+limbal ring, lid-shadow band, 2 highlights same side both eyes, visor sheen; gaze darts to subject, irregular blinks (§4) |
| 5 | **Grounding shadow system** (contact + cast + AO, shadow independent of bob) | Stops sticker/floating look in every scene | Low | Multiply ellipses/shapes under feet, scale/opacity vs height; AO blobs under props (§5) |
| 6 | **Grain + vignette + scene grade overlay** | Kills digital sterility/clip-art feel across whole video at once | Very low | Static `feTurbulence` fractalNoise 3–6% multiply/soft-light + radial vignette + warm/cool grade (§1.5, §5) |
| 7 | **Character redesign pass: silhouette, unequal masses, straight-vs-curve, weighted/off-black line (or no-line)** | Root cause of "not artist-made" | Medium (one-time) | Black-shape test, bespoke Bézier paths not primitives, outer 3–4px / inner 2px / detail 1px or Route-A no-outline; lock model sheet (§1.1–1.2) |
| 8 | **Atmosphere pack: glow, particles, light rays** | Rich-world feel; directs attention to subject | Low | Blurred duplicate screen-blend glow, 2–3 seeded particle layers w/ twinkle, gradient ray wedges 8–20% (§5) |
| 9 | **Composition grammar: shot variety, scale contrast, diagrams-in-world, visual metaphor per claim** | Kurzgesagt/TED-Ed feel; stops slideshow look | Low (planning) / Medium (props) | Style frame + storyboard stills first; wide→medium→close-up→pull-back; labels as in-world pills; metaphor prop per beat (§6, §3.3) |
| 10 | **Idle life + secondary motion** (breathing, antenna lag, drifting bg elements, moving holds) | "Nothing is ever still" without distracting wiggle | Very low | 1–2% breathing, delayed antenna rotation, slow bg drift; keep amplitude small vs accents (§2.3) |

**Suggested order of work:** 6 + 5 + 4 (one sitting, visible everywhere) → 3 + 8 → 2 (scene template) → 1 + 7 (character v-next, biggest payoff) → 9 as per-video planning habit → 10 polish.

**Cautions:** don't copy Kurzgesagt characters/episodes (studio has publicly objected to clones — borrow grammar, keep Toki original); keep grain/glow restrained; pre-render expensive filters; every technique above is free/open (SVG filters, GSAP, hand-drawn paths) — no paid shaders, plugins, or API keys required.
