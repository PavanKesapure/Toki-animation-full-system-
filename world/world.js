// World system v2 (2026-12-15) — layered environments so Toki explains
// INSIDE a place, not on a blank slide. Each world = inline SVG (1920x1080)
// with 4 parallax layers: .layer-far (sky/silhouettes), .layer-mid (props),
// .layer-near (ground Toki stands on), .layer-fg (soft foreground framing).
// Usage:
//   el.innerHTML = World.svg("eyeworld");
//   Motion.parallax(tl, [{el:"#s1 .layer-far",depth:.2},...], at, {x:-60,duration:6});
//   World.ambient(tl, "#s1", at, dur); // drifting particles, seek-safe
// Deterministic: seeded RNG only, no clocks. Original artwork, no assets copied.
(function (global) {
  "use strict";
  function rng(seed) { var s = seed >>> 0; return function () {
    s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function dots(r, n, w, h, rMin, rMax, fill, op) {
    var s = "";
    for (var i = 0; i < n; i++)
      s += '<circle cx="' + (r() * w).toFixed(0) + '" cy="' + (r() * h).toFixed(0) +
           '" r="' + (rMin + r() * (rMax - rMin)).toFixed(1) + '" fill="' + fill +
           '" opacity="' + (op * (0.4 + r() * 0.6)).toFixed(2) + '"/>';
    return s;
  }

  // ---------- EYE WORLD: inside-the-eye landscape (blinking episode) ----------
  function eyeworld() {
    var r = rng(42), lashes = "", drops = "", i, x, h, lean;
    for (i = 0; i < 26; i++) { // eyelash forest on the horizon
      x = 40 + i * 74 + r() * 30; h = 150 + r() * 190; lean = (r() - 0.5) * 90;
      lashes += '<path d="M' + x + ' 760 Q' + (x + lean * 0.4) + ' ' + (760 - h * 0.6) +
                ' ' + (x + lean) + ' ' + (760 - h) + '" stroke="#3A2A52" stroke-width="' +
                (13 + r() * 9).toFixed(0) + '" fill="none" stroke-linecap="round" opacity="' +
                (0.5 + r() * 0.4).toFixed(2) + '"/>';
    }
    for (i = 0; i < 14; i++) { // floating oil droplets with highlight
      var cx = 120 + r() * 1680, cy = 110 + r() * 400, rad = 10 + r() * 30;
      drops += '<g class="droplet"><circle cx="' + cx.toFixed(0) + '" cy="' + cy.toFixed(0) +
        '" r="' + rad.toFixed(0) + '" fill="#FFD06B" opacity="0.22"/>' +
        '<circle cx="' + (cx - rad * 0.35).toFixed(0) + '" cy="' + (cy - rad * 0.4).toFixed(0) +
        '" r="' + (rad * 0.28).toFixed(0) + '" fill="#FFF3D6" opacity="0.85"/></g>';
    }
    return '<svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">' +
    '<defs><linearGradient id="ew-sky" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#2E2240"/><stop offset=".55" stop-color="#6B4A7A"/>' +
      '<stop offset="1" stop-color="#C97B8A"/></linearGradient>' +
      '<radialGradient id="ew-iris" cx=".5" cy=".5" r=".5">' +
      '<stop offset="0" stop-color="#7FD8F7"/><stop offset=".6" stop-color="#3E9BD8"/>' +
      '<stop offset="1" stop-color="#1D5E96"/></radialGradient>' +
      '<linearGradient id="ew-lake" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#9FE3F5"/><stop offset="1" stop-color="#3E9BD8"/></linearGradient></defs>' +
    '<g class="layer-far"><rect width="1920" height="1080" fill="url(#ew-sky)"/>' +
      dots(r, 90, 1920, 620, 1.5, 4, "#FFE9CF", 0.8) +
      // giant iris sun low on horizon
      '<circle cx="1450" cy="640" r="330" fill="url(#ew-iris)" opacity="0.9"/>' +
      '<circle cx="1450" cy="640" r="140" fill="#1B1430"/>' +
      '<circle cx="1330" cy="520" r="52" fill="#FFFFFF" opacity="0.85"/>' +
      '<circle cx="1560" cy="730" r="24" fill="#FFFFFF" opacity="0.5"/>' +
      '<path d="M0 700 Q480 600 960 680 T1920 660 V1080 H0Z" fill="#4A3560" opacity="0.75"/></g>' +
    '<g class="layer-mid">' + lashes + drops +
      // tear-film layer ribbons (the 3 layers, as landscape strata)
      '<path d="M0 800 Q480 740 960 790 T1920 780 V1080 H0Z" fill="#F5A623" opacity="0.5"/>' +
      '<path d="M0 850 Q480 800 960 840 T1920 830 V1080 H0Z" fill="#7FD8F7" opacity="0.55"/></g>' +
    '<g class="layer-near">' +
      '<path d="M0 900 Q520 845 1040 890 T1920 880 V1080 H0Z" fill="url(#ew-lake)"/>' +
      '<path d="M0 900 Q520 845 1040 890 T1920 880" fill="none" stroke="#EAF9FF" stroke-width="7" opacity="0.8"/>' +
      '<ellipse cx="420" cy="985" rx="300" ry="20" fill="#FFFFFF" opacity="0.28"/>' +
      '<ellipse cx="1350" cy="1020" rx="380" ry="24" fill="#FFFFFF" opacity="0.22"/></g>' +
    '<g class="layer-fg">' +
      '<path d="M-60 1080 Q60 760 190 1080Z" fill="#241736" opacity="0.85"/>' +
      '<path d="M1760 1080 Q1880 720 2010 1080Z" fill="#241736" opacity="0.85"/>' +
      '<circle cx="150" cy="140" r="90" fill="#FFC24B" opacity="0.14"/>' +
      '<circle cx="1820" cy="220" r="130" fill="#7FD8F7" opacity="0.12"/></g></svg>';
  }

  // ---------- LAB: warm study/lab interior ----------
  function lab() {
    var r = rng(7), books = "", i;
    var cols = ["#FF6B5E", "#FFC24B", "#7FD1B9", "#7FD8F7", "#B79CED", "#FF9D8A"];
    for (i = 0; i < 22; i++)
      books += '<rect x="' + (150 + i * 34) + '" y="' + (300 - (i % 5) * 9) + '" width="26" height="' +
               (120 + (i % 5) * 9) + '" rx="5" fill="' + cols[i % 6] + '"/>';
    return '<svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">' +
    '<defs><linearGradient id="lab-wall" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#3D2C57"/><stop offset="1" stop-color="#5B4470"/></linearGradient>' +
      '<linearGradient id="lab-floor" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#8A5A44"/><stop offset="1" stop-color="#5E3B2C"/></linearGradient>' +
      '<radialGradient id="lab-glow" cx=".5" cy=".5" r=".5">' +
      '<stop offset="0" stop-color="#FFE9B8" stop-opacity=".9"/><stop offset="1" stop-color="#FFE9B8" stop-opacity="0"/></radialGradient></defs>' +
    '<g class="layer-far"><rect width="1920" height="820" fill="url(#lab-wall)"/>' +
      // arched window with night sky + moon
      '<path d="M1330 640 V300 a190 190 0 0 1 380 0 V640Z" fill="#1B1430"/>' +
      dots(r, 60, 380, 420, 1.5, 3.5, "#FFE9CF", 0.9).replace(/cx="(\d+)"/g, function (m, v) {
        return 'cx="' + (1340 + (+v)) + '"'; }).replace(/cy="(\d+)"/g, function (m, v) {
        return 'cy="' + (150 + (+v)) + '"'; }) +
      '<circle cx="1600" cy="270" r="58" fill="#FFF3D6"/><circle cx="1578" cy="252" r="12" fill="#EBD9AE"/>' +
      '<path d="M1330 640 V300 a190 190 0 0 1 380 0 V640" fill="none" stroke="#2E2240" stroke-width="22"/>' +
      '<path d="M1520 118 V640 M1336 420 H1704" stroke="#2E2240" stroke-width="14"/>' +
      // picture frames
      '<rect x="880" y="200" width="240" height="180" rx="14" fill="#FFF6E9" stroke="#2E2240" stroke-width="14"/>' +
      '<circle cx="960" cy="275" r="42" fill="#FFC24B"/><path d="M895 365 Q1000 285 1105 365Z" fill="#57B79B"/>' +
      '<rect x="880" y="430" width="240" height="140" rx="14" fill="#FFF6E9" stroke="#2E2240" stroke-width="14"/>' +
      '<path d="M915 530 q45-70 90 0 q45-70 90 0" fill="none" stroke="#FF6B5E" stroke-width="12" stroke-linecap="round"/></g>' +
    '<g class="layer-mid">' +
      // bookshelf
      '<rect x="120" y="270" width="820" height="26" rx="8" fill="#2E2240"/>' + books +
      '<rect x="120" y="560" width="820" height="26" rx="8" fill="#2E2240"/>' +
      // flasks + plant on lower shelf
      '<path d="M240 560 l26-84 h18 l26 84Z" fill="#7FD8F7" opacity="0.85"/><circle cx="275" cy="528" r="9" fill="#EAF9FF"/>' +
      '<path d="M420 560 a44 44 0 1 1 88 0Z" fill="#B79CED" opacity="0.85"/><rect x="452" y="452" width="24" height="52" fill="#B79CED" opacity="0.85"/>' +
      '<path d="M640 560 h84 l-12-58 h-60Z" fill="#FF6B5E"/>' +
      '<path d="M682 502 q-52-66-96-58 q30 58 84 70 M682 502 q6-84 52-104 q10 66-36 112 M682 502 q52-52 96-40 q-24 52-82 58" fill="#57B79B"/>' +
      // hanging lamp + light cone
      '<path d="M960 0 V130" stroke="#2E2240" stroke-width="10"/>' +
      '<path d="M880 210 L960 120 L1040 210Z" fill="#FFC24B" stroke="#2E2240" stroke-width="10" stroke-linejoin="round"/>' +
      '<path d="M884 214 L1036 214 L1240 820 L680 820Z" fill="url(#lab-glow)" opacity="0.5"/>' +
      '<circle cx="960" cy="230" r="150" fill="url(#lab-glow)"/></g>' +
    '<g class="layer-near"><rect y="820" width="1920" height="260" fill="url(#lab-floor)"/>' +
      '<path d="M0 880 H1920 M0 950 H1920 M0 1020 H1920" stroke="#4A2E20" stroke-width="6" opacity="0.6"/>' +
      '<ellipse cx="960" cy="960" rx="620" ry="86" fill="#7A4A63"/><ellipse cx="960" cy="960" rx="520" ry="66" fill="#96607E"/>' +
      '<ellipse cx="960" cy="960" rx="400" ry="48" fill="#B07A9C"/></g>' +
    '<g class="layer-fg"><path d="M-40 1080 Q40 820 150 1080Z" fill="#241736" opacity="0.8"/>' +
      '<path d="M1800 1080 Q1890 800 1980 1080Z" fill="#241736" opacity="0.8"/></g></svg>';
  }

  // ---------- MEADOW: bright day exterior ----------
  function meadow() {
    var r = rng(99), grass = "", flowers = "", i;
    for (i = 0; i < 70; i++) {
      var x = r() * 1920, y = 880 + r() * 180, h = 34 + r() * 60;
      grass += '<path d="M' + x.toFixed(0) + ' ' + y.toFixed(0) + ' q6 ' + (-h) + ' 16 ' +
               (-h - 14) + '" stroke="#2E7D5B" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.8"/>';
    }
    var fc = ["#FF6B5E", "#FFC24B", "#FF9DCE", "#FFFFFF"];
    for (i = 0; i < 26; i++) {
      var fx = 60 + r() * 1800, fy = 900 + r() * 150;
      flowers += '<g><path d="M' + fx.toFixed(0) + ' ' + (fy + 34).toFixed(0) + ' V' + fy.toFixed(0) +
        '" stroke="#2E7D5B" stroke-width="6"/><circle cx="' + fx.toFixed(0) + '" cy="' + fy.toFixed(0) +
        '" r="13" fill="' + fc[i % 4] + '"/><circle cx="' + fx.toFixed(0) + '" cy="' + fy.toFixed(0) +
        '" r="5.5" fill="#FFC24B"/></g>';
    }
    return '<svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">' +
    '<defs><linearGradient id="md-sky" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#7FD8F7"/><stop offset=".7" stop-color="#CFF3E4"/>' +
      '<stop offset="1" stop-color="#FFF3D6"/></linearGradient></defs>' +
    '<g class="layer-far"><rect width="1920" height="1080" fill="url(#md-sky)"/>' +
      '<circle cx="1620" cy="190" r="150" fill="#FFC24B" opacity="0.35"/>' +
      '<circle cx="1620" cy="190" r="96" fill="#FFD06B"/>' +
      '<g fill="#FFFFFF" opacity="0.92"><ellipse cx="380" cy="200" rx="170" ry="52"/>' +
      '<ellipse cx="500" cy="168" rx="120" ry="46"/><ellipse cx="1150" cy="300" rx="150" ry="44"/>' +
      '<ellipse cx="1258" cy="272" rx="104" ry="40"/></g>' +
      '<path d="M0 720 Q420 580 900 680 T1920 640 V1080 H0Z" fill="#8FD8B4"/></g>' +
    '<g class="layer-mid"><path d="M0 810 Q520 700 1080 790 T1920 770 V1080 H0Z" fill="#57B79B"/>' +
      // round trees
      '<g><rect x="238" y="600" width="34" height="170" rx="14" fill="#7A4A2E"/>' +
      '<circle cx="255" cy="540" r="118" fill="#2E9A6B"/><circle cx="180" cy="600" r="80" fill="#3DB37E"/>' +
      '<circle cx="335" cy="600" r="84" fill="#2E9A6B"/><circle cx="222" cy="500" r="16" fill="#FF6B5E"/>' +
      '<circle cx="300" cy="566" r="16" fill="#FF6B5E"/><circle cx="258" cy="622" r="16" fill="#FFC24B"/></g>' +
      '<g><rect x="1660" y="640" width="28" height="140" rx="12" fill="#7A4A2E"/>' +
      '<circle cx="1674" cy="588" r="96" fill="#3DB37E"/><circle cx="1608" cy="640" r="64" fill="#2E9A6B"/>' +
      '<circle cx="1742" cy="640" r="66" fill="#3DB37E"/></g></g>' +
    '<g class="layer-near"><path d="M0 905 Q560 835 1120 890 T1920 880 V1080 H0Z" fill="#2E9A6B"/>' +
      grass + flowers + '</g>' +
    '<g class="layer-fg"><path d="M-60 1080 Q30 860 140 1080Z" fill="#1E5C40" opacity="0.85"/>' +
      '<path d="M1800 1080 Q1900 840 2000 1080Z" fill="#1E5C40" opacity="0.85"/></g></svg>';
  }

  // ---------- NIGHT / BRAIN: deep space-plum for brain & dream beats ----------
  function night() {
    var r = rng(1234);
    return '<svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">' +
    '<defs><linearGradient id="nt-sky" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#150F28"/><stop offset=".65" stop-color="#2E2240"/>' +
      '<stop offset="1" stop-color="#4A3560"/></linearGradient>' +
      '<radialGradient id="nt-neb" cx=".5" cy=".5" r=".5">' +
      '<stop offset="0" stop-color="#B79CED" stop-opacity=".5"/><stop offset="1" stop-color="#B79CED" stop-opacity="0"/></radialGradient></defs>' +
    '<g class="layer-far"><rect width="1920" height="1080" fill="url(#nt-sky)"/>' +
      dots(r, 220, 1920, 900, 1, 3.6, "#FFE9CF", 0.95) +
      '<ellipse cx="480" cy="300" rx="520" ry="260" fill="url(#nt-neb)"/>' +
      '<ellipse cx="1500" cy="520" rx="460" ry="240" fill="url(#nt-neb)" opacity="0.7"/>' +
      '<circle cx="1620" cy="220" r="92" fill="#FFF3D6"/><circle cx="1590" cy="196" r="16" fill="#EBD9AE"/>' +
      '<circle cx="1652" cy="252" r="11" fill="#EBD9AE"/>' +
      '<circle cx="1620" cy="220" r="150" fill="#FFF3D6" opacity="0.14"/></g>' +
    '<g class="layer-mid"><path d="M0 760 Q480 660 960 740 T1920 720 V1080 H0Z" fill="#3A2A52"/>' +
      dots(r, 40, 1920, 300, 2, 5, "#7FD8F7", 0.7) + '</g>' +
    '<g class="layer-near"><path d="M0 890 Q560 820 1120 880 T1920 870 V1080 H0Z" fill="#241736"/>' +
      '<ellipse cx="960" cy="990" rx="700" ry="70" fill="#B79CED" opacity="0.16"/></g>' +
    '<g class="layer-fg"><path d="M-60 1080 Q40 800 160 1080Z" fill="#0E0A1E" opacity="0.9"/>' +
      '<path d="M1780 1080 Q1890 780 2000 1080Z" fill="#0E0A1E" opacity="0.9"/></g></svg>';
  }

  var WORLDS = { eyeworld: eyeworld, lab: lab, meadow: meadow, night: night };

  // Ambient drifting motes inside a scene container (seek-safe closed form):
  // creates N spans, each tweened on a sine-ish path with yoyo repeats.
  function ambient(tl, containerSel, at, duration, opts) {
    opts = opts || {};
    var host = document.querySelector(containerSel);
    if (!host) return tl;
    var r = rng(opts.seed || 5), n = opts.count || 26;
    for (var i = 0; i < n; i++) {
      var s = document.createElement("span");
      var size = 4 + r() * 9;
      s.className = "ambient-mote";
      s.style.cssText = "position:absolute;border-radius:50%;pointer-events:none;" +
        "left:" + (r() * 100).toFixed(1) + "%;top:" + (r() * 88).toFixed(1) + "%;" +
        "width:" + size.toFixed(0) + "px;height:" + size.toFixed(0) + "px;" +
        "background:" + (opts.color || "#FFE9B8") + ";opacity:0";
      host.appendChild(s);
      var drift = 30 + r() * 70, rise = 40 + r() * 90, per = 2.6 + r() * 2.4;
      var reps = Math.max(0, Math.floor(duration / per) - 1); // total <= duration
      tl.fromTo(s, { opacity: 0 }, { opacity: 0.25 + r() * 0.5, duration: 1.2, ease: "sine.out" }, at + r() * 1.5);
      tl.to(s, { x: (r() > 0.5 ? drift : -drift), y: -rise, duration: per,
                 ease: "sine.inOut", yoyo: true, repeat: reps }, at);
    }
    return tl;
  }

  // Camera move with true parallax across a world's layers.
  function camera(tl, sceneSel, at, duration, opts) {
    opts = opts || {};
    var dx = opts.x !== undefined ? opts.x : -70;
    var layers = [[".layer-far", 0.18], [".layer-mid", 0.45], [".layer-near", 0.8], [".layer-fg", 1.35]];
    layers.forEach(function (l) {
      tl.to(sceneSel + " " + l[0], { x: dx * l[1], duration: duration, ease: "sine.inOut" }, at);
    });
    if (opts.zoom) tl.to(sceneSel + " .world-zoom",
      { scale: opts.zoom, transformOrigin: opts.origin || "50% 55%",
        duration: duration, ease: "sine.inOut" }, at);
    return tl;
  }

  global.World = { svg: function (name) {
      if (!WORLDS[name]) throw new Error("unknown world: " + name);
      return WORLDS[name]();
    }, names: Object.keys(WORLDS), ambient: ambient, camera: camera };
})(typeof window !== "undefined" ? window : globalThis);
