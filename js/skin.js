/* 資料集の枠と色。いま見ている国・カテゴリーの色から、枠・縞・方眼の絵を作って CSS（css/skin.css）に渡す。
   線と札の色は、どの国の色でも字が読めるところまで自動で濃く（ダークでは明るく）する */
(function(){
  const root = document.documentElement;
  const svg = (w, h, b) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${b}</svg>`)}")`;
  const rgb = h => { h = h.replace('#', ''); if(h.length === 3) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); }, hx = a => '#' + a.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), lum = a => { const f = a.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
  const readable = (k, dark) => { let c = rgb(k), n = 0; const ok = () => dark ? (lum(c) + .05) / .055 >= 6 : 1.05 / (lum(c) + .05) >= 5; while(!ok() && n++ < 20) c = mix(c, dark ? [255, 255, 255] : [8, 22, 48], .1); return hx(c); };
  const hatch = (c, n, w, h, g, o) => Array.from({ length:n }, (_, i) => `<path d="M${(i * g + h * .6 + (o || 0)).toFixed(1)} 0h${w}l${-h * .6} ${h}h${-w}z" fill="${c}"/>`).join('');
  const card = l => svg(60, 60, `<path d="M1 1H47L59 13V59H13L1 47Z" fill="none" stroke="${l}" stroke-opacity=".5" stroke-width="1.300"/><path d="M1 40V47L13 59H20L1 40Z" fill="${l}"/><path d="M41 1H47L59 13V19" fill="none" stroke="${l}" stroke-width="2.500"/>`);
  const tick = l => svg(20, 5, hatch(l, 3, 2.5, 5, 6, 0));
  const grid = l => svg(18, 18, `<path d="M18 0V18H0" fill="none" stroke="${l}" stroke-opacity=".08"/>`);
  // 枠の角と、上のバーを走る光：ページの色をそのまま明るくしたもの（別の色は混ぜない）
  const spark = (k, dark) => hx(mix(rgb(readable(k, dark)), [255, 255, 255], dark ? .55 : .5));
  // バーを染める光 [光の芯, 染まる色]：国は js/nation-light.js で決めた国の光、カテゴリーはその色をそのまま鮮やかにしたもの
  const vivid = k => { const [r, g, b] = rgb(k).map(v => v / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, L = (M + m) / 2, S = !d ? 0 : d / (1 - Math.abs(2 * L - 1)); const h = !d ? 210 : M === r ? 60 * ((g - b) / d % 6) : M === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4), sat = Math.min(.92, S * 1.5), q = v => { const c = (1 - Math.abs(2 * v - 1)) * sat, x = n => { const t = (n + (h + 360) / 30) % 12; return v - sat * Math.min(v, 1 - v) * Math.max(-1, Math.min(t - 3, 9 - t, 1)); }; return hx([x(0) * 255, x(8) * 255, x(4) * 255]); }; return [q(.78), q(.56)]; };
  const isDark = () => root.dataset.theme === 'dark';

  // カテゴリーと国ごとの色。カードとナビは、ページの色ではなく自分の色に染まる
  const sheet = document.head.appendChild(document.createElement('style'));
  function palette(){
    const dark = isDark(), t = dark ? '#071022' : '#ffffff', set = k => { const l = readable(k, dark); return `{--kc:${k};--kl:${l};--kt:${t};--f-card:${card(l)};--f-grid:${grid(l)};--f-tick:${tick(l)}}`; };
    sheet.textContent = CATEGORIES.map(c => `.cat-card.theme-${c.key},.article-index-card.theme-${c.key},.main-nav a[href="#/category/${c.key}"],.mobile-nav a[href="#/category/${c.key}"]${set(c.color)}`).join('')
      + ARTICLES.filter(a => a.cat === 'nation' && a.accentColor).map(a => `.nation-card[href="#/article/${a.id}"],.rm-w[href="#/room/${a.id}"],.rm-chip[href="#/room/${a.id}"]${set(a.accentColor)}`).join('');
  }
  let last = '';
  function dress(){
    const dark = isDark(), at = mcPlace(location.hash), a = at.nation, c = catByKey(at.cat);
    const k = a && a.accentColor || c && c.key !== 'world' && c.color || '#0a62e6', l = readable(k, dark), on = dark ? '#071022' : '#ffffff', s = spark(k, dark), V = (n, v) => root.style.setProperty(n, v);
    if(last !== k + dark){ last = k + dark;   // 同じ色のページへ移るときは、枠を作り直さない
    V('--kc', k); V('--pl', l); V('--kl', l); V('--kt', on); V('--k2', s);
    // 明るいほうから [芯, 光]の組を並べ、線の色との差が見える組のうち、いちばん濃いものを使う
    const nl = a && NATION_LIGHT[a.id], [v1, v2] = vivid(k), set = nl ? [[nl[1], nl[2]], [nl[0], nl[1]], ['#ffffff', nl[0]]] : !c || c.key === 'world' ? [['#7fe9ff', '#1fb4ff'], ['#e6fcff', '#7fe9ff']] : [[v1, v2], ['#ffffff', v1]];
    const far = x => { const p = lum(rgb(x)) + .05, q = lum(rgb(l)) + .05; return Math.max(p, q) / Math.min(p, q) >= 1.45; }, [g1, g2] = (dark ? set.slice(1) : set).find(x => far(x[1])) || set[set.length - 1]; V('--g1', g1); V('--g2', g2);
    V('--f-big', svg(120, 120, `<path d="M16 3H104L117 16V104L104 117H16L3 104V16Z" fill="none" stroke="${l}" stroke-opacity=".6" stroke-width="1.500"/><path d="M3 36V16L16 3H36M84 3H104L117 16V36M117 84V104L104 117H84M36 117H16L3 104V84" fill="none" stroke="${l}" stroke-width="4"/><path d="M117 90V104L104 117H90" fill="none" stroke="${s}" stroke-width="4"/>`));
    V('--f-hud', svg(120, 120, `<path d="M3 38V18L18 3H38M82 3H102L117 18V38M117 82V102L102 117H82M38 117H18L3 102V82" fill="none" stroke="${l}" stroke-width="3"/><path d="M10 32V21L21 10H32M88 110H99L110 99V88" fill="none" stroke="${s}" stroke-width="2"/>`));
    V('--f-card', card(l)); V('--f-grid', grid(l)); V('--f-tick', tick(l));
    V('--f-tab', svg(260, 18, `<path d="M0 0H260L244 12H190L182 18H78L70 12H16Z" fill="${l}"/><g transform="translate(94 4)">${hatch(on, 7, 5, 9, 10.500)}</g>`));
    const end = (c, h) => `<path d="M0 0H210L194 11H0Z" fill="${c}"/><g transform="translate(118 2)">${hatch(h, 5, 4, 7, 9)}</g>`, flip = x => `<g transform="matrix(-1 0 0 1 214 0)">${x}</g>`;
    const hole = `<mask id="m"><path d="M0 0H214V11H0Z" fill="#fff"/><g transform="translate(118 2)">${hatch('#000', 5, 4, 7, 9)}</g></mask><path d="M0 0H210L194 11H0Z" mask="url(#m)"/>`;
    [['bar', end(l, on)], ['lit', end(g2, l)], ['cut', hole]].forEach(([n, x]) => { V('--f-' + n, svg(214, 11, x)); V('--f-' + n + '2', svg(214, 11, flip(x))); });
    V('--f-hatch', svg(74, 9, hatch(l, 7, 5, 9, 10)));
    V('--f-ruler', svg(14, 100, Array.from({ length:10 }, (_, i) => `<path d="M14 ${i * 10 + .5}H${i % 5 ? 9 : 2}" stroke="${l}" stroke-opacity="${i % 5 ? .28 : .5}"/>`).join('')));
    V('--f-stripe', svg(420, 90, hatch(l, 11, 16, 90, 34)));
    }
    document.querySelectorAll('#main-nav a').forEach(x => x.classList.toggle('is-active', x.getAttribute('href') === (c ? '#/category/' + c.key : location.hash)));
    const d = document.querySelector('.nav-dropdown'); if(d) d.querySelector('.nav-dropdown-btn').classList.toggle('is-active', !!d.querySelector('.is-active:not(button)'));
    const bg = document.querySelector('.bg-canvas'); if(bg && !sky.isConnected) bg.prepend(sky);
  }
  const sky = document.createElement('div'); sky.className = 'ck-sky';
  // ページを開いた時と、タイトルに触れた時だけ、映像が一瞬ずれる
  const still = matchMedia('(prefers-reduced-motion:reduce)'); 
  const jolt = e => { if(!e || still.matches || e.classList.contains('ck-jolt')) return; e.classList.add('ck-jolt'); setTimeout(() => e.classList.remove('ck-jolt'), 520); };
  const title = () => { const h = /^#?\/?$/.test(location.hash); return h ? document.getElementById('hero-logo') : document.querySelector('#app h1'); };
  window.addEventListener('mcarrive', () => setTimeout(() => jolt(title()), 620));
  document.addEventListener('pointerover', e => { if(e.pointerType === 'mouse' && e.target === title()) jolt(e.target); });
  window.addEventListener('hashchange', dress); new MutationObserver(() => { palette(); dress(); }).observe(root, { attributes:true, attributeFilter:['data-theme'] });
  palette(); dress();
})();
