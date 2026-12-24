/* カテゴリーごとの顔：標本台（特殊物質）・対策端末（変異体）・観察カード（生物）・時代の帯（歴史）・社章（組織）・条文の綴り（法律） */
(function(){
  const info = (a, ...keys) => { for(const s of a.sections) for(const b of s.blocks) if(b.t === 'info') for(const i of b.items) if(keys.includes(i.label)) return i.value; return ''; };
  const adm = a => typeof isAdmin !== 'undefined' && isAdmin && a.admin;
  const badge = a => adm(a) ? '<span class="admin-article-label">ADMIN</span>' : '';
  const cls = a => adm(a) ? ' admin-article' : '';
  const flag = n => n && n.flagUrl ? `<img class="fc-flag" src="${n.flagUrl}" alt="" loading="lazy" decoding="async">` : '';
  const snd = k => window.MCSound && MCSound.play(k);
  const art = id => articleById(id);

  /* ================= 組織：社章と本拠地の国旗 ================= */
  window.orgCard = a => { const n = mcCrestHome(a.id), type = (info(a, '企業タイプ').match(/【(\w+)】([^（]*)/) || []);
    return `<a class="article-card fc-row${mcCrest(a.id) ? '' : ' no-pic'}${cls(a)}" href="#/article/${a.id}">${mcCrest(a.id)}<span class="fc-body"><span class="article-card-title">${badge(a)}${a.title}</span>
      ${n || type[1] ? `<span class="fc-meta">${n ? `<span class="fc-home">${flag(n)}${n.title}</span>` : ''}${type[1] ? `<span class="fc-type"><b>${type[1]}</b>${type[2]}</span>` : ''}</span>` : ''}
      <span class="article-card-lede">${a.lede}</span></span></a>`; };

  /* ================= 生物：観察カード ================= */
  window.creatureCard = a => {
    const where = info(a, '分布', '主な分布', '生息地'), feat = info(a, '特徴'), danger = info(a, '危険性', '危険度', '毒性');
    const n = ARTICLES.filter(x => x.cat === 'nation').find(x => where.includes(x.title));
    return `<a class="article-card fc-obs${cls(a)}" href="#/article/${a.id}">${mcCrestColor(a.id) ? `<span class="fc-plate" style="--cb:${mcCrestColor(a.id)}">${mcEmblem(a)}</span>` : '<span class="fc-plate is-empty"><i>絵はまだない</i></span>'}<span class="fc-body">
      <span class="article-card-title">${badge(a)}${a.title}</span><span class="fc-kind">${info(a, '種類', '分類')}</span>
      <span class="fc-dl">${where ? `<span><i>${info(a, '分布', '主な分布') ? '分布' : '生息地'}</i><em>${n ? flag(n) : ''}${where}</em></span>` : ''}${feat ? `<span><i>特徴</i><em>${feat}</em></span>` : `<span><em>${a.lede}</em></span>`}${danger ? `<span class="is-danger"><i>危険</i><em>${danger}</em></span>` : ''}</span></span></a>`; };

  /* ================= 特殊物質：標本台 ================= */
  // [状態の名前, 地の色, 演出, 説明]。説明はすべて記事に書かれていること
  const SPEC = {
    anazanium:[['未充電', '#8b95a3', '', '柔らかく、切る、つなぐ、形を作るといった加工ができる。'], ['蓄電', '#2f74e6', 'glow', '大量の電気を閉じ込め、硬くなる。素手で触れても感電しない。'], ['過充電', '#d5322c', 'shake', '結晶が崩れ始め、有害な物質を出す危険な状態。']],
    framanium:[['常温', '#d9632c', '', '子陽炉の炉心を支える素材。'], ['超高温', '#f0912f', 'heat', '結晶はほとんど変わらず、性能を保つ。'], ['急に冷やす', '#8c6b62', 'crack', '結晶が傷み、熱への強さを大きく失う。']],
    dulsnium:[['常温', '#2e9a8f', '', 'ダイヤモンドに匹敵する硬さで、とても軽い。'], ['ほどよい低温', '#4fa9c4', 'soft', '結晶の作りが変わり、切る、曲げる、繊維にする加工ができる。'], ['冷やしすぎ', '#7d9db0', 'frost', 'かえって加工できなくなる。'], ['高温', '#a5704f', 'crack', '結晶が崩れ始め、強さが落ちる。']],
    'dark-energy':[['見る', '#3b2f73', 'dim', '目には見えない。物質ではなく、容器にも入らない。'], ['揺らぎを測る', '#5140a0', 'ripple', '空間のごく小さな揺らぎとして、観測装置でとらえられる。']],
    'hyper-edge-mineral':[['刃先 50nm未満', '#2c2c36', '', '割ったばかりの断面。鋭すぎて、金属はほとんど切れない。'], ['0.2〜0.5μm', '#3d3d52', 'cut', '最もよく切れる厚み。金属も切断する。'], ['2μm以上', '#4a4a50', '', '厚くなるほど、ふつうの刃物と同じように切れ味が落ちる。']],
    'room-temp-superconductor':[['これまでの材料', '#5b6d8c', 'frost', '極低温でなければ、電気抵抗はゼロにならない。'], ['目指す姿', '#4a86b8', 'flow', '室温で電気抵抗をゼロにする。まだ研究の段階にある。']],
    stillstone:[['風が強い', '#6f909c', 'wave3', '石の上でも、海はふつうに荒れる。'], ['風が弱い', '#7ea3ae', 'wave1', '波が早く収まり、水面が穏やかになる。'], ['風が止まる', '#6b9fb0', 'mirror', '揺れがほとんど消え、海が鏡になる。「硝子海」。']]
  };
  const FX = {
    crack:'<path d="M52 4L46 24L56 38L44 56L54 72L47 96M46 24L30 32M56 38L74 44M44 56L26 64M54 72L70 80"/>',
    cut:'<path class="fx-cut" d="M6 88L94 60"/><path class="fx-chip" d="M6 94H94V66L6 94Z"/>',
    flow:'<path class="fx-flow" d="M2 50H98M2 32H98M2 68H98"/>',
    ripple:'<circle class="fx-rip" cx="50" cy="50" r="30"/><circle class="fx-rip" cx="50" cy="50" r="30"/><circle class="fx-rip" cx="50" cy="50" r="30"/>',
    wave3:'<path class="fx-wave" d="M-40 92Q-30 78 -20 92T0 92T20 92T40 92T60 92T80 92T100 92T120 92"/>', wave1:'<path class="fx-wave is-slow" d="M-40 93Q-30 89 -20 93T0 93T20 93T40 93T60 93T80 93T100 93T120 93"/>', mirror:'<path d="M4 93H96"/>'
  };
  // カテゴリーでは、ほかと同じ絵つきのカードを並べる
  window.faceSubstance = arts => `<div class="article-grid">${arts.map(a => { const sym = info(a, '元素記号'), num = info(a, '原子番号');
    return `<a class="article-card fc-row${mcCrest(a.id) ? '' : ' no-pic'}${cls(a)}" href="#/article/${a.id}">${mcCrest(a.id)}<span class="fc-body"><span class="article-card-title">${badge(a)}${a.title}</span><span class="fc-meta"><span class="fc-type">${sym ? `<b>${sym}</b>原子番号 ${num}` : info(a, '分類') || '元素ではない鉱物'}</span></span><span class="article-card-lede">${a.lede}</span></span></a>`; }).join('')}</div>`;
  // 状態を変えられる標本台は、その物質の記事の頭に置く
  window.substanceStage = a => SPEC[a.id] ? `<div class="sb" data-id="${a.id}"><div class="sb-case"><div class="sb-stand"><div class="sb-plate">${mcCrest(a.id)}<svg class="sb-fx" viewBox="0 0 100 100" aria-hidden="true"></svg></div><span class="sb-ring"></span></div></div>
      <div class="sb-note"><p class="sb-h">状態を変えてみる</p><div class="sb-try" role="group" aria-label="状態を変える">${SPEC[a.id].map(s => `<button type="button">${s[0]}</button>`).join('')}</div><p class="sb-say" aria-live="polite"></p></div></div>` : '';
  function bindSubstance(root){
    const box = root.querySelector('.sb'), plate = box.querySelector('.sb-plate'), bs = box.querySelectorAll('.sb-try button');
    const state = i => { const [, col, fx, say] = SPEC[box.dataset.id][i]; plate.dataset.fx = fx; plate.querySelector('.crest').style.setProperty('--cb', col); box.querySelector('.sb-fx').innerHTML = FX[fx] || ''; box.style.setProperty('--sc', col);
      box.querySelector('.sb-say').textContent = say; bs.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); };
    bs.forEach((b, i) => b.addEventListener('click', () => { snd('tap'); state(i); })); state(0);
  }

  /* ================= 変異体：対策端末 ================= */
  const CODE = [
    ['I', 'India', '即時型', '変異体', '数秒〜数分', 100, '急激に体が変わり、攻撃性が高い。見つけたときには、変異が終わっていることが多い。', 'variant'],
    ['P', 'Papa', '進行型', '変異体', '数時間〜数日', 60, '部位ごとに変異し、能力が段階的に現れる。途中で観測できるため、対策の判断が分かれ目になる。', 'variant'],
    ['D', 'Delta', '遅行型', '変異体', '数週間', 24, '少しずつ能力が変わる。初期の発見が難しく、社会に潜むおそれが高い。', 'variant'],
    ['S', 'Sierra', '上位変異種', '変異体', '', 0, 'ほかの個体の情報をため込み、自分をさらに最適化する。長く存在すると、マザーになる可能性がある。', 'variant'],
    ['Y', 'Yankee', '幼体', '純粋種', '', 0, '純粋種の初期段階。単体の力は低い場合もあるが、成長して上位の個体へ移る。', 'pure-variant'],
    ['A', 'Alpha', '適応種', '純粋種', '', 0, '成熟した標準の純粋種。多くのコロニーで中心になる。', 'pure-variant'],
    ['E', 'Echo', '特異種', '純粋種', '', 0, '通常と違う構造を持つ純粋種。マザーが特定の目的のために作ることが多い。', 'pure-variant']];
  const mLink = (id, name) => { const a = art(id); return a ? `<a class="tm-link${cls(a)}" href="#/article/${id}">${mcCrest(id)}<b>${name || a.title}</b></a>` : ''; };
  window.faceMutant = arts => {
    const used = new Set(['eio-evolion', 'giir-linktin', 'aios-option', 'variant', 'pure-variant', 'special-variant', 'evolution-disease', 'three-element-theory', 'mother-colony', 'dominion', 'kansai-disaster']), rest = arts.filter(a => !used.has(a.id)), d = typeof tdNow === 'function' ? tdNow() : new Date();
    return `<div class="mv-tabs" role="group" aria-label="見せ方"><button type="button" data-v="fig">図で見る</button><button type="button" data-v="doc">資料で見る<small>${arts.length}件</small></button></div>
      <div class="mv" data-v="fig"><div class="tm"><div class="tm-head"><div><b>変異体対策端末</b><span>S.V.H. 公開情報　統合暦2026年${d.getMonth() + 1}月${d.getDate()}日</span></div><span class="tm-live">接続中</span></div>
      <a class="tm-zone${cls(art('kansai-disaster'))}" href="#/article/kansai-disaster">${mcCrest('kansai-disaster')}<span><b>関西封鎖区</b>発生から12年。いまも終息していない</span><em>継続中</em></a>
      <section><h2>変異が起きるまで</h2><div class="tm-flow">${mLink('eio-evolion', 'EIO')}<i></i>${mLink('giir-linktin', 'GIIR')}<i></i>${mLink('aios-option', 'AIOS')}<i></i>${mLink('variant', '変異体')}</div>
        <p>外から来た情報因子EIOがGIIRに働きかけ、AIOSが成立すると変異体になる。</p><div class="tm-side">${mLink('evolution-disease')}${mLink('three-element-theory', '三要素理論')}</div></section>
      <section><h2>識別コード</h2><div class="tm-codes" role="group" aria-label="識別コード">${['変異体', '純粋種'].map(g => `<div><span>${g}</span>${CODE.map((c, i) => c[3] === g ? `<button type="button" data-i="${i}"><b>${c[0]}</b><small>${c[1]}</small></button>` : '').join('')}</div>`).join('')}</div><div class="tm-code" aria-live="polite"></div>
        <div class="tm-side">${mLink('pure-variant', '純粋種')}${mLink('special-variant', '特異種')}</div></section>
      <section><h2>広がりの段階</h2><ol class="tm-stage"><li><span class="tm-spread s1"></span><b>Nest</b>局所的な領域。早く見つければ封鎖できる</li><li><span class="tm-spread s2"></span><b>Node</b>領域どうしがつながり、純粋種が生まれ始める。マザーの特定が必要</li><li><span class="tm-spread s3"></span><b>Dominion</b>地域全体が一つの生命圏になる。浄化できず、封じ込めるしかない</li></ol>
        <div class="tm-side">${mLink('mother-colony', 'マザーとコロニー')}${mLink('dominion', 'ドミニオン')}</div></section></div>
      ${rest.length ? `<div class="article-grid">${rest.map(catCard).join('')}</div>` : ''}</div>
      <div class="mv" data-v="doc" hidden><div class="article-grid">${arts.map(catCard).join('')}</div></div>`; };
  function bindMutant(root){
    const tabs = root.querySelectorAll('.mv-tabs button'), view = v => { tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); root.querySelectorAll('.mv').forEach(d => { d.hidden = d.dataset.v !== v; }); try { sessionStorage.moonCoreMutantView = v; } catch(e){} };
    let first = 'fig'; try { if(sessionStorage.moonCoreMutantView === 'doc') first = 'doc'; } catch(e){}
    tabs.forEach(b => b.addEventListener('click', () => { snd('tap'); view(b.dataset.v); })); view(first);
    const box = root.querySelector('.tm-code'), bs = root.querySelectorAll('.tm-codes button');
    const show = i => { const c = CODE[i]; box.innerHTML = `<b>${c[0]}</b><div><h3>${c[2]}<small>${c[3]}</small></h3>${c[4] ? `<p class="tm-speed"><span>発症まで</span><i style="--w:${c[5]}%"></i><em>${c[4]}</em></p>` : ''}<p>${c[6]}</p></div>`; bs.forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === i)); };
    bs.forEach(b => b.addEventListener('click', () => { snd('tap'); show(+b.dataset.i); })); show(0);
  }

  /* ================= 法律：条文の綴り ================= */
  const NEXT = { 'world-ethics-law':'1832年の改正法へ', 'world-peace-treaty':'1140年に大規模改定' };
  window.faceLaw = arts => {
    const y = a => +(info(a, '制定年', '制定時期', '制定').match(/(\d{3,4})/) || [])[1] || 0, dated = arts.filter(y).sort((p, q) => y(p) - y(q) || /年代/.test(info(p, '制定時期')) - /年代/.test(info(q, '制定時期'))), rest = arts.filter(a => !y(a));
    const sheet = a => { const v = info(a, '制定年', '制定時期', '制定').replace('統合暦', ''), t = info(a, '分類') || info(a, '分野'), w = info(a, '対象分野', '対象', '目的', '主な目的', '役割', '基本原則');
      return `<li class="lw-item">${v ? `<div class="lw-year"><small>統合暦</small><b>${v.replace(/（.*/, '').replace(/年$/, '')}</b>${NEXT[a.id] ? `<em>${NEXT[a.id]}</em>` : ''}</div>` : ''}<a class="lw-sheet${cls(a)}" href="#/article/${a.id}"><span class="lw-seal">${mcCrest(a.id)}</span><span class="lw-text"><small>${t}</small><b>${badge(a)}${a.title}</b><span>${a.lede}</span>${w ? `<i><em>${info(a, '対象分野', '対象') ? '対象' : '目的'}</em>${w}</i>` : ''}</span></a></li>`; };
    return `<h2 class="history-era-title lw-h">制定の順<span class="history-era-years">${dated.length}件</span></h2><ol class="lw">${dated.map(sheet).join('')}</ol>
      ${rest.length ? `<h2 class="history-era-title lw-h">制度としくみ<span class="history-era-years">${rest.length}件</span></h2><ul class="lw lw-flat">${rest.map(sheet).join('')}</ul>` : ''}`; };

  /* ================= 歴史：時代の帯 ================= */
  const ERAS = [
    { k:'ancient', n:'古代文明', y:'約30万年前（推定）', ids:['ancient-civilization', 'tenyoku-mon'] },
    { k:'modern', n:'近代文明', y:'約1万年前', ids:['modern-civilization', 'mikaminoyama-incident', 'modern-strange-records', 'modern-excavation'] },
    { k:'ice', n:'氷河期', y:'約八千年', ids:['ice-age', 'frostan-civilization'] },
    { k:'restart', n:'再始動期', a:0, b:199, ids:['human-civilization-restart', 'laroneia', 'hillronde', 'ferres-nigra'] },
    { k:'steam', n:'スチームパンク時代', a:200, b:463, ids:['steam-punk-era', 'gear-war', 'blood-altar'] },
    { k:'postwar', n:'戦後復興時代', a:464, b:899, ids:['garhyura-foundation', 'gara-hirusu', 'orgaron-military-abandonment', 'wolputas-spinophen-development', 'orgaron-cultural-shift', 'orgaron-figures', 'tasumenio-foundation'] },
    { k:'revival', n:'世界復興以後', a:900, b:1499, ids:['ship-sinking-incident', 'sanrudo-triad-balance'] },
    { k:'transition', n:'高度文明移行期', a:1500, b:1957, ids:[] },
    { k:'space', n:'宇宙・変異体の時代', a:1958, b:2026, ids:['space-territory-dispute', 'millennium-festival'] }];
  const yr = e => e.a === undefined ? e.y : `${String(e.a).padStart(3, '0')}〜${e.b === 2026 ? '現在' : e.b + '年'}`;
  const evYear = ev => { const m = ev.era.match(/^統合暦(\d+)/); return m ? +m[1] : null; };
  const eraKey = ev => { const y = evYear(ev); if(y === null) return /氷河期/.test(ev.title) ? 'ice' : /古代/.test(ev.era) ? 'ancient' : 'modern'; const e = ERAS.find(x => x.a !== undefined && y >= x.a && y <= x.b); return e ? e.k : 'space'; };
  const col = k => mcEraColor(k);
  window.mcEraKey = eraKey; window.mcEraHead = k => { const e = ERAS.find(x => x.k === k); return `<div class="tl-era" id="te-${k}" style="--ec:${col(k)}">${mcCrest(k)}<b>${e.n}</b><span>${yr(e)}</span></div>`; };
  // 上は30万年の本当の長さ、下は時代を選ぶカード
  window.eraBand = () => `<div class="eb"><div class="eb-long" aria-hidden="true"><span style="left:0;width:26%;background:linear-gradient(90deg,${col('ancient')} 30%,transparent)"></span><span style="left:95.6%;width:.95%;background:${col('modern')}"></span><span style="left:96.6%;width:2.66%;background:${col('ice')}"></span><span class="eb-now"></span></div>
      <p class="eb-cap">30万年を一本に並べると、統合暦の二千年は右端の赤い線だけになる。</p>
      <div class="eb-keys">${ERAS.map(e => `<button type="button" data-era="${e.k}" style="--ec:${col(e.k)}">${mcCrest(e.k)}<span><b>${e.n}</b><small>${yr(e)}</small></span></button>`).join('')}</div></div>`;
  const major = /再始動|歯車戦争|建国|成立|宣言|協定|開始|実用化|制定|設立|確認|災害|改称|完成|発見/;
  window.faceHistory = () => { const all = ARTICLES.filter(a => a.cat === 'history'), placed = new Set(ERAS.flatMap(e => e.ids)), rest = all.filter(a => !placed.has(a.id));
    const card = a => `<a class="article-card${cls(a)}" href="#/article/${a.id}"><div class="article-card-title">${badge(a)}${a.title}</div><div class="article-card-lede">${a.lede}</div></a>`;
    const pickEv = k => { const l = TIMELINE.filter(e => eraKey(e) === k && evYear(e) !== null), m = l.filter(e => major.test(e.title)), s = m.length >= 5 ? m : l, n = Math.min(6, s.length); return Array.from({ length:n }, (_, i) => s[Math.round(i * (s.length - 1) / Math.max(1, n - 1))]); };
    const sec = (e, list) => { const ev = e.a !== undefined && !list.length ? pickEv(e.k) : [];
      return `<section class="er" id="er-${e.k}" style="--ec:${col(e.k) || '#64748b'}"><div class="er-side">${mcCrest(e.k)}<h2>${e.n}</h2><p>${yr(e)}</p>${e.k !== 'ancient' && col(e.k) ? `<a class="er-tl" href="#/history/timeline" data-tl="${e.k}">この時代の年表</a>` : ''}</div><div class="er-main">${ev.length ? `<ol class="er-ev">${ev.map(v => `<li><b>${String(evYear(v)).padStart(3, '0')}</b><span>${v.title}</span></li>`).join('')}</ol>` : ''}${list.length ? `<div class="article-grid">${list.map(card).join('')}</div>` : ''}</div></section>`; };
    return eraBand() + ERAS.map(e => sec(e, e.ids.map(id => all.find(a => a.id === id)).filter(Boolean))).join('') + (rest.length ? sec({ k:'calendar-eras', n:'時代をまたぐ資料', y:'' }, rest) : ''); };

  /* ---- 描いたあとの結びつけ ---- */
  window.bindFaces = () => { const app = document.getElementById('app'); if(app.querySelector('.sb')) bindSubstance(app); if(app.querySelector('.tm')) bindMutant(app);
    app.querySelectorAll('.eb [data-era]').forEach(b => b.addEventListener('click', () => { const t = document.getElementById('er-' + b.dataset.era) || document.getElementById('te-' + b.dataset.era); snd('tap'); if(t) t.scrollIntoView({ block:'start', behavior:matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }));
    app.querySelectorAll('[data-tl]').forEach(a => a.addEventListener('click', () => { window.historyTimelineFilter = 'all'; window._tlEra = a.dataset.tl; }));
    if(window._tlEra && document.getElementById('te-' + _tlEra)){ const t = document.getElementById('te-' + _tlEra); window._tlEra = null; setTimeout(() => t.scrollIntoView({ block:'start' }), 80); } };
  // 記事の頭に置く印
  window.articleCrest = a => !a.image && !SPEC[a.id] && ['substance', 'org', 'mutant', 'law', 'creature'].includes(a.cat) && mcHasArt(a.id) && (mcEmblem(a) || '');
})();
