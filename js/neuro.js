/* ==========================================================================
   ニューロシンク表示 — 記事の言葉や部屋の中の物に、情報を重ねて見せる

   設定との対応（記事「ニューロシンク」「立体映像」）:
   - Halo（ヘイロー）… 頭を後ろから包む輪。接続が安定していて、たくさん見える
       記事：視界に入った言葉の情報が、右の余白へ自動で浮かぶ
       部屋：物の名前と説明が、いつも浮かんでいる
   - Navi（ナビ）… 耳につける小さな機器。触れたものだけ見える（最初はこれ）
   - 使わない … 何も表示しない（ニューロシンクを使わない人もいる世界なので、選べるようにする）
   - 表示が見えるのは本人だけ。だから操作のボタンも、画面のじゃまにならない細い線と文字だけにする
   - 記憶補助 … 前にいつ読んだ記事かを思い出させる
   - ガルヒューラの人々はネットを使えないので、部屋でも圏外になる。マイモックは霧で乱れる
   ========================================================================== */
(function(){
  const KEY = 'moonCoreNeuro', READ = 'moonCoreReadAt';
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hover = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch(e){ return d; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch(e){} };
  const clip = (s, n) => { s = String(s || '').replace(/<[^>]*>/g, ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const snd = n => { try { window.MCSound && MCSound.play(n); } catch(e){} };
  let mode = get(KEY, 'navi'); if(!['halo', 'navi', 'off'].includes(mode)) mode = 'navi';

  /* ---------------- 記憶補助：いつ読んだか ---------------- */
  let readAt = {}; try { readAt = JSON.parse(get(READ, '{}')) || {}; } catch(e){}
  const idOf = h => { const m = /^#\/article\/([^/?#]+)/.exec(h || ''); return m ? decodeURIComponent(m[1]) : null; };
  let before = {};                                   // このページを開く前の記録
  function remember(){
    const id = idOf(location.hash);
    if(id && articleById(id)){ before[id] = readAt[id]; readAt[id] = Date.now(); put(READ, JSON.stringify(readAt)); }
  }
  function memory(id){
    const t = readAt[id];
    if(!t) return (typeof tdExplored === 'function' && tdExplored().has(id)) ? '読んだことがある' : 'まだ読んでいない';
    const m = Math.floor((Date.now() - t) / 60000);
    if(m < 3) return 'さっき読んだ';
    if(m < 60) return m + '分前に読んだ';
    if(m < 1440) return Math.floor(m / 60) + '時間前に読んだ';
    return Math.floor(m / 1440) + '日前に読んだ';
  }

  /* ---------------- 言葉ごとの情報 ---------------- */
  const FACTS = {
    nation:['スローガン', '首都', '人口'], org:['分野', '本社', '本部', '主要技術'], creature:['種類', '分布', '特徴'],
    tech:['主な用途', '特徴', '分類'], substance:['主な特徴', '弱点', '特徴'], culture:['国', '特徴', '中心思想'],
    law:['制定年', '目的', '対象分野'], history:['時代', '期間', '原因', '名称'], mutant:['通称', '日本語名称', '分類'], life:['主な用途', '特徴', '利用者']
  };
  function facts(a, n){
    const all = []; (a.sections || []).forEach(s => (s.blocks || []).forEach(b => { if(b.t === 'info') (b.items || []).forEach(i => i && i.label && all.push(i)); }));
    const want = FACTS[a.cat] || [], out = [];
    want.forEach(l => { const i = all.find(x => x.label === l); if(i) out.push(i); });
    all.forEach(i => { if(!out.includes(i)) out.push(i); });
    return out.slice(0, n);
  }
  function weather(a){
    if(a.cat !== 'nation' || typeof tdWeather !== 'function') return null;
    try { const w = tdWeather(a.id, tdNow()); return w && w.climate ? w : null; } catch(e){ return null; }
  }
  const quote = a => { try { return typeof MARKET_LISTED !== 'undefined' && MARKET_LISTED.includes(a.id) ? marketQuote(a.id) : null; } catch(e){ return null; } };
  function oneLine(a){
    const w = weather(a); if(w) return `いま ${w.label}　${tdDegInt(w.cur)}`;
    const q = quote(a); if(q) return `株価 ${marketYen(q.price)}円　${q.change > 0 ? '▲' : q.change < 0 ? '▼' : '±'}${Math.abs(q.pct).toFixed(1)}%`;
    const f = facts(a, 1)[0]; return f ? clip(f.value, 30) : clip(a.lede, 30);
  }
  function cardHtml(id, withOpen){
    const a = articleById(id); if(!a) return '';
    const c = catByKey(a.cat), pic = a.cat === 'nation' ? a.flagUrl : a.imageUrl, w = weather(a), q = quote(a);
    let live = '';
    if(w) live = `<p class="ns-live">いま <b>${w.label}</b>　${tdDegInt(w.cur)}</p>`;
    if(q) live = `<p class="ns-live">株価 <b>${marketYen(q.price)}円</b>　${marketChange(q)}</p>`;
    return `${pic ? `<img class="ns-pic" src="${pic}" alt="" onerror="this.remove()">` : ''}
      <p class="ns-kind">${c ? c.name : ''}<span>${memory(id)}</span></p>
      <h4>${a.title}</h4>
      <p class="ns-lede">${clip(a.lede, 74)}</p>${live}
      <dl>${facts(a, 2).map(f => `<div><dt>${f.label}</dt><dd>${clip(f.value, 34)}</dd></div>`).join('')}</dl>
      ${withOpen ? `<a class="btn btn-primary ns-open" href="#/article/${id}">記事を開く</a>` : ''}`;
  }

  /* ---------------- 表示の土台 ---------------- */
  const NS = 'http://www.w3.org/2000/svg';
  const layer = document.createElement('div'); layer.className = 'ns-layer';
  layer.innerHTML = `<svg class="ns-lines" aria-hidden="true"></svg><div class="ns-notes" aria-hidden="true"></div><div class="ns-card" role="status" hidden></div>
    <div class="ns-sheet" role="dialog" aria-label="ニューロシンクの表示" hidden><button type="button" class="ns-close" aria-label="閉じる">閉じる</button><div></div></div>`;
  document.body.appendChild(layer);
  const lines = layer.querySelector('.ns-lines'), notesEl = layer.querySelector('.ns-notes'), card = layer.querySelector('.ns-card'), sheet = layer.querySelector('.ns-sheet');
  const mk = cls => { const p = document.createElementNS(NS, 'path'); p.setAttribute('class', cls); lines.appendChild(p); return p; };
  const lead = mk('ns-lead');
  const content = () => document.querySelector('#app .content-card');

  /* ---------------- 触れた言葉の情報 ---------------- */
  const LINK = '#app a.autolink[href^="#/article/"], #app a.related-chip[href^="#/article/"]';
  let now = null, wait = 0;
  function show(a){
    const id = idOf(a.getAttribute('href')); if(!id || !articleById(id)) return;
    now = a; card.innerHTML = cardHtml(id); card.hidden = false; layer.classList.add('is-focus');
    place(); card.classList.remove('is-in'); void card.offsetWidth; card.classList.add('is-in');
  }
  function place(){
    if(!now || !now.isConnected){ hide(); return; }
    const rs = now.getClientRects(), r = rs[rs.length - 1] || now.getBoundingClientRect(), box = content(), cr = box && box.contains(now) ? box.getBoundingClientRect() : null;
    const W = innerWidth, H = innerHeight, h = card.offsetHeight, top = 90;
    const side = cr && W - cr.right >= 250;
    let x, y;
    if(side){
      const w = Math.min(300, W - cr.right - 48); card.style.width = w + 'px';
      x = cr.right + 30; y = clamp(r.top - 26, top, Math.max(top, H - card.offsetHeight - 20));
      lead.setAttribute('d', `M${r.left} ${r.bottom + 1}H${cr.right + 8}L${x} ${clamp(r.bottom + 1, y + 14, y + card.offsetHeight - 14)}`);
    } else {
      card.style.width = '300px';
      const down = r.bottom + 22 + h < H - 10; x = clamp(r.left + 22, 12, W - 312); y = down ? r.bottom + 22 : Math.max(top, r.top - 22 - h);
      lead.setAttribute('d', `M${r.right} ${r.bottom + 1}H${r.left}L${x + 1} ${down ? y : y + h}`);
    }
    card.style.transform = `translate(${x}px,${y}px)`;
    lead.style.opacity = 1;
  }
  function hide(){ clearTimeout(wait); now = null; card.hidden = true; lead.style.opacity = 0; layer.classList.remove('is-focus'); }
  document.addEventListener('mouseover', e => {
    if(mode === 'off' || !hover) return;
    const a = e.target.closest && e.target.closest(LINK);
    if(a === now) return;
    clearTimeout(wait);
    if(a) wait = setTimeout(() => show(a), now ? 40 : 130); else if(now) wait = setTimeout(hide, 90);
  });
  document.addEventListener('focusin', e => { if(mode === 'off') return; const a = e.target.closest && e.target.closest(LINK); if(a && a.matches(':focus-visible')) show(a); });
  document.addEventListener('focusout', () => { if(now && now !== document.activeElement && !now.matches(':hover')) hide(); });
  document.addEventListener('keydown', e => { if(e.key === 'Escape'){ hide(); closeSheet(); panelOpen(false); } });
  window.addEventListener('scroll', () => { if(now) place(); wake(); }, { passive:true });
  window.addEventListener('resize', () => { hide(); wake(); });

  /* 指で触る画面：一度目で情報、そこから記事へ */
  function openSheet(html){ sheet.lastElementChild.innerHTML = html; sheet.hidden = false; void sheet.offsetWidth; sheet.classList.add('is-in'); snd('tap'); }
  function closeSheet(){ if(sheet.hidden) return; sheet.classList.remove('is-in'); setTimeout(() => { if(!sheet.classList.contains('is-in')) sheet.hidden = true; }, 220); }
  sheet.querySelector('.ns-close').addEventListener('click', closeSheet);
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest(LINK);
    if(a && mode !== 'off' && !hover && !e.ctrlKey && !e.metaKey){ e.preventDefault(); openSheet(cardHtml(idOf(a.getAttribute('href')), true)); return; }
    if(!sheet.hidden && !sheet.contains(e.target)) closeSheet();
  }, true);

  /* ---------------- Halo：視界に入った言葉を、余白へ自動で浮かべる ---------------- */
  const notes = new Map();          // 記事id → { el, path, a, y }
  let raf = 0, until = 0, last = 0;
  function wake(){ if(mode !== 'halo' || !idOf(location.hash)) return; until = performance.now() + 900; if(!raf){ last = performance.now(); raf = requestAnimationFrame(frame); } }
  function drop(id){ const n = notes.get(id); if(!n) return; notes.delete(id); n.el.classList.remove('is-in'); n.path.style.opacity = 0; setTimeout(() => { n.el.remove(); n.path.remove(); }, 320); }
  function clearNotes(){ [...notes.keys()].forEach(drop); }
  function frame(t){
    raf = 0;
    const box = content(), cr = box && box.getBoundingClientRect();
    if(mode !== 'halo' || !cr || innerWidth - cr.right < 220){ clearNotes(); return; }
    // 「つながる記事」が見えている間は、その下だけを使う（Haloのときは追従させず、読み進めると上へ抜ける）
    const rail = document.querySelector('.article-rail'), rr = rail && rail.getClientRects().length ? rail.getBoundingClientRect() : null, top = Math.max(100, rr && rr.bottom > 0 ? rr.bottom + 20 : 0);
    const H = innerHeight, x = cr.right + 34, w = Math.min(230, innerWidth - x - 20), dt = Math.min(60, t - last); last = t;
    const at = a => { const r = a.getClientRects(); return r[r.length - 1] || a.getBoundingClientRect(); };
    notes.forEach((n, id) => { const y = n.a.isConnected ? at(n.a).bottom : -1; if(y < top || y > H * .93) drop(id); });
    if(notes.size < 3){
      const used = [...notes.values()].map(n => at(n.a).bottom);
      for(const a of box.querySelectorAll('a.autolink')){
        if(notes.size >= 3) break;
        const r = at(a), id = idOf(a.getAttribute('href'));
        if(r.bottom > H * .82) break;
        if(r.bottom < Math.max(H * .16, top + 14) || notes.has(id) || a.closest('.admin-section-block') || used.some(u => Math.abs(u - r.bottom) < 96)) continue;
        const art = articleById(id); if(!art) continue;
        const el = document.createElement('div'); el.className = 'ns-note'; el.innerHTML = `<b>${art.title}</b><span>${oneLine(art)}</span>`;
        notesEl.appendChild(el); notes.set(id, { el, path:mk('ns-thread'), a, y:r.bottom - 12 }); used.push(r.bottom);
        requestAnimationFrame(() => el.classList.add('is-in'));
      }
    }
    // 言葉の高さへ、少し遅れてついてくる
    const list = [...notes.values()].map(n => ({ n, r:at(n.a) })).sort((p, q) => p.r.bottom - q.r.bottom);
    let floor = top, moving = false;
    list.forEach(({ n, r }) => {
      const goal = Math.max(floor, r.bottom - 14); floor = goal + n.el.offsetHeight + 16;
      n.el.style.visibility = n.path.style.visibility = goal + n.el.offsetHeight > H - 8 ? 'hidden' : '';   // 下にはみ出すものは出さない
      n.y += (goal - n.y) * (reduce ? 1 : 1 - Math.pow(.988, dt)); if(Math.abs(goal - n.y) > .4) moving = true; else n.y = goal;
      n.el.style.width = w + 'px'; n.el.style.transform = `translate(${x}px,${n.y.toFixed(1)}px)`;
      n.path.setAttribute('d', `M${r.left} ${r.bottom + 1}H${cr.right + 10}L${x} ${(n.y + 13).toFixed(1)}`); n.path.style.opacity = '';
    });
    if(moving || t < until) raf = requestAnimationFrame(frame);
  }

  /* ---------------- 部屋：物に重なる表示 ----------------
     x, y は部屋の絵（1200×620）の中の位置。d は文字の出る向き（r / l）。sky は窓の空で、その日の天気が出る */
  const ROOM = {
    larliafrus:{ sky:[185, 92], m:[[452, 150, '月脈樹', '葉は、昼は空の色、夜は月の色', 'moon-vein-tree', 'r'], [968, 190, '乾かした薬草', '薬というより、昔からの習慣', '', 'r'], [185, 562, 'ヒカリタケ', '夜になると光る', 'hikari-mushroom', 'r']] },
    belnea:{ sky:[420, 90], m:[[842, 232, 'オーシャンドーム', '浅瀬から深海までを再現', 'belnea', 'l'], [560, 318, 'オアシス', '砂漠だった土地に湧いた水', 'belnea', 'l'], [205, 455, 'ナミの水槽', '水温25℃', '', 'r']] },
    tasumenio:{ sky:[372, 128], m:[[590, 246, '舟の市', '世界中の品が水路に並ぶ', 'tasumenio', 'r'], [1156, 300, '送水管', '街と家をめぐる透明な管', '', 'l'], [398, 372, '帆船の模型', '海は、ここでは毎日の景色', '', 'r']] },
    'chiriludo-ailtsua':{ sky:[510, 92], m:[[418, 170, '氷の塔', '古い氷も、壊さずに残す', 'chiriludo-ailtsua', 'r'], [1075, 372, '雪犬', '寒い日ほど元気', 'snow-dog', 'l'], [342, 390, '灯り', '熱を出さない', '', 'r']] },
    'fumora-skypill':{ sky:[425, 96], m:[[590, 176, 'フレモア', '層を積み上げた首都', 'fumora-skypill', 'r'], [150, 172, 'フーモラの路線図', '国ごと、ゆっくり回っている', 'fumora-skypill', 'r'], [818, 352, 'スカイラリスパフェ', '塔と輪をかたどった名物', '', 'l']] },
    maimok:{ sky:[470, 78], m:[[495, 205, 'ホテルの看板', 'いまも点いたまま', 'maimok', 'l'], [604, 300, '霧', '昼に濃くなる', 'maimok', 'l'], [150, 330, '客室', '毎朝だれかが整えている', 'robot', 'r']] },
    sertcity:{ sky:null, m:[[622, 118, 'セルトタワー', '天井を抜けて、さらに上へ', 'sertcity', 'r'], [268, 318, 'アンドロイド', '待機中', 'android', 'l'], [118, 230, '情報設備', '外の天気に左右されない', '', 'r']] },
    hubert:{ sky:[742, 84], m:[[508, 168, '研究塔', '中央都市の真ん中に立つ', 'hubert', 'r'], [806, 424, '猫', '声をかけても、たぶん来ない', 'cat-culture', 'r'], [690, 478, '猫の寝床', '在室中', 'cat-culture', 'r']] },
    yuretsuea:{ sky:[790, 92], m:[[530, 152, 'ツェンタル・ネヘタ', '数百年、正確に動き続ける', 'yuretsuea', 'r'], [200, 290, 'オルン', '名前をもらった時計', 'yuretsuea', 'r'], [122, 128, '工具の壁', '直すための道具が揃う', '', 'r']] },
    kyuma:{ sky:[470, 52], m:[[240, 118, '空中都市の遺構', '約30万年前', 'ancient-civilization', 'r'], [962, 176, '天翼紋の拓本', '意味は分かっていない', 'tenyoku-mon', 'r'], [276, 344, '発掘現場', '見つかれば、工事は止まる', 'kyuma', 'r']] },
    niporan:{ sky:[320, 84], m:[[402, 176, '東京', '八つの大都市の一つ', 'niporan', 'l'], [1030, 288, '龍教の言葉', '龍とは姿ではない、理である', 'dragon-religion', 'l'], [634, 474, '湯のみ', 'まだ温かい', '', 'r']] },
    orgaron:{ sky:[585, 92], m:[[258, 104, 'バルベルクの塔', '監視塔を改めた芸術建築', 'orgaron', 'r'], [432, 250, 'フォルネータ大劇場', '運河の正面に建つ', 'orgaron', 'r'], [92, 420, '描きかけの絵', '窓の外と同じ運河', '', 'r']] },
    sanrudo:{ sky:[565, 104], m:[[508, 150, '黄金区域', '欲望と熱狂の街並み', 'sanrudo', 'l'], [840, 190, '白金区域', '信用と契約の街並み', 'sanrudo', 'l'], [148, 292, '仮面', '今日はどれを選ぶか', '', 'r']] },
    wonhead:{ sky:[200, 88], m:[[522, 132, '百層屋台街', '世界中の料理が集まる', 'wonhead', 'r'], [1016, 336, '蒸籠', '火を使わずに蒸す', '', 'r'], [300, 268, '屋台通り', '湯気の向こうに長机が続く', 'wonhead', 'r']] }
  };
  function room(how){
    const st = document.getElementById('rm-stage'); if(!st) return;
    let el = document.getElementById('ns-room');
    if(!el){ el = document.createElement('div'); el.id = 'ns-room'; el.className = 'ns-room'; const v = document.createElement('div'); v.className = 'ns-view'; st.parentNode.insertBefore(v, st); v.append(st, el); }
    const act = document.querySelector('.rm-chip.is-active'), id = act ? act.getAttribute('href').split('/').pop() : '', hint = document.querySelector('.rm-hint');
    if(hint && !document.getElementById('ns-toggle')){
      const b = document.createElement('button'); b.type = 'button'; b.id = 'ns-toggle'; b.className = 'btn btn-ghost ns-toggle'; hint.after(b);
      b.addEventListener('click', () => set(mode === 'halo' ? 'navi' : 'halo'));
    }
    const tg = document.getElementById('ns-toggle'); if(tg){ tg.textContent = mode === 'halo' ? 'Haloを外す' : 'Haloをつけて部屋を見る'; tg.setAttribute('aria-pressed', mode === 'halo'); }
    el.className = 'ns-room is-' + mode + (id === 'maimok' ? ' is-noisy' : '') + (how === 'boot' ? ' is-boot' : '');
    if(mode === 'off'){ el.innerHTML = ''; return; }
    if(id === 'garhyura'){ el.innerHTML = '<p class="ns-dead"><b>接続できません</b>この国では、ネットワークが使われていない</p>'; return; }
    const R = ROOM[id]; if(!R){ el.innerHTML = ''; return; }
    const m = R.m.slice(), w = R.sky && tdWeather(id, tdNow());
    if(w) m.unshift([R.sky[0], R.sky[1], tdDegInt(w.cur), id === 'maimok' ? '受信が乱れています' : w.label, '', 'r', 1]);
    el.innerHTML = m.map(([x, y, t, s, link, d, sky], i) => {
      const body = `<span class="ns-tag"><b>${t}</b><small>${s}</small></span>`, at = `class="ns-mark is-${d}${sky ? ' is-sky' : ''}${d === 'r' && x > 760 ? ' is-far' : ''}" style="left:${(x / 12).toFixed(2)}%;top:${(y / 6.2).toFixed(2)}%;--i:${i};--x:${(x / 1200).toFixed(3)}" data-i="${i}"`;
      return link ? `<a ${at} href="#/article/${link}">${body}</a>` : `<button type="button" ${at}>${body}</button>`;
    }).join('');
    if(mode === 'halo') el.insertAdjacentHTML('beforeend', `<span class="ns-sweep"></span><span class="ns-frame"></span>`);
    el.querySelectorAll('.ns-mark').forEach(k => {
      if(hover) k.addEventListener('mouseenter', () => snd('hover'));
      k.addEventListener('click', e => { if(hover) return; e.preventDefault(); e.stopPropagation(); const [, , t, s, link] = m[+k.dataset.i]; openSheet(`<h4>${t}</h4><p class="ns-lede">${s}</p>${link ? `<a class="btn btn-primary ns-open" href="#/article/${link}">記事を開く</a>` : ''}`); });
    });
  }

  /* ---------------- 選ぶ画面（⋯メニューから） ---------------- */
  const HALO = `<svg viewBox="0 0 96 64" aria-hidden="true"><path class="d-b" d="M17 37C10 14 28 8 48 8s38 6 31 29"/><path class="d-a" d="M17 37C10 14 28 8 48 8s38 6 31 29"/><path class="d-h" d="M22 20C29 13 38 11.500 48 11.500"/><path class="d-p" d="M12.500 34c-1.500 7 0 14 5 18 3.500 2.500 7 0 6-4-1-5-1-9-1.500-14-.5-4.500-8.500-5-9.500 0zM83.500 34c1.500 7 0 14-5 18-3.500 2.500-7 0-6-4 1-5 1-9 1.500-14 .5-4.500 8.500-5 9.500 0z"/><circle class="d-l" cx="17.500" cy="40" r="1.700"/><circle class="d-l" cx="78.500" cy="40" r="1.700"/></svg>`;
  const NAVI = `<svg viewBox="0 0 96 64" aria-hidden="true"><path class="d-b" d="M38 20C44 6 66 10 65 30c-.5 8-4 13-9 16"/><path class="d-a" d="M38 20C44 6 66 10 65 30c-.5 8-4 13-9 16"/><path class="d-h" d="M46 14.500c5-3 11-1.500 14 4"/><circle class="d-p" cx="36" cy="26" r="9.500"/><rect class="d-p" x="42" y="38" width="17" height="14" rx="7" transform="rotate(-18 50 45)"/><circle class="d-l" cx="36" cy="26" r="2"/></svg>`;
  const NONE = `<svg viewBox="0 0 96 64" aria-hidden="true"><path class="d-n" d="M56 12c-14-5-25 5-23 18 1 6 4 8 5 13s3 10 8 10c6 0 6-6 9-11s9-8 9-16c0-6-3-12-8-14zM53 21c-7-3-12 2-11 8 .5 4 4 4 4 8"/></svg>`;
  const panel = document.createElement('div'); panel.className = 'ns-panel'; panel.hidden = true; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'ニューロシンク');
  panel.innerHTML = `<h3>ニューロシンク</h3><p>記事の言葉や部屋の物に、情報を重ねて見る。見えているのは、あなただけ。</p>
    ${[['halo', HALO, 'Halo', '視界に入ったものが、自動で浮かぶ'], ['navi', NAVI, 'Navi', '触れたものだけ、そっと見える'], ['off', NONE, 'つけない', '何も重ねずに読む']].map(([k, p, n, s]) =>
      `<label class="ns-opt">${p}<span><b>${n}</b><small>${s}</small></span><input type="radio" name="ns-mode" value="${k}"></label>`).join('')}
    <a href="#/article/neuro-sync">ニューロシンクとは</a>`;
  document.body.appendChild(panel);
  function panelOpen(v){ panel.hidden = !v; if(v){ const r = panel.querySelector(`input[value="${mode}"]`); r.checked = true; r.focus({ preventScroll:true }); } }
  panel.addEventListener('change', e => { if(e.target.name === 'ns-mode') set(e.target.value); });
  document.addEventListener('click', e => {
    if(e.target.closest && e.target.closest('[data-act="neuro"]')){ setTimeout(() => panelOpen(true), 0); return; }
    if(!panel.hidden && !panel.contains(e.target)) panelOpen(false);
  });

  function set(m){
    if(m === mode) return; const prev = mode; mode = m; put(KEY, m); document.documentElement.dataset.neuro = m;
    const was = document.querySelector('.hx') ? null : prev;
    hide(); clearNotes(); clearTimeout(fxWait);
    if(reduce){ room(); if(m === 'halo') wake(); return; }
    document.querySelectorAll('.hx,.ns-link').forEach(x => x.remove());
    if(m === 'halo'){ snd('haloOn'); halo(true); room('boot'); setTimeout(wake, 1500); }
    else if(was === 'halo'){ snd('haloOff'); halo(false); const el = document.getElementById('ns-room'), tg = document.getElementById('ns-toggle'); if(tg) tg.textContent = 'Haloをつけて部屋を見る';
      if(el){ el.classList.add('is-leaving'); } fxWait = setTimeout(() => { room(); if(m === 'navi') link(m); }, 760); }
    else { room(); if(m === 'navi'){ snd('toggleOn'); link(m); } else snd('back'); }
  }
  let fxWait = 0;
  // Navi：耳元で小さく灯る
  function link(){ const s = document.createElement('div'); s.className = 'ns-link is-navi'; s.innerHTML = '<i></i>'; document.body.appendChild(s); setTimeout(() => s.remove(), 1300); }
  /* Haloの付け外し。実際の頭につける機器と同じ順番にする：
     つける … 左右の耳当てが後ろから回りこんで留まる → 灯りがつく → 光の輪が額の上でつながる → 瞳を見つける → 表示が始まる
     外す   … 表示が消える → 光の輪が左右へ戻る → 灯りが消える → 耳当てが離れていく */
  const PAD = k => `<svg class="hx-pad is-${k}" viewBox="0 0 210 460" aria-hidden="true"><defs>
      <linearGradient id="hxS${k}" x2=".9" y2=".35"><stop stop-color="#7d8ea3"/><stop offset=".45" stop-color="#eef3f8"/><stop offset=".72" stop-color="#fff"/><stop offset="1" stop-color="#a9b8c9"/></linearGradient>
      <linearGradient id="hxC${k}"><stop stop-color="#1b2433"/><stop offset=".6" stop-color="#3a475a"/><stop offset="1" stop-color="#141b27"/></linearGradient></defs>
      <path d="M0 8C62 26 108 72 124 138L66 146C56 104 34 74 0 58Z" fill="url(#hxS${k})"/><path d="M0 9C62 27 107 73 123 138" fill="none" stroke="#fff" stroke-width="2.500" opacity=".8"/><path d="M0 57C34 73 56 103 66 146" fill="none" stroke="#8496ab" stroke-width="1.500"/>
      <path d="M0 96C78 92 142 142 150 236C156 330 98 398 0 404Z" fill="#0a1220" opacity=".3" transform="translate(7 9)"/>
      <path d="M0 96C78 92 142 142 150 236C156 330 98 398 0 404Z" fill="url(#hxS${k})"/><path d="M0 96C78 92 142 142 150 236C156 330 98 398 0 404" fill="none" stroke="#8496ab" stroke-width="1.500"/>
      <path d="M0 150C54 148 96 182 100 242C104 304 64 346 0 350Z" fill="url(#hxC${k})"/><path d="M0 164C46 162 82 192 86 242C90 296 54 332 0 336" fill="none" stroke="#56657a" stroke-width="2" stroke-dasharray="3 5"/>
      <path class="hx-led" d="M56 118C100 138 126 178 130 236C133 290 112 338 70 366"/></svg>`;
  function halo(on){
    const d = document.createElement('div'); d.className = 'hx ' + (on ? 'is-on' : 'is-off'); d.setAttribute('aria-hidden', 'true');
    d.innerHTML = `<div class="hx-tone"></div><svg class="hx-arc" viewBox="0 0 1000 600" preserveAspectRatio="none"><path pathLength="100" d="M0 330C6 120 210 16 500 16"/><path pathLength="100" d="M1000 330C994 120 790 16 500 16"/></svg>
      ${PAD('l')}${PAD('r')}<svg class="hx-eye" viewBox="0 0 200 200"><circle cx="100" cy="100" r="78"/><circle cx="100" cy="100" r="50" pathLength="100"/><circle class="hx-dot" cx="100" cy="100" r="4"/></svg><p class="hx-say"></p>`;
    document.body.appendChild(d); const say = d.querySelector('.hx-say'), tell = (t, ms) => setTimeout(() => { if(d.isConnected){ say.classList.remove('is-in'); void say.offsetWidth; say.textContent = t; say.classList.add('is-in'); } }, ms);
    const id = location.hash.startsWith('#/room/') ? location.hash.slice(7) : '';
    if(on){ tell('瞳を確認しています', 820); tell(id === 'garhyura' ? 'つながる先がありません' : id === 'maimok' ? '接続しました　受信が乱れています' : '接続しました', 1420); } else tell('表示を終えます', 60);
    setTimeout(() => d.remove(), on ? 2700 : 1500);
  }

  /* ---------------- 画面の移動に合わせる ---------------- */
  function enter(){ hide(); closeSheet(); panelOpen(false); clearNotes(); remember(); if(location.hash.startsWith('#/room')) room(); setTimeout(wake, 700); }
  window.addEventListener('hashchange', () => setTimeout(enter, 0));
  // 感情安定化補助：Haloをつけたまま長く読んでいたら、一度だけ休憩をすすめる
  let busy = 0, told = false;
  setInterval(() => { if(document.hidden || mode !== 'halo' || told) return; if(++busy >= 25){ told = true; if(typeof toastMsg === 'function') toastMsg('25分ほど続けて見ています。少し目を休めませんか。'); } }, 60000);
  document.documentElement.dataset.neuro = mode;
  enter();
})();
