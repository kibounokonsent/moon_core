/* ==========================================================================
   today.js — 「今日の世界」まわりの機能

   1. トップページ「今日の世界」（今日の行事＋最新ニュース）   tdHomeSection()
   2. 部屋ページ  #/room  /  #/room/{国家id}                  renderRoomPage()
      - 窓：その国の空模様（見ている人の時計で朝・昼・夕方・夜が変わる）
      - 壁のカレンダー：その国の今日の行事（なければ次の行事）
      - 机の端末：その国のニュース
      - 本棚：今日の一冊（まだ読んでいない記事を優先）
      - 世界の空模様：全国家の今日の天気。押すとその国の部屋へ
   3. 記事ページの逆引き（この記事にまつわる行事・ニュース）     tdArticleLinks(a)
   4. ヘッダーの「部屋」ボタンと「⋯」メニュー

   データは既存のものだけを使う（新しい設定は作らない）：
     CALENDAR_EVENTS（行事）／NEWS_ITEMS（ニュース）／CLIMATE_DATA（月ごとの気温・降水量）
     ARTICLES（国家記事の accentColor など）
   天気は CLIMATE_DATA の月平均から「日付ごとに決まった値」を作るので、
   同じ日なら誰が見ても同じ天気になる。

   確認用：URLに ?hour=19 を付けると時刻を、?date=12-24 を付けると日付を差し替えられる
   （例：index.html?hour=6#/room ）
   ========================================================================== */

/* --------------------------------------------------------------------------
   0. 共通
   -------------------------------------------------------------------------- */

function tdNow(){
  const d = new Date();
  try{
    const q = new URLSearchParams(location.search);
    if(q.has('date')){ const [m, dd] = q.get('date').split('-').map(Number); if(m && dd) d.setMonth(m - 1, dd); }
    if(q.has('hour')) d.setHours(Number(q.get('hour')), Number(q.get('min') || 0));
  }catch(e){}
  return d;
}

// 文字列から決まった乱数を作る（同じ日・同じ国なら同じ結果になる）
function tdHash(str){
  let h = 2166136261;
  for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function tdRand(seed){
  let a = tdHash(String(seed));
  return function(){
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const tdYmd = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const tdClamp = (v, a, b) => Math.max(a, Math.min(b, v));
const tdShort = (s, n) => (s && s.length > n) ? s.slice(0, n - 1) + '…' : (s || '');

function tdNations(){
  return ARTICLES.filter(a => a.cat === 'nation')
    .slice()
    .sort((x, y) => x.title.localeCompare(y.title, 'ja'));
}
function tdNationByTitle(title){ return ARTICLES.find(a => a.cat === 'nation' && a.title === title); }

/* --------------------------------------------------------------------------
   1. 行事
   -------------------------------------------------------------------------- */

const TD_WORLD = '全世界';
function tdEvents(){ return (typeof CALENDAR_EVENTS !== 'undefined') ? CALENDAR_EVENTS : []; }

// nationTitle を渡すと「その国＋全世界」の行事だけに絞る
function tdEventsOn(month, day, nationTitle){
  return tdEvents().filter(ev =>
    ev.month === month && ev.day === day &&
    (!nationTitle || (ev.countries || []).some(c => c === TD_WORLD || c === nationTitle))
  );
}

// 今日より後で、最初に行事がある日（1年先まで）
function tdNextEvents(from, nationTitle){
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  for(let i = 1; i <= 366; i++){
    d.setDate(d.getDate() + 1);
    const evs = tdEventsOn(d.getMonth() + 1, d.getDate(), nationTitle);
    if(evs.length) return { days:i, month:d.getMonth() + 1, day:d.getDate(), events:evs };
  }
  return null;
}

function tdEventCountries(ev){
  return (ev.countries || []).join('・');
}

/* --------------------------------------------------------------------------
   2. ニュース・今日の一冊
   -------------------------------------------------------------------------- */

function tdNews(){
  if(typeof NEWS_ITEMS === 'undefined') return [];
  return NEWS_ITEMS.slice().sort((a, b) => String(b.updated).localeCompare(String(a.updated)));
}
function tdNewsFor(id){
  return tdNews().filter(n => (n.relatedNationIds || []).includes(id) || (n.relatedArticleIds || []).includes(id));
}

function tdExplored(){
  try { return new Set(JSON.parse(localStorage.getItem('moonCoreExplored') || '[]')); } catch(e){ return new Set(); }
}

// 今日の一冊：まだ読んでいない記事から、日付で1つ選ぶ（全部読んでいたら全記事から）
function tdDailyArticle(now, salt){
  const seen = tdExplored();
  let pool = ARTICLES.filter(a => !seen.has(a.id));
  if(!pool.length) pool = ARTICLES.slice();
  pool.sort((a, b) => a.id < b.id ? -1 : 1);
  const r = tdRand('book:' + tdYmd(now) + (salt || ''));
  return pool[Math.floor(r() * pool.length)];
}

/* --------------------------------------------------------------------------
   3. 天気（CLIMATE_DATA の月平均から作る）
   -------------------------------------------------------------------------- */

// 一日の気温差（日較差）。書いていない国は 8℃
const TD_DIURNAL = {
  kyuma:16, belnea:3, sanrudo:11, 'fumora-skypill':1, tasumenio:4, larliafrus:6,
  'chiriludo-ailtsua':5, garhyura:9, maimok:7
};

const TD_WEATHER_LABEL = {
  indoor:'施設内（管理環境）', clear:'晴れ', partly:'晴れ時々くもり', cloudy:'くもり', rain:'雨', heavy:'強い雨',
  snow:'雪', blizzard:'吹雪', fog:'濃霧', sand:'砂嵐', managed:'晴れ（気象管理下）', dome:'ドーム内 管理環境'
};

function tdMonthTemp(c, now){
  const m = now.getMonth(), d = now.getDate();
  const len = new Date(now.getFullYear(), m + 1, 0).getDate();
  const f = (d - 1) / len;                       // 月の中での位置（0〜1）
  const cur = c.months[m], other = f < .5 ? c.months[(m + 11) % 12] : c.months[(m + 1) % 12];
  const w = Math.abs(f - .5);                   // 月の真ん中から離れるほど隣の月に寄せる
  return { temp: cur.temp + (other.temp - cur.temp) * w, rain: cur.rain + (other.rain - cur.rain) * w };
}

function tdWeather(id, now){
  const c = (typeof CLIMATE_DATA !== 'undefined') ? CLIMATE_DATA[id] : null;
  if(!c || !c.months) return null;
  const r = tdRand('wx:' + id + ':' + tdYmd(now));
  const base = tdMonthTemp(c, now);
  const mean = base.temp + (r() - .5) * 4;
  const amp = (TD_DIURNAL[id] || 8) / 2;
  const hi = mean + amp, lo = mean - amp;

  // 現在の気温：朝5時ごろ最低、14時ごろ最高
  const h = now.getHours() + now.getMinutes() / 60;
  let k;
  if(h >= 5 && h <= 14) k = .5 - .5 * Math.cos(Math.PI * (h - 5) / 9);
  else { const t = h > 14 ? h - 14 : h + 10; k = .5 + .5 * Math.cos(Math.PI * t / 15); }
  const cur = lo + (hi - lo) * k;

  // 降水の起こりやすさ（月降水量から）
  const pRain = tdClamp(base.rain / 260, .02, .62);
  const roll = r(), roll2 = r();
  let kind;
  if(roll < pRain) kind = roll < pRain * .3 && base.rain > 120 ? 'heavy' : 'rain';
  else if(roll < pRain + .22) kind = 'cloudy';
  else if(roll < pRain + .5) kind = 'partly';
  else kind = 'clear';
  if((kind === 'rain' || kind === 'heavy') && mean <= 1) kind = 'snow';

  let note = '';
  switch(id){
    case 'fumora-skypill':
      kind = 'managed'; note = '成層圏の人工環境。気温・降水は技術によって一定に保たれている。'; break;
    case 'belnea':
      kind = 'dome'; note = `ドームの外郭は${roll2 < .15 ? '砂嵐' : '乾いた砂漠の空'}。内部は区画ごとに管理されている。`; break;
    case 'maimok':
      kind = 'fog';
      note = '霧は昼に濃くなり、街全体がピンク色に光って見える。'; break;
    case 'sertcity': {
      const outside = TD_WEATHER_LABEL[kind];
      kind = 'indoor';
      note = `施設の外は${outside}。都市の内部には雨や風が届かない。`; break;
    }
    case 'garhyura':
      if(kind === 'snow' && mean < -12 && roll2 < .5) kind = 'blizzard';
      note = '気候安定化を受けていない、本来の気候。'; break;
    case 'chiriludo-ailtsua':
      // 雪は止んでいる：降るものは描かず、空の様子だけ
      if(kind === 'snow' || kind === 'rain' || kind === 'heavy') kind = 'cloudy';
      note = 'フーモラの管理下で、寒さそのものは保たれている。'; break;
    case 'kyuma':
      if(roll2 < .07) kind = 'sand';
      break;
  }
  // プレビュー用：URL に ?weather=clear のように書くと天気を指定できる（clear / partly / cloudy / rain / heavy / snow）
  try{ const qw = new URLSearchParams(location.search).get('weather'); if(qw && TD_WEATHER_LABEL[qw] && !['fumora-skypill', 'belnea', 'maimok', 'sertcity'].includes(id)) kind = qw; }catch(e){}
  if(!note && c.stability) note = `気候：${c.stability}`;

  return {
    kind, label: id === 'maimok' ? 'ピンクの霧' : TD_WEATHER_LABEL[kind], hi, lo, cur, mean, pink: id === 'maimok',
    snowyGround: mean < -1 || ['garhyura','maimok','chiriludo-ailtsua'].includes(id) && mean < 3,
    note, climate: c
  };
}

const tdDeg = v => (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, '').replace(/^-0$/, '0') + '℃';
const tdDegInt = v => { const n = Math.round(v); return (n === 0 ? 0 : n) + '℃'; };

/* --------------------------------------------------------------------------
   4. 時間帯（見ている人の時計）
   -------------------------------------------------------------------------- */

// 空の色のキーフレーム [時刻, 上の色, 下の色, 明るさ]
const TD_SKY = [
  [0,    '#070d1f', '#16224a', 0],
  [4.6,  '#0a1230', '#1e2b58', 0],
  [5.4,  '#26386b', '#c98a86', .22],
  [6.3,  '#5b8fcf', '#f3c9a6', .6],
  [7.6,  '#4f9be0', '#cfe5f6', .95],
  [15.6, '#4a95dc', '#d6e9f6', 1],
  [16.8, '#4d79bd', '#f1c895', .78],
  [17.7, '#3b4a8c', '#ee8e68', .45],
  [18.6, '#1d2756', '#5a4f86', .16],
  [19.6, '#0b1433', '#1c2650', .02],
  [24,   '#070d1f', '#16224a', 0]
];

function tdHex(c){ c = c.replace('#',''); if(c.length === 3) c = c.split('').map(x => x + x).join(''); const n = parseInt(c, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function tdMix(a, b, t){
  const A = tdHex(a), B = tdHex(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

function tdPhase(now, id, wx){
  const h = now.getHours() + now.getMinutes() / 60;
  let i = 0; while(i < TD_SKY.length - 2 && TD_SKY[i + 1][0] <= h) i++;
  const [h0, t0, b0, l0] = TD_SKY[i], [h1, t1, b1, l1] = TD_SKY[i + 1];
  const f = (h - h0) / (h1 - h0 || 1);
  let top = tdMix(t0, t1, f), bottom = tdMix(b0, b1, f), light = l0 + (l1 - l0) * f;

  // チリルド・アイルツア：白夜・極夜に近い日照
  if(id === 'chiriludo-ailtsua'){
    const m = now.getMonth() + 1;
    if(m === 11 || m === 12 || m === 1){ top = tdMix(top, '#141d45', .7); bottom = tdMix(bottom, '#3f3f78', .6); light = Math.min(light, .28); }
    if(m >= 5 && m <= 7 && light < .4){ top = tdMix(top, '#4a6fb0', .7); bottom = tdMix(bottom, '#e9b9a0', .6); light = Math.max(light, .42); }
  }
  // フーモラ・スカイピル：成層圏なので上空は濃い青
  if(id === 'fumora-skypill'){ top = tdMix(top, '#10236b', .45); }

  // セルトシティ：施設内の管理された照明
  if(id === 'sertcity'){ light = .55 + .45 * light; top = tdMix('#22324a', '#d6e6f2', light); bottom = tdMix('#2c3e58', '#eef4f8', light); }
  // 天気による曇り
  const grey = { cloudy:.45, rain:.55, heavy:.7, snow:.4, blizzard:.75, fog:.7, sand:.6 }[wx && wx.kind] || 0;
  if(grey){
    const g = wx.kind === 'sand' ? '#b59a72' : (wx.kind === 'fog' ? (wx.pink ? '#e9a3c6' : '#aab3bd') : '#8d97a6');
    top = tdMix(top, tdMix('#1a2030', g, light), grey);
    bottom = tdMix(bottom, tdMix('#262c3a', g, light), grey);
  }

  let label;
  if(h < 4.5) label = '深夜'; else if(h < 6.5) label = '夜明け'; else if(h < 10) label = '朝';
  else if(h < 16) label = '昼'; else if(h < 18.5) label = '夕方'; else if(h < 22) label = '夜'; else label = '深夜';
  return { h, top, bottom, light, label };
}

/* --------------------------------------------------------------------------
   5. アイコン
   -------------------------------------------------------------------------- */

function tdIcon(kind, night){
  const sun = '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/>';
  const moon = '<path d="M19.5 14.6A7.8 7.8 0 0 1 9.4 4.5a7.8 7.8 0 1 0 10.1 10.1z"/>';
  const cloud = '<path d="M7 18.5h10.2a3.8 3.8 0 0 0 .4-7.6 5.4 5.4 0 0 0-10.4 1.3A3.2 3.2 0 0 0 7 18.5z"/>';
  const P = {
    clear: night ? moon : sun,
    partly: (night ? '<path d="M12.5 8.2A4.6 4.6 0 0 1 7.2 3.6a4.6 4.6 0 1 0 5.3 4.6z"/>' : '<circle cx="8.5" cy="8" r="3.2"/><path d="M8.5 2.6v1.3M3.1 8h1.3M4.7 4.2l.9.9M12.3 4.2l-.9.9"/>') + '<path d="M9 19.5h8.5a3.2 3.2 0 0 0 .3-6.4 4.5 4.5 0 0 0-8.7 1.1A2.7 2.7 0 0 0 9 19.5z"/>',
    cloudy: cloud,
    rain: '<path d="M7 15h10.2a3.6 3.6 0 0 0 .4-7.2 5.2 5.2 0 0 0-10 1.2A3 3 0 0 0 7 15z"/><path d="M8.5 18l-1 2.5M12.5 18l-1 2.5M16.5 18l-1 2.5"/>',
    heavy: '<path d="M7 14h10.2a3.6 3.6 0 0 0 .4-7.2 5.2 5.2 0 0 0-10 1.2A3 3 0 0 0 7 14z"/><path d="M7.5 16.5l-1.5 4M11 16.5l-1.5 4M14.5 16.5l-1.5 4M18 16.5l-1.5 4"/>',
    snow: '<path d="M7 14h10.2a3.6 3.6 0 0 0 .4-7.2 5.2 5.2 0 0 0-10 1.2A3 3 0 0 0 7 14z"/><circle cx="8.5" cy="18" r=".6"/><circle cx="12" cy="20" r=".6"/><circle cx="15.5" cy="18" r=".6"/>',
    blizzard: '<path d="M3 8h11a2.5 2.5 0 1 0-2.5-2.5M3 12h16a2.5 2.5 0 1 1-2.5 2.5M3 16h8"/><circle cx="15" cy="19.5" r=".6"/><circle cx="19" cy="9" r=".6"/>',
    fog: '<path d="M4 8.5h16M3 12h18M5 15.5h14M7 19h10"/>',
    sand: '<path d="M3 9c3-2 6 2 9 0s6-2 9 0M3 13c3-2 6 2 9 0s6-2 9 0M3 17c3-2 6 2 9 0"/>',
    managed: '<circle cx="12" cy="12" r="3.4"/><ellipse cx="12" cy="12" rx="9.5" ry="3.6"/>',
    dome: '<path d="M3 18.5a9 9 0 0 1 18 0z"/><path d="M12 9.5v9M7 11.5v7M17 11.5v7M3.8 15h16.4"/>',
    indoor: '<rect x="3.5" y="4" width="17" height="16" rx="1"/><path d="M3.5 8h17M8 20v-7h3v7M13 20v-9h3v9"/>'
  };
  return `<svg class="td-wx-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[kind] || P.clear}</svg>`;
}

/* --------------------------------------------------------------------------
   6. トップページ「今日の世界」
   -------------------------------------------------------------------------- */

function tdHomeSection(){
  const now = tdNow();
  const m = now.getMonth() + 1, d = now.getDate();
  const today = tdEventsOn(m, d);
  const next = tdNextEvents(now);

  const evRow = ev => `
    <a class="td-row" href="#/calendar/${ev.id}">
      <span class="td-row-tag">${ev.type}</span>
      <span class="td-row-name">${ev.name}</span>
      <span class="td-row-meta">${tdEventCountries(ev)}</span>
    </a>`;

  let eventsHtml;
  if(today.length){
    eventsHtml = `<div class="td-list">${today.map(evRow).join('')}</div>`;
  } else {
    eventsHtml = `<p class="td-empty">今日は、登録されている行事はありません。</p>`;
  }
  if(next){
    eventsHtml += `
      <div class="td-next">
        <span class="td-next-label">次の行事</span>
        <span class="td-next-when">あと${next.days}日 ・ ${next.month}月${next.day}日</span>
      </div>
      <div class="td-list td-list--next">${next.events.slice(0, today.length ? 2 : 4).map(evRow).join('')}</div>
      ${next.events.length > (today.length ? 2 : 4) ? `<a class="td-more" href="#/calendar">ほか${next.events.length - (today.length ? 2 : 4)}件をカレンダーで見る →</a>` : ''}`;
  }

  const news = tdNews().slice(0, 3).map(n => {
    const c = catByKey(n.category);
    return `
      <a class="td-row td-row--news" href="#/news/${n.id}">
        <span class="td-row-date">${n.updated}</span>
        <span class="td-row-name">${n.title}</span>
        <span class="td-row-meta">${c ? c.name : ''}</span>
      </a>`;
  }).join('');

  return `
    <section class="section td-home">
      <div class="section-inner">
        <div class="section-head">
          <div>
            <div class="section-title">今日の世界</div>
            <div class="section-sub">TODAY — 統合暦 ${now.getFullYear()}.${String(m).padStart(2,'0')}.${String(d).padStart(2,'0')}</div>
          </div>
          <a class="td-room-link" href="#/room">
            ${tdRoomIcon()}
            部屋から今日を見る
            <span aria-hidden="true">→</span>
          </a>
        </div>
        <div class="td-home-grid">
          <div class="td-panel">
            <div class="td-panel-head">
              <span class="td-panel-title">今日の行事</span>
              <span class="td-panel-date">${m}月${d}日</span>
            </div>
            ${eventsHtml}
            <a class="td-foot-link" href="#/calendar">世界カレンダーへ →</a>
          </div>
          <div class="td-panel">
            <div class="td-panel-head">
              <span class="td-panel-title">最新ニュース</span>
              <span class="td-panel-date">WORLD NEWS</span>
            </div>
            <div class="td-list">${news || '<p class="td-empty">ニュースはまだありません。</p>'}</div>
            <a class="td-foot-link" href="#/news">世界ニュースへ →</a>
          </div>
        </div>
      </div>
    </section>`;
}

function tdRoomIcon(){
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3.5" width="16" height="15" rx="1"/><path d="M12 3.5v15M4 11h16M2.5 21h19"/></svg>`;
}

/* --------------------------------------------------------------------------
   7. 記事ページの逆引き（行事・ニュース）
   -------------------------------------------------------------------------- */

function tdArticleLinks(a){
  if(!a) return '';
  const isNation = a.cat === 'nation';
  const events = tdEvents().filter(ev =>
    ev.articleId === a.id || (isNation && (ev.countries || []).includes(a.title))
  ).sort((x, y) => x.month - y.month || x.day - y.day);
  const news = tdNewsFor(a.id);
  if(!events.length && !news.length) return '';

  const evHtml = events.map(ev => `
    <a class="td-back-row" href="#/calendar/${ev.id}">
      <span class="td-back-date">${ev.month}/${ev.day}</span>
      <span class="td-back-name">${ev.name}</span>
      <span class="td-back-kind">${ev.type}</span>
    </a>`).join('');
  const nwHtml = news.map(n => `
    <a class="td-back-row" href="#/news/${n.id}">
      <span class="td-back-date">${n.updated}</span>
      <span class="td-back-name">${n.title}</span>
      <span class="td-back-kind">ニュース</span>
    </a>`).join('');

  return `
    <h2 id="sec-today-links">${isNation ? 'この国の行事とニュース' : 'この記事にまつわる行事とニュース'}</h2>
    <div class="td-back">
      ${events.length ? `<div class="td-back-group"><div class="td-back-label">世界カレンダー<span>${events.length}件</span></div>${evHtml}</div>` : ''}
      ${news.length ? `<div class="td-back-group"><div class="td-back-label">世界ニュース<span>${news.length}件</span></div>${nwHtml}</div>` : ''}
      ${isNation ? `<a class="td-back-room" href="#/room/${a.id}">${tdRoomIcon()}${a.title}の部屋から今日を見る →</a>` : ''}
    </div>`;
}

/* --------------------------------------------------------------------------
   8〜9. 部屋の絵は js/room-draw.js（大きいので、必要になったときだけ読み込む）
   -------------------------------------------------------------------------- */

let tdRoomLoading = null;
function tdRoomReady(){
  if(typeof tdRoomSvg === 'function') return Promise.resolve();
  return tdRoomLoading || (tdRoomLoading = new Promise((ok, ng) => {
    const s = document.createElement('script'); s.src = 'js/room-draw.js';
    s.onload = ok; s.onerror = () => { tdRoomLoading = null; s.remove(); ng(new Error('部屋の絵を読み込めませんでした')); };
    document.head.appendChild(s);
  }));
}
// 部屋へのリンクに触れた時点で読み始めておく
['pointerover', 'touchstart', 'focusin'].forEach(t => document.addEventListener(t, e => {
  if(e.target.closest && e.target.closest('a[href^="#/room"], a[href^="#/port"]')) tdRoomReady().catch(() => {});
}, { passive:true }));

/* --------------------------------------------------------------------------
   10. 部屋ページ
   -------------------------------------------------------------------------- */

const TD_ROOM_KEY = 'moonCoreRoomNation';
let tdRoomTimer = null;
let tdBookSalt = '';

function tdRoomNationId(hashId){
  const ids = tdNations().map(n => n.id);
  if(hashId && ids.includes(hashId)) return hashId;
  try { const s = localStorage.getItem(TD_ROOM_KEY); if(s && ids.includes(s)) return s; } catch(e){}
  return ids.includes('niporan') ? 'niporan' : ids[0];
}

function renderRoomPage(hashId){
  if(typeof setBackgroundTheme === 'function') setBackgroundTheme(null);
  const hero = document.getElementById('home-hero'); if(hero) hero.style.display = 'none';

  const id = tdRoomNationId(hashId);
  try { localStorage.setItem(TD_ROOM_KEY, id); } catch(e){}
  const nation = articleById(id);
  tdBookSalt = '';

  const nations = tdNations();
  const chips = nations.map(n => `<a class="rm-chip pk-i${n.id === id ? ' is-active' : ''}" href="#/room/${n.id}" style="--nc:${n.accentColor || '#1F6BFF'}" ${n.id === id ? 'aria-current="page"' : ''}>${n.title}</a>`).join('');
  const at = nations.findIndex(n => n.id === id), side = d => nations[(at + d + nations.length) % nations.length];
  const step = (d, mark) => `<a class="rm-step" href="#/room/${side(d).id}" aria-label="${side(d).title}の部屋へ">${d < 0 ? mark : ''}<span>${side(d).title}</span>${d > 0 ? mark : ''}</a>`;

  document.getElementById('app').innerHTML = `
    <div class="page-header rm-page-header" style="--nation-accent:${nation.accentColor || '#1F6BFF'}">
      <div class="breadcrumb">
        <a href="#/">MOON CORE</a><span>/</span>
        <span style="color:var(--text-primary)">部屋</span>
      </div>
      <div class="title-block fade-seq">
        <span class="cat-badge">今日の世界</span>
        <h1>${nation.title}の部屋</h1>
        <p class="lede">その国に暮らす、誰かの一室。部屋の様子は暮らしの一例。窓の外の景色、壁のカレンダー、机の端末から、その国の「今日」をのぞける。</p>
      </div>
    </div>
    <div class="rm-wrap">
      <nav class="rm-nav" aria-label="部屋のある国">${step(-1, '<i>‹</i>')}${mcPicker(nation.title, nation.accentColor, chips)}${step(1, '<i>›</i>')}</nav>
      <div class="rm-frame"><div class="rm-stage" id="rm-stage"></div>${mcRoomFrame()}</div>
      <p class="rm-hint">窓・カレンダー・机の端末を押すと、その内容を下に表示します。時間帯は、あなたの時計に合わせて変わります。</p>
      <div class="rm-cards" id="rm-cards"></div>
      <section class="rm-world">
        <div class="rm-world-head">
          <div class="section-title">世界の空模様</div>
          <div class="section-sub">WORLD WEATHER — 押すとその国の部屋へ移動します</div>
        </div>
        <div class="rm-world-grid" id="rm-world-grid"></div>
      </section>
    </div>`;

  tdRoomDraw(id);

  // 部屋のある国の環境音にする（音の設定がオンのときだけ鳴る）
  setTimeout(() => { if(window.MCSound) MCSound.focusNation(id); }, 0);


  clearInterval(tdRoomTimer);
  // 毎分は時計の針だけを動かし、空や街の明るさは10分ごと（街に時計塔のある国は5分ごと）に描き直す
  let tick = 0;
  tdRoomTimer = setInterval(() => {
    if(!location.hash.startsWith('#/room')){ clearInterval(tdRoomTimer); return; }
    if(document.hidden){ tick = 99; return; }
    if(++tick >= (id === 'yuretsuea' ? 5 : 10) || !tdRoomClockTick()){ tick = 0; tdRoomDraw(id, true); }
  }, 60000);
}

function tdRoomInfo(nation, now){
  const m = now.getMonth() + 1, d = now.getDate();
  const nationNews = tdNewsFor(nation.id);
  return {
    events: tdEventsOn(m, d, nation.title),
    otherToday: tdEventsOn(m, d).filter(ev => !(ev.countries || []).some(c => c === TD_WORLD || c === nation.title)),
    next: tdNextEvents(now, nation.title),
    nationNews,
    news: nationNews.length ? nationNews : tdNews().slice(0, 3)
  };
}

// 毎分：時計だけを描き直す。できないときは false（全体を描き直す）
let tdRoomLive = null, tdRoomSeq = 0;
const tdRoomKeep = new Map();
function tdRoomClockTick(){
  const g = document.querySelector('#rm-stage .rm-clock');
  if(!g || !tdRoomLive || !tdRoomLive.clock) return false;
  g.innerHTML = tdRoomLive.clock(tdNow());
  if(tdRoomLive.bake) tdRoomLive.bake.tint(g.ownerSVGElement, g);
  return true;
}

function tdRoomDraw(id, sceneOnly){
  const stage = document.getElementById('rm-stage');
  if(!stage) return;
  if(typeof tdRoomSvg !== 'function'){
    const here = location.hash;
    tdRoomReady().then(() => { if(stage.isConnected && location.hash === here) tdRoomDraw(id, sceneOnly); }).catch(() => {
      if(stage.isConnected) stage.innerHTML = '<p class="rm-fail">部屋の絵を読み込めませんでした。通信の状態を確かめて、もう一度開いてください。</p>';
    });
    return;
  }
  const now = tdNow();
  const nation = articleById(id);
  const wx = tdWeather(id, now) || { kind:'clear', label:'—', hi:0, lo:0, cur:0, note:'' };
  const ph = tdPhase(now, id, wx);
  const info = tdRoomInfo(nation, now);

  stage.style.setProperty('--rm-light', ph.light.toFixed(2));
  const svg = tdRoomSvg(nation, now, wx, ph, info), clock = tdRoomSvg.clock, seq = ++tdRoomSeq;
  // まず元の絵を（動きを止めて）すぐ見せ、うしろで動かない部分を画像に固めてから差し替える（room-bake.js）。
  // 固められない環境では、元の絵のまま動かす。同じ部屋にすぐ戻ったときは、前に作った画像を使う
  const w = stage.clientWidth || 1, key = [id, Math.round(w / 20), wx.kind].join('|'), alive = () => seq === tdRoomSeq && stage.isConnected;
  const put = (bake, prep) => {
    stage.classList.toggle('is-swap', !!sceneOnly || (!prep && !!stage.firstChild));
    stage.innerHTML = bake ? bake.html : svg;
    stage.classList.toggle('is-prep', !!prep);
    tdRoomLive = { id, bake, clock, w };
    if(bake) bake.tint(stage.querySelector('.rm-svg'));
    tdRoomBind(stage);
  };
  const kept = tdRoomKeep.get(key);
  if(typeof RoomBake === 'undefined' || /[?&]bake=0/.test(location.search)) put(null);
  else if(!sceneOnly && kept && Math.abs(Date.now() - kept.at) < 240000 && kept.day === now.getDate()){ put(kept.bake); tdRoomClockTick(); }
  else {
    if(!sceneOnly) put(null, true);
    setTimeout(() => {
      if(!alive()) return;
      const late = new Promise((_, ng) => setTimeout(() => ng(new Error('時間切れ')), 20000));
      Promise.race([RoomBake.make(svg, w), late]).then(b => {
        if(!b){ if(alive()) put(null); return; }
        if(kept && !(tdRoomLive && tdRoomLive.bake === kept.bake)) kept.bake.urls.forEach(u => URL.revokeObjectURL(u));
        const was = tdRoomLive && tdRoomLive.bake;
        tdRoomKeep.delete(key); tdRoomKeep.set(key, { bake:b, at:Date.now(), day:now.getDate() });
        if(alive()) put(b);
        if(kept && was === kept.bake && tdRoomLive.bake !== was) was.urls.forEach(u => URL.revokeObjectURL(u));
        // 覚えておくのは4部屋まで
        for(const [k, v] of tdRoomKeep){ if(tdRoomKeep.size <= 4) break; if(v.bake === tdRoomLive.bake) continue; v.bake.urls.forEach(u => URL.revokeObjectURL(u)); tdRoomKeep.delete(k); }
      }).catch(e => { console.warn('部屋の軽量化を使わずに表示します', e); if(alive()) put(null); });
    }, 60);
  }

  if(sceneOnly){ tdRoomWindowCard(nation, now, wx, ph); return; }
  tdRoomCards(nation, now, wx, ph, info);
  tdRoomWorld(id, now);
}

// 画面の幅が大きく変わったら、その大きさで作り直す（ぼやけ防止）
let tdRoomResize = 0;
window.addEventListener('resize', () => {
  clearTimeout(tdRoomResize);
  tdRoomResize = setTimeout(() => {
    const stage = document.getElementById('rm-stage');
    if(stage && tdRoomLive && tdRoomLive.bake && Math.abs(stage.clientWidth / tdRoomLive.w - 1) > .06) tdRoomDraw(tdRoomLive.id, true);
  }, 500);
});

// 押せる所の動きと、画面の外にある間の一時停止
let tdRoomSeen = null;
function tdRoomBind(stage){
  if(tdRoomSeen) tdRoomSeen.disconnect();
  if('IntersectionObserver' in window){ tdRoomSeen = new IntersectionObserver(es => stage.classList.toggle('is-paused', !es[es.length - 1].isIntersecting)); tdRoomSeen.observe(stage); }
  stage.querySelectorAll('.rm-hot').forEach(g => {
    const go = () => tdRoomFocus(g.dataset.target);
    g.addEventListener('click', go);
    g.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); go(); } });
  });
  if(window.MCSound) stage.querySelectorAll('.rm-hot').forEach(g => g.addEventListener('mouseenter', () => MCSound.play('hover')));
}

function tdRoomFocus(targetId){
  const el = document.getElementById(targetId);
  if(!el) return;
  if(window.MCSound) MCSound.play('tap');
  const top = el.getBoundingClientRect().top + window.scrollY - (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 76) - 16;
  window.scrollTo({ top, behavior:'smooth' });
  el.classList.remove('is-focus'); void el.offsetWidth; el.classList.add('is-focus');
}

function tdRoomWindowHtml(nation, now, wx, ph){
  const c = wx.climate;
  const hh = String(now.getHours()).padStart(2, '0'), mm = String(now.getMinutes()).padStart(2, '0');
  return `
    <div class="rm-card-head"><span class="rm-card-kicker">窓の外</span><span class="rm-card-time">${hh}:${mm} ・ ${ph.label}</span></div>
    <div class="rm-wx">
      <div class="rm-wx-icon">${tdIcon(wx.kind, ph.light < .2)}</div>
      <div>
        <div class="rm-wx-label">${wx.label}</div>
        <div class="rm-wx-temp">${tdDeg(wx.cur)}<small>${wx.kind === 'indoor' ? '施設の外 ・ ' : ''}最高 ${tdDegInt(wx.hi)} ／ 最低 ${tdDegInt(wx.lo)}</small></div>
      </div>
    </div>
    ${wx.note ? `<p class="rm-card-note">${wx.note}</p>` : ''}
    ${c ? `<dl class="rm-dl"><div><dt>気候帯</dt><dd>${c.climateZone}</dd></div><div><dt>年平均気温</dt><dd>${c.averageTemperature}</dd></div></dl>` : ''}
    <a class="rm-card-link" href="#/article/${nation.id}">${nation.title}の資料を開く →</a>`;
}

function tdRoomWindowCard(nation, now, wx, ph){
  const el = document.getElementById('rm-card-window');
  if(el) el.innerHTML = tdRoomWindowHtml(nation, now, wx, ph);
}

function tdRoomCards(nation, now, wx, ph, info){
  const m = now.getMonth() + 1, d = now.getDate();
  const evItem = ev => `
    <a class="rm-item" href="#/calendar/${ev.id}">
      <span class="rm-item-tag">${ev.type}</span>
      <span class="rm-item-name">${ev.name}</span>
      <span class="rm-item-desc">${tdShort(ev.description, 60)}</span>
    </a>`;
  let evHtml = info.events.length
    ? info.events.map(evItem).join('')
    : `<p class="rm-empty">今日の${nation.title}に、登録されている行事はありません。</p>`;
  if(info.next){
    evHtml += `<div class="rm-sub">次の行事 ・ あと${info.next.days}日（${info.next.month}月${info.next.day}日）</div>` +
      info.next.events.slice(0, 2).map(evItem).join('');
  }
  if(info.otherToday.length){
    evHtml += `<a class="rm-card-link rm-card-link--soft" href="#/calendar">今日、ほかの国では ${info.otherToday.length}件の行事 →</a>`;
  }

  const newsItem = n => `
    <a class="rm-item" href="#/news/${n.id}">
      <span class="rm-item-tag">${n.updated}</span>
      <span class="rm-item-name">${n.title}</span>
      <span class="rm-item-desc">${tdShort(n.text, 60)}</span>
    </a>`;
  const offline = tdRoomStyle(nation.id).terminal === 'offline';
  const newsHtml = (offline ? `<p class="rm-empty">この部屋の端末は外のネットワークにつながっていない。以下は、外の世界での報道。</p>` : '') + (info.nationNews.length ? '' : `<p class="rm-empty">${nation.title}に関するニュースは、まだありません。世界の新着を表示しています。</p>`) +
    info.news.slice(0, 3).map(newsItem).join('');

  const accent = nation.accentColor || '#1F6BFF';
  document.getElementById('rm-cards').innerHTML = `
    <article class="rm-card" id="rm-card-window">${tdRoomWindowHtml(nation, now, wx, ph)}</article>
    <article class="rm-card" id="rm-card-events" style="--nc:${accent}">
      <div class="rm-card-head"><span class="rm-card-kicker">壁のカレンダー</span><span class="rm-card-time">${m}月${d}日</span></div>
      ${evHtml}
      <a class="rm-card-link" href="#/calendar">世界カレンダーへ →</a>
    </article>
    <article class="rm-card" id="rm-card-news">
      <div class="rm-card-head"><span class="rm-card-kicker">机の端末</span><span class="rm-card-time">NEWS</span></div>
      ${newsHtml}
      <a class="rm-card-link" href="#/news">世界ニュースへ →</a>
    </article>
    <article class="rm-card" id="rm-card-book">${tdRoomBookHtml(now)}</article>`;
  tdBindBook(now);
}

function tdRoomBookHtml(now){
  const a = tdDailyArticle(now, tdBookSalt);
  if(!a) return '';
  const c = catByKey(a.cat);
  const seen = tdExplored();
  return `
    <div class="rm-card-head"><span class="rm-card-kicker">MOON CORE の今日の一項目</span><span class="rm-card-time">${tdBookSalt ? 'ほかの項目' : 'TODAY'}</span></div>
    <a class="rm-book" href="#/article/${a.id}" style="--bc:${c ? c.color : 'var(--accent-signal)'}">
      <span class="rm-book-cat">${c ? c.name : ''}${seen.has(a.id) ? '' : '<em>未読</em>'}</span>
      <span class="rm-book-title">${a.title}</span>
      <span class="rm-book-lede">${tdShort(a.lede || '', 90)}</span>
    </a>
    <div class="rm-book-actions">
      <a class="rm-card-link" href="#/article/${a.id}">読む →</a>
      <button type="button" class="rm-reroll" id="rm-reroll">ほかの項目を見る</button>
    </div>`;
}
function tdBindBook(now){
  const b = document.getElementById('rm-reroll');
  if(!b) return;
  b.addEventListener('click', () => {
    tdBookSalt = ':' + Math.random().toString(36).slice(2, 8);
    document.getElementById('rm-card-book').innerHTML = tdRoomBookHtml(now);
    tdBindBook(now);
    if(window.MCSound) MCSound.play('tap');
  });
}

function tdRoomWorld(currentId, now){
  const grid = document.getElementById('rm-world-grid');
  if(!grid) return;
  grid.innerHTML = tdNations().map(n => {
    const wx = tdWeather(n.id, now);
    if(!wx) return '';
    const ph = tdPhase(now, n.id, wx);
    return `
      <a class="rm-w${n.id === currentId ? ' is-active' : ''}" href="#/room/${n.id}" style="--nc:${n.accentColor || '#1F6BFF'}">
        <span class="rm-w-name">${n.title}</span>
        <span class="rm-w-icon">${tdIcon(wx.kind, ph.light < .2)}</span>
        <span class="rm-w-label">${wx.label}</span>
        <span class="rm-w-temp">${tdDegInt(wx.cur)}</span>
      </a>`;
  }).join('');
}

/* --------------------------------------------------------------------------
   11. ヘッダー：「部屋」ボタンと「⋯」メニュー
   -------------------------------------------------------------------------- */

(function(){
  function closeMore(){
    const w = document.getElementById('more-wrap');
    if(!w) return;
    w.classList.remove('open');
    const b = w.querySelector('.more-btn'); if(b) b.setAttribute('aria-expanded', 'false');
  }
  function themeLabel(){
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    return dark ? 'ライト' : 'ダーク';
  }
  function setup(){
    const actions = document.querySelector('.header-actions');
    const wrap = document.getElementById('more-wrap');
    if(!actions || !wrap) return;

    // サウンドのボタンはメニューから開くので、ヘッダー右端に寄せて見えなくする
    const snd = actions.querySelector('.snd-wrap');
    if(snd){ snd.classList.add('is-in-menu'); actions.appendChild(snd); }

    const btn = wrap.querySelector('.more-btn');
    const menu = wrap.querySelector('.more-menu');
    const themeItem = menu.querySelector('[data-act="theme"] span');
    if(themeItem) themeItem.textContent = themeLabel();

    btn.addEventListener('click', e => {
      e.stopPropagation();
      const open = !wrap.classList.contains('open');
      document.querySelectorAll('.nav-dropdown.open').forEach(el => el.classList.remove('open'));
      wrap.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
      if(themeItem) themeItem.textContent = themeLabel();
    });
    menu.addEventListener('click', e => {
      const item = e.target.closest('[data-act]');
      if(!item){ e.stopPropagation(); return; }
      const act = item.dataset.act;
      if(act === 'theme'){
        e.stopPropagation();
        if(typeof toggleTheme === 'function') toggleTheme();
        if(themeItem) themeItem.textContent = themeLabel();
      } else if(act === 'sound'){
        e.stopPropagation();
        closeMore();
        const sb = document.getElementById('snd-btn');
        if(sb) sb.click();
      } else {
        closeMore();
      }
    });
    document.addEventListener('click', closeMore);
    document.addEventListener('keydown', e => { if(e.key === 'Escape') closeMore(); });
    window.addEventListener('hashchange', () => {
      closeMore();
      const sp = document.getElementById('snd-panel');
      if(sp && !sp.hidden){ sp.hidden = true; const sb = document.getElementById('snd-btn'); if(sb) sb.setAttribute('aria-expanded', 'false'); }
      const rb = document.querySelector('.room-btn');
      if(rb) rb.classList.toggle('is-active', location.hash.startsWith('#/room'));
    });
    const rb = document.querySelector('.room-btn');
    if(rb) rb.classList.toggle('is-active', location.hash.startsWith('#/room'));
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(setup, 0));
  else setTimeout(setup, 0);
})();