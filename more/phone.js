// Chat to Core: a phone you can play with. Type a note, record a voice note or attach a transfer receipt and the ledger fills in.
// Every name and amount is sample data and the replies use the prototype's wording.
window.MorePhone = function (api) {
  var BLK = api.BLK, SCR = api.SCR, esc = api.esc;
  var A = 'var(--hx,#ffb547)';

  var css = document.createElement('style');
  css.textContent =
    '.cp{display:grid;grid-template-columns:minmax(0,350px) minmax(0,1fr);gap:clamp(28px,5vw,88px);align-items:center;justify-content:center}' +
    '.cp-ph{width:100%;max-width:350px;aspect-ratio:9/18.4;margin:0 auto;border-radius:44px;background:#0b0905;padding:11px;box-shadow:0 0 0 2px #2c2412,0 30px 80px rgba(0,0,0,.6),0 0 90px rgba(255,181,71,.07)}' +
    '.cp-sc{height:100%;border-radius:34px;overflow:hidden;background:radial-gradient(120% 70% at 50% 0,#1f160a 0,#120d06 60%,#0d0a05 100%);display:flex;flex-direction:column;position:relative;color:#f4e6cc}' +
    '.cp-sc:before{content:"";position:absolute;left:50%;top:9px;width:74px;height:20px;margin-left:-37px;border-radius:12px;background:#000;z-index:3}' +
    '.cp-hd{padding:40px 14px 10px;background:rgba(255,181,71,.08);border-bottom:1px solid rgba(255,181,71,.14);display:flex;align-items:center;gap:10px;flex:none}' +
    '.cp-av{width:34px;height:34px;border-radius:50%;background:' + A + ';display:grid;place-items:center;flex:none}.cp-av svg{width:18px;height:18px;fill:none;stroke:#1b1100;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
    '.cp-hd b{display:block;font-size:14.5px;font-weight:600;line-height:1.2}.cp-hd span{font-size:11.5px;color:rgba(244,230,204,.55)}' +
    '.cp-chat{flex:1;min-height:0;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;gap:7px;padding:12px 10px 8px;font-size:13px;line-height:1.4}' +
    '.cp-b{max-width:86%;padding:7px 10px 6px;border-radius:10px;white-space:pre-line;opacity:0;transform:translateY(12px);transition:opacity .35s ease,transform .45s cubic-bezier(.2,.8,.2,1);flex:none}' +
    '.cp-b.on{opacity:1;transform:none}.cp-b.me{align-self:flex-end;background:' + A + ';color:#1b1100;border-top-right-radius:2px}.cp-b.bot{align-self:flex-start;background:#261b0c;border:1px solid rgba(255,181,71,.16);border-top-left-radius:2px}' +
    '.cp-b em{display:block;font-style:normal;font-size:10px;opacity:.55;text-align:right;margin-top:2px}' +
    '.cp-vo{display:flex;align-items:center;gap:8px;min-width:190px}.cp-vo i{width:0;height:0;border-left:10px solid #1b1100;border-top:7px solid transparent;border-bottom:7px solid transparent;opacity:.75}' +
    '.cp-wv{display:flex;align-items:center;gap:2px;height:26px;flex:1}.cp-wv s{width:2.5px;border-radius:2px;background:rgba(27,17,0,.35);transition:background .12s}.cp-wv s.pl{background:#1b1100}' +
    '.cp-rc{width:190px;border-radius:7px;background:#fbf1dc;color:#2a1d0a;padding:11px 12px;display:grid;gap:3px;text-align:center}.cp-rc small{display:flex;justify-content:space-between;font-size:9.5px;color:#7b6338}.cp-rc small b{color:#9a5a00}' +
    '.cp-ok{width:26px;height:26px;border-radius:50%;background:#e8a33a;margin:5px auto 2px;position:relative}.cp-ok:after{content:"";position:absolute;left:9px;top:5px;width:6px;height:11px;border:solid #fff7e6;border-width:0 2.4px 2.4px 0;transform:rotate(40deg)}' +
    '.cp-rc strong{font-size:10.5px}.cp-rc big{font-size:19px;font-weight:700;letter-spacing:-.01em}' +
    '.cp-rc dl{margin:4px 0 0;display:grid;gap:2px;font-size:9.5px;text-align:left}.cp-rc dl div{display:flex;justify-content:space-between;gap:6px}.cp-rc dt{color:#8a7648}.cp-rc dd{margin:0;font-weight:600}' +
    '.cp-ty{display:flex;gap:4px;padding:9px 11px}.cp-ty u{width:6px;height:6px;border-radius:50%;background:' + A + ';animation:cpdot 1s infinite}.cp-ty u:nth-child(2){animation-delay:.15s}.cp-ty u:nth-child(3){animation-delay:.3s}@keyframes cpdot{50%{transform:translateY(-4px);opacity:.5}}' +
    '.cp-q{display:flex;gap:6px;margin-top:7px}.cp-q button{font:inherit;font-size:12px;padding:5px 11px;border-radius:999px;border:1px solid rgba(255,181,71,.5);background:transparent;color:inherit;cursor:pointer}.cp-q button:hover{background:' + A + ';color:#1b1100}' +
    '.cp-sg{flex:none;display:flex;gap:6px;padding:0 10px 7px;overflow-x:auto;scrollbar-width:none}.cp-sg::-webkit-scrollbar{display:none}.cp-sg button{font:inherit;font-size:11px;white-space:nowrap;padding:5px 10px;border-radius:999px;border:1px solid rgba(255,181,71,.35);background:rgba(255,181,71,.07);color:rgba(244,230,204,.85);cursor:pointer;transition:background .2s}.cp-sg button:hover{background:rgba(255,181,71,.25)}' +
    '.cp-in{flex:none;margin:0 8px 10px;display:flex;gap:6px;align-items:center}' +
    '.cp-fi{flex:1;min-width:0;display:flex;align-items:center;gap:6px;background:#261b0c;border:1px solid rgba(255,181,71,.18);border-radius:20px;padding:0 6px 0 12px;height:38px}' +
    '.cp-fi input{flex:1;min-width:0;background:none;border:0;outline:0;color:#f4e6cc;font:inherit;font-size:13px}.cp-fi input::placeholder{color:rgba(244,230,204,.4)}' +
    '.cp-ic{width:34px;height:34px;border-radius:50%;border:0;background:transparent;color:rgba(244,230,204,.7);display:grid;place-items:center;cursor:pointer;flex:none;transition:background .2s,color .2s}.cp-ic:hover{background:rgba(255,181,71,.18);color:#fff}' +
    '.cp-ic svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}' +
    '.cp-go{width:38px;height:38px;border-radius:50%;border:0;background:' + A + ';color:#1b1100;display:grid;place-items:center;cursor:pointer;flex:none}.cp-go svg{width:18px;height:18px;fill:none;stroke:#1b1100;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}' +
    '.cp-rec{display:none;flex:1;align-items:center;gap:9px;height:38px;border-radius:20px;background:#261b0c;padding:0 14px;font-size:12.5px;color:#f4e6cc}.cp-rec i{width:9px;height:9px;border-radius:50%;background:' + A + ';animation:cprec .9s infinite}@keyframes cprec{50%{opacity:.25}}' +
    '.cp-in.rc .cp-fi{display:none}.cp-in.rc .cp-rec{display:flex}.cp-in.rc .cp-ic.att{display:none}' +
    '.cp-big{display:grid;gap:4px;margin-bottom:18px}.cp-big span{font-size:14px;color:rgb(var(--on,255 255 255)/.7)}.cp-big b{font-family:var(--serif);font-weight:300;font-size:clamp(44px,5.6vw,84px);line-height:1;color:' + A + ';font-variant-numeric:tabular-nums}' +
    '.cp-rows{border-top:2px solid rgb(var(--on,255 255 255)/.8);min-height:calc(6 * 50px)}' +
    '.cp-r{display:grid;grid-template-columns:22px minmax(0,1fr) auto;column-gap:12px;align-items:center;padding:11px 0;border-bottom:1px solid var(--border);font-size:16px;opacity:0;transform:translateY(-10px);transition:opacity .5s ease,transform .6s cubic-bezier(.2,.8,.2,1)}.cp-r.on{opacity:1;transform:none}' +
    '.cp-r svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;opacity:.8}.cp-r small{display:block;font-size:12.5px;color:rgb(var(--on,255 255 255)/.62)}' +
    '.cp-r b{font-weight:600;font-variant-numeric:tabular-nums}.cp-r b.in{color:#ffd596}.cp-r b.out{color:#ff9a78}' +
    '.cp-tot{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px 30px;padding:14px 0 0;font-size:15px;color:rgb(var(--on,255 255 255)/.72)}.cp-tot b{margin-left:7px;color:rgb(var(--on,255 255 255));font-size:17px;font-variant-numeric:tabular-nums}' +
    '.cp-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:14px;margin-top:20px}.cp-ctl button{font:inherit;font-size:15px;padding:9px 18px 10px;border-radius:999px;border:1px solid rgb(var(--on,255 255 255)/.35);background:transparent;color:inherit;cursor:pointer;transition:background .25s,color .25s}' +
    '.cp-ctl button:hover{background:' + A + ';border-color:' + A + ';color:#1b1100}.cp-ctl span{font-size:14.5px;color:rgb(var(--on,255 255 255)/.6)}' +
    '.cp-how{margin:14px 0 0;font-size:15.5px;line-height:1.5;color:rgb(var(--on,255 255 255)/.78);max-width:46ch;min-height:3em}' +
    '@media (max-width:860px){.cp{grid-template-columns:1fr}.cp-rows{min-height:0}}';
  document.head.appendChild(css);

  var ICON = {
    text: 'M8 9h8M8 13h6M18 4a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-5l-5 3v-3h-2a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3z',
    voice: 'M9 5a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM5 10a7 7 0 0 0 14 0M8 21h8M12 17v4',
    receipt: 'M5 21v-16a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-3-2-2 2-2-2-2 2-2-2-3 2M9 8h6M9 12h6M9 16h4'
  };
  var HOW = {
    text: 'Llama 3.1 8B on Groq reads the amount, whether it is income or an expense, and the category.',
    voice: 'Whisper large v3 turbo transcribes the Indonesian audio, and the transcript then goes through the same step as a typed note.',
    receipt: 'Llama 4 Scout reads the amount, sender and status, and only a successful transfer is recorded as income.'
  };
  function rp(n) { return 'Rp' + Math.round(Math.abs(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function rpSp(n) { return 'Rp ' + rp(n).slice(2); }

  // a small reader that mimics what the prototype does with a note: amount, direction, category and a clean description
  function amountOf(s) {
    s = s.toLowerCase().replace(/rp\.?\s*/g, '');
    var m = s.match(/(\d+(?:[.,]\d+)?)\s*(juta|jt|ribu|rb|k)\b/);
    if (m) return Math.round(parseFloat(m[1].replace(',', '.')) * (m[2] === 'juta' || m[2] === 'jt' ? 1e6 : 1e3));
    m = s.replace(/\./g, '').match(/\d{4,}/); return m ? parseInt(m[0], 10) : 0;
  }
  var OUT = /\b(beli|bayar|habis|keluar|ongkos|token|listrik|gas|sewa|gaji|belanja|stok|kulak|restock|modal|pulsa|plastik|es batu)\b/, IN = /\b(jual|laku|terima|dapat|masuk|tunai|transfer|lunas|pesanan|bayaran|pemasukan)\b/;
  function direction(s) {
    s = s.toLowerCase();
    if (/\b(pengeluaran|keluar)\b/.test(s)) return -1; if (/\bpemasukan\b/.test(s)) return 1;
    var o = OUT.test(s), i = IN.test(s); if (o && !i) return -1; if (i && !o) return 1;
    if (o && i) return /^\s*(beli|bayar|habis)/.test(s) ? -1 : 1; return 0;
  }
  function categoryOf(s, dir) {
    s = s.toLowerCase();
    if (dir > 0) return 'Penjualan';
    if (/stok|kulak|distributor|restock/.test(s)) return 'Stok';
    if (/listrik|token|gas|air|sewa|wifi|pulsa/.test(s)) return 'Operasional';
    if (/es batu|plastik|kemasan|tepung|minyak|bumbu|bahan/.test(s)) return 'Bahan';
    return 'Lainnya';
  }
  function describe(s) {
    var t = s.replace(/(rp\.?\s*)?\d+(?:[.,]\d+)?\s*(juta|jt|ribu|rb|k)\b/ig, '').replace(/rp\.?\s*[\d.]+/ig, '').replace(/^\s*(tadi|barusan)\s+/i, '').replace(/^\s*(beli|bayar|jual|terima)\s+/i, '').replace(/\bsama\b/g, 'dan').replace(/\s+/g, ' ').replace(/[\s,]+$/, '').trim();
    return t ? t.charAt(0).toUpperCase() + t.slice(1) : 'Catatan';
  }

  var SAMPLE = {
    voice: [['beli es batu sama plastik 18 ribu', '0:06'], ['bayar token listrik freezer 100 ribu', '0:05'], ['tadi laku dimsum 2 pak, 50 ribu tunai', '0:07'], ['beli gas 3 tabung 66 ribu', '0:04']],
    receipt: [{ amount: 110000, from: 'Rina W.', day: '20 Okt 2026, 09.30', ref: '2026102009301184', what: 'Transfer Bu Rina, sosis dan nugget' },
      { amount: 150000, from: 'Dodi P.', day: '21 Okt 2026, 15.48', ref: '2026102115481127', what: 'Pesanan risol frozen, Pak Dodi' },
      { amount: 85000, from: 'Sari A.', day: '22 Okt 2026, 11.05', ref: '2026102211050932', what: 'Dimsum dan nugget, Kak Sari' },
      { amount: 210000, from: 'Arisan RT 05', day: '23 Okt 2026, 19.40', ref: '2026102319400771', what: 'Pesanan arisan, transfer' }],
    chips: ['jual nugget 2 bungkus 55rb', 'beli es batu 18rb', 'dimsum 3 pak 75rb tunai', 'gojek ke pasar 25rb']
  };

  BLK.ctcPhone = function (b) {
    var wave = ''; for (var i = 0; i < 26; i++) wave += '<s style="height:' + (5 + Math.round(18 * Math.abs(Math.sin(i * .9) * Math.sin(i * .37 + 1)))) + 'px"></s>';
    var svg = function (d) { return '<svg viewBox="0 0 24 24"><path d="' + d + '"/></svg>'; };
    return '<section class="blk" data-scr="ctcPhone">' + api.secHead(b) + '<div class="g"><div class="cp rv" data-wave=\'' + esc(wave) + '\'>' +
      '<div class="cp-ph"><div class="cp-sc"><div class="cp-hd"><div class="cp-av">' + svg(ICON.text) + '</div><div><b>Chat to Core</b><span>Akun bisnis</span></div></div>' +
      '<div class="cp-chat"></div>' +
      '<div class="cp-sg">' + SAMPLE.chips.map(function (c) { return '<button type="button">' + esc(c) + '</button>'; }).join('') + '</div>' +
      '<div class="cp-in"><button type="button" class="cp-ic att" aria-label="Attach a transfer receipt">' + svg('M21 12.5l-8.5 8.5a5.5 5.5 0 0 1-8-7.6l9-9a3.7 3.7 0 0 1 5.2 5.2l-9 9a1.8 1.8 0 0 1-2.6-2.6l8-8') + '</button>' +
      '<div class="cp-fi"><input type="text" placeholder="Ketik pesan" aria-label="Type a note for Chat to Core" autocomplete="off" maxlength="90"></div><div class="cp-rec"><i></i><span class="cp-rt">0:00</span></div>' +
      '<button type="button" class="cp-ic mic" aria-label="Record a voice note">' + svg(ICON.voice) + '</button><button type="button" class="cp-go" aria-label="Send">' + svg('M4 12l16-8-6 16-2.5-6.5z') + '</button></div></div></div>' +
      '<div class="cp-side"><div class="cp-big"><span>Penjualan hari ini</span><b>Rp0</b></div><div class="cp-rows"></div>' +
      '<div class="cp-tot"><span>Pemasukan<b class="ti">Rp0</b></span><span>Pengeluaran<b class="to">Rp0</b></span><span>Saldo<b class="ts">Rp0</b></span></div>' +
      '<div class="cp-ctl"><button type="button" class="again">Start over</button><span>Type a note, hold the mic or tap the clip</span></div>' +
      '<p class="cp-how">' + esc(b.how || '') + '</p></div></div></div></section>';
  };

  function start(root) {
    var el = root.querySelector('.cp'), chat = el.querySelector('.cp-chat'), rows = el.querySelector('.cp-rows'), big = el.querySelector('.cp-big b'), how = el.querySelector('.cp-how');
    var ti = el.querySelector('.ti'), to = el.querySelector('.to'), ts = el.querySelector('.ts'), wave = el.dataset.wave;
    var input = el.querySelector('.cp-fi input'), bar = el.querySelector('.cp-in'), mic = el.querySelector('.mic'), go = el.querySelector('.cp-go'), att = el.querySelector('.att'), rt = el.querySelector('.cp-rt');
    var income = 0, spent = 0, shown = [0, 0, 0, 0], manual = false, pending = null, vi = 0, ri = 0, minute = 5, gen = 0, chain = Promise.resolve(), recording = false, recTimer = 0;
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function wait(ms) { return new Promise(function (ok) { setTimeout(ok, still ? Math.min(ms, 60) : ms); }); }
    function alive() { return document.contains(el) && performance.now() - (root._seen || 0) < 500; }
    function clock() { minute += 3; return '14.' + (minute % 60 < 10 ? '0' : '') + (minute % 60); }
    function roll(node, i, v2) {
      var from = shown[i], t0 = performance.now(); shown[i] = v2;
      (function f(now) { var k = Math.min(1, (now - t0) / 650), e = 1 - Math.pow(1 - k, 3), v = from + (v2 - from) * e; node.textContent = (v < 0 ? '−' : '') + rp(v); if (k < 1) requestAnimationFrame(f); })(t0);
    }
    function bubble(cls, html) {
      var d = document.createElement('div'); d.className = 'cp-b ' + cls; d.innerHTML = html; chat.appendChild(d);
      while (chat.children.length > 8) chat.removeChild(chat.firstChild);
      requestAnimationFrame(function () { requestAnimationFrame(function () { d.classList.add('on'); }); }); return d;
    }
    function record(kind, amount, cat, what) {
      var out = amount < 0; if (out) spent -= amount; else income += amount;
      var r = document.createElement('div'); r.className = 'cp-r';
      r.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + ICON[kind] + '"/></svg><span>' + esc(what) + '<small>' + cat + '</small></span><b class="' + (out ? 'out' : 'in') + '">' + (out ? '−' : '+') + rp(amount) + '</b>';
      rows.insertBefore(r, rows.firstChild); requestAnimationFrame(function () { requestAnimationFrame(function () { r.classList.add('on'); }); });
      while (rows.children.length > 6) rows.removeChild(rows.lastChild);
      roll(big, 0, income); roll(ti, 1, income); roll(to, 2, spent); roll(ts, 3, income - spent);
    }
    function reset() {
      gen++; chat.innerHTML = ''; rows.innerHTML = ''; income = 0; spent = 0; pending = null; vi = 0; ri = 0; chain = Promise.resolve();
      roll(big, 0, 0); roll(ti, 1, 0); roll(to, 2, 0); roll(ts, 3, 0); how.textContent = '';
    }
    // the bot reads a note (typed, or the transcript of a voice note) and answers in the same chat
    async function think(kind, text, lead) {
      var my = gen, ty = bubble('bot cp-ty', '<u></u><u></u><u></u>'); await wait(900 + Math.random() * 400);
      if (ty.parentNode) ty.parentNode.removeChild(ty); if (my !== gen) return;
      how.textContent = HOW[kind];
      var amount = amountOf(text), dir = direction(text), pre = lead || '';
      if (pending && !amount) { amount = pending.amount; text = pending.text; }
      if (pending && dir === 0) dir = direction(text); pending = null;
      if (!amount) { bubble('bot', pre + 'Jumlahnya belum kelihatan. Bisa ditulis dengan angkanya, misalnya "55rb"?<em>' + clock() + '</em>'); return; }
      if (!dir) {
        pending = { amount: amount, text: text };
        var q = bubble('bot', pre + 'Ini pemasukan atau pengeluaran? (' + rpSp(amount) + ')<div class="cp-q"><button type="button" data-d="1">Pemasukan</button><button type="button" data-d="-1">Pengeluaran</button></div><em>' + clock() + '</em>');
        [].forEach.call(q.querySelectorAll('button'), function (x) { x.addEventListener('click', function () { manual = true; submit(x.textContent.toLowerCase()); input.focus({ preventScroll: true }); }); });
        return;
      }
      var cat = categoryOf(text, dir), what = describe(text);
      bubble('bot', pre + (dir < 0 ? 'Pengeluaran' : 'Pemasukan') + ' tercatat: ' + rpSp(amount) + ' untuk ' + cat + '\n' + esc(what) + '<em>' + clock() + '</em>');
      record(kind, dir * amount, cat, what);
    }
    function submit(text) {
      text = text.trim(); if (!text) return Promise.resolve();
      return chain = chain.then(async function () {
        var my = gen; bubble('me', esc(text) + '<em>' + clock() + '</em>'); await wait(350); if (my !== gen) return;
        await think('text', text);
      });
    }
    function sendVoice(sample) {
      return chain = chain.then(async function () {
        var my = gen, m = bubble('me', '<div class="cp-vo"><i></i><div class="cp-wv">' + wave + '</div></div><small style="font-size:10.5px;opacity:.6">' + sample[1] + '</small><em>' + clock() + '</em>');
        await wait(450); var bars = m.querySelectorAll('.cp-wv s'); for (var i = 0; i < bars.length; i++) { if (my !== gen) return; bars[i].classList.add('pl'); await wait(50); }
        await think('voice', sample[0], 'Transkripsi: "' + esc(sample[0]) + '"\n\n');
      });
    }
    function sendReceipt(s) {
      return chain = chain.then(async function () {
        var my = gen; bubble('me', '<div class="cp-rc"><small><b>m-Banking</b><span>Bukti transfer</span></small><div class="cp-ok"></div><strong>Transfer Berhasil</strong><big>' + rp(s.amount) + '</big><dl><div><dt>Penerima</dt><dd>Toko Frozen Food Sari</dd></div><div><dt>Pengirim</dt><dd>' + esc(s.from) + '</dd></div><div><dt>Tanggal</dt><dd>' + esc(s.day) + '</dd></div><div><dt>No. Ref</dt><dd>' + s.ref + '</dd></div></dl></div><em>' + clock() + '</em>');
        await wait(1000); if (my !== gen) return;
        var ty = bubble('bot cp-ty', '<u></u><u></u><u></u>'); await wait(1000); if (ty.parentNode) ty.parentNode.removeChild(ty); if (my !== gen) return;
        how.textContent = HOW.receipt;
        bubble('bot', 'Bukti pembayaran terverifikasi: ' + rpSp(s.amount) + '\n' + esc(s.what) + '<em>' + clock() + '</em>');
        record('receipt', s.amount, 'Penjualan', s.what);
      });
    }
    function stopRec(send) {
      if (!recording) return; recording = false; clearInterval(recTimer); bar.classList.remove('rc');
      if (send) sendVoice(SAMPLE.voice[vi++ % SAMPLE.voice.length]);
    }
    function touched() { manual = true; }
    go.addEventListener('click', function () { touched(); var v = input.value; input.value = ''; submit(v); input.focus({ preventScroll: true }); });
    input.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); go.click(); } });
    input.addEventListener('keyup', function (e) { e.stopPropagation(); }); input.addEventListener('focus', touched);
    mic.addEventListener('click', function () {
      touched();
      if (recording) { stopRec(true); return; }
      recording = true; bar.classList.add('rc'); var n = 0; rt.textContent = '0:00';
      recTimer = setInterval(function () { n++; rt.textContent = '0:0' + Math.min(9, Math.floor(n / 2)); if (n >= 5) stopRec(true); }, 450);
    });
    att.addEventListener('click', function () { touched(); sendReceipt(SAMPLE.receipt[ri++ % SAMPLE.receipt.length]); });
    [].forEach.call(el.querySelectorAll('.cp-sg button'), function (x) { x.addEventListener('click', function () { touched(); submit(x.textContent); input.focus({ preventScroll: true }); }); });
    el.querySelector('.again').addEventListener('click', function () { touched(); stopRec(false); reset(); });

    // until the visitor takes over, a day of sales plays by itself, with the notes typed into the box letter by letter
    (async function demo() {
      var plan = [['t', 'nugget ayam 2 bungkus, tunai 55rb'], ['v'], ['r'], ['t', 'dimsum 3 pak, tunai 75rb'], ['v'], ['r']], step = 0, round = gen;
      while (document.contains(el)) {
        if (manual || !alive()) { await wait(400); continue; }
        if (round !== gen) { round = gen; step = 0; }
        var s = plan[step % plan.length];
        if (step && step % plan.length === 0) { await wait(3000); if (manual) continue; reset(); round = gen; await wait(600); }
        if (s[0] === 't') { for (var i = 1; i <= s[1].length && !manual; i++) { input.value = s[1].slice(0, i); await wait(42); } if (manual) { input.value = ''; continue; } await wait(250); input.value = ''; await submit(s[1]); }
        else if (s[0] === 'v') { bar.classList.add('rc'); rt.textContent = '0:00'; await wait(1300); bar.classList.remove('rc'); if (manual) continue; await sendVoice(SAMPLE.voice[vi++ % SAMPLE.voice.length]); }
        else { await sendReceipt(SAMPLE.receipt[ri++ % SAMPLE.receipt.length]); }
        step++; await wait(1700);
      }
    })();
  }
  SCR.ctcPhone = function (el) { el._seen = performance.now(); if (!el._on) { el._on = 1; start(el); } };
};
