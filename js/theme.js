/* =====================================================================
   テーマカラー切り替え：カテゴリー／国家ごとに、サイト全体の色が変わる
   --theme（主色）と --theme-2（発光色）を :root に設定する。
   ===================================================================== */
(function(){
  const root = document.documentElement;
  const DEFAULT = { c:'#1F6BFF', c2:'#22E4FF' };

  function hexToRgb(h){
    h = h.replace('#','');
    if(h.length === 3) h = h.split('').map(x => x+x).join('');
    const n = parseInt(h, 16);
    return [(n>>16)&255, (n>>8)&255, n&255];
  }
  function lift(hex, amt){
    const [r,g,b] = hexToRgb(hex);
    const f = v => Math.round(v + (255 - v) * amt).toString(16).padStart(2,'0');
    return '#' + f(r) + f(g) + f(b);
  }
  // 暗すぎる色（#690000 など）は黒背景で光らないため、明るさの下限を設ける
  function ensureVisible(hex){
    const [r,g,b] = hexToRgb(hex);
    const lum = 0.2126*r + 0.7152*g + 0.0722*b;
    if(lum >= 95) return hex;
    const k = 95 / Math.max(lum, 1);          // 色相を保ったまま明るさだけ持ち上げる
    const f = v => Math.min(255, Math.round(v * k)).toString(16).padStart(2,'0');
    return '#' + f(r) + f(g) + f(b);
  }

  function apply(color, color2){
    root.style.setProperty('--theme', color);
    root.style.setProperty('--theme-2', color2);
  }
  function applyFor(color){
    if(!color){ apply(DEFAULT.c, DEFAULT.c2); return; }
    const c = ensureVisible(color);
    apply(c, lift(c, 0.45));
  }

  // どのカテゴリーのページか。一覧・記事のほか、カテゴリーの中にある特別なページも、その色にそろえる
  const PLACE = [[/^#\/history\//, 'history'], [/^#\/(life\/|calendar)/, 'life'], [/^#\/culture\//, 'culture'], [/^#\/market/, 'org'], [/^#\/world-map/, 'nation'], [/^#\/diagnosis\/(giir|svh)/, 'mutant'], [/^#\/diagnosis\/survival/, 'creature'], [/^#\/diagnosis\/nation/, 'nation'], [/^#\/diagnosis\/life/, 'life'], [/^#\/diagnosis$/, 'org']];
  // { cat, nation } を返す。nation は国の記事と部屋のときだけ
  window.mcPlace = hash => {
    let m, a = null;
    if((m = /^#\/category\/([^/?#]+)/.exec(hash))) return { cat:m[1], nation:null };
    if((m = /^#\/article\/([^/?#]+)/.exec(hash))) a = articleById(m[1]);
    else if(/^#\/room(\/|$)/.test(hash)) a = articleById(tdRoomNationId(hash.split('/')[2]));
    if(a) return { cat:a.cat, nation:a.cat === 'nation' && a.accentColor ? a : null };
    const p = PLACE.find(x => x[0].test(hash)); return { cat:p ? p[1] : '', nation:null };
  };
  function colorForHash(hash){ const p = mcPlace(hash); if(p.nation) return p.nation.accentColor; const c = p.cat && p.cat !== 'world' && catByKey(p.cat); return c ? c.color : null; }

  function settle(){ applyFor(colorForHash(location.hash)); }

  window.addEventListener('hashchange', settle);

  // 初期テーマ：未設定ならライト（白）。切り替えは記憶する。
  let saved = null;
  try { saved = localStorage.getItem('moonCoreTheme'); } catch(e){}
  const initial = saved || 'light';
  root.setAttribute('data-theme', initial);
  function syncLogo(){
    const logo = document.getElementById('hero-logo');
    if(logo) logo.src = root.getAttribute('data-theme') === 'dark' ? 'assets/mooncore4.svg' : 'assets/mooncore3.svg';
  }
  syncLogo();

  if(typeof window.toggleTheme === 'function'){
    const orig = window.toggleTheme;
    window.toggleTheme = function(){
      orig();
      try { localStorage.setItem('moonCoreTheme', root.getAttribute('data-theme')); } catch(e){}
    };
  }

  window.addEventListener('load', () => { syncLogo(); settle(); });
  settle();
})();
