/* ==========================================================================
   未来世界の書類の形で見せる記事（試作：キューマ／テレポーター／変異体）
   国 = 入国のてびき、技術 = 製品仕様書、変異体 = SVHの公開資料。
   記事の本文（js/data/）はそのまま使い、ここでは並べ方と見せ方だけを決める。文章は1つも省かない。

   DOCS[記事id] = { kind, order, cover(a), body:{ 節id:関数(節, 既定の描き方) }, foot(a), bind(el) }
     order … 先に出す節のid。書かなかった節は、そのあとに元の順で並ぶ
     body  … 特別な描き方をする節だけ書く。書かなければ普通の記事と同じ描き方になる
   ========================================================================== */
(function(){
  const now = () => typeof tdNow === 'function' ? tdNow() : new Date();
  const find = (s, t) => s.blocks.filter(b => b.t === t);
  const rest = (s, ...t) => renderBlocks(s.blocks.filter(b => !t.includes(b.t)));
  const each = (n, f) => Array.from({ length:n }, (_, i) => f(i)).join('');
  const val = (a, label) => { for(const s of a.sections) for(const b of s.blocks) if(b.t === 'info'){ const i = b.items.find(x => x.label === label); if(i) return i.value; } return ''; };
  const dl = (items, cls) => `<dl class="dc-dl ${cls || ''}">${items.map(i => `<div><dt>${i.label}</dt><dd>${i.value}</dd></div>`).join('')}</dl>`;

  /* 歯車：歯は台形、軸の穴とキー溝、肉抜きの丸穴 */
  function gear(n, R, holes){
    const p = [], d = Math.PI * 2 / n, r = R * .86, P = (a, q) => (Math.cos(a) * q).toFixed(2) + ' ' + (Math.sin(a) * q).toFixed(2);
    for(let i = 0; i < n; i++){ const a = i * d; p.push(P(a - d * .27, r), P(a - d * .15, R), P(a + d * .15, R), P(a + d * .27, r)); }
    const c = (x, y, q) => `M${(x + q).toFixed(2)} ${y.toFixed(2)}A${q} ${q} 0 1 0 ${(x - q).toFixed(2)} ${y.toFixed(2)}A${q} ${q} 0 1 0 ${(x + q).toFixed(2)} ${y.toFixed(2)}Z`;
    return `<path fill-rule="evenodd" d="M${p.join('L')}Z${c(0, 0, +(R * .17).toFixed(2))}${each(holes, i => c(Math.cos(i / holes * 6.283 + .3) * R * .53, Math.sin(i / holes * 6.283 + .3) * R * .53, +(R * .17).toFixed(2)))}"/>`;
  }

  /* ---------------- 国：入国のてびき ---------------- */
  const kyuma = {
    kind:'guide', order:['sec-overview', 'sec-taboo', 'sec-tone', 'sec-cities', 'sec-tourism', 'sec-facilities', 'sec-life'],
    cover:a => {
      const d = now(), city = val(a, '首都');
      return `<header class="gd-cover">
        <div class="gd-gears" aria-hidden="true"><svg class="dc-spin" style="--s:80s;left:41.430%;top:0;width:56.190%" viewBox="-118 -118 236 236">${gear(26, 118, 6)}</svg><svg class="dc-spin is-rev" style="--s:49.200s;left:12.620%;top:49%;width:35.240%" viewBox="-74 -74 148 148">${gear(16, 74, 5)}</svg></div>
        <p class="gd-to">${val(a, '名称')}　${a.title}</p>
        <p class="gd-title">入国のてびき</p>
        <p class="gd-motto">${val(a, 'スローガン')}</p>
        <svg class="gd-stamp" viewBox="0 0 170 170" role="img" aria-label="${city}転送港の入国印"><defs><path id="gdArc" d="M85 85m-59 0a59 59 0 0 1 118 0"/><path id="gdArc2" d="M85 85m-67 0a67 67 0 0 0 134 0"/></defs>
          <circle cx="85" cy="85" r="79" stroke-width="3.500"/><circle cx="85" cy="85" r="47" stroke-width="1.500"/>
          <text class="gd-arc"><textPath href="#gdArc" startOffset="50%" text-anchor="middle">${city}転送港</textPath></text><text class="gd-arc"><textPath href="#gdArc2" startOffset="50%" text-anchor="middle">入国</textPath></text>
          <text x="85" y="80" text-anchor="middle" class="gd-day">${d.getMonth() + 1}.${d.getDate()}</text><text x="85" y="101" text-anchor="middle" class="gd-yr">統合暦${d.getFullYear()}</text></svg>
      </header>`;
    },
    body:{
      'sec-overview':s => {
        const it = find(s, 'info')[0].items, top = ['首都', '通貨', '治安', '人口'], q = find(s, 'quote')[0];
        return `<div class="gd-first"><h3>まず、この三つ</h3><ol>
            <li>過去は、しまっておくものではない。復元し、動かし、使ってみる国。</li>
            <li>決まった元首はいない。国の方針は、討議と検証で決まる。</li>
            <li>断定よりも仮説。分からないことを、一緒に面白がる。</li></ol></div>
          ${dl(top.map(k => it.find(i => i.label === k)), 'is-big')}
          ${rest(s, 'info', 'quote')}<blockquote>${q.text}</blockquote>
          ${dl(it.filter(i => !top.includes(i.label)), 'is-small')}`;
      },
      'sec-taboo':s => `<ul class="gd-no">${find(s, 'list')[0].items.map((t, i) => `<li><svg viewBox="0 0 64 64" aria-hidden="true">${NO[i]}<circle cx="32" cy="32" r="28"/><path d="M12.200 12.200L51.800 51.800"/></svg><span>${t}</span></li>`).join('')}</ul>${rest(s, 'list')}`,
      'sec-tone':s => { const m = s.blocks.map(b => b.text).join('').match(/「[^」]+」/g) || []; return `<div class="gd-say">${m.map(x => `<p>${x.slice(1, -1)}</p>`).join('')}</div>${rest(s)}`; },
      'sec-cities':s => `<div class="gd-wards">${find(s, 'cities')[0].items.map((c, i) => `<article class="city-card"><span class="gd-num">${i + 1}</span><div><h3>${c.name}</h3><p class="gd-role">${c.role}</p><p class="city-card-desc">${c.desc}</p></div></article>`).join('')}</div>`,
      'sec-tourism':(s, def) => { const f = window.mcFood && mcFood('kyuma'); return (f ? `<a class="gd-food" href="#/room/kyuma">${f.svg}<span><b>${f.name}</b>${f.note}<em>部屋で取り寄せる</em></span></a>` : '') + def(); }
    },
    heads:{ 'sec-overview':'この国について', 'sec-taboo':'してはいけないこと', 'sec-tone':'会話のてびき', 'sec-cities':'五つの地区' }
  };
  // 禁止の絵：書きかえ／隠す／壊す／断定
  const NO = [
    '<g class="gd-ic"><path d="M20 15H38L45 22V49H20Z"/><path d="M26 27H39M26 33H36"/><path d="M29 44L42 31L46 35L33 48L28 49Z"/></g>',
    '<g class="gd-ic"><path d="M15 23H27L30 27H49V47H15Z"/><path d="M27 38V34A5 5 0 0 1 37 34V38M25 38H39V45H25Z"/></g>',
    '<g class="gd-ic"><path d="M25 14H39V18L36 21Q46 28 44 39Q42 48 36 50H28Q22 48 20 39Q18 28 28 21L25 18Z"/><path d="M32 22L28 30L35 34L30 42L33 50"/></g>',
    '<g class="gd-ic"><path d="M14 18H50V41H34L25 50V41H14Z"/><path d="M32 23V32M32 36V36.500"/></g>'
  ];

  /* ---------------- 技術：製品仕様書 ---------------- */
  const teleporter = {
    kind:'spec', order:['sec-overview', 'sec-types', 'sec-how', 'sec-port', 'sec-feel', 'sec-inventory', 'sec-security', 'sec-history', 'sec-society'],
    cover:a => `<header class="sp-cover">
      <div class="sp-head"><span>${val(a, '運営')}</span><span>製品仕様書</span></div>
      <p class="sp-name">${a.title}</p><p class="sp-en">${val(a, '英名')}</p>
      <figure class="sp-fig"><div class="sp-scroll">${ROUTE}</div><figcaption>図1　人を転送する設備の系統。国と国のあいだは、中継施設を経由する。</figcaption></figure>
      <div class="sp-play"><button type="button" class="btn btn-ghost" data-run>図の上で転送してみる</button><span data-say role="status"></span></div>
    </header>`,
    body:{
      'sec-overview':s => rest(s, 'info') + dl(find(s, 'info')[0].items, 'is-rule'),
      'sec-types':s => `<ol class="sp-types">${find(s, 'list')[0].items.map((t, i) => { const m = t.match(/^(.*?)（(.*)）$/); return `<li><svg viewBox="0 0 120 84" aria-hidden="true">${UNIT[i]}</svg><b>${m ? m[1] : t}</b>${m ? `<span>${m[2]}</span>` : ''}</li>`; }).join('')}</ol>${rest(s, 'list')}`,
      'sec-how':s => rest(s) + `<div class="sp-black"><span>原理の核心</span><i style="--w:92%"></i><i style="--w:78%"></i><i style="--w:54%"></i><small>テレパス社はこの項目を公開していない</small></div>`,
      'sec-history':s => {
        const t = find(s, 'table')[0], y = r => +(r[0].match(/\d{3,4}/) || [0])[0], A = 1100, B = 2030;
        return `<figure class="sp-fig sp-time"><div class="sp-line">${t.rows.map((r, i) => `<span style="left:${((y(r) - A) / (B - A) * 100).toFixed(1)}%" class="${i % 2 ? 'is-low' : ''}${i === 1 ? ' is-l' : i === 3 ? ' is-r' : ''}"><i></i><em>${y(r)}</em></span>`).join('')}</div><figcaption>図2　物の転送から、人の転送が日常になるまで。目盛りは統合暦。</figcaption></figure>` + renderBlocks(s.blocks);
      }
    },
    heads:{ 'sec-overview':'適用範囲' },
    foot:a => `<table class="sp-block"><tbody><tr><th>名称</th><td colspan="3">${a.title}（${val(a, '英名')}）</td></tr><tr><th>作成</th><td>${val(a, '運営')}</td><th>更新</th><td>${a.updated}</td></tr><tr><th>用途</th><td>${val(a, '用途')}</td><th>区分</th><td>公開用</td></tr></tbody></table>`,
    bind:el => {
      const b = el.querySelector('[data-run]'), say = el.querySelector('[data-say]'), fig = el.querySelector('.sp-route'), sc = el.querySelector('.sp-scroll'); if(!b) return;
      const steps = [...fig.querySelectorAll('[data-s]')], T = ['受付で、行き先を告げる。', '本人確認。', '行き先の確認。', '転送室へ。合図とともに、目を閉じる。', 'タスメニオのタハルンを経由。気づく人は少ない。', '目を開けると、もう別の国の転送港にいる。', '少しふらつく人のために、長椅子がある。'];
      let t = 0;
      b.addEventListener('click', () => {
        clearTimeout(t); let i = 0; b.disabled = true; steps.forEach(x => x.classList.remove('is-on', 'is-past'));
        (function go(){
          if(!el.isConnected) return;
          if(i) steps[i - 1].classList.replace('is-on', 'is-past');
          if(i >= steps.length){ b.disabled = false; b.textContent = 'もう一度'; say.innerHTML = '到着。<a href="#/port">転送港で本当に渡る</a>'; return; }
          steps[i].classList.add('is-on'); say.textContent = T[i]; try { window.MCSound && MCSound.play('tap'); } catch(e){}
          const x = steps[i].getBBox(), k = sc.scrollWidth / 760; if(sc.scrollWidth > sc.clientWidth + 4) sc.scrollTo({ left:(x.x + x.width / 2) * k - sc.clientWidth / 2, behavior:'smooth' });
          i++; t = setTimeout(go, i === 5 ? 1100 : 1500);
        })();
      });
    }
  };
  // 図1：出発の転送港 → 中継施設 → 到着の転送港
  const ROUTE = (() => {
    const box = (x, y, w, h, t, s) => `<g data-s="${s}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/><text x="${x + w / 2}" y="${y + h / 2 + 5}">${t}</text></g>`;
    return `<svg class="sp-route" viewBox="0 0 760 300" role="img" aria-label="出発地の転送港で受付、本人確認、行き先の確認を経て転送室に入り、タスメニオの中継施設を経由して、到着地の転送港に着く">
      <defs><marker id="spA" viewBox="0 0 10 10" refX="8.500" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10Z" class="sp-tip"/></marker></defs>
      <g class="sp-area"><rect x="14" y="44" width="292" height="222"/><rect x="566" y="44" width="180" height="222"/></g>
      <g class="sp-lab"><text x="28" y="32">出発地の転送港</text><text x="580" y="32">到着地の転送港</text><text x="436" y="70" text-anchor="middle">タスメニオ・タハルン</text></g>
      ${box(32, 64, 118, 44, '受付', 0)}${box(32, 134, 118, 44, '本人確認', 1)}${box(32, 204, 118, 44, '行き先の確認', 2)}
      <g class="sp-wire"><path d="M91 108V130" marker-end="url(#spA)"/><path d="M91 178V200" marker-end="url(#spA)"/><path d="M150 226H184V160H196" marker-end="url(#spA)"/><path class="sp-beam" d="M290 156H376" marker-end="url(#spA)"/><path class="sp-beam" d="M494 156H580" marker-end="url(#spA)"/><path d="M656 180V202" marker-end="url(#spA)"/></g>
      <g data-s="3" class="sp-cell"><rect x="200" y="96" width="90" height="126"/><path d="M212 206H278L270 214H220Z"/><path d="M212 108H278L270 100H220Z"/><path class="sp-man" d="M245 128a8 8 0 1 0 .01 0M232 172V156Q232 148 245 148T258 156V172M238 154V202M252 154V202M245 178V202"/></g>
      <text class="sp-cap" x="245" y="242">転送室</text>
      <g data-s="4" class="sp-hub"><circle cx="435" cy="156" r="56"/><circle cx="435" cy="156" r="38"/><circle cx="435" cy="156" r="6"/>${each(12, i => { const a = i * Math.PI / 6; return `<path d="M${(435 + Math.cos(a) * 38).toFixed(1)} ${(156 + Math.sin(a) * 38).toFixed(1)}L${(435 + Math.cos(a) * 56).toFixed(1)} ${(156 + Math.sin(a) * 56).toFixed(1)}"/>`; })}</g>
      <text class="sp-cap" x="435" y="242">中継施設</text>
      ${box(588, 132, 136, 48, '転送室', 5)}
      <g data-s="6"><path d="M592 232V214H720V232M592 222H720M604 222V240M708 222V240"/><text x="656" y="259">長椅子</text></g>
    </svg>`;
  })();
  // 種類の絵：大型転送施設／物流用／携帯型
  const UNIT = [
    '<path d="M10 74H110M20 74V40L60 16L100 40V74M34 74V46H86V74M46 74V52H74V74M60 52V74M28 40H92"/><path class="is-lit" d="M46 74V52H74V74Z"/>',
    '<path d="M10 74H110M16 74V26H104V74M26 74V38H94V74"/><path class="is-lit" d="M26 74V38H94V74Z"/><path class="is-solid" d="M34 74V60H50V74ZM52 74V52H70V74ZM40 60V50H50V60ZM72 74V62H86V74Z"/>',
    '<path d="M36 72Q36 78 60 78T84 72V66H36Z"/><ellipse cx="60" cy="66" rx="24" ry="5.500"/><path class="is-lit" d="M38 64L32 18H88L82 64Q60 72 38 64Z"/><path class="is-solid" d="M50 46L60 41L70 46V57L60 62L50 57Z"/><path d="M50 46L60 51L70 46M60 51V62"/>'
  ];

  /* ---------------- 変異体：SVHの公開資料 ---------------- */
  const LOG = s => Math.log10(s), T0 = LOG(1), T1 = LOG(86400 * 60), at = s => (LOG(s) - T0) / (T1 - T0) * 100;
  const KIND = [['I', '即時型', 1, 600], ['P', '進行型', 7200, 86400 * 4], ['D', '遅行型', 86400 * 14, 86400 * 60]];   // 数秒〜数分／数時間〜数日／数週間規模
  const variant = {
    kind:'report', order:['sec-definition', 'sec-overview', 'sec-type', 'sec-countermeasure', 'sec-formation', 'sec-feature', 'sec-brain-sync', 'sec-pure', 'sec-colony', 'sec-social'],
    cover:a => `<header class="rp2-cover">
      <div class="rp2-tick" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <svg class="rp2-mark" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="70" r="40"/><path d="M20 70H100M60 30Q36 48 36 70T60 110M60 30Q84 48 84 70T60 110M27 48Q60 58 93 48M27 92Q60 82 93 92"/><path class="is-body" d="M53 46H67L63 92H57Z"/><path class="is-body" d="M48 40H72V46H48Z"/><path class="is-fire" d="M60 4C64 14 74 20 72 31A12 12 0 0 1 48 31C47 24 53 22 54 15C57 18 58 20 58 23C61 18 61 11 60 4Z"/></svg>
      <div><p class="rp2-org">世界変異体対策総本部（SVH）</p><p class="rp2-title">${a.title.replace(/（.*/, '')}　対応資料</p><p class="rp2-sub">本部 F1 公開フロア　閲覧用</p></div>
      <ul class="rp2-class" aria-label="閲覧の区分は公開"><li>黒</li><li>白</li><li>灰</li><li class="is-on">公開</li></ul>
    </header>`,
    body:{
      'sec-definition':s => `<p class="rp2-def">${s.blocks[0].text}</p>`,
      'sec-overview':s => rest(s, 'info') + dl(find(s, 'info')[0].items, 'is-rule'),
      'sec-type':s => {
        const g = []; s.blocks.forEach(b => { if(b.t === 'h3') g.push({ h:b.text, b:[] }); else g[g.length - 1].b.push(b); });
        const tick = [[1, '1秒'], [60, '1分'], [3600, '1時間'], [86400, '1日'], [604800, '1週間'], [2592000, '1か月']];
        return `<div class="rp2-scale" data-scale>
            <p class="rp2-ask">感染から変化が出るまでの時間で、型を見分ける。つまみを動かすと、当てはまる型が分かる。</p>
            <div class="rp2-chart"><div class="rp2-bars">${KIND.map(k => `<div class="rp2-bar is-${k[0]}" style="left:${at(k[2]).toFixed(1)}%;width:${(at(k[3]) - at(k[2])).toFixed(1)}%"><b>${k[0]}</b><span>${k[1]}</span></div>`).join('')}<i class="rp2-now"></i></div>
            <div class="rp2-ticks">${tick.map(t => `<span style="left:${at(t[0]).toFixed(1)}%">${t[1]}</span>`).join('')}</div>
            <input type="range" min="0" max="1000" value="180" aria-label="感染から変化が出るまでの時間"></div>
            <p class="rp2-ans" role="status"></p></div>
          <div class="rp2-types">${g.map(x => { const m = x.h.match(/^(.*?)（(.) \/ (.*)）$/) || [0, x.h, '', '']; return `<article class="is-${m[2]}"><header><b>${m[2]}</b><div><h3>${m[1]}</h3><small>${m[3]}</small></div></header>${renderBlocks(x.b)}</article>`; }).join('')}</div>`;
      },
      'sec-countermeasure':s => rest(s, 'list') + `<ol class="rp2-steps">${find(s, 'list')[0].items.map(t => `<li>${t}</li>`).join('')}</ol>`,
      'sec-formation':s => { const it = find(s, 'list')[0].items; return `<ol class="rp2-flow">${it.map((t, i) => `<li class="${i >= 3 ? 'is-after' : ''}">${t}</li>`).join('')}</ol><div class="rp2-border" aria-hidden="true"><span>ここまでは「感染」</span><span>ここからが「変異体」</span></div>${rest(s, 'list')}`; },
      'sec-pure':s => rest(s, 'info', 'quote') + `<div class="rp2-two">${find(s, 'info')[0].items.map(i => `<div><h3>${i.label}</h3><p>${i.value}</p></div>`).join('')}</div>` + renderBlocks(find(s, 'quote')),
      'sec-social':s => { const l = s.blocks.findIndex(b => b.t === 'list'); return renderBlocks(s.blocks.slice(0, l)) + `<ul class="rp2-open">${s.blocks[l].items.map(t => `<li>${t}</li>`).join('')}</ul>` + renderBlocks(s.blocks.slice(l + 1)); }
    },
    heads:{ 'sec-definition':'定義', 'sec-type':'型の見分け方', 'sec-countermeasure':'対応の手順', 'sec-social':'まだ答えの出ていないこと' },
    bind:el => {
      const w = el.querySelector('[data-scale]'); if(!w) return;
      const r = w.querySelector('input'), ans = w.querySelector('.rp2-ans'), nowEl = w.querySelector('.rp2-now');
      const word = s => s < 60 ? Math.round(s) + '秒' : s < 3600 ? Math.round(s / 60) + '分' : s < 86400 ? Math.round(s / 3600) + '時間' : s < 604800 ? Math.round(s / 86400) + '日' : 'およそ' + Math.round(s / 604800) + '週間';
      const SAY = { I:'見つけたときには、もうAIOS化が終わっていることが多い。', P:'変化の途中を観測できる。どこで対応するかの判断が要る。', D:'初期の発見が難しく、社会の中に潜むおそれが高い。' };
      const go = () => {
        const s = Math.pow(10, T0 + (T1 - T0) * r.value / 1000), k = KIND.find(q => s >= q[2] && s <= q[3]);
        nowEl.style.left = r.value / 10 + '%';
        ans.innerHTML = k ? `<b>${word(s)}</b>なら、${k[1]}（${k[0]}）。${SAY[k[0]]}` : `<b>${word(s)}</b>は、型の目安のあいだ。時間だけでは決めず、同期率を測って判定する。`;
        w.dataset.k = k ? k[0] : ''; r.setAttribute('aria-valuetext', word(s) + (k ? ' ' + k[1] : ''));
        el.querySelectorAll('.rp2-types article').forEach(x => x.classList.toggle('is-hit', !!k && x.classList.contains('is-' + k[0])));
      };
      r.addEventListener('input', go); go();
    }
  };

  const DOCS = { kyuma, teleporter, variant };
  window.mcDocument = a => {
    const D = DOCS[a.id]; if(!D) return null;
    const list = D.order.map(id => a.sections.find(s => s.id === id)).filter(Boolean);
    a.sections.forEach(s => { if(!list.includes(s)) list.push(s); });
    const sections = list.map(s => ({ id:s.id, title:(D.heads || {})[s.id] || s.title, src:s }));
    try {
      const html = D.cover(a) + sections.map(s => { const def = () => renderBlocks(s.src.blocks), f = D.body[s.id]; return `<h2 id="${s.id}">${s.title}</h2>${f ? f(s.src, def) : def()}`; }).join('') + (D.foot ? D.foot(a) : '');
      return { kind:D.kind, html, sections, bind:D.bind };
    } catch(e){ console.warn('書類の形にできないため、普通の記事として表示します', e); return null; }   // 記事の書き方が変わったとき
  };
})();
