/* ==========================================================================
   国の窓と、記事から「試せること」への入口
   - 国家一覧のカードと、国の記事の頭に、その国のいまの景色を出す（部屋の窓と同じ絵）
     絵は画面に入った国から順に1枚ずつ作り、10分のあいだ使い回す
   - 記事の内容を試せるページがあるとき、本文の上に入口を出す（TRY に1行足すと増える）
   ========================================================================== */
(function(){
  const now = () => typeof tdNow === 'function' ? tdNow() : new Date();
  const kept = {};            // 国id → { url, key }
  let queue = [], busy = false, watch = null;
  const keyOf = id => { const n = now(); return id + '|' + n.getHours() + '|' + Math.floor(n.getMinutes() / 10); };

  function sky(id){
    const wx = tdWeather(id, now()); if(!wx) return { text:'', ph:null };
    const ph = tdPhase(now(), id, wx);
    return { wx, ph, text:wx.label, temp:tdDegInt(wx.cur), when:ph.label };
  }
  const pane = (a, big) => {
    const s = sky(a.id), k = kept[a.id], ready = k && k.key === keyOf(a.id);
    return `<span class="nw-pane${big ? ' is-big' : ''}${ready ? ' is-on' : ''}" data-nw="${a.id}" style="--dim:${s.ph ? (1 - s.ph.light).toFixed(2) : 0}">
      <img alt="" ${ready ? `src="${k.url}"` : ''}><span class="nw-sky"><b>${s.text}</b>${s.temp || ''}</span></span>`;
  };
  window.nationWindow = a => pane(a, false);
  const SHUT = { garhyura:1, maimok:1, sertcity:1 };   // 転送港から渡れない国（port.js と同じ）
  window.nationWindowHead = a => `
    <aside class="nw-head" style="--nc:${a.accentColor || '#1F6BFF'}">
      <a class="nw-frame" href="#/room/${a.id}" aria-label="${a.title}の部屋に入る">${pane(a, true)}</a>
      <div class="nw-go"><a class="btn btn-primary" href="#/room/${a.id}">部屋に入る</a>${SHUT[a.id] ? '' : `<a class="btn btn-ghost" href="#/port/${a.id}">転送港から行く</a>`}</div>
    </aside>`;

  // 部屋ぜんたいではなく、色の定義と窓だけを渡す
  function paneSvg(a, n, wx){
    const s = tdRoomSvg(a, n, wx, tdPhase(n, a.id, wx), tdRoomInfo(a, n));
    return s.slice(0, s.indexOf('</defs>') + 7) + tdRoomSvg.win + '</svg>';
  }
  async function draw(el){
    await tdRoomReady();
    const id = el.dataset.nw, a = articleById(id), key = keyOf(id);
    let k = kept[id];
    if(!k || k.key !== key){
      const n = now(), wx = tdWeather(id, n), url = await RoomBake.view(paneSvg(a, n, wx), 400 * Math.min(2, Math.max(1, window.devicePixelRatio || 1)));
      if(!url) return;
      if(k) setTimeout(u => URL.revokeObjectURL(u), 4000, k.url);
      k = kept[id] = { url, key };
    }
    document.querySelectorAll(`[data-nw="${id}"]`).forEach(p => { const im = p.querySelector('img'); if(im.getAttribute('src') !== k.url) im.src = k.url; p.classList.add('is-on'); });
  }
  async function run(){
    if(busy) return; busy = true;
    while(queue.length){
      const el = queue.shift(); if(!el.isConnected) continue;
      try { await draw(el); } catch(e){ console.warn('窓の景色を作れませんでした', e); }
      await new Promise(r => setTimeout(r, 40));   // 1枚ごとに手を止めて、操作を先に通す
    }
    busy = false;
  }
  function scan(){
    queue = []; if(watch) watch.disconnect();
    const list = document.querySelectorAll('#app [data-nw]'); if(!list.length || typeof RoomBake === 'undefined') return;
    const add = el => { if(!queue.includes(el)) queue.push(el); run(); };
    if(!('IntersectionObserver' in window)){ list.forEach(add); return; }
    watch = new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting){ watch.unobserve(e.target); add(e.target); } }), { rootMargin:'200px 0px' });
    list.forEach(el => watch.observe(el));
  }
  const app = document.getElementById('app');
  if(app) new MutationObserver(() => setTimeout(scan, 30)).observe(app, { childList:true });

  /* ---------------- 記事から試せること：記事のid → [行き先, 見出し, ひとこと] ---------------- */
  const PORT = ['#/port', '転送港へ行く', '行き先を選んで、別の国の部屋へ渡る'], BOX = id => ['#/room/' + id, '取り寄せ台を使う', '部屋の台に、その国の名物が届く'];
  const GIIR = ['#/diagnosis/giir', 'リンクチンを測定する', 'θからζまで、自分の型を調べる'];
  const WILD = ['#/diagnosis/survival', '野外生存テストを受ける', '出会ったとき、どうするか'], LIFE = ['#/diagnosis/life', '自分の年齢で見てみる', '200年の人生の、どのあたりにいるか'];
  const TRY = {
    svh:[['#/diagnosis/svh', 'SVH適性検査を受ける', '型を見分け、現場でどう動くかを決める']], 'age-perception':[LIFE],
    'killer-bam':[WILD], 'trap-root':[WILD], 'needle-leaf':[WILD], 'angel-death-jelly':[WILD], kamikudake:[WILD], 'ejector-tree':[WILD], 'bakudan-sou':[WILD], 'illusion-flower':[WILD], 'senmen-sou':[WILD], 'one-thrust-beast':[WILD], 'parasitic-root':[WILD], 'dizzy-jelly':[WILD], 'snow-dog':[WILD],
    teleporter:[PORT], telepass:[PORT], travel:[PORT], transportation:[PORT], tasumenio:[],
    inventory:[BOX('niporan')], 'food-delivery':[BOX('sertcity')],
    'giir-linktin':[GIIR], 'three-element-theory':[GIIR],
    'neuro-sync':[['#/room/niporan', 'ニューロシンクをつけて見る', '部屋の右上のボタンで、物に情報が重なる']],
    hologram:[['#/room/sertcity', '光の時計を見に行く', 'セルトシティの窓台に浮かんでいる']],
    'world-climate':[['#/world-map', '世界地図で空を見る', 'いまの各国の天気が並んでいる']]
  };
  window.articleTryLinks = a => {
    const list = (TRY[a.id] || []).slice(), home = window.mcFoodNation && mcFoodNation(a.id);
    if(home && home !== a.id) list.push(['#/room/' + home, `${articleById(home).title}の部屋で取り寄せる`, '台のボタンを押すと、光の中から届く']);
    if(!list.length) return '';
    return `<nav class="nw-try" aria-label="この記事から試せること">${list.map(t => `<a href="${t[0]}"><span><b>${t[1]}</b><small>${t[2]}</small></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>`).join('')}</nav>`;
  };
})();
