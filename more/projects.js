// CD-TER, Oil Palm and the amber scene of Chat to Core: list entries, home scenes, case pages and the brick layout of the project pills.
(function () {
  'use strict';

  function rng(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  var FONT = '"Hanken Grotesk", system-ui, sans-serif';

  function offscreen(w, h, k) {
    var cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(w * k)); cv.height = Math.max(1, Math.round(h * k));
    cv.getContext('2d').setTransform(k, 0, 0, k, 0, 0); return cv;
  }
  function dpr() { return Math.min(window.devicePixelRatio || 1, 1.5); }
  function rrect(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function backdrop(c, W, H, top, bot) {
    var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  // where the subject sits: right of the pill block and left of the description column
  function stage(W, H, o) {
    if (W < 760) return { x: W * .5, y: H * (o.home ? .36 : .5), s: Math.min(W / 480, H / 760) };
    return { x: W * (o.home ? .575 : .5), y: H * (o.home ? .47 : .5), s: Math.min(W / 1536, H / 720) };
  }

  // Each hover starts the story from its beginning. With reduced motion (t is 0) one finished moment is shown.
  function story(rest) {
    var last = -9, start = 0;
    return function (t) { if (t === 0) return rest; if (t - last > .4 || t < last) start = t; last = t; return t - start; };
  }

  // Dots are collected by brightness so each shade is set only once per frame.
  function bins(n) { var b = []; for (var i = 0; i < n; i++) b.push([]); return b; }
  function paint(c, list, color, size) {
    if (!list.length) return;
    c.fillStyle = color;
    for (var i = 0; i < list.length; i += 2) c.fillRect(list[i], list[i + 1], size, size);
    list.length = 0;
  }

  // ---------- CD-TER: the real GluR2 conformers as a cloud of atoms, breathing and turning, with glutamate drifting in ----------
  var protein = null;
  function loadProtein() {
    if (protein) return protein;
    var P = window.CDTER_PROTEIN; if (!P) return null;
    function bytes(s) { var t = atob(s), u = new Uint8Array(t.length); for (var i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u; }
    var xyz = new Int16Array(bytes(P.xyz).buffer), mid = [0, 0, 0], i, k;
    for (i = 0; i < P.n; i++) for (k = 0; k < 3; k++) mid[k] += xyz[i * 3 + k] / 100 / P.n;
    return (protein = { n: P.n, f: P.f, xyz: xyz, pocket: bytes(P.pocket), ca: P.ca, mid: mid });
  }
  function cdterScene(W, H, o) {
    var P = loadProtein(); if (!P) return null;
    var S = stage(W, H, o), r = rng(5), K = 5, i, j;
    if (o.home && W < 760) S = { x: S.x, y: H * .555, s: W / 640 };
    var u = 8 * S.s;
    var off = new Float32Array(P.n * K * 3);
    for (i = 0; i < P.n * K; i++) { var a = r() * 6.283, z = r() * 2 - 1, q = Math.sqrt(1 - z * z), rad = 1.1 + r() * .8; off[i * 3] = q * Math.cos(a) * rad; off[i * 3 + 1] = z * rad; off[i * 3 + 2] = q * Math.sin(a) * rad; }
    var dust = []; for (i = 0; i < 260; i++) dust.push([(r() - .5) * 760, (r() - .5) * 640, r() * 6.283, .5 + r()]);
    var gl = [[0, 0, 0], [1.4, .5, 0], [2.6, -.4, .3], [3.9, .3, .1], [4.8, -.6, .6], [4.2, 1.5, -.4], [-.5, -1.2, .2], [-.9, .8, -.3], [1.5, 1.9, .5], [-1.7, -1, .8]];
    var body = bins(7), hot = bins(7), pos = new Float32Array(P.n * 3);
    return function (c, t) {
      backdrop(c, W, H, '#030810', '#071420');
      // the ensemble: move between the nine conformers, closed to open and back
      var ph = (1 - Math.cos(t * .62)) / 2 * (P.f - 1), f0 = Math.min(P.f - 2, Math.floor(ph)), w = ph - f0;
      var ang = t * .34, cs = Math.cos(ang), sn = Math.sin(ang), tilt = .18 + Math.sin(t * .23) * .12, ct = Math.cos(tilt), st = Math.sin(tilt);
      var cy = S.y + Math.sin(t * .8) * 5 * S.s;
      function project(x, y, z) {
        var X = x * cs - z * sn, Z = x * sn + z * cs, Y = y * ct - Z * st; Z = y * st + Z * ct;
        var f = 150 / (150 + Z);
        return [S.x + X * u * f, cy + Y * u * f, Z, f];
      }
      dust.forEach(function (d) { c.fillStyle = 'rgba(130,200,235,' + (.1 + .12 * Math.sin(t * d[3] + d[2])).toFixed(3) + ')'; c.fillRect(S.x + d[0] * S.s + Math.sin(t * .2 + d[2]) * 18, S.y + d[1] * S.s + Math.cos(t * .17 + d[2]) * 14, 1.6, 1.6); });
      for (i = 0; i < P.n; i++) for (j = 0; j < 3; j++) {
        var a0 = P.xyz[(f0 * P.n + i) * 3 + j], a1 = P.xyz[((f0 + 1) * P.n + i) * 3 + j];
        pos[i * 3 + j] = (a0 + (a1 - a0) * w) / 100 - P.mid[j];
      }
      c.globalCompositeOperation = 'lighter';
      for (i = 0; i < P.n; i++) {
        var into = P.pocket[i] ? hot : body, n = P.pocket[i] ? K : K - 1;
        for (var k = 0; k < n; k++) {
          var o3 = (i * K + k) * 3, p = project(pos[i * 3] + off[o3], pos[i * 3 + 1] + off[o3 + 1], pos[i * 3 + 2] + off[o3 + 2]);
          into[Math.max(0, Math.min(6, Math.floor((24 - p[2]) / 48 * 7)))].push(p[0], p[1]);
        }
      }
      var sz = Math.max(1.2, 1.7 * S.s);
      for (i = 0; i < 7; i++) paint(c, body[i], 'rgba(' + (40 + i * 16) + ',' + (120 + i * 20) + ',' + (190 + i * 9) + ',' + (.2 + i * .1).toFixed(2) + ')', sz);
      var beat = .75 + .25 * Math.sin(t * 2.2);
      for (i = 0; i < 7; i++) paint(c, hot[i], 'rgba(255,' + (150 + i * 12) + ',' + (60 + i * 10) + ',' + ((.55 + i * .08) * beat).toFixed(2) + ')', sz * 1.5);
      // backbone thread
      c.strokeStyle = 'rgba(150,225,255,.34)'; c.lineWidth = 1.4 * S.s; c.beginPath();
      for (i = 0; i < P.ca.length; i++) { var m = P.ca[i] * 3, p2 = project(pos[m], pos[m + 1], pos[m + 2]); i ? c.lineTo(p2[0], p2[1]) : c.moveTo(p2[0], p2[1]); }
      c.stroke();
      // glutamate travelling into the cleft, then leaving again
      var T = (t % 9) / 9, go = ease(T / .55) * (1 - ease((T - .82) / .18));
      var from = [36, -20, -14], c0 = [-P.mid[0], -P.mid[1], -P.mid[2]];
      var g = [0, 1, 2].map(function (k) { return from[k] + (c0[k] - from[k]) * go; });
      var spin = t * 1.6 * (1 - go * .85), gc = Math.cos(spin), gs = Math.sin(spin);
      gl.forEach(function (a) {
        var x = (a[0] - 1.6) * 1.25, y = a[1] * 1.25, p3 = project(g[0] + x * gc - y * gs, g[1] + x * gs + y * gc, g[2] + a[2]);
        c.fillStyle = 'rgba(255,190,120,.35)'; c.beginPath(); c.arc(p3[0], p3[1], 7 * S.s * p3[3], 0, 7); c.fill();
        c.fillStyle = 'rgba(255,244,228,.95)'; c.beginPath(); c.arc(p3[0], p3[1], 2.8 * S.s * p3[3], 0, 7); c.fill();
      });
      for (i = 1; i < 14; i++) {
        var back = ease(T / .55 - i * .028) * (1 - ease((T - .82) / .18));
        if (back <= 0 || back >= .98) continue;
        var p4 = project(from[0] + (c0[0] - from[0]) * back, from[1] + (c0[1] - from[1]) * back, from[2] + (c0[2] - from[2]) * back);
        c.fillStyle = 'rgba(255,200,140,' + (.5 * (1 - i / 14)).toFixed(2) + ')'; c.fillRect(p4[0], p4[1], 2.4, 2.4);
      }
      c.globalCompositeOperation = 'source-over';
    };
  }

  // Turns drawn text or shapes into a list of dot positions.
  function sample(w, h, step, draw) {
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h; var x = cv.getContext('2d');
    x.fillStyle = '#fff'; x.textBaseline = 'middle'; draw(x);
    var d = x.getImageData(0, 0, w, h).data, out = [];
    for (var y = 0; y < h; y += step) for (var i = 0; i < w; i += step) if (d[(y * w + i) * 4 + 3] > 120) out.push([i, y]);
    return out;
  }
  // ---------- FinVibe: the words of a chat come apart into dots and build three months of sales ----------
  // One column of dots per day. The sales are made up.
  function terrain() {
    var r = rng(37), pts = [], weeks = [];
    for (var w = 0; w < 13; w++) {
      var top = 0;
      for (var d = 0; d < 7; d++) {
        var h = (.45 + w * .07 + r() * .5) * (d >= 5 ? 1.5 : 1), n = Math.max(2, Math.round(h * 8));
        top = Math.max(top, h);
        for (var l = 0; l < n; l++) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (a) {
          pts.push({ x: (w - 6) * .74 + a[0] * .17, y: l * .16, z: (d - 3) * .62 + a[1] * .17, week: w, shade: l === n - 1 ? 3 : l > n * .55 ? 4 : 2 });
        });
      }
      weeks.push({ x: (w - 6) * .74, y: top + .55, z: 0 });
    }
    function project(q, g, ang, cx, cy, u, out) {
      var cs = Math.cos(ang), sn = Math.sin(ang), X = q.x * cs - q.z * sn, Z = q.x * sn + q.z * cs, y = q.y * g, Y = y * .84 + Z * .54, D = Z * .84 - y * .54, f = 18 / (18 + D);
      out[0] = cx + X * u * f; out[1] = cy - Y * u * f; return out;
    }
    return { pts: pts, weeks: weeks, project: project };
  }
  function finScene(W, H, o) {
    var S = stage(W, H, o), s = S.s, r = rng(23), i;
    if (o.home && W >= 760) S = { x: S.x - 122 * s, y: S.y - 6 * s, s: s };
    if (o.home && W < 760) { s = W / 760; S = { x: W * .5 - 14 * s, y: H * .54, s: s }; }
    var src = sample(330, 400, 2, function (x) {
      x.font = '600 25px ' + FONT; x.fillText('nugget ayam 2 bungkus', 6, 36); x.fillText('udah tf ya kak', 6, 72);
      x.fillText('sosis 1 pak, tunai', 6, 220); x.fillText('kirim ke blok C2', 6, 256);
      x.font = '700 34px ' + FONT; x.fillText('Rp110.000', 6, 350);
    });
    var land = terrain(), sx = S.x - 330 * s, sy = S.y - 200 * s, cx = S.x + 168 * s, cy = S.y + 44 * s, u = 47 * s;
    var parts = land.pts.map(function (q) {
      var a = src[Math.floor(r() * src.length)];
      return { q: q, ax: sx + a[0] * s, ay: sy + a[1] * s, d: q.week * .27 + r() * .5, bend: (r() - .5) * 190 * s };
    });
    var set = bins(3), fly = bins(3), at = [0, 0], clock = story(9);
    return function (c, now) {
      var t = clock(now);
      backdrop(c, W, H, '#0c0802', '#171005');
      var T = t % 12, out = ease((T - 10.8) / 1.1), sz = Math.max(1.3, 1.9 * s), ang = .6 + Math.sin(now * .27) * .2;
      c.fillStyle = 'rgba(255,204,128,.62)';
      for (i = 0; i < src.length; i++) c.fillRect(sx + src[i][0] * s + Math.sin(now * 1.7 + i) * .8, sy + src[i][1] * s + Math.cos(now * 1.3 + i * 2) * .8, sz * .92, sz * .92);
      for (i = 0; i < 38; i++) {
        var amp = (7 + 30 * Math.abs(Math.sin(i * .55 + now * 3.1) * Math.sin(i * .21 - now * 1.4))) * s, x = sx + (8 + i * 7) * s;
        for (var yy = -amp / 2; yy <= amp / 2; yy += 3.6 * s) { c.fillStyle = 'rgba(255,205,125,.75)'; c.fillRect(x, sy + 140 * s + yy, sz, sz); }
      }
      c.globalCompositeOperation = 'lighter';
      for (i = 0; i < parts.length; i++) {
        var p = parts[i], k = (T - .3 - p.d) / 1.5;
        if (k <= 0) continue;
        land.project(p.q, 1, ang, cx, cy, u, at);
        var lane = p.q.shade - 2;
        if (k < 1) {
          var e = ease(k), arc = Math.sin(Math.PI * e);
          fly[lane].push(p.ax + (at[0] - p.ax) * e, p.ay + (at[1] - p.ay) * e + arc * p.bend);
        } else set[lane].push(at[0], at[1]);
      }
      c.globalAlpha = 1 - out;
      paint(c, set[0], 'rgba(255,176,80,.55)', sz); paint(c, set[2], 'rgba(255,170,50,.88)', sz); paint(c, set[1], 'rgba(255,240,205,1)', sz * 1.25);
      paint(c, fly[0], 'rgba(255,200,120,.8)', sz); paint(c, fly[1], 'rgba(255,236,200,.95)', sz * 1.2); paint(c, fly[2], 'rgba(255,200,110,.85)', sz);
      // the weekly line a lender would read, drawn once the columns stand
      var grow = ease((T - 5.6) / 1.8) * (land.weeks.length - 1);
      if (grow > 0) {
        c.strokeStyle = 'rgba(255,244,214,.95)'; c.lineWidth = 2.2 * s; c.lineJoin = 'round'; c.beginPath();
        var prev = null, tip = null;
        for (i = 0; i < land.weeks.length; i++) {
          if (i > grow + 1) break;
          var q = land.project(land.weeks[i], 1, ang, cx, cy, u, [0, 0]), f = clamp(grow - i + 1);
          if (!prev) { c.moveTo(q[0], q[1]); tip = q; } else { tip = [prev[0] + (q[0] - prev[0]) * f, prev[1] + (q[1] - prev[1]) * f]; c.lineTo(tip[0], tip[1]); }
          prev = q;
        }
        c.stroke();
        c.fillStyle = '#fff6e0'; c.beginPath(); c.arc(tip[0], tip[1], (3.5 + Math.sin(now * 5)) * s, 0, 7); c.fill();
      }
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over';
    };
  }

  // ---------- Oil Palm: the point cloud a drone survey produces, swayed by wind and swept by the screening ----------
  function plantation(cols, rowsN) {
    var r = rng(41), pts = [], sick = [], palms = [];
    var ill = { '1:2': 1, '2:5': 1, '4:1': 1, '5:4': 1, '6:6': 1, '3:3': 0 };
    for (var j = 0; j < rowsN; j++) for (var i = 0; i < cols; i++) {
      var x = i - (cols - 1) / 2 + (j % 2) * .5 - .25 + (r() - .5) * .08, z = (j - (rowsN - 1) / 2) * .9 + (r() - .5) * .08;
      if (i === 3 && j === 3) continue;
      var bad = !!ill[i + ':' + j], h = .55 + r() * .16, id = palms.length;
      palms.push({ x: x, z: z, h: h, bad: bad, ph: r() * 6.283 });
      if (bad) sick.push(id);
      for (var y = 0; y < h; y += .045) pts.push([x + (r() - .5) * .05, y, z + (r() - .5) * .05, id, 0]);
      var nf = 11, a0 = r() * 6.283;
      for (var f = 0; f < nf; f++) {
        var a = a0 + f / nf * 6.283 + r() * .3, L = (.42 + r() * .17) * (bad && f % 3 === 0 ? .62 : 1), lift = (f % 2 ? .75 : 1.2) * (bad ? .5 : 1);
        for (var q = 1; q <= 9; q++) {
          var u = q / 9, rad = L * u, yy = h + L * (lift * u - 1.15 * u * u), wd = .11 * Math.sin(Math.PI * (u * .86 + .07));
          [-1, -.5, 0, .5, 1].forEach(function (sd) {
            pts.push([x + Math.cos(a) * (rad + Math.abs(sd) * wd * .5) - Math.sin(a) * wd * sd, yy - Math.abs(sd) * wd * .35, z + Math.sin(a) * (rad + Math.abs(sd) * wd * .5) + Math.cos(a) * wd * sd, id, sd === 0 ? 2 : 1]);
          });
        }
      }
    }
    var halfX = cols / 2 + .2, halfZ = rowsN * .45 + .2;
    for (var g = 0; g < 2600; g++) { var gx = (r() - .5) * 2 * halfX, gz = (r() - .5) * 2 * halfZ; pts.push([gx, Math.abs(gz) < .09 ? 0 : (r() - .5) * .05, gz, -1, Math.abs(gz) < .09 ? 4 : 3]); }
    return { pts: pts, palms: palms, sick: sick.sort(function (a, b) { return palms[a].x - palms[b].x; }), halfX: halfX, halfZ: halfZ };
  }
  function palmDraw(c, F, view, t) {
    var cs = Math.cos(view.yaw), sn = Math.sin(view.yaw), ct = Math.cos(view.pitch), st = Math.sin(view.pitch), u = view.u;
    function project(x, y, z) {
      var X = x * cs - z * sn, Z = x * sn + z * cs, Y = y * ct + Z * st, D = Z * ct - y * st;
      var f = 17 / (17 + D);
      return [view.x + X * u * f, view.y - Y * u * f, f];
    }
    var LOOP = 11, T = t % LOOP, front = -F.halfX - .6 + (F.halfX * 2 + 1.8) * clamp((T - .3) / 6.2), done = ease((T - 10.2) / .8);
    var B = F.bins || (F.bins = bins(12)), reach = Math.max(F.halfX, F.halfZ) * 1.12;
    for (var i = 0; i < F.pts.length; i++) {
      var p = F.pts[i], id = p[3], x = p[0], y = p[1], z = p[2], pm = id >= 0 ? F.palms[id] : null;
      if (pm && p[4]) { var d = Math.hypot(x - pm.x, z - pm.z), w = Math.sin(t * 1.9 + pm.ph + d * 4 + x) * d * .1; x += w * .5; y += w; }
      var behind = front - x, lit = behind > 0 ? .5 + .5 * Math.exp(-behind / .9) : 0;
      lit *= 1 - done;
      var fade = clamp(1.35 - Math.hypot(p[0], p[2]) / reach);
      var q = project(x, y, z), tone = pm && pm.bad && behind > .1 && !done ? 1 : 0;
      var level = p[4] === 3 ? 0 : p[4] === 4 ? 1 : lit > .75 ? 5 : lit > .4 ? 4 : p[4] === 2 ? 3 : 2;
      if (fade < .45) level = Math.max(0, level - 2);
      B[tone * 6 + level].push(q[0], q[1]);
    }
    var sz = view.size;
    c.globalCompositeOperation = 'lighter';
    ['rgba(96,128,72,.42)', 'rgba(170,150,100,.5)', 'rgba(70,128,62,.55)', 'rgba(112,170,78,.68)', 'rgba(150,222,92,.85)', 'rgba(228,255,190,.95)'].forEach(function (col, k) { paint(c, B[k], col, k > 3 ? sz * 1.15 : sz); });
    ['rgba(140,110,40,.5)', 'rgba(170,130,50,.6)', 'rgba(214,150,40,.7)', 'rgba(240,178,52,.82)', 'rgba(255,200,70,.95)', 'rgba(255,238,180,1)'].forEach(function (col, k) { paint(c, B[6 + k], col, sz * 1.25); });
    // the screening front and the drone that carries it
    if (T > .3 && T < 6.5) {
      var a = project(front, .02, -F.halfZ), b = project(front, .02, F.halfZ), top = project(front, 2.4, Math.sin(t * 1.4) * F.halfZ * .5);
      var g = c.createLinearGradient(top[0], top[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); g.addColorStop(0, 'rgba(210,255,180,.3)'); g.addColorStop(1, 'rgba(210,255,180,.03)');
      c.fillStyle = g; c.beginPath(); c.moveTo(top[0], top[1]); c.lineTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(232,255,205,.75)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
      c.fillStyle = 'rgba(245,255,235,.98)'; c.beginPath(); c.arc(top[0], top[1], 4, 0, 7); c.fill();
      c.strokeStyle = 'rgba(245,255,235,' + (.35 + .3 * Math.sin(t * 9)).toFixed(2) + ')'; c.lineWidth = 1; c.beginPath(); c.arc(top[0], top[1], 10, 0, 7); c.stroke();
    }
    c.globalCompositeOperation = 'source-over';
    // the walking route over the flagged crowns
    var walk = ease((T - 6.6) / 2.6) * (F.sick.length - 1), alpha = 1 - done;
    if (T > 6.6 && alpha > 0) {
      var path = F.sick.map(function (id) { var m = F.palms[id]; return project(m.x, m.h + .22, m.z); });
      c.globalAlpha = alpha; c.strokeStyle = '#fff3c4'; c.lineWidth = 3; c.shadowColor = '#000'; c.shadowBlur = 6; c.setLineDash([9, 8]); c.lineCap = 'round'; c.lineDashOffset = -t * 22;
      c.beginPath(); c.moveTo(path[0][0], path[0][1]);
      for (var k = 1; k < path.length; k++) { var m2 = clamp(walk - k + 1); if (m2 <= 0) break; c.lineTo(path[k - 1][0] + (path[k][0] - path[k - 1][0]) * m2, path[k - 1][1] + (path[k][1] - path[k - 1][1]) * m2); }
      c.stroke(); c.setLineDash([]); c.shadowBlur = 0;
      path.forEach(function (q, n) {
        if (walk < n - .1) return;
        c.fillStyle = '#ffe49a'; c.beginPath(); c.arc(q[0], q[1], 6, 0, 7); c.fill();
        var pulse = (t * .8 + n * .17) % 1; c.strokeStyle = 'rgba(255,214,110,' + (.8 * (1 - pulse)).toFixed(2) + ')'; c.lineWidth = 1.8; c.beginPath(); c.arc(q[0], q[1], 8 + pulse * 20, 0, 7); c.stroke();
      });
      c.globalAlpha = 1;
    }
  }
  function palmScene(W, H, o) {
    var S = stage(W, H, o), s = S.s;
    var zoom = 74;
    if (o.home && W >= 760) { S = { x: S.x - 62 * s, y: S.y + 6 * s, s: s }; zoom = 65; }
    if (o.home && W < 760) { s = W / 700; S = { x: W * .5, y: H * .545, s: s }; }
    var F = plantation(8, 8), clock = story(9.4);
    return function (c, now) {
      var t = clock(now);
      backdrop(c, W, H, '#030803', '#081207');
      palmDraw(c, F, { x: S.x, y: S.y + 10 * s, u: zoom * s, yaw: .42 + Math.sin(t * .21) * .26, pitch: .82, size: Math.max(1.2, 1.6 * s) }, t);
    };
  }

  // ---------- Case study content ----------
  var CASES = {
    cdter: {
      type: 'Computational biology, protein machine learning', deliv: 'Research paper and evaluation pipeline',
      cover: { f: 'art' },
      intro: 'Many drug targets hide a pocket that only [[opens when a molecule arrives,]] so a single crystal structure can miss it. BioEmu can generate many shapes of one protein, and we studied [[which of those shapes]] are worth docking into.',
      aside: ['My part was the step between sampling and docking, where side chains are rebuilt on every sampled backbone, the clashing atoms are relaxed and the pockets are located.'],
      blocks: [
        { t: 'vision', h: 'Picking the right shape before docking into it', p: 'BioEmu stays frozen and is sampled once per protein, so screening many molecules afterwards only costs docking time.' },
        { t: 'sty', vis: 'msCdter', lab: 'The method', h: 'From one structure to a docked molecule', p: 'The dots are atoms of GluR2, drawn from the conformers we rebuilt and minimized.', steps: [
          { h: 'One structure is not enough', p: 'A crystal structure freezes the protein in one shape, and a pocket that only opens for a ligand can be missing from it.' },
          { h: 'BioEmu samples many shapes', p: 'The generator stays frozen and is run once per protein, which gives an ensemble of backbones to choose from.', em: '40 conformers for each of 15 targets' },
          { h: 'Side chains are rebuilt and the clashes relaxed', p: 'HPacker puts the side chains back on every backbone, and OpenMM then pushes overlapping atoms apart while the backbone is restrained.', em: '591 of 600 conformers end up clash-free' },
          { h: 'The pocket is located on every shape', p: 'Each conformer gets its own pocket, so shapes where it opened and shapes where it stayed shut can be told apart.', em: 'My part ran up to this step' },
          { h: 'Decoys cancel the size bias', p: 'A large pocket flatters almost any molecule, so the score of decoy molecules is subtracted from the score of the real ligand before the shapes are ranked.', em: 'Correlation with volume falls from +0.380 to −0.065' },
          { h: 'The chosen shapes are docked', p: 'Only the shapes at the top of the list go on to full docking, where the ligand is placed into the pocket.', em: 'The gain in ranking accuracy over plain Vina is small' }] },
        { t: 'kin', mp: 'clash', pre: 'Before any relaxing, atoms were sitting inside each other in', num: 89.5, dec: 1, suf: '%', post: 'of the pilot conformers', sub: '179 of 200 pilot conformers had overlapping atoms, and a docking score taken from a structure like that cannot be trusted' },
        { t: 'facts', lab: 'The setup', h: 'What was tested', p: 'Targets with hidden pockets and no metal in the active site',
          cards: [['15', 'cryptic-pocket targets', 'Four were used for development'], ['11', 'targets kept unseen', 'They were only touched for the final evaluation'], ['600', 'rebuilt conformers', 'Forty all-atom shapes for every target']] },
        { t: 'media', lab: 'The bias', h: 'Docking scores reward big pockets', p: 'Subtracting the score of decoy molecules cancels the part that comes only from pocket size, and the correlation with volume falls close to zero.', lay: 'pair', media: [{ f: 'viz', v: 'cdterVol' }, { f: 'viz', v: 'cdterAuc' }] },
        { t: 'pq', q: 'Choosing a good conformer and ranking its pose turned out to be two separate jobs', cite: 'CD-TER paper' }
      ],
      tones: [[2, 2, 'tint'], [4, 4, 'paper']],
      impact: { h: 'What holds up and what does not', p: 'The volume bias goes away consistently, while the gain in ranking accuracy over plain Vina is small and not yet statistically significant.',
        rows: [['98.5%', 'clash-free', '591 of 600 conformers after minimization'], ['−0.065', 'volume correlation', 'Down from +0.380 with raw Vina scores'], ['0.695', 'AUROC', 'Hybrid reweighting, against 0.685 for raw Vina'], ['4.60 Å', 'on Dengue E', 'Best pose in the top five, where FlowDock misfolds at 43.79 Å']] },
      tags: ['BioEmu', 'HPacker', 'OpenMM', 'AutoDock Vina', 'GNINA', 'RDKit']
    },
    palm: {
      type: 'Computer vision, precision agriculture', deliv: 'Research proposal',
      cover: { f: 'art' },
      intro: 'Basal stem rot in oil palm usually shows in the crown when the infection is already [[about 60 to 70% advanced.]] We proposed using [[one RGB drone flight a year]] to map every tree and decide which ones a field worker should check first.',
      aside: ['The question comes from the foreman’s morning, because a coloured map per block does not say [[which tree to visit today.]]'],
      blocks: [
        { t: 'vision', h: 'From a drone photo to today’s list of trees', p: 'The same flight that makes the plantation map also screens the crowns, so nothing extra has to be flown.' },
        { t: 'sty', vis: 'msPalm', lab: 'The system', h: 'One flight becomes a list of trees to check', p: 'The block is drawn as a point cloud to show each step of the proposal.', steps: [
          { h: 'One drone flight a year', p: 'A normal RGB camera photographs the block, and OpenDroneMap stitches the photos into an orthomosaic and a surface model.', em: 'OpenDroneMap' },
          { h: 'Roads, ditches and borders are mapped', p: 'Segmentation draws the situation map that a plantation already pays for today, without anyone tracing it by hand.' },
          { h: 'Every planting position gets an ID', p: 'Trees are detected and numbered, and empty planting points are marked as well, so the same list can serve other jobs later.' },
          { h: 'Each crown is screened', p: 'Crowns are cut again from the raw photos because they are sharper there, and a model scores each one for symptoms.', em: 'Positive-unlabeled learning' },
          { h: 'Neighbours are part of the risk', p: 'The disease spreads between neighbouring palms, so trees next to a suspicious one move up the list.' },
          { h: 'A list for today', p: 'The field worker gets the trees to check in walking order along the plantation roads.', em: 'Only symptoms that already show in the crown can be found' }] },
        { t: 'kin', mp: 'tile', pre: 'In the public dataset we planned to train on', num: 93.4, dec: 1, suf: '%', post: 'of the sick trees sit in the middle of the image', sub: 'A model could score well by looking at the position alone, so the images are cut again at random centres before training' },
        { t: 'facts', lab: 'The problem', h: 'A disease that is found late', p: 'Ganoderma has no proven pesticide, and the treatments that work are applied tree by tree',
          cards: [['46,767 ha', 'of smallholder palm infected', 'Across 12 provinces, with about 34,000 ha in North Sumatra'], ['60–70%', 'infected before it shows', 'By then the crown symptoms are only starting'], ['2,000', 'trees to be surveyed', 'A field census to test the model against real findings']] },
        { t: 'pq', q: 'The system helps choose which tree to check, and the treatment decision stays with the agronomist', cite: 'Research proposal' }
      ],
      tones: [[2, 2, 'tint']],
      impact: { h: 'How it will be judged', p: 'These are targets in the proposal, and the field work has not been carried out yet.',
        rows: [['0.95', 'tree detection F1', 'Or higher, against the mapping partner’s tree points'], ['50', 'visits', 'Count the infected trees found in the first 50 and compare with random checks'], ['8', 'months', 'From data collection to a tested prototype']] },
      tags: ['OpenDroneMap', 'Segmentation', 'Tree detection', 'Positive-unlabeled learning', 'Route planning']
    }
  };

  var WORKS = [
    { a: 'cdter', name: 'CD-TER', cat: 'Protein ML, Drug Discovery', yr: '2026', hex: '#5fd4e8', award: 'Final project, Biomedical Informatics course, ITS',
      short: 'Choosing which generated protein shapes are worth docking a drug into',
      p: 'Diagnoses why docking on generated protein shapes goes wrong and reweights them with decoy molecules so that pocket size stops deciding the ranking.',
      stats: [['98.5%', 'clash-free structures'], ['15', 'pocket targets']], tags: ['BioEmu', 'OpenMM', 'AutoDock Vina', 'RDKit'],
      pal: [[.003, .01, .022], [.2, .6, .85], [.75, .92, 1]], sc: .8 },
    { a: 'palm', name: 'Oil Palm', cat: 'Computer Vision, Agriculture', yr: '2026', hex: '#9fd65a', award: 'Research proposal for the BPDP student research competition',
      short: 'A drone survey that tells a plantation which palm trees to check for Ganoderma first',
      p: 'A proposed system that maps every palm from RGB drone images, screens for visible Ganoderma symptoms and plans the inspection route.',
      stats: [['1', 'flight a year'], ['2,000', 'trees to survey']], tags: ['Drone imagery', 'Segmentation', 'PU learning'],
      pal: [[.006, .016, .004], [.4, .7, .2], [.85, 1, .6]], sc: .8 }
  ];

  var RESEARCH = [
    'CD-TER: Diagnosing Failure Modes and Selecting Cryptic-Pocket Conformers on Frozen BioEmu Generative Ensembles via Contrastive Decoy-Debiased Thermodynamic Reweighting',
    'Peta Situasi Otomatis dan Skrining Ganoderma per Pohon dari Foto Drone RGB untuk Prioritas Inspeksi Lapangan di Kebun Kelapa Sawit'
  ];

  // ---------- Pills as a narrow brick column: two, then one over the joint ----------
  var CSS =
    '@media (min-width:761px){#ui .pills{--bw:clamp(100px,7.7vw,120px);width:calc(var(--bw)*2 + 8px);flex-direction:row;flex-wrap:wrap;justify-content:center;align-content:center;gap:clamp(8px,1.4vh,13px) 6px}' +
    '#ui .pills li{flex:0 0 var(--bw);display:flex;justify-content:center}#ui .pills li:nth-child(3n){flex-basis:100%}' +
    '#ui .pills button{width:var(--bw);padding-inline:0;text-align:center;font-size:clamp(12.5px,.9vw,14px)}}' +
    '@media (max-width:760px){#ui .pills{gap:5px}#ui .pills button{font-size:13px;padding:5px 11px 6px;min-height:30px}}';

  window.MoreProjects = {
    works: WORKS,
    blocks: function (api) {
      if (window.MorePhone) window.MorePhone(api);
      window.MoreStories(api, { clamp: clamp, ease: ease, rng: rng, sample: sample, plantation: plantation, protein: loadProtein, terrain: terrain });
    },
    install: function (api) {
      var V = api.VIZ, esc = api.esc, bars = api.bars;
      var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
      for (var key in CASES) api.CASES[key] = CASES[key];
      api.SCENES.cdter = cdterScene; api.SCENES.c2c = finScene; api.SCENES.palm = palmScene;
      api.HL.cdter = { t: { fs: 96, top: 486 }, s: { top: 250 } };
      api.HL.c2c = { t: { fs: 96, top: 486 }, s: { top: 250 } };
      api.HL.palm = { t: { fs: 96, top: 486 }, s: { top: 250 } };
      api.ART.cdter = '<g fill="none" stroke-linecap="round" stroke="%HI%" stroke-width="9"><path d="M60 200C40 130 120 150 100 90S170 40 190 80"/><path d="M250 50c60-10 20 60 80 60s-20 60 30 90" stroke="#8096ff"/></g><circle cx="200" cy="132" r="34" fill="none" stroke="#ffbe5c" stroke-dasharray="3 7" stroke-width="4"/><circle cx="200" cy="132" r="9" fill="#ffd9b8"/>';
      api.ART.palm = (function () {
        var h = '';
        for (var j = 0; j < 4; j++) for (var i = 0; i < 6; i++) {
          var x = 55 + i * 56 + (j % 2) * 28, y = 45 + j * 52, sick = (i === 1 && j === 1) || (i === 4 && j === 2);
          h += '<g stroke="' + (sick ? '#d8c24a' : '%HI%') + '" stroke-width="4" stroke-linecap="round">';
          for (var a = 0; a < 8; a++) h += '<path d="M' + x + ' ' + y + 'l' + (Math.cos(a * .785) * 20).toFixed(1) + ' ' + (Math.sin(a * .785) * 20).toFixed(1) + '"/>';
          h += '</g>';
        }
        return h;
      })();

      function flow(title, sub, list, foot) {
        return { h: function () {
          return api.head(title, sub) + '<div class="stp" style="--n:' + list.length + '">' + list.map(function (s) { return '<div><b>' + esc(s[0]) + '</b>' + esc(s[1]) + '</div>'; }).join('') + '</div>' + api.note(foot);
        }, p: api.stepsPlay };
      }
      V.cdterFlow = flow('The five stages', '', [['Sample', 'BioEmu draws many backbone shapes of one protein'], ['Rebuild', 'HPacker adds the side chains back'], ['Relax', 'OpenMM pushes clashing atoms apart'], ['Dock', 'AutoDock Vina scores a known ligand and decoys'], ['Reweight', 'Decoy scores are subtracted before ranking']]);
      V.cdterClash = { h: function () { return bars({ head: ['Conformers without steric clashes', 'Higher is better'], max: 110, dec: 1, suf: '%', rows: [['Side chains rebuilt, pilot run', 10.5], ['After OpenMM minimization', 98.5, 1]] }); } };
      V.cdterVol = { h: function () { return bars({ head: ['Correlation with pocket volume', 'Closer to zero is better'], min: -.2, max: .8, dec: 3, suf: '', plus: 1, rows: [['PRCS', .672], ['Decoy only', .485], ['Raw Vina', .380], ['CD-TER', -.065, 1]] }); } };
      V.cdterAuc = { h: function () { return bars({ head: ['Telling open shapes apart', 'AUROC on nine two-class targets'], max: 1, dec: 3, suf: '', rows: [['GNINA CNN', .464], ['Raw Vina', .685], ['CD-TER with KDE', .695, 1]], note: 'A coin flip scores 0.5' }); } };
      V.palmFlow = flow('What one flight produces', '', [['Plantation map', 'Block borders, roads and ditches'], ['Tree inventory', 'An ID for every palm and a mark on every empty point'], ['Screening', 'A symptom score for each crown'], ['Work list', 'The trees to check today and the route between them']]);

      st.textContent +=
        '.mp-parse{display:grid;gap:22px;padding:8px 0}.mp-msg{margin:0;font-size:clamp(20px,2.3vw,30px);line-height:1.7}' +
        '.mp-msg span{padding:3px 6px;border-radius:7px;border:1px solid transparent;transition:background .4s,border-color .4s}.mp-msg span.on{background:rgba(255,181,71,.22);border-color:#ffb547}' +
        '.mp-rec{display:grid;grid-template-columns:repeat(3,1fr);gap:1px;background:rgba(127,127,127,.35);border:1px solid rgba(127,127,127,.35)}' +
        '.mp-rec div{background:#14110c;color:#fff;padding:12px 14px;min-width:0}.mp-rec b{display:block;font-size:14px;font-weight:500;color:#c9bb9d}.mp-rec span{display:block;font-size:20px;opacity:0;transition:opacity .4s}.mp-rec div.on span{opacity:1}' +
        '@media (max-width:560px){.mp-rec{grid-template-columns:repeat(2,1fr)}}' +
        '.mp-walk{aspect-ratio:16/9;border-radius:8px;overflow:hidden;background:#060d05}.mp-walk canvas{display:block;width:100%;height:100%}';

      V.palmWalk = {
        h: function () { return api.head('An inspection route through one block', 'Illustration') + '<div class="cvw mp-walk"><canvas role="img" aria-label="Animation of a walking route that visits the flagged palm trees one by one"></canvas></div>'; },
        p: function (el) {
          var cv = el.querySelector('.mp-walk canvas'), F = plantation(12, 8), T = 0;
          api.loop(el, function (now, dt) {
            var r = cv.getBoundingClientRect(); if (!r.width) return;
            var k = Math.min(window.devicePixelRatio || 1, 1.5), w = Math.round(r.width * k), h = Math.round(r.height * k);
            if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
            var c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = '#060d05'; c.fillRect(0, 0, r.width, r.height);
            T += dt;
            var u = Math.min(r.width / 13.6, r.height / 7.2);
            palmDraw(c, F, { x: r.width / 2, y: r.height * .56, u: u, yaw: Math.sin(T * .2) * .1, pitch: 1.12, size: 1.5 }, T);
          });
        }
      };

      // list the two new papers at the top of Research & writing
      var list = document.querySelector('#writingSheet .rows');
      if (list) list.insertAdjacentHTML('afterbegin',
        [[RESEARCH[0], 'Final project', 'Biomedical Informatics, ITS'], [RESEARCH[1], 'Research proposal', 'BPDP student research competition']]
          .map(function (r) { return '<li><div class="r"><span class="label">2026</span><h3>' + esc(r[0]) + '</h3><div class="meta"><b>' + r[1] + '</b>' + r[2] + '</div></div></li>'; }).join(''));
    }
  };
})();
