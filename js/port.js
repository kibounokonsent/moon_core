/* ==========================================================================
   転送港（#/port）と、診断のまとめページ（#/play）

   転送港の設定との対応（記事「テレポーター」「交通機関」「旅行」）:
   - 受付 → 本人確認 → 行き先の確認 → 転送室。合図で目を閉じ、開けると別の国の転送港にいる
   - 国際転送はタスメニオのタハルンを経由する。タスメニオ発着だけは直通
   - ときどきテレポート酔いになる。到着口には長椅子がある（PT_DIZZY）
   - 装置が異常を感知すると、ただちに元の場所へ戻される（PT_BACK。ごくまれ）
   - ガルヒューラ・マイモック・セルトシティへは、一般の人は渡れない
   いまいる国と、渡った国の記録（スタンプ）は、この端末のブラウザにだけ残る。
   ========================================================================== */
(function(){
  const KEY = 'moonCorePort', PT_DIZZY = .18, PT_BACK = .03;
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const snd = n => { try { window.MCSound && MCSound.play(n); } catch(e){} };
  const pad = n => String(n).padStart(2, '0');

  const CITY = {
    niporan:'東京', tasumenio:'タハルン', orgaron:'フォルネータ', hubert:'ハーネンス中央都市', wonhead:'イーテスタ', larliafrus:'リフラン', belnea:'セントラルドーム',
    kyuma:'エータル', sanrudo:'ラルウォット', yuretsuea:'ミレタッツァ', 'fumora-skypill':'フレモア', 'chiriludo-ailtsua':'ホクナルツア',
    sertcity:'セルトシティ', garhyura:'ガロラン', maimok:'マルネア'
  };
  const SHUT = {
    garhyura:['便なし', 'ガルヒューラとのあいだに、転送の便はない。国外の人を迎える制度そのものが存在しない。'],
    maimok:['立入制限', 'マイモックは霧に覆われている。立ち入るだけで影響を受けるおそれがあるため、渡航は認められていない。'],
    sertcity:['関係者のみ', '現実のセルトシティに入れるのは、研究者と関係者だけ。一般の人が訪れるのは、仮想都市のサイバーセルトシティのほうになる。']
  };
  // 到着して最初に目に入るもの
  const HELLO = {
    niporan:'改札の向こうから、ほうじ茶の匂いがする。', tasumenio:'世界中の言葉の訛りが、天井の高いところで混ざっている。', orgaron:'到着口の壁画が、昨日と違う絵になっている。',
    hubert:'長椅子の半分を、猫が使っている。', wonhead:'到着して三歩で、もう湯気の匂いがする。', larliafrus:'急に静かになった。床が、木でできている。',
    belnea:'硝子の天井の向こうを、大きな鳥が横切った。', kyuma:'蒸気の音がする。係の人の制服に、歯車の飾りがついている。', sanrudo:'床の石が、右は金色、左は銀色に分かれている。',
    yuretsuea:'壁の時計が、ぜんぶ同じ瞬間に鳴った。', 'fumora-skypill':'窓の下に、雲がある。', 'chiriludo-ailtsua':'息が白い。貸し出しの上着が、入口に並んでいる。'
  };

  let S = { at:'niporan', log:{} };
  try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch(e){}
  if(!CITY[S.at] || SHUT[S.at]) S.at = 'niporan';
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} };
  const nation = id => articleById(id), name = id => nation(id).title, accent = id => nation(id).accentColor || '#1F6BFF';
  const ids = () => Object.keys(CITY).filter(id => nation(id));
  const via = id => id === 'tasumenio' || S.at === 'tasumenio' ? '直通' : 'タハルン';

  /* ---------------- 出発の時刻：国ごとに決まった間隔で出る ---------------- */
  const GAP = { niporan:5, tasumenio:3, orgaron:9, hubert:6, wonhead:7, larliafrus:14, belnea:11, kyuma:12, sanrudo:8, yuretsuea:12, 'fumora-skypill':7, 'chiriludo-ailtsua':16 };
  function next(id, now){
    const g = GAP[id], m = now.getHours() * 60 + now.getMinutes(), o = ids().indexOf(id) * 7 % g;
    let t = m + 1; while((t - o + 1440) % g) t++;
    return { t:pad(Math.floor(t / 60) % 24) + ':' + pad(t % 60), left:t - m };
  }
  const gate = id => 'ABC'[ids().indexOf(id) % 3] + (ids().indexOf(id) * 5 % 12 + 1);
  const clock = () => typeof tdNow === 'function' ? tdNow() : new Date();

  /* ---------------- 案内板 ---------------- */
  let timer = 0, shown = {};
  window.renderPortPage = function(app, to){
    clearInterval(timer); shown = {};
    app.innerHTML = `<section class="pt-page">
      <header class="pt-head">
        <div><h1>転送港</h1><p>行き先を選ぶと、その国の一室へ転送される。いまいるのは、<b>${name(S.at)}</b>の${CITY[S.at]}転送港。</p></div>
      </header>
      <div class="pt-board" id="pt-board"></div>
      <div class="pt-book" id="pt-book"></div>
    </section>`;
    window.scrollTo({ top:0 });
    board(true); book();
    if(to && to !== S.at && CITY[to] && nation(to)) choose(to);
    timer = setInterval(() => { if(!document.getElementById('pt-board')){ clearInterval(timer); return; } if(!document.querySelector('.pt-gate')) board(false); }, 15000);
  };

  function board(first){
    const el = document.getElementById('pt-board'), now = clock(); if(!el) return;
    const rows = ids().filter(id => id !== S.at).map(id => {
      const w = typeof tdWeather === 'function' ? tdWeather(id, now) : null, n = SHUT[id] ? null : next(id, now);
      return { id, n, k:n ? n.left : 9e3, w:w && w.climate ? `${w.label}　${tdDegInt(w.cur)}` : '—', st:SHUT[id] ? SHUT[id][0] : n.left <= 2 ? 'まもなく' : '受付中' };
    }).sort((a, b) => a.k - b.k);
    el.innerHTML = `<div class="pt-bar"><span>国際転送　出発</span><time>${pad(now.getHours())}:${pad(now.getMinutes())}</time></div>
      <div class="pt-cols" aria-hidden="true"><span>時刻</span><span>行き先</span><span>経由</span><span>転送室</span><span>現地の空</span><span>案内</span></div>
      <div class="pt-rows">${rows.map((r, i) => `<button type="button" class="pt-row${r.n ? '' : ' is-shut'}${r.st === 'まもなく' ? ' is-soon' : ''}" data-id="${r.id}" style="--nc:${accent(r.id)}">
        <span class="pt-t" data-f>${r.n ? r.n.t : '--:--'}</span><span class="pt-d"><b data-f>${CITY[r.id]}</b><small>${CITY[r.id] === name(r.id) ? '情報都市国家' : name(r.id)}</small></span>
        <span class="pt-v">${r.n ? via(r.id) : '—'}</span><span class="pt-g">${r.n ? gate(r.id) : '—'}</span><span class="pt-w">${r.w}</span><span class="pt-s">${r.st}</span></button>`).join('')}</div>`;
    el.querySelectorAll('.pt-row').forEach((b, i) => {
      b.addEventListener('click', () => choose(b.dataset.id));
      b.querySelectorAll('[data-f]').forEach(x => { const k = i + (x.tagName), v = x.textContent; if(!reduce && shown[k] !== v) flap(x, v, first ? i * 45 : 0); shown[k] = v; });
    });
  }
  // 反転式の案内板のように、文字が送られてから止まる
  function flap(el, text, delay){
    const G = '0123456789:アイウエオカキクケコサシスセソ'; el.setAttribute('aria-label', text);
    const t0 = performance.now() + delay, D = 420;
    (function f(t){ if(!el.isConnected) return; const p = Math.max(0, (t - t0) / D);
      el.textContent = [...text].map((c, i) => p * text.length > i + 1 ? c : p > 0 ? G[Math.floor(Math.random() * G.length)] : '\u2007').join('');
      if(p < 1.3) requestAnimationFrame(f); else el.textContent = text; })(performance.now());
  }

  /* ---------------- 受付 ---------------- */
  function choose(id){
    const el = document.getElementById('pt-board'); snd('tap');
    if(SHUT[id]){
      el.innerHTML = `<div class="pt-gate pt-no"><p class="pt-k">${SHUT[id][0]}</p><h2>${name(id)}へは渡れません</h2><p>${SHUT[id][1]}</p>
        <div class="pt-act"><button type="button" class="btn btn-ghost" data-b>案内板へ戻る</button><a class="btn btn-ghost" href="#/room/${id}">渡らずに部屋だけ見る</a></div></div>`;
      el.querySelector('[data-b]').addEventListener('click', () => { shown = {}; board(true); }); up(); return;
    }
    const n = next(id, clock());
    el.innerHTML = `<div class="pt-gate" style="--nc:${accent(id)};${mcLightCss(id)}">
      ${roomSvg()}
      <div class="pt-pass">
        <div class="pt-from"><span><small>${name(S.at)}</small><b>${CITY[S.at]}</b></span><svg viewBox="0 0 60 16" aria-hidden="true"><path d="M2 8h52M48 2l7 6-7 6"/></svg><span><small>${name(id)}</small><b>${CITY[id]}</b></span></div>
        <dl><div><dt>出発</dt><dd>${n.t}</dd></div><div><dt>転送室</dt><dd>${gate(id)}</dd></div><div><dt>経由</dt><dd>${via(id)}</dd></div></dl>
        <p class="pt-msg" id="pt-msg" aria-live="polite">まず、本人確認をします。</p>
        <div class="pt-act"><button type="button" class="btn btn-primary" id="pt-go">本人確認をする</button><button type="button" class="btn btn-ghost" data-b>やめる</button></div>
      </div></div>`;
    const go = el.querySelector('#pt-go'), msg = el.querySelector('#pt-msg'), g = el.querySelector('.pt-gate'), stop = el.querySelector('[data-b]');
    stop.addEventListener('click', () => { shown = {}; board(true); });
    let st = 0;
    go.addEventListener('click', () => {
      if(st === 0){
        st = 1; go.disabled = true; msg.textContent = '確認しています。'; g.classList.add('is-scan');
        setTimeout(() => { if(!go.isConnected) return; st = 2; go.disabled = false; g.classList.remove('is-scan'); g.classList.add('is-open'); go.textContent = '転送室に入る'; msg.textContent = '確認できました。荷物はインベントリに預けてあります。'; snd('select'); }, reduce ? 200 : 1300);
      } else if(st === 2){
        st = 3; g.classList.add('is-in'); go.textContent = '目を閉じる'; msg.textContent = '床の円の中央に立ってください。灯りが三度またたいたら転送です。それまでに目を閉じて。'; snd('page');
        if(via(id) !== '直通' && !reduce){ const p = document.createElement('button'); p.type = 'button'; p.className = 'btn btn-ghost'; p.textContent = '薄目を開けておく'; go.after(p); p.addEventListener('click', () => leave(true, p)); }
      } else if(st === 3) leave(false);
    });
    function leave(peek, b){ if(st !== 3) return; st = 4; go.disabled = stop.disabled = true; if(b) b.disabled = true; const x = g.querySelector('.pt-act .btn-ghost:not([data-b])'); if(x) x.disabled = true;
      g.classList.add('is-charge'); msg.textContent = peek ? 'まぶたを、少しだけ開けておく。' : 'そのまま。'; send(id, peek); }
    up(); go.focus({ preventScroll:true });
  }
  function up(){ const b = document.getElementById('pt-board'), y = b.getBoundingClientRect().top; if(y < 90 || y > innerHeight * .5) window.scrollTo({ top:scrollY + y - 110, behavior:reduce ? 'auto' : 'smooth' }); }

  /* 転送室：円形の部屋。白い外殻、縦の光、床の三重の円。扉が左右に開く */
  function roomSvg(){
    let ribs = '', tiles = '';
    for(let i = 0; i <= 14; i++){ const k = i / 14 * 2 - 1, x = 300 + Math.sin(k * 1.42) * 158, w = 13 * Math.cos(k * 1.3) + 1.5; ribs += `<rect class="pt-rib" style="--i:${Math.abs(i - 7)}" x="${(x - w / 2).toFixed(1)}" y="${(74 + 10 * (1 - Math.cos(k * 1.42))).toFixed(1)}" width="${w.toFixed(1)}" height="${(214 - 4 * (1 - Math.cos(k * 1.42))).toFixed(1)}" rx="${(w / 2).toFixed(1)}"/>`; }
    for(let i = -5; i <= 5; i++) tiles += `<path d="M${300 + i * 34} 318L${300 + i * 96} 400"/>`;
    return `<svg class="pt-room" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="ptWall" x2="0" y2="1"><stop stop-color="#c3cfdd"/><stop offset=".62" stop-color="#eaf0f6"/><stop offset="1" stop-color="#b9c6d5"/></linearGradient>
        <linearGradient id="ptIn"><stop stop-color="#0c1b30"/><stop offset=".5" stop-color="#2b4a6e"/><stop offset="1" stop-color="#0c1b30"/></linearGradient>
        <linearGradient id="ptShell" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".55" stop-color="#dfe7f0"/><stop offset="1" stop-color="#9fb0c4"/></linearGradient>
        <linearGradient id="ptDoorL"><stop stop-color="#b4c2d2"/><stop offset=".8" stop-color="#f3f7fb"/><stop offset="1" stop-color="#cdd8e4"/></linearGradient>
        <linearGradient id="ptDoorR" x1="1" x2="0"><stop stop-color="#a9b8ca"/><stop offset=".8" stop-color="#eaf0f7"/><stop offset="1" stop-color="#c2cfdd"/></linearGradient>
        <linearGradient id="ptFloor" x2="0" y2="1"><stop stop-color="#7f90a6"/><stop offset="1" stop-color="#c6d1de"/></linearGradient>
        <radialGradient id="ptGlow"><stop style="stop-color:var(--l1)"/><stop offset=".45" style="stop-color:var(--l2)" stop-opacity=".55"/><stop offset="1" style="stop-color:var(--l3)" stop-opacity="0"/></radialGradient>
        <clipPath id="ptHole"><path d="M136 318V196C136 102 204 56 300 56S464 102 464 196V318Z"/></clipPath>
      </defs>
      <rect width="600" height="400" fill="url(#ptWall)"/>
      <path d="M0 74H600M0 78H600" stroke="#9eafc2" stroke-width="1"/><path d="M62 78V318M538 78V318" stroke="#a9b8ca" stroke-width="1.5"/>
      <rect x="0" y="22" width="600" height="7" fill="#f8fcff"/><rect x="0" y="29" width="600" height="30" fill="#fff" opacity=".25"/>
      <path d="M0 318H600V400H0Z" fill="url(#ptFloor)"/><g stroke="#8b9cb1" stroke-width="1" opacity=".7">${tiles}<path d="M0 344H600"/></g>
      <path d="M106 326V194C106 82 188 30 300 30S494 82 494 194V326Z" fill="#6d7f95" opacity=".35" transform="translate(5 5)"/>
      <path d="M106 324V194C106 82 188 30 300 30S494 82 494 194V324H464V196C464 102 396 56 300 56S136 102 136 196V324Z" fill="url(#ptShell)"/>
      <path d="M136 320V196C136 102 204 56 300 56S464 102 464 196V320" fill="none" stroke="#5d6f86" stroke-width="2.5"/>
      <path class="pt-lamp" d="M121 316V195C121 92 196 43 300 43S479 92 479 195V316" fill="none" stroke-width="3" stroke-linecap="round"/>
      <g clip-path="url(#ptHole)">
        <rect x="136" y="50" width="328" height="272" fill="url(#ptIn)"/>${ribs}
        <ellipse cx="300" cy="300" rx="196" ry="34" fill="#16283f"/><ellipse cx="300" cy="297" rx="150" ry="23" fill="#263e5c" stroke="#5b7da3" stroke-width="1.5"/>
        <ellipse class="pt-ring" style="--i:0" cx="300" cy="296" rx="122" ry="18"/><ellipse class="pt-ring" style="--i:1" cx="300" cy="296" rx="86" ry="12.500"/><ellipse class="pt-ring" style="--i:2" cx="300" cy="296" rx="48" ry="7"/>
        <ellipse class="pt-beam" cx="300" cy="190" rx="150" ry="150" fill="url(#ptGlow)"/>
        <g class="pt-lifts"><ellipse class="pt-lift" cx="300" cy="296" rx="96" ry="13"/><ellipse class="pt-lift" style="--i:1" cx="300" cy="296" rx="96" ry="13"/><ellipse class="pt-lift" style="--i:2" cx="300" cy="296" rx="96" ry="13"/></g>
        <g class="pt-door-l"><path d="M130 50H300V322H130Z" fill="url(#ptDoorL)"/><path d="M299 50V322" stroke="#74879d" stroke-width="1.500"/><path d="M284 166V214" stroke="#6b7f97" stroke-width="5" stroke-linecap="round"/><path d="M150 262H299" stroke="#a5b5c7"/></g>
        <g class="pt-door-r"><path d="M300 50H470V322H300Z" fill="url(#ptDoorR)"/><path d="M301 50V322" stroke="#fff" stroke-width="1.500"/><path d="M316 166V214" stroke="#6b7f97" stroke-width="5" stroke-linecap="round"/><path d="M301 262H450" stroke="#a5b5c7"/></g>
      </g>
      <path d="M100 322H500L512 334H88Z" fill="#dbe4ee"/><path d="M88 334H512V339H88Z" fill="#8597ad"/>
      <g><rect x="520" y="184" width="36" height="58" rx="5" fill="#f4f8fc" stroke="#8b9db3"/><rect class="pt-eye" x="526" y="191" width="24" height="24" rx="3"/><path d="M528 224H548M528 231H541" stroke="#9db0c4" stroke-width="2.500" stroke-linecap="round"/><path class="pt-scan" d="M526 192H550" stroke-width="2"/></g>
    </svg>`;
  }

  /* ---------------- 転送：まぶたを閉じて、開ける ----------------
     灯りが三度またたく → 目を閉じる → まぶたの裏を、いまいる国の光・中継の光・行き先の光が流れる → 目を開ける
     薄目を開けていると、中継のあいだだけタハルンが見える。画面を押すと、途中を早送りできる */
  function send(id, peek){
    const from = S.at, back = Math.random() < PT_BACK, hub = via(id) !== '直通', e = document.createElement('div'), board = document.getElementById('pt-board');
    e.className = 'pt-eyes' + (reduce ? ' is-plain' : ''); e.style.cssText = `--nc:${accent(id)};${mcLightCss(id)}`;
    e.innerHTML = `${peek && hub ? mcHubSvg(id, ids().filter(k => !SHUT[k]).map(k => ({ id:k, name:CITY[k] }))) : ''}<i></i><i></i>${reduce ? '<div class="pt-dark"></div>' : '<canvas></canvas>'}<p class="pt-say" role="status"></p>`;
    document.body.appendChild(e);
    const text = e.querySelector('.pt-say'), say = t => { text.classList.remove('is-in'); void text.offsetWidth; text.textContent = t; if(t) text.classList.add('is-in'); };
    let warp = null, moved = false;
    const move = () => {
      if(moved) return; moved = true;
      if(back){ if(location.hash.startsWith('#/port')) renderPortPage(document.getElementById('app')); }
      else { const r = S.log[id] || { n:0 }; S.log[id] = { n:r.n + 1, last:clock().toISOString() }; S.at = id; arrive = { id, from, dizzy:Math.random() < PT_DIZZY }; save(); location.hash = '#/room/' + id; }
    };
    const steps = reduce ? [[150, () => e.classList.add('is-shut', 'is-light')], [450, () => { say(back ? '異常を検知。元の場所へ戻します' : CITY[id]); move(); }], [1500, wake]] : [
      [60, () => snd('tap')], [510, () => snd('tap')], [960, () => snd('tap')],
      [1450, () => { e.classList.add('is-shut'); snd('warp'); }],
      [1900, () => { warp = mcWarp(e.querySelector('canvas'), from, id); say(`${CITY[from]}　発`); }],
      ...(hub && from !== 'tasumenio' ? [[3000, () => { warp.color('tasumenio'); say('中継　タハルン'); }]] : []),
      ...(peek && hub ? [[3350, () => { e.classList.add('is-peek'); warp.dim(0); say(''); snd('hover'); S.hub = 1; save(); }], [5450, () => { e.classList.remove('is-peek'); warp.dim(1); }]] : []),
      [hub ? (peek ? 5700 : 4000) : 3000, () => { if(back){ warp.reverse(); say('異常を検知。元の場所へ戻します'); snd('back'); } else { warp.color(id, true); say(`${CITY[id]}　着`); } move(); }],
      [hub ? (peek ? 7500 : 5800) : 4800, wake]
    ];
    let k = 0, t0 = performance.now(), timer = 0;
    (function tick(){ if(k >= steps.length) return; const left = steps[k][0] - (performance.now() - t0); if(left > 0){ timer = setTimeout(tick, left); return; } steps[k++][1](); tick(); })();
    // 早送り：目を閉じたあとに画面を押すと、行き先の光まで飛ばす
    e.addEventListener('pointerdown', () => { const j = steps.length - 2; if(!warp || k > j || k < 1) return; clearTimeout(timer); e.classList.remove('is-peek'); warp.dim(1); k = j; t0 = performance.now() - steps[j][0] + 1; (function tick(){ if(k >= steps.length) return; const left = steps[k][0] - (performance.now() - t0); if(left > 0){ timer = setTimeout(tick, left); return; } steps[k++][1](); tick(); })(); });
    // 部屋の絵ができるのを少しだけ待ってから、目を開ける
    function wake(n){
      const st = document.getElementById('rm-stage');
      if(!back && (n || 0) < 24 && !(st && st.querySelector('svg') && !st.classList.contains('is-prep'))){ setTimeout(wake, 120, (n || 0) + 1); return; }
      say(''); e.classList.remove('is-light'); e.classList.add('is-wake'); snd(back ? 'back' : 'select');
      if(back){ note('誤転送を防ぐため、出発地に戻された。装置の点検が済めば、また乗れる。'); if(warp) warp.dim(0); }
      else { if(warp) setTimeout(() => warp.land(id), 260); landLight(id); }
      setTimeout(() => { if(warp) warp.stop(); e.remove(); }, reduce ? 500 : 3700);
    }
  }
  // 到着した場所に残る光：床の輪が広がり、光の柱がほどけて消える
  function landLight(id){
    const v = document.querySelector('.rm-wrap .ns-view') || document.getElementById('rm-stage'); if(!v || reduce) return;
    const d = document.createElement('div'); d.className = 'pt-glow'; d.style.cssText = mcLightCss(id);
    d.innerHTML = `<svg viewBox="0 0 1200 620" aria-hidden="true"><defs><linearGradient id="pgB" x2="0" y2="1"><stop style="stop-color:var(--l2)" stop-opacity="0"/><stop offset=".7" style="stop-color:var(--l2)" stop-opacity=".5"/><stop offset="1" style="stop-color:var(--l1)" stop-opacity=".95"/></linearGradient></defs>
      <path class="pg-beam" d="M430 0H770L812 566Q600 612 388 566Z" fill="url(#pgB)"/>${[0, 1, 2].map(i => `<ellipse class="pg-ring" style="--i:${i}" cx="600" cy="566" rx="206" ry="31"/>`).join('')}</svg>`;
    v.appendChild(d); setTimeout(() => d.remove(), 3600);
  }
  function note(t){ const b = document.getElementById('pt-board'); if(b){ const p = document.createElement('p'); p.className = 'pt-note'; p.textContent = t; b.before(p); } }

  /* ---------------- 到着した部屋で ---------------- */
  let arrive = null;
  window.addEventListener('hashchange', () => setTimeout(landed, 0));
  function landed(){
    document.getElementById('app').classList.remove('pt-dizzy');
    const wrap = document.querySelector('.rm-wrap'); if(!wrap || !location.hash.startsWith('#/room')) return;
    const hint = wrap.querySelector('.rm-hint'); if(hint && !wrap.querySelector('.pt-link')){ const l = document.createElement('a'); l.className = 'btn btn-ghost pt-link'; l.href = '#/port'; l.textContent = '転送港へ'; hint.after(l); }
    if(!arrive || !location.hash.endsWith('/' + arrive.id)){ arrive = null; return; }
    const a = arrive; arrive = null;
    const d = document.createElement('div'); d.className = 'pt-landed'; d.style.setProperty('--nc', accent(a.id));
    d.innerHTML = `${stamp(a.id)}<div><p class="pt-k">${CITY[a.id]}転送港に到着</p><p class="pt-hi">${HELLO[a.id] || ''}</p>${a.dizzy ? '<p class="pt-sick">足もとが、少しふわふわする。テレポート酔いらしい。<button type="button" class="btn btn-ghost">長椅子で休む</button></p>' : ''}</div>`;
    wrap.prepend(d); window.scrollTo({ top:Math.max(0, d.getBoundingClientRect().top + scrollY - (innerWidth < 760 ? 178 : 110)) });
    if(a.dizzy){ const app = document.getElementById('app'); if(!reduce) app.classList.add('pt-dizzy');
      d.querySelector('button').addEventListener('click', e => { app.classList.remove('pt-dizzy'); e.target.parentNode.textContent = '少し座っていたら、治まった。'; }); }
  }

  /* ---------------- 渡航の記録（スタンプ） ---------------- */
  function stamp(id){
    const r = S.log[id], i = ids().indexOf(id), t = r ? new Date(r.last) : clock(), day = `${pad(t.getMonth() + 1)}.${pad(t.getDate())}`, k = i % 4, c = CITY[id], fs = Math.min(16, 78 / c.length);
    const shape = [`<circle cx="70" cy="70" r="62"/><circle cx="70" cy="70" r="55" stroke-width="1.200"/>`, `<rect x="8" y="22" width="124" height="96" rx="9"/><rect x="14" y="28" width="112" height="84" rx="5" stroke-width="1.200"/>`,
      `<path d="M38 14H102L134 70L102 126H38L6 70Z"/><path d="M42 21H98L126 70L98 119H42L14 70Z" stroke-width="1.200"/>`, `<ellipse cx="70" cy="70" rx="65" ry="52"/><ellipse cx="70" cy="70" rx="58" ry="45" stroke-width="1.200"/>`][k];
    return `<svg class="pt-stamp" viewBox="0 0 140 140" style="--r:${[-9, 5, -4, 8, -6][i % 5]}deg;--nc:${accent(id)}" role="img" aria-label="${name(id)}の到着印">
      <g fill="none" stroke="currentColor" stroke-width="3">${shape}<path d="M34 57H106M34 84H106" stroke-width="1.200"/></g>
      <g fill="currentColor" text-anchor="middle"><text x="70" y="50" font-size="${fs.toFixed(1)}" font-weight="700">${c}</text><text x="70" y="77" font-size="19" font-weight="700" letter-spacing="1">${day}</text><text x="70" y="100" font-size="12">到着</text></g></svg>`;
  }
  function book(){
    const el = document.getElementById('pt-book'), list = ids().filter(id => !SHUT[id]), n = list.filter(id => S.log[id]).length;
    el.innerHTML = `<h2>渡航の記録</h2><p>${n ? `${list.length}の国のうち、${n}の国に渡った。${n === list.length ? '行ける国は、すべて回ったことになる。' : ''}` : '着いた国の印が、ここに残る。'}${S.hub ? '　薄目で、タハルンの中継施設を見たことがある。' : ''}</p>
      <ul>${list.map(id => `<li class="${S.log[id] ? '' : 'is-yet'}">${S.log[id] ? stamp(id) : '<span></span>'}<small>${name(id)}${S.log[id] && S.log[id].n > 1 ? `<br>${S.log[id].n}回` : ''}</small></li>`).join('')}</ul>`;
  }

  /* ==========================================================================
     診断と測定（#/play）
     ========================================================================== */
  window.renderPlayPage = function(app){
    let g = null; try { g = JSON.parse(localStorage.getItem('moonCoreGiir')); } catch(e){}
    const I = {
      svh:'<path d="M16 12h32v44H16zM25 12V8h14v4M23 25l3 3 5-6M36 26h6M23 39l3 3 5-6M36 40h6"/>',
      wild:'<path d="M32 8a24 24 0 1 0 .1 0zM32 8v5M32 51v5M8 32h5M51 32h5M41 23l-5 13-13 5 5-13z"/>',
      life:'<path d="M16 8h32M16 56h32M20 8c0 14 24 18 24 24s-24 10-24 24M44 8c0 14-24 18-24 24s24 10 24 24M26 50h12"/>',
      giir:'',   // コンセントさんのリンクチンの絵（mcLinktin）を使う
      nation:'<path d="M14 58V8"/><path d="M14 10c12-6 20 6 38 0v26c-18 6-26-6-38 0"/>',
      org:'<path d="M10 56V22l18-10v44M28 56V26h26v30M6 56h52M16 28v3M16 38v3M22 25v3M22 35v3M36 34h10M36 42h10"/>'
    };
    const C = [
      ['#/diagnosis/giir', 'giir', 'リンクチン測定', '光に反応し、欠けた並びを直して、身体の中の因子の型をはかる。', '約1分', g && g.type ? `前回　${g.type}型・同期率 ${g.sync}%` : ''],
      ['#/diagnosis/svh', 'svh', 'SVH適性検査', '変異体の型を見分け、現場でどう動くかを決める。合格なら、向いている系列も分かる。', '約3分', mcTrialNote('svh')],
      ['#/diagnosis/survival', 'wild', '野外生存テスト', '街の外で、生き物に出会う。近づいていい相手かどうかを見極める。', '約3分', mcTrialNote('wild')],
      ['#/diagnosis/life', 'life', '200年の人生', '登場人物や、近代文明の人類の年齢を、200年の人生で照合する。', '約10秒', ''],
      ['#/diagnosis/nation', 'nation', '国家適性診断', '質問に答えて、自分に合いそうな国を探す。', '質問に答える', ''],
      ['#/diagnosis', 'org', '企業適性診断', '質問に答えて、向いていそうな企業を探す。', '質問に答える', '']
    ];
    app.innerHTML = `<section class="pl-page"><h1>診断と測定</h1><p class="pl-lede">この世界に暮らすなら、自分はどんな人になるだろう。</p>
      <div class="pl-list">${C.map(c => `<a href="${c[0]}">${c[1] === 'giir' ? mcLinktin() : `<svg viewBox="0 0 64 64" aria-hidden="true">${I[c[1]]}</svg>`}<span><b>${c[2]}</b><span>${c[3]}</span><small>${c[5] || c[4]}</small></span></a>`).join('')}</div></section>`;
    window.scrollTo({ top:0 });
  };
  landed();
})();
