'use strict';
/* ==========================================================================
   MOON CORE ／ 部屋の絵を軽くする（room-bake.js）
   --------------------------------------------------------------------------
   today.js が作る部屋の絵（SVG）は、部品が1万個をこえる国もある。そのまま置くと、
   湯気や列車が少し動くだけで、ブラウザが部屋全体を毎回塗り直してしまう。
   そこで、動かない部分を画像に固めて、動く物・文字・時計だけを SVG のまま重ねる。

   ・重なりの順番は元の絵のまま（動く物の前と後ろで画像を分ける）
   ・夜の暗さ・明かり・紙の粒は、画像に固めるときに先に混ぜておく
     （動く物と文字は、その場所の明るさに合わせて色のほうを変える）
   ・固められない環境では null を返す。そのときは today.js が元の絵をそのまま出す
   ========================================================================== */
const RoomBake = (() => {
  const NS = 'http://www.w3.org/2000/svg', W = 1200, H = 620;
  // 動かしたまま残すもの。景色の中の細かな明滅は止め、いちばん手前にある湯気と灯だけ残す
  const MOVE = /\brm-(cloud|fly|fly-rev|train|airship|swim|roam|catwalk|rain|snow|fog|drift|float|smoke|rotate)\b/;
  const SMALL = /\brm-(blink|steam|steam-v2|steam2)\b/;
  const ROOM = /\brm-(t|t-ticker|t-ticker-sm|gear|gear-sm|gear-rev|pendulum|tail|steam|steam-v2|steam2|swim|roam|catwalk|float|sweep|bubble|waterflow|smoke|drift|fog|blink|pulse-dot|glow-line|live)\b/;
  const CSS = '.rm-hot-ring{opacity:0}.rm-lamp-on{filter:drop-shadow(0 0 6px #4FDAE0)}.rm-lamp-warm{filter:drop-shadow(0 0 8px #ffd38a)}.rm-rain{stroke:#c9d7e8;stroke-width:1.2;opacity:.55}.rm-snow{fill:#fff;opacity:.85}';
  const xs = new XMLSerializer(), cls = n => (n.getAttribute && n.getAttribute('class')) || '';
  const str = n => xs.serializeToString(n).replace(/ xmlns="http:\/\/www\.w3\.org\/2000\/svg"/g, '');
  const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const open = (n, noClass) => '<' + n.tagName + [...n.attributes].filter(a => !/^xmlns/.test(a.name) && !(noClass && /\brm-hot\b/.test(cls(n)) && /^(class|tabindex|role|data-target|aria-label)$/.test(a.name))).map(a => ` ${a.name}="${esc(a.value)}"`).join('') + '>';

  /* ---------- 画像の埋め込み（木の素材・紙の粒） ---------- */
  const pics = {};
  let packP = null, seq = 0;
  const pack = () => packP || (packP = new Promise(ok => { const s = document.createElement('script'); s.src = 'js/room-images.js'; s.onload = ok; s.onerror = ok; document.head.appendChild(s); }));
  async function pic(href){
    if(pics[href]) return pics[href];
    if(location.protocol !== 'file:'){
      try {
        const b = await (await fetch(href)).blob();
        return pics[href] = await new Promise((ok, ng) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = ng; r.readAsDataURL(b); });
      } catch(e){}
    }
    await pack();   // ファイルを直接開いたときは読み込めないので、文字にした画像の束を使う
    const d = (window.ROOM_IMAGES || {})[href.split('/').pop()];
    if(!d) throw new Error('image: ' + href);
    return pics[href] = d;
  }
  async function inline(s){
    const names = [...new Set((s.match(/href="assets\/[^"]+"/g) || []).map(x => x.slice(6, -1)))];
    const map = {}; await Promise.all(names.map(async n => { map[n] = await pic(n); }));
    return s.replace(/href="(assets\/[^"]+)"/g, (_, n) => `href="${map[n]}"`);
  }

  /* ---------- 絵を「固める部分」と「動く部分」に、重なりの順で分ける ---------- */
  function split(root){
    const defs = [];
    root.querySelectorAll('defs').forEach(d => { if(d.parentNode.closest && d.parentNode.closest('defs')) return; defs.push(str(d).replace(/^<defs[^>]*>|<\/defs>$/g, '')); });
    root.querySelectorAll('defs').forEach(d => d.remove());
    root.querySelectorAll('.rm-hot-ring').forEach(d => d.remove());
    const push = (a, live, s) => { const l = a[a.length - 1]; if(l && l.live === live && !l.box) l.s += s; else a.push({ live, s }); };
    // 後ろに描かれた多角形に隠れていないか（景色の中の湯気や灯を手前へ出してよいか）
    const pos = n => { const e = n.matches('[cx]') ? n : n.querySelector('[cx]'); return e ? [+e.getAttribute('cx'), +e.getAttribute('cy')] : null; };
    const boxOf = n => { const d = n.tagName === 'path' && n.getAttribute('d'); if(!d || /[a-zHVQCSTA]/.test(d.replace(/Z/g, ''))) return null; const q = d.match(/-?[\d.]+/g); let a = 1e9, b = 1e9, c = -1e9, e = -1e9; for(let i = 0; i + 1 < q.length; i += 2){ const x = +q[i], y = +q[i + 1]; if(x < a) a = x; if(x > c) c = x; if(y < b) b = y; if(y > e) e = y; } return [a, b, c, e]; };
    const scene = kids => {   // 景色：細かな動きを選んで最後へ
      const hold = [], later = []; let n = 0;
      for(let i = kids.length - 1; i >= 0; i--){ const k = kids[i]; if(k.nodeType !== 1) continue; const c = cls(k);
        if(SMALL.test(c) && !MOVE.test(c)){ const p = pos(k); if(p && n < 26 && !later.some(b => p[0] > b[0] && p[0] < b[2] && p[1] > b[1] && p[1] < b[3])){ hold.unshift(k); n++; continue; } }
        const b = boxOf(k); if(b) later.push(b); }
      return hold;
    };
    const walk = (n, inScene) => {
      const c = cls(n), L = inScene ? MOVE : ROOM;
      if(L.test(c) && !/\brm-rotate\b/.test(c)) return [{ live:true, s:str(n) }];
      if(n.tagName === 'text' && !inScene) return [{ live:true, s:str(n) }];
      const kids = [...n.childNodes].filter(k => k.nodeType === 1);
      if(!kids.length) return [{ live:false, s:str(n) }];
      const isView = /url\(#rm-win/.test(n.getAttribute('clip-path') || '') && !/^translate\(0/.test(n.getAttribute('transform') || ''), sc = inScene || isView;
      const out = [], hold = sc && kids.length > 60 ? scene(kids) : [], hs = new Set(hold);
      kids.forEach(k => { if(!hs.has(k)) walk(k, sc).forEach(p => { if(p.box) out.push(p); else push(out, p.live, p.s); }); });
      hold.forEach(k => push(out, true, str(k)));
      if(/\brm-rotate\b/.test(c)) return [{ live:true, box:true, wrap:open(n), inner:out }];   // 景色ごと動く窓（フーモラ）
      if(out.length === 1 && !out[0].live && !out[0].box && !hold.length) return [{ live:false, s:str(n) }];
      return out.map(p => p.box ? Object.assign({}, p, { pre:open(n) + (p.pre || ''), post:(p.post || '') + `</${n.tagName}>` }) : { live:p.live, s:open(n, true) + p.s + `</${n.tagName}>` });
    };
    const pieces = [], over = [];
    [...root.children].forEach(n => {
      const st = n.getAttribute('style') || '', m = st.match(/mix-blend-mode:\s*([a-z-]+)/);
      if((m && /rm-v2corner/.test(n.getAttribute('fill') || '')) || over.length){ n.removeAttribute('style'); over.push({ op:m ? m[1] : 'source-atop', s:str(n) }); return; }
      walk(n, false).forEach(p => { if(p.box) pieces.push(p); else push(pieces, p.live, p.s); });
    });
    // 文字のあいだの細い線など、ごく小さな部分は画像にせず、そのまま残す（画像の枚数を減らす）
    const few = [];
    pieces.forEach((p, i) => { const tiny = !p.box && !p.live && i && p.s.length < 1600 && !/url\((?!#rm-(win|screen))|filter|<image/.test(p.s), l = few[few.length - 1]; if(!p.box && (p.live || tiny)){ if(l && l.live && !l.box) l.s += p.s; else few.push({ live:true, s:p.s }); } else few.push(p); });
    return { defs:defs.join(''), pieces:few, over };
  }

  /* ---------- 画像にする ---------- */
  const svgDoc = (defs, body, vb, w, h) => `<svg xmlns="${NS}" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${vb.join(' ')}" width="${w}" height="${h}"><style>${CSS}</style><defs>${defs}</defs>${body}</svg>`;
  async function pict(src){
    const u = URL.createObjectURL(new Blob([src], { type:'image/svg+xml' }));
    try { const im = new Image(); im.src = u; await (im.decode ? im.decode() : new Promise((a, b) => { im.onload = a; im.onerror = b; })); return im; } finally { setTimeout(() => URL.revokeObjectURL(u), 4000); }
  }
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const toUrl = c => new Promise((ok, ng) => c.toBlob(b => b ? ok(URL.createObjectURL(b)) : ng(new Error('blob')), 'image/webp', .93));
  // 絵のある範囲だけを切り出す（小さく写して、透明でない所を探す）
  function bounds(c){
    const k = 8, w = Math.ceil(c.width / k), h = Math.ceil(c.height / k), t = canvas(w, h), g = t.getContext('2d', { willReadFrequently:true }); g.drawImage(c, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data; let a = w, b = h, e = -1, f = -1;
    for(let y = 0; y < h; y++) for(let x = 0; x < w; x++) if(d[(y * w + x) * 4 + 3] > 0){ if(x < a) a = x; if(x > e) e = x; if(y < b) b = y; if(y > f) f = y; }
    if(e < 0) return null;
    a = Math.max(0, (a - 1) * k); b = Math.max(0, (b - 1) * k); return [a, b, Math.min(c.width, (e + 2) * k) - a, Math.min(c.height, (f + 2) * k) - b];
  }

  async function make(svgText, cssW){
    const t0 = performance.now(), box = document.createElement('div'); box.innerHTML = svgText;
    const root = box.querySelector('svg'); if(!root) return null;
    // 押せる所は、最後に透明な板として重ね直す
    const hots = [...root.querySelectorAll('.rm-hot')].map(h => { const r = h.querySelector('.rm-hot-ring'); return r && { r:str(r), t:h.closest('g[transform]:not(.rm-hot)') ? chain(h, root) : '', a:['data-target', 'aria-label'].map(a => h.getAttribute(a) ? ` ${a}="${esc(h.getAttribute(a))}"` : '').join('') }; }).filter(Boolean);
    const head = root.cloneNode(false), { defs, pieces, over } = split(root), urls = [];
    // 使う定義（ぼかし・グラデーションなど）だけを付ける。全部付けると、小さな画像を作るのにも時間がかかる
    const dl = document.createElementNS(NS, 'defs'); dl.innerHTML = defs; const dm = {}, order = [];
    [...dl.children].forEach(n => { const id = n.getAttribute('id'); if(id){ dm[id] = str(n); order.push(id); } });
    const need = body => { const got = new Set(), look = q => (q.match(/#[A-Za-z][\w-]*(?=["')&])/g) || []).forEach(x => { const id = x.slice(1); if(dm[id] && !got.has(id)){ got.add(id); look(dm[id]); } }); look(body); return order.filter(i => got.has(i)).map(i => dm[i]).join(''); };
    const k = Math.max(.5, Math.min(2, (cssW || W) * (window.devicePixelRatio || 1) / W)), cw = Math.round(W * k), ch = Math.round(H * k);   // 画面の点と1対1の大きさで作る（細い線がかすれない）
    const lays = [];
    for(const o of over) lays.push([o.op, await pict(svgDoc(await inline(need(o.s)), await inline(o.s), [0, 0, W, H], cw, ch))]);
    const tone = (g, w, h) => lays.forEach(([op, im]) => { g.globalCompositeOperation = op; g.drawImage(im, 0, 0, w, h); });
    // 動く物と文字の色合わせ用：白と黒に重ねた結果から、場所ごとの変わり方を読む
    const probe = (() => { const w = 300, h = 155, get = q => { const c = canvas(w, h), g = c.getContext('2d', { willReadFrequently:true }); g.fillStyle = q; g.fillRect(0, 0, w, h); lays.forEach(([op, im]) => { if(op === 'soft-light') return; g.globalCompositeOperation = op; g.drawImage(im, 0, 0, w, h); }); return g.getImageData(0, 0, w, h).data; }; const A = get('#ffffff'), B = get('#000000');
      return (x, y) => { const i = (Math.max(0, Math.min(h - 1, Math.round(y / H * h))) * w + Math.max(0, Math.min(w - 1, Math.round(x / W * w)))) * 4; return q => { let r = '#'; for(let j = 0; j < 3; j++) r += Math.round(B[i + j] + parseInt(q.substr(1 + j * 2, 2), 16) * (A[i + j] - B[i + j]) / 255).toString(16).padStart(2, '0'); return r; }; }; })();
    const raster = async (s, vb, toned) => {
      const w = Math.round(vb[2] * k), h = Math.round(vb[3] * k), has = /<image/.test(s), im = await pict(svgDoc(await inline(need(s)), await inline(s), vb, w, h));
      if(has && /^((?!chrome|android).)*safari/i.test(navigator.userAgent)) await new Promise(r => setTimeout(r, 120));
      const c = canvas(w, h), g = c.getContext('2d'); g.drawImage(im, 0, 0, w, h);
      const b = bounds(c); if(!b) return '';
      let out = c;
      if(toned && lays.length){ out = canvas(w, h); const q = out.getContext('2d'); q.drawImage(c, 0, 0); tone(q, w, h); q.globalCompositeOperation = 'destination-in'; q.drawImage(c, 0, 0); }
      const crop = canvas(b[2], b[3]); crop.getContext('2d').drawImage(out, -b[0], -b[1]);
      const u = await toUrl(crop); urls.push(u); const im2 = new Image(); im2.src = u; await im2.decode();
      return `<image href="${u}" x="${(vb[0] + b[0] / k).toFixed(2)}" y="${(vb[1] + b[1] / k).toFixed(2)}" width="${(b[2] / k).toFixed(2)}" height="${(b[3] / k).toFixed(2)}" preserveAspectRatio="none" pointer-events="none"/>`;
    };
    const parts = await Promise.all(pieces.map(async p => {
      if(p.box){ const inner = await Promise.all(p.inner.map(q => q.live ? q.s : raster(q.s, [-60, -40, 780, 420], false))); return p.pre + p.wrap + inner.join('') + '</g>' + p.post; }
      return p.live ? `<g data-tone="1" pointer-events="none">${p.s}</g>` : raster(p.s, [0, 0, W, H], true);
    }));
    head.removeAttribute('xmlns');
    const hot = hots.map(h => `<g class="rm-hot" tabindex="0" role="button"${h.a}>${h.t ? `<g transform="${h.t}">` : ''}${h.r.replace(/class="rm-hot-ring"/, 'fill="#000" fill-opacity="0"')}${h.r}${h.t ? '</g>' : ''}</g>`).join('');
    const html = open(head) + `<defs>${need(pieces.map(p => p.box ? p.pre + p.wrap + p.inner.filter(q => q.live).map(q => q.s).join('') : p.live ? p.s : '').join(''))}</defs>` + parts.join('') + hot + '</svg>';
    return { html, urls, slices:pieces.filter(p => !p.live).length, ms:Math.round(performance.now() - t0),
      // 画面に置いたあとで呼ぶ：動く物と文字を、その場所の明るさに合わせる
      tint(svg, only){
        const M = svg.getScreenCTM(); if(!M) return; const I = M.inverse(), jobs = [], defs = svg.querySelector('defs');
        const hex = v => /^#[0-9a-f]{3}$/i.test(v || '') ? '#' + v[1] + v[1] + v[2] + v[2] + v[3] + v[3] : (v === 'white' ? '#ffffff' : v === 'black' ? '#000000' : v), ok = v => /^#[0-9a-f]{6}$/i.test(v || '');
        svg.querySelectorAll('[data-made]').forEach(e => { if(only) return; e.remove(); });
        (only || svg).querySelectorAll(only ? '*' : '[data-tone] *').forEach(e => {
          if(!/^(g|path|rect|circle|ellipse|text|tspan|line|polygon|polyline|use)$/.test(e.tagName)) return;
          const at = ['fill', 'stroke'].map(n => [n, hex(e.getAttribute(n))]).filter(([, v]) => ok(v) || /^url\(#/.test(v || '')); if(!at.length) return;
          // 枠の中を流れる文字や水は、文字の位置ではなく枠の位置の明るさに合わせる
          let r = e.getBoundingClientRect(); const cg = e.closest('[clip-path]'), cr = cg && svg.querySelector((cg.getAttribute('clip-path').match(/#[\w-]+/) || ['#x'])[0] + ' rect');
          if(cr && r.width * I.a > 200 || cr && e.closest('.rm-t-ticker,.rm-t-ticker-sm')){ const C = cg.getScreenCTM(), n = k => +cr.getAttribute(k) || 0, w = n('width') * C.a, h = n('height') * C.d; r = { left:n('x') * C.a + C.e, top:n('y') * C.d + C.f, width:w, height:h }; }
          jobs.push([e, at, r]);
        });
        jobs.forEach(([e, at, r]) => {
          const P = (u, w) => { const x = r.left + r.width * u, y = r.top + r.height * w; return probe(x * I.a + y * I.c + I.e, x * I.b + y * I.d + I.f); };
          const big = r.width * I.a > 900 && r.height * I.d > 300, q = big ? P(.03, .5) : P(.5, .5);   // 部屋じゅうに広がるもやは、壁ぎわの明るさで合わせる
          at.forEach(([n, v]) => {
            if(ok(v)){ e.setAttribute(n, q(v)); return; }
            const g = svg.querySelector(v.slice(4, -1).replace(/["']/g, '')); if(!g || !/Gradient$/.test(g.tagName) || !defs) return;   // ぼかし塗りは、色を合わせた写しを作る
            const h = g.cloneNode(true); h.id = 'rb' + (++seq); h.setAttribute('data-made', '1'); h.querySelectorAll('stop').forEach(t => { const c = hex(t.getAttribute('stop-color')); if(ok(c)) t.setAttribute('stop-color', q(c)); }); defs.appendChild(h); e.setAttribute(n, `url(#${h.id})`);
          });
        });
      } };
  }
  const chain = (h, root) => { let t = ''; for(let n = h.parentNode; n && n !== root; n = n.parentNode) if(n.getAttribute && n.getAttribute('transform')) t = n.getAttribute('transform') + ' ' + t; return t.trim(); };
  /* 窓の景色だけを1枚の画像にする（国家一覧のカードと、国の記事の頭で使う） */
  async function view(svgText, cssW){
    const box = document.createElement('div'); box.innerHTML = svgText;
    const g = box.querySelector('.rm-hot[data-target="rm-card-window"] > g[clip-path]'); if(!g) return null;
    const at = (g.getAttribute('transform') || '').match(/-?[\d.]+/g).map(Number), wall = box.querySelector('clipPath[id="rm-win"] rect'), ww = wall ? +wall.getAttribute('width') : 584;
    g.removeAttribute('clip-path');
    const dm = {}, order = [];
    box.querySelectorAll('defs > [id]').forEach(n => { const id = n.getAttribute('id'); if(!dm[id]){ dm[id] = str(n); order.push(id); } });
    const body = str(g), got = new Set(), look = q => (q.match(/#[A-Za-z][\w-]*(?=["')&])/g) || []).forEach(x => { const id = x.slice(1); if(dm[id] && !got.has(id)){ got.add(id); look(dm[id]); } }); look(body);
    const w = Math.round(cssW), h = Math.round(w * .56), im = await pict(svgDoc(await inline(order.filter(i => got.has(i)).map(i => dm[i]).join('')), await inline(body), [at[0], at[1] + 372 - ww * .56, ww, ww * .56], w, h));
    const c = canvas(w, h); c.getContext('2d').drawImage(im, 0, 0, w, h);
    return toUrl(c);
  }
  return { make, view };
})();
