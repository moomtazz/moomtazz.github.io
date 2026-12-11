// Pinned scroll stories and big-number riders for CD-TER and Oil Palm, and the riders of Chat to Core.
window.MoreStories = function (api, H) {
  var BLK = api.BLK, SCR = api.SCR, VIS = api.VIS, loop = api.loop;
  var clamp = H.clamp, ease = H.ease, rng = H.rng, sample = H.sample;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var VW = 1000, VH = 850, FONT = "'Hanken Grotesk', 'Segoe UI', sans-serif", MONO = "ui-monospace, 'Cascadia Mono', Consolas, monospace";

  var st = document.createElement('style');
  st.textContent = '.ms{position:absolute;inset:0}.ms canvas{position:absolute;inset:0;width:100%;height:100%}' +
    '.ms-t{position:absolute;left:22px;top:18px;font-family:var(--mono);font-size:12.5px;color:rgba(255,255,255,.72)}' +
    '.ms-n{position:absolute;right:24px;top:40px;text-align:right;color:var(--hx)}.ms-n b{display:block;font-family:var(--serif);font-weight:400;font-size:clamp(34px,3.8vw,60px);line-height:1}' +
    '.ms-n span{display:block;font-size:12.5px;color:rgba(255,255,255,.7);max-width:190px;margin-left:auto}';
  document.head.appendChild(st);

  // ---- shared: a canvas in 1000x850 units that is told which step the reader is on ----
  function stage(label) { return '<div class="ms"><canvas aria-label="' + label + '"></canvas><span class="ms-t"></span><div class="ms-n"><b></b><span></span></div></div>'; }
  function run(v, make) {
    var el = v.querySelector('.ms'), cv = el.querySelector('canvas'), tl = el.querySelector('.ms-t'), nb = el.querySelector('.ms-n b'), nl = el.querySelector('.ms-n span');
    var draw = null, T = 0, last = -1, seen = ['', '', ''];
    loop(el, function (now, dt) {
      var r = cv.getBoundingClientRect(); if (!r.width) return;
      var d = Math.min(window.devicePixelRatio || 1, 1.5), w = Math.round(r.width * d), h = Math.round(r.height * d);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      var c = cv.getContext('2d'), s = Math.min(r.width / VW, r.height / VH);
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, r.width, r.height);
      c.translate((r.width - VW * s) / 2, (r.height - VH * s) / 2); c.scale(s, s);
      if (!draw) draw = make(); if (!draw) return;
      var k = v._k || 0; if (k !== last) { last = k; T = 0; }
      T += dt; var hud = draw(c, k, still ? 6 : T, still ? 1 : dt);
      if (hud[0] !== seen[0]) tl.textContent = seen[0] = hud[0];
      if (hud[1] !== seen[1]) nb.textContent = seen[1] = hud[1];
      if (hud[2] !== seen[2]) nl.textContent = seen[2] = hud[2];
    });
  }
  // N dots that fly to wherever the current step wants them. target(i) fills out = [x, y, colour]; colour 0 hides the dot.
  function swarm(N, palette, seed) {
    var r = rng(seed), x = new Float32Array(N), y = new Float32Array(N), rate = new Float32Array(N), bins = palette.map(function () { return []; }), out = [0, 0, 0], i;
    for (i = 0; i < N; i++) { x[i] = r() * VW; y[i] = r() * VH; rate[i] = 2.4 + r() * 4; }
    return function (c, target, T, dt) {
      var tight = clamp((T - 1) / 1.4) * 10;
      for (i = 0; i < N; i++) {
        target(i, out);
        var a = 1 - Math.exp(-dt * (rate[i] + tight));
        x[i] += (out[0] - x[i]) * a; y[i] += (out[1] - y[i]) * a;
        if (out[2]) bins[out[2] - 1].push(x[i], y[i]);
      }
      c.globalCompositeOperation = 'lighter';
      for (var b = 0; b < bins.length; b++) {
        var L = bins[b]; if (!L.length) continue;
        c.fillStyle = palette[b][0]; var z = palette[b][1];
        for (var j = 0; j < L.length; j += 2) c.fillRect(L[j], L[j + 1], z, z);
        L.length = 0;
      }
      c.globalCompositeOperation = 'source-over';
    };
  }
  function label(c, text, x, y, color, size, align) { c.fillStyle = color; c.font = (size || 20) + 'px ' + MONO; c.textAlign = align || 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y); }

  // ==================== CD-TER: the real GluR2 conformers ====================
  VIS.msCdter = {
    h: function () { return stage('Animated cloud of the atoms of one protein, showing sampling, cleaning, pocket finding, ranking and docking'); },
    init: function (v) {
      run(v, function () {
        var P = H.protein(); if (!P) return null;
        var N = 7000, r = rng(11), off = new Float32Array(N * 3), i;
        for (i = 0; i < N; i++) { var a = r() * 6.283, z = r() * 2 - 1, q = Math.sqrt(1 - z * z), d = .25 + r() * .85; off[i * 3] = q * Math.cos(a) * d; off[i * 3 + 1] = z * d; off[i * 3 + 2] = q * Math.sin(a) * d; }
        // pocket spread per conformer, measured from the coordinates themselves
        var spread = [];
        for (var f = 0; f < P.f; f++) {
          var mx = 0, my = 0, mz = 0, n = 0;
          for (i = 0; i < P.n; i++) if (P.pocket[i]) { mx += P.xyz[(f * P.n + i) * 3]; my += P.xyz[(f * P.n + i) * 3 + 1]; mz += P.xyz[(f * P.n + i) * 3 + 2]; n++; }
          mx /= n; my /= n; mz /= n; var s = 0;
          for (i = 0; i < P.n; i++) if (P.pocket[i]) s += Math.hypot(P.xyz[(f * P.n + i) * 3] - mx, P.xyz[(f * P.n + i) * 3 + 1] - my, P.xyz[(f * P.n + i) * 3 + 2] - mz);
          spread.push(s / n / 100);
        }
        var lo = Math.min.apply(null, spread), hi = Math.max.apply(null, spread);
        var bySize = spread.map(function (s, i) { return i; }).sort(function (a, b) { return spread[b] - spread[a]; });
        var reranked = [6, 2, 8, 0, 4, 7, 1, 5, 3];
        var cell = function (slot) { return [190 + (slot % 3) * 310, 225 + Math.floor(slot / 3) * 240]; };
        var dots = swarm(N, [['rgba(70,140,200,.30)', 2.2], ['rgba(80,170,225,.52)', 2.4], ['rgba(140,220,255,.85)', 2.8], ['rgba(255,170,70,.95)', 3.4], ['rgba(190,130,70,.45)', 2.6], ['rgba(255,80,80,.9)', 3.4]], 3);
        var ang = 0, cs = 1, sn = 0, ct = Math.cos(.2), sT = Math.sin(.2);
        function proj(f, atom, i, cx, cy, u, jit, out) {
          var b = (f * P.n + atom) * 3, X = P.xyz[b] / 100 - P.mid[0] + off[i * 3] * jit, Y = P.xyz[b + 1] / 100 - P.mid[1] + off[i * 3 + 1] * jit, Z = P.xyz[b + 2] / 100 - P.mid[2] + off[i * 3 + 2] * jit;
          var x = X * cs - Z * sn, z = X * sn + Z * cs, y = Y * ct - z * sT; z = Y * sT + z * ct;
          out[0] = cx + x * u; out[1] = cy + y * u; return z;
        }
        function shade(z, pocket, lit) { return pocket && lit ? 4 : z > 9 ? 1 : z > -9 ? 2 : 3; }
        var slotNow = [0, 1, 2, 3, 4, 5, 6, 7, 8];
        return function (c, k, T, dt) {
          ang += dt * (k === 1 || k === 3 || k === 4 ? .45 : .28); cs = Math.cos(ang); sn = Math.sin(ang);
          var grid = k === 1 || k === 3 || k === 4, corrected = k === 4 && T % 8 > 3.2;
          if (grid) for (var f = 0; f < 9; f++) slotNow[f] = k === 1 ? f : corrected ? reranked.indexOf(f) : bySize.indexOf(f);
          var chaos = k === 2 ? 1 - ease((T % 7 - 1.1) / 2.6) : 0;
          dots(c, function (i, out) {
            if (grid) {
              var g = i % 9, atom = (Math.floor(i / 9) * 13 + g) % P.n, p = cell(slotNow[g]);
              proj(g % P.f, atom, i, p[0], p[1], 3.5, 1.1, out);
              out[2] = k === 1 ? 2 + (i % 4 === 0 ? 1 : 0) : P.pocket[atom] ? 4 : 1;
            } else {
              var at = i % P.n, f0 = k === 5 ? 6 % P.f : 0, bad = chaos > .08 && at % 6 === 0;
              var z2 = proj(f0, at, i, 500, 460, k === 5 ? 10.8 : 10, bad ? 1 + chaos * 5.5 : 1, out);
              out[2] = bad ? 6 : k === 5 ? shade(z2, P.pocket[at], true) : k === 0 && P.pocket[at] ? 5 : shade(z2, false);
            }
          }, T, dt);
          if (grid && k !== 1) for (var j = 0; j < 9; j++) {
            var p = cell(slotNow[j]), wd = 40 + 110 * (spread[j % P.f] - lo) / (hi - lo || 1), grow = ease((T - .6 - j * .07) / .8);
            if (k === 3) { c.fillStyle = 'rgba(255,255,255,.13)'; c.fillRect(p[0] - 75, p[1] + 105, 150, 5); c.fillStyle = '#ffaa46'; c.fillRect(p[0] - 75, p[1] + 105, wd * grow, 5); }
            else label(c, String(slotNow[j] + 1), p[0] - 112, p[1] - 78, slotNow[j] < 2 && corrected ? '#ffd79a' : 'rgba(255,255,255,.6)', 24);
            if (k === 4 && corrected && slotNow[j] < 2) { c.strokeStyle = 'rgba(255,200,120,' + (.6 + .35 * Math.sin(T * 5)).toFixed(2) + ')'; c.lineWidth = 2.5; c.beginPath(); c.arc(p[0], p[1], 108, 0, 7); c.stroke(); }
          }
          if (k === 3) label(c, 'bar under each shape: how widely its pocket is spread', 500, 828, 'rgba(255,255,255,.55)', 19);
          if (k === 4) label(c, corrected ? 'order after subtracting the decoy score (illustration)' : 'order by pocket size, which raw scores tend to follow', 500, 828, corrected ? '#ffd79a' : 'rgba(255,255,255,.65)', 20);
          if (k === 5) {
            var go = ease((T % 8 - .5) / 3), gl = [[0, 0], [22, 8], [40, -6], [60, 5], [74, -9], [64, 24], [-8, -19], [-14, 13], [23, 30], [-27, -15]], spin = ang * 4 * (1 - go);
            var gx = 130 + 350 * go, gy = 150 + 295 * go, gc = Math.cos(spin), gs = Math.sin(spin);
            c.globalCompositeOperation = 'lighter';
            for (var t = 1; t < 18; t++) { var b = Math.max(0, go - t * .03); c.fillStyle = 'rgba(255,205,150,' + (.4 * (1 - t / 18) * (go < .98 ? 1 : 0)).toFixed(2) + ')'; c.fillRect(130 + 350 * b, 150 + 295 * b, 4, 4); }
            gl.forEach(function (a) {
              var x = gx + (a[0] - 25) * gc * 1.1 - a[1] * gs * 1.1, y = gy + (a[0] - 25) * gs * 1.1 + a[1] * gc * 1.1;
              c.fillStyle = 'rgba(255,180,100,.4)'; c.beginPath(); c.arc(x, y, 13, 0, 7); c.fill();
              c.fillStyle = '#fff4e4'; c.beginPath(); c.arc(x, y, 5.5, 0, 7); c.fill();
            });
            c.globalCompositeOperation = 'source-over';
          }
          if (k === 0) return ['GluR2, one rigid structure', '1', 'shape, with the pocket not showing'];
          if (k === 1) return ['Nine of the sampled shapes of GluR2', '40', 'shapes sampled for every target'];
          if (k === 2) return ['Side chains rebuilt, then relaxed', (10.5 + 88 * (1 - chaos)).toFixed(1) + '%', 'clash-free'];
          if (k === 3) return ['The pocket located on every shape', '15', 'targets with hidden pockets'];
          if (k === 4) return ['Correlation of the score with pocket volume', corrected ? '−0.065' : '+0.380', corrected ? 'with decoys subtracted' : 'raw Vina scores'];
          return ['The chosen shape is docked', '0.695', 'AUROC, against 0.685 for raw Vina'];
        };
      });
    },
    set: function (v, k) { v._k = k; }
  };

  // ==================== Oil Palm: one point cloud, six camera moves ====================
  VIS.msPalm = {
    h: function () { return stage('Animated point cloud of an oil palm block that is flown over, mapped, counted, screened and routed'); },
    init: function (v) {
      run(v, function () {
        var F = H.plantation(9, 8), r = rng(53), i, N = F.pts.length, noise = new Float32Array(N);
        for (i = 0; i < N; i++) noise[i] = r();
        var focus = F.palms[F.sick[2]];
        var cam = { yaw: .45, pitch: .8, u: 76, x: 0, z: 0 };
        var views = [{ yaw: .45, pitch: .78, u: 76 }, { yaw: 0, pitch: 1.5, u: 86 }, { yaw: .16, pitch: 1.18, u: 84 }, { yaw: 0, pitch: .7, u: 200, x: focus.x, z: focus.z }, { yaw: -.35, pitch: 1.02, u: 80 }, { yaw: .1, pitch: 1.22, u: 84 }];
        var bins = []; for (i = 0; i < 12; i++) bins.push([]);
        var cs, sn, ct, sT;
        function proj(x, y, z) {
          x -= cam.x; z -= cam.z;
          var X = x * cs - z * sn, Z = x * sn + z * cs, Y = y * ct + Z * sT, D = Z * ct - y * sT, f = 22 / Math.max(4, 22 + D);
          return [500 + X * cam.u * f, 480 - (Y - (cam.u > 200 ? .45 : 0)) * cam.u * f];
        }
        var near = F.palms.map(function (p) { return !p.bad && F.sick.some(function (s) { return Math.hypot(F.palms[s].x - p.x, F.palms[s].z - p.z) < 1.05; }); });
        var reach = F.palms.map(function (p) { return Math.min.apply(null, F.sick.map(function (s) { return Math.hypot(F.palms[s].x - p.x, F.palms[s].z - p.z); })); });
        return function (c, k, T, dt) {
          var V = views[k], a = 1 - Math.exp(-dt * 2.4);
          cam.yaw += (V.yaw + (k === 3 ? Math.sin(T * .5) * .5 : Math.sin(T * .23) * .07) - cam.yaw) * a; cam.pitch += (V.pitch - cam.pitch) * a; cam.u += (V.u - cam.u) * a;
          cam.x += ((V.x || 0) - cam.x) * a; cam.z += ((V.z || 0) - cam.z) * a;
          cs = Math.cos(cam.yaw); sn = Math.sin(cam.yaw); ct = Math.cos(cam.pitch); sT = Math.sin(cam.pitch);
          // lawnmower flight for the first step: four strips, flown there and back
          var strips = 4, prog = k === 0 ? clamp((T % 10 - .3) / 7.2) * strips : strips, cur = Math.min(strips - 1, Math.floor(prog)), along = prog - cur, dirX = cur % 2 ? -1 : 1;
          var droneX = dirX * (-F.halfX + 2 * F.halfX * along), droneZ = -F.halfZ + (cur + .5) * (2 * F.halfZ / strips);
          for (i = 0; i < N; i++) {
            var p = F.pts[i], id = p[3], x = p[0], y = p[1], z = p[2], pm = id >= 0 ? F.palms[id] : null, tone = 0, level;
            if (pm && p[4]) { var d = Math.hypot(x - pm.x, z - pm.z), w = Math.sin(T * 1.9 + pm.ph + d * 4 + x) * d * .07; x += w * .4; y += w; }
            level = p[4] === 3 ? 0 : p[4] === 4 ? 1 : p[4] === 2 ? 4 : 3;
            if (k === 0) {
              var strip = Math.min(strips - 1, Math.max(0, Math.floor((p[2] + F.halfZ) / (2 * F.halfZ) * strips)));
              var done = strip < cur || (strip === cur && (cur % 2 ? -p[0] : p[0]) < -F.halfX + 2 * F.halfX * along);
              if (!done) { if (noise[i] > .3) continue; y += .5 + noise[i] * 5; level = 0; }
            } else if (k === 1) { level = p[4] === 4 ? 5 : p[4] === 3 ? 1 : 2; if (p[4] === 4) tone = 1; }
            else if (k === 2) { level = p[4] === 3 ? 0 : p[4] === 4 ? 1 : 2; }
            else if (k === 3) { if (pm !== focus) level = Math.min(level, 1); else if (pm.bad) { tone = noise[i] > .22 ? 1 : 0; level = p[4] === 2 ? 5 : 4; } }
            else if (pm) { if (pm.bad) { tone = 1; level = 5; } else { level = 2; if (k === 4 && near[id] && T > reach[id] * 1.1) tone = 1; } }
            var q = proj(x, y, z); bins[tone * 6 + level].push(q[0], q[1]);
          }
          var size = k === 3 ? 3.6 : 2.5;
          c.globalCompositeOperation = 'lighter';
          ['rgba(96,128,72,.38)', 'rgba(170,150,100,.42)', 'rgba(70,128,62,.52)', 'rgba(112,170,78,.7)', 'rgba(150,222,92,.88)', 'rgba(228,255,190,.95)', 'rgba(140,110,40,.5)', 'rgba(170,130,50,.55)', 'rgba(214,150,40,.7)', 'rgba(240,178,52,.82)', 'rgba(255,200,70,.95)', 'rgba(255,226,140,1)'].forEach(function (col, n) {
            var L = bins[n]; if (!L.length) return; c.fillStyle = col; for (var j = 0; j < L.length; j += 2) c.fillRect(L[j], L[j + 1], size, size); L.length = 0;
          });
          c.globalCompositeOperation = 'source-over';
          function path(pts, col, w, dash) { c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash || []); c.beginPath(); pts.forEach(function (p, n) { n ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.stroke(); c.setLineDash([]); }
          function ringAt(x, z, y, rad, col, w, dash) { var pts = []; for (var n = 0; n <= 36; n++) pts.push(proj(x + Math.cos(n / 36 * 6.283) * rad, y, z + Math.sin(n / 36 * 6.283) * rad)); path(pts, col, w, dash); }
          var hx = F.halfX, hz = F.halfZ, count = 0;
          if (k === 0 && T % 10 < 7.6) {
            var top = proj(droneX, 2, droneZ), a1 = proj(droneX, 0, droneZ - hz / strips), a2 = proj(droneX, 0, droneZ + hz / strips);
            c.fillStyle = 'rgba(210,255,180,.14)'; c.beginPath(); c.moveTo(top[0], top[1]); c.lineTo(a1[0], a1[1]); c.lineTo(a2[0], a2[1]); c.fill();
            [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (d) { c.strokeStyle = '#eefbe4'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(top[0], top[1]); c.lineTo(top[0] + d[0] * 20, top[1] + d[1] * 11); c.stroke(); c.beginPath(); c.ellipse(top[0] + d[0] * 20, top[1] + d[1] * 11, 12 * Math.abs(Math.cos(T * 22 + d[0] + d[1])) + 3, 3, 0, 0, 7); c.stroke(); });
            c.fillStyle = '#fff'; c.beginPath(); c.arc(top[0], top[1], 6, 0, 7); c.fill();
          }
          if (k === 1) {
            var g = ease((T - .3) / 1.6);
            path([proj(-hx, 0, -hz), proj(-hx + 2 * hx * g, 0, -hz)], '#f0e4c8', 3); path([proj(hx, 0, hz), proj(hx - 2 * hx * g, 0, hz)], '#f0e4c8', 3);
            path([proj(-hx, 0, 0), proj(-hx + 2 * hx * g, 0, 0)], '#ffdca0', 5);
            path([proj(-hx - .16, 0, -hz), proj(-hx - .16, 0, -hz + 2 * hz * g)], '#6fc9ff', 5, [14, 9]); path([proj(hx + .16, 0, hz), proj(hx + .16, 0, hz - 2 * hz * g)], '#6fc9ff', 5, [14, 9]);
            var rd = proj(0, 0, 0); label(c, 'road', rd[0], rd[1] - 16, '#ffdca0', 22); var di = proj(hx + .16, 0, -hz); label(c, 'ditch', di[0], di[1] - 22, '#9bdcff', 22); var bl = proj(-hx, 0, -hz); label(c, 'block border', bl[0] + 80, bl[1] - 22, '#f0e4c8', 22);
          }
          if (k === 2) {
            count = Math.min(F.palms.length, Math.floor(T * 24));
            for (var n = 0; n < count; n++) { var m = F.palms[n], q2 = proj(m.x, m.h + .12, m.z); c.fillStyle = '#fff'; c.beginPath(); c.arc(q2[0], q2[1], 3.6, 0, 7); c.fill(); if (n % 7 === 2) label(c, 'A-' + (n + 1), q2[0], q2[1] - 15, 'rgba(255,255,255,.9)', 17); }
            var ex = -1 + .5 - .25, ez = (3 - 3.5) * .9; ringAt(ex, ez, 0, .3, '#ffd45e', 2.5, [6, 5]); var e = proj(ex, 0, ez); label(c, 'empty point', e[0], e[1] + 44, '#ffd45e', 20);
          }
          if (k === 3) { ringAt(focus.x, focus.z, focus.h, .72, 'rgba(255,212,94,.95)', 2.5, [10, 8]); label(c, 'yellow, short and drooping fronds', 500, 810, '#ffd45e', 24); }
          if (k === 4) F.sick.forEach(function (s, n) { var m = F.palms[s], ph = (T * .55 + n * .2) % 1; ringAt(m.x, m.z, .05, .15 + ph * 1.2, 'rgba(255,190,70,' + (.85 * (1 - ph)).toFixed(2) + ')', 2.5); });
          if (k === 5) {
            var way = F.sick.map(function (s) { var m = F.palms[s]; return proj(m.x, m.h + .18, m.z); }), walk = ease((T - .5) / 3.6) * (way.length - 1), draw = [way[0]];
            for (var w2 = 1; w2 < way.length; w2++) { var f = clamp(walk - w2 + 1); if (f <= 0) break; draw.push([way[w2 - 1][0] + (way[w2][0] - way[w2 - 1][0]) * f, way[w2 - 1][1] + (way[w2][1] - way[w2 - 1][1]) * f]); }
            c.lineDashOffset = -T * 28; path(draw, '#fff3c4', 4, [12, 10]); c.lineDashOffset = 0;
            way.forEach(function (q3, n) { if (walk < n - .1) return; c.fillStyle = '#ffd45e'; c.beginPath(); c.arc(q3[0], q3[1], 15, 0, 7); c.fill(); label(c, String(n + 1), q3[0], q3[1] + 1, '#231800', 18); });
          }
          return [['One flight over the block', '', ''], ['The situation map', '', ''], ['Every planting position gets an ID', k === 2 ? String(count) : '', k === 2 ? 'trees counted in this drawing' : ''], ['The crown of one tree', '60–70%', 'of the infection has happened by this stage'], ['Neighbouring trees are at risk', '', ''], ['The list a field worker carries', k === 5 ? String(F.sick.length) : '', k === 5 ? 'trees to check, in walking order' : '']][k];
        };
      });
    },
    set: function (v, k) { v._k = k; }
  };

  // ==================== riders beside the big numbers ====================
  var RIDERS = {
    clash: function () {
      var r = rng(61), A = [], i; for (i = 0; i < 260; i++) { var a = r() * 6.283, d = Math.sqrt(r()); A.push([Math.cos(a) * d, Math.sin(a) * d]); }
      return function (c, W, Hh, t, col) {
        var R = Math.min(W * .09, Hh * .15), cx = W * .74, cy = Hh * .47, u = (t % 5) / 5, push = ease((u - .35) / .35) * (1 - ease((u - .88) / .12)), gap = R * (.75 + 1.45 * push), shake = (1 - push) * 2.5;
        [-1, 1].forEach(function (side) { c.fillStyle = col; A.forEach(function (p, n) { c.fillRect(cx + side * gap / 2 + p[0] * R + Math.sin(t * 40 + n) * shake, cy + p[1] * R + Math.cos(t * 37 + n) * shake, 3, 3); }); });
        if (push < .4) { c.strokeStyle = col; c.lineWidth = 2; for (var k = 0; k < 8; k++) { var an = k / 8 * 6.283 + t, r0 = R * .18, r1 = R * (.3 + .12 * Math.sin(t * 14 + k)); c.beginPath(); c.moveTo(cx + Math.cos(an) * r0, cy - R * 1.35 + Math.sin(an) * r0); c.lineTo(cx + Math.cos(an) * r1, cy - R * 1.35 + Math.sin(an) * r1); c.stroke(); } }
        c.fillStyle = col; c.font = '16px ' + MONO; c.textAlign = 'center'; c.fillText(push > .6 ? 'relaxed' : 'two atoms in the same space', cx, cy + R * 1.6);
      };
    },
    tile: function () {
      var r = rng(67), A = [], i; for (i = 0; i < 75; i++) A.push({ c: [(r() - .5) * .17, (r() - .5) * .17], s: [(r() - .5) * .88, (r() - .5) * .88], mid: i < 70 });
      return function (c, W, Hh, t, col) {
        var S = Math.min(W * .23, Hh * .42), cx = W * .74, cy = Hh * .46, u = (t % 7) / 7, m = ease((u - .4) / .2) * (1 - ease((u - .9) / .1));
        c.strokeStyle = col; c.lineWidth = 2; c.strokeRect(cx - S / 2, cy - S / 2, S, S);
        c.setLineDash([4, 6]); c.strokeRect(cx - S * .13, cy - S * .13, S * .26, S * .26); c.setLineDash([]);
        c.fillStyle = col; A.forEach(function (p, n) { var from = p.mid ? p.c : p.s, k = ease(clamp((m - n / 300) * 1.4)); c.beginPath(); c.arc(cx + (from[0] + (p.s[0] - from[0]) * k) * S + Math.sin(t * 2 + n) * 1.4, cy + (from[1] + (p.s[1] - from[1]) * k) * S + Math.cos(t * 2 + n) * 1.4, 4, 0, 7); c.fill(); });
        c.font = '16px ' + MONO; c.textAlign = 'center'; c.fillText(m > .5 ? 'after cutting the tiles at random centres' : 'where the sick tree sits in each image', cx, cy + S / 2 + 28);
      };
    },
    lost: function () {
      return function (c, W, Hh, t, col) {
        var cols = 10, rowsN = 4, gap = Math.min(W * .027, 40), cx = W * .74, cy = Hh * .45, n = 0;
        c.fillStyle = col;
        for (var j = 0; j < rowsN; j++) for (var i = 0; i < cols; i++, n++) {
          var lost = (n * 7) % 40 >= 9, u = ((t * .22 + (n * 13 % 40) / 40) % 1), f = lost ? ease((u - .35) / .65) : 0;
          var x = cx + (i - 4.5) * gap + Math.sin(n + t) * f * 40, y = cy + (j - 1.5) * gap + f * f * Hh * .34;
          c.globalAlpha = 1 - f; c.beginPath(); c.arc(x, y, gap * .24, 0, 7); c.fill();
        }
        c.globalAlpha = 1; c.font = '16px ' + MONO; c.textAlign = 'center'; c.fillText('each dot is one business', cx, cy - gap * 2.6);
      };
    }
  };
  var k0 = BLK.kin;
  BLK.kin = function (b) {
    var h = k0.apply(this, arguments); if (!b.mp) return h;
    return h.replace('<div class="kin-s g">', '<div class="kin-s g"><canvas class="kin-cv" data-mp="' + b.mp + '" aria-hidden="true"></canvas>');
  };
  var s0 = SCR.kin;
  SCR.kin = function (el, r, vh) {
    var cv = el.querySelector('.kin-cv[data-mp]');
    if (cv && !cv._on) {
      cv._on = 1;
      var paint = RIDERS[cv.dataset.mp](), T = 0, col = getComputedStyle(el).color;
      loop(el, function (now, dt) {
        var b = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2); if (!b.width || b.width < 860) return;
        if (cv.width !== Math.round(b.width * d)) { cv.width = Math.round(b.width * d); cv.height = Math.round(b.height * d); }
        var c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, b.width, b.height);
        T += dt; paint(c, b.width, b.height, still ? 3.2 : T, col);
      });
    }
    s0.apply(this, arguments);
  };
};
