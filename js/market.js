/* ==========================================================================
   WORLD MARKET — 世界株価
   ルート: #/market

   設計方針:
   - 株価を出すのは、株を出している会社だけ（下の MARKET_LISTED に記事のidを書く）。
     国が出資している会社・公的機関・研究所・大学・団体には株が無いので、入れていない。
   - 株価は日付ごとに決まる（天気と同じ考え方）。同じ日なら、だれが見ても同じ値になる。
       1日の値動き ＝ 市場全体の動き ＋ その会社のゆらぎ（企業タイプで大きさが変わる）
                      ＋ ニュースの影響 ＋ 元の値段へ少し戻ろうとする力
   - 土日は市場が休み（金曜の終値のまま）。
   - その会社が関連記事に入った世界ニュース（js/data/news-items.js）の日は大きく動く。
     その会社の本社がある国のニュースの日も、少しだけ動く。
   - 計算は足し算・かけ算・割り算と整数の処理だけにしてある。
     Discord bot（Python）で同じ計算をしても、1円もずれないようにするため。
   ========================================================================== */

/* --------------------------------------------------------------------------
   1. 設定
   -------------------------------------------------------------------------- */

// 株を出している会社（記事のid）。会社を増やすときは、ここにidを1つ足す
const MARKET_LISTED = [
  'telepass',                   // テレパス社（ヒューバート）
  'deoxycorp',                  // デオキシコーポ（ベルネア）
  'dnar',                       // DNAR社（ベルネア）
  'seyo',                       // セーヨ社（ベルネア）
  'goldenspecialmenicompany',   // ゴールデンスペシャルメニカンパニー（サンルド）
  'grk',                        // GRK（サンルド）
  'freshresh',                  // フレッシュレッシュ社（タスメニオ）
  'shirasu',                    // しらす社（タスメニオ）
  'perfectfood',                // パーフェクト食品会社（ヲンヘード）
  'happycaddy',                 // ハッピーキャディー（セルトシティ）
  'setsuhyo',                   // 雪氷株式会社（チリルド）
  'naturalfriend',              // ナチュラルフレンド社（ラリアフルス）
  'tensho',                     // 天翔（フーモラ・スカイピル）
  // 'kounkoubou',              // 鋼軟工房（ユーレツェア）… 株を出しているなら、行頭の // を消す
];

const MARKET_START = '2026-01-01';          // この日から値動きを積み上げる
const MARKET_DRIFT = 0.0003;                // 1日あたりの平均的な伸び
const MARKET_INDEX_VOL = 0.006;             // 市場全体の動きの大きさ
const MARKET_REVERT = 0.003;                // 元の値段へ戻ろうとする力
const MARKET_TYPE_VOL = {                   // 企業タイプごとのゆらぎの大きさ（1日あたり）
  RSH: 0.020, TAC: 0.022, ENG: 0.014, MED: 0.012, OPS: 0.018, COM: 0.013,
  ARC: 0.016, WAR: 0.020, SYS: 0.012, LIF: 0.015, NEX: 0.017, ECO: 0.010
};
const MARKET_TYPE_NAME = {
  RSH: '研究', TAC: '戦闘・防衛', ENG: '技術', MED: '医療', OPS: '情報', COM: '商業',
  ARC: '知恵', WAR: '軍事', SYS: '文明', LIF: '生命', NEX: '情報', ECO: '経済'
};

/* --------------------------------------------------------------------------
   2. 乱数（Python でも同じ値になるように、整数の処理だけで作る）
   -------------------------------------------------------------------------- */

function marketHash(str) {                  // FNV-1a（32bit）
  let h = 0x811c9dc5;
  for (const ch of str) {
    const code = ch.codePointAt(0);
    h ^= code;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function marketRng(seed) {                  // mulberry32
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1) >>> 0;
    t = (t ^ (t + (Math.imul(t ^ (t >>> 7), t | 61) >>> 0))) >>> 0;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function marketNoise(key) {                 // 平均0・ばらつき約1の値（一様乱数3つの和から作る）
  const r = marketRng(marketHash(key));
  return (r() + r() + r() - 1.5) * 2;
}

/* --------------------------------------------------------------------------
   3. 会社と日付
   -------------------------------------------------------------------------- */

function marketInfo(a, label) {
  for (const sec of a.sections || []) {
    for (const b of sec.blocks || []) {
      if (b.t !== 'info') continue;
      const it = (b.items || []).find(x => x && x.label === label);
      if (it) return String(it.value || '');
    }
  }
  return '';
}

let _marketCompanies = null;
function marketCompanies() {
  if (_marketCompanies) return _marketCompanies;
  _marketCompanies = ARTICLES
    .filter(a => a && MARKET_LISTED.includes(a.id))   // admin は「裏設定つき」の印なので除外しない
    .map(a => {
      const typeText = marketInfo(a, '企業タイプ');
      const m = typeText.match(/【([A-Z]{3})】/);
      const type = m && MARKET_TYPE_VOL[m[1]] ? m[1] : 'COM';
      const hq = marketInfo(a, '本社') || marketInfo(a, '本部') || marketInfo(a, '所在地') || marketInfo(a, '関係国家');
      const nation = ARTICLES.find(n => n.cat === 'nation' && hq && (hq.includes(n.title) || hq.includes(n.title.split('・')[0])));
      const base = 500 + (marketHash('base|' + a.id) % 950) * 10;   // 500〜9,990円
      return { id: a.id, title: a.title, type, typeText, hq, nationId: nation ? nation.id : null, base };
    });
  return _marketCompanies;
}

function marketDateStr(d) {                 // Date（日本時間の暦日として扱う） → 'YYYY-MM-DD'
  const p = n => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())}`;
}

function marketToday() {                    // 日本時間の今日
  const now = new Date(Date.now() + 9 * 3600 * 1000);
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

function marketIsOpen(d) {                  // 土日は休み
  const w = d.getUTCDay();
  return w !== 0 && w !== 6;
}

/* --------------------------------------------------------------------------
   4. ニュースの影響
   -------------------------------------------------------------------------- */

let _marketNews = null;
function marketNewsShocks() {               // 'YYYY-MM-DD' → { 会社id: 影響 }
  if (_marketNews) return _marketNews;
  _marketNews = {};
  const companies = marketCompanies();
  (typeof NEWS_ITEMS !== 'undefined' ? NEWS_ITEMS : []).forEach(n => {
    const day = String(n.updated || '').replace(/\./g, '-');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return;
    const r = marketRng(marketHash('news|' + n.id));
    const direct = new Set(n.relatedArticleIds || []);
    const nations = new Set([...(n.relatedNationIds || []), ...(n.relatedArticleIds || [])]);
    companies.forEach(c => {
      let shock = 0;
      if (direct.has(c.id)) {
        const size = 0.03 + r() * 0.05;                          // 3〜8%
        shock = (r() < 0.6 ? 1 : -1) * size;                     // 6割は良いニュース
      } else if (c.nationId && nations.has(c.nationId)) {
        shock = (r() - 0.45) * 0.03;                             // 国のニュースは小さく
      }
      if (shock) {
        _marketNews[day] = _marketNews[day] || {};
        _marketNews[day][c.id] = (_marketNews[day][c.id] || 0) + shock;
      }
    });
  });
  return _marketNews;
}

function marketNewsFor(companyId) {         // その会社に効いたニュース（新しい順）
  return (typeof NEWS_ITEMS !== 'undefined' ? NEWS_ITEMS : [])
    .filter(n => (n.relatedArticleIds || []).includes(companyId))
    .sort((a, b) => String(b.updated).localeCompare(String(a.updated)));
}

/* --------------------------------------------------------------------------
   5. 株価の計算（MARKET_START から日ごとに積み上げる）
   -------------------------------------------------------------------------- */

let _marketSeries = null;
let _marketSeriesDay = '';
function marketSeries() {                   // { dates:[...], prices:{会社id:[...]}, index:[...] }
  const today = marketToday();
  const todayStr = marketDateStr(today);
  if (_marketSeries && _marketSeriesDay === todayStr) return _marketSeries;
  const companies = marketCompanies();
  const shocks = marketNewsShocks();
  const price = {};
  const prices = {};
  companies.forEach(c => { price[c.id] = c.base; prices[c.id] = []; });
  const dates = [];
  const index = [];
  const d = new Date(MARKET_START + 'T00:00:00Z');
  let pendingShock = {};                    // 休みの日のニュースは、次に市場が開く日に反映
  while (d <= today) {
    const day = marketDateStr(d);
    if (shocks[day]) {
      Object.keys(shocks[day]).forEach(id => { pendingShock[id] = (pendingShock[id] || 0) + shocks[day][id]; });
    }
    if (marketIsOpen(d)) {
      const m = marketNoise('market|' + day);
      companies.forEach(c => {
        const p = price[c.id];
        let r = MARKET_DRIFT + MARKET_INDEX_VOL * m + MARKET_TYPE_VOL[c.type] * marketNoise(c.id + '|' + day)
          + (pendingShock[c.id] || 0) - MARKET_REVERT * (p / c.base - 1);
        if (r > 0.15) r = 0.15;
        if (r < -0.15) r = -0.15;
        price[c.id] = p * (1 + r);
      });
      pendingShock = {};
    }
    dates.push(day);
    let sum = 0;
    companies.forEach(c => { prices[c.id].push(price[c.id]); sum += price[c.id] / c.base; });
    index.push(companies.length ? sum / companies.length * 1000 : 1000);
    d.setUTCDate(d.getUTCDate() + 1);
  }
  _marketSeries = { dates, prices, index };
  _marketSeriesDay = todayStr;
  return _marketSeries;
}

function marketYen(v) { return Math.floor(v + 0.5).toLocaleString('ja-JP'); }

function marketPrevOpenIndex(dates, i) {    // i より前で、市場が開いていた日
  for (let j = i - 1; j >= 0; j--) {
    if (marketIsOpen(new Date(dates[j] + 'T00:00:00Z'))) return j;
  }
  return -1;
}

function marketQuote(id) {                  // 今日の株価と前の営業日からの変化
  const s = marketSeries();
  const arr = s.prices[id];
  const last = arr.length - 1;
  let i = last;                             // 今日が休みなら、直近の営業日を基準にする
  while (i > 0 && !marketIsOpen(new Date(s.dates[i] + 'T00:00:00Z'))) i--;
  const j = marketPrevOpenIndex(s.dates, i);
  const now = Math.floor(arr[i] + 0.5);
  const prev = j >= 0 ? Math.floor(arr[j] + 0.5) : now;
  const year = arr.slice(Math.max(0, last - 364));
  return {
    price: now, prev, change: now - prev, pct: prev ? (now - prev) / prev * 100 : 0,
    high: Math.floor(Math.max(...year) + 0.5), low: Math.floor(Math.min(...year) + 0.5), date: s.dates[i]
  };
}

/* --------------------------------------------------------------------------
   6. 表示
   -------------------------------------------------------------------------- */

function marketSpark(values, w, h, cls) {   // 折れ線（SVG）
  if (!values.length) return '';
  const min = Math.min(...values), max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => {
    const x = values.length === 1 ? w / 2 : i / (values.length - 1) * w;
    const y = h - 2 - (v - min) / span * (h - 4);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  return `<svg class="${cls}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
    <polyline points="${pts}" fill="none" vector-effect="non-scaling-stroke"/></svg>`;
}

function marketChange(q) {                  // ▲1.2% のような表示（日本の株価にならい、上がりは赤・下がりは緑）
  const dir = q.change > 0 ? 'up' : q.change < 0 ? 'down' : 'flat';
  const mark = q.change > 0 ? '▲' : q.change < 0 ? '▼' : '±';
  return `<span class="market-chg market-chg--${dir}">${mark}${Math.abs(q.change).toLocaleString('ja-JP')}
    <small>(${q.pct >= 0 ? '+' : ''}${q.pct.toFixed(2)}%)</small></span>`;
}

let marketSort = 'chg-desc';

function renderMarketPage(openId) {
  setBackgroundTheme(null);
  document.getElementById('home-hero').style.display = 'none';

  const s = marketSeries();
  const companies = marketCompanies();
  const quotes = {};
  companies.forEach(c => { quotes[c.id] = marketQuote(c.id); });
  const today = marketToday();
  const open = marketIsOpen(today);
  const last = s.index.length - 1;
  let iNow = last;
  while (iNow > 0 && !marketIsOpen(new Date(s.dates[iNow] + 'T00:00:00Z'))) iNow--;
  const iPrev = marketPrevOpenIndex(s.dates, iNow);
  const idx = { change: s.index[iNow] - s.index[iPrev], pct: (s.index[iNow] - s.index[iPrev]) / s.index[iPrev] * 100 };
  const idxDir = idx.change > 0 ? 'up' : idx.change < 0 ? 'down' : 'flat';
  const movers = [...companies].sort((a, b) => quotes[b.id].pct - quotes[a.id].pct);
  const [y, m, dd] = s.dates[iNow].split('-').map(Number);

  document.getElementById('app').innerHTML = `
    <div class="page-header">
      <div class="breadcrumb">
        <a href="#/">MOON CORE</a>
        <span>/</span>
        <a href="#/category/org">組織・企業</a>
        <span>/</span>
        <span style="color:var(--text-primary)">世界株価</span>
      </div>
      <div class="title-block fade-seq">
        <span class="cat-badge">WORLD MARKET</span>
        <h1>世界株価</h1>
        <p class="lede">未来世界の主要企業の株価です。値動きは日ごとに決まり、同じ日ならだれが見ても同じ値になります。</p>
      </div>
    </div>

    <div class="wrap market-wrap">
      <section class="market-index">
        <div class="market-index__head">
          <p class="market-index__label">MOON CORE 総合指数</p>
          <p class="market-index__date">${y}年${m}月${dd}日${open ? '' : '（土日は市場が休みのため、金曜の終値）'}</p>
        </div>
        <div class="market-index__value">
          <span class="market-index__num">${s.index[iNow].toFixed(2)}</span>
          <span class="market-chg market-chg--${idxDir}">${idx.change > 0 ? '▲' : idx.change < 0 ? '▼' : '±'}${Math.abs(idx.change).toFixed(2)}
            <small>(${idx.pct >= 0 ? '+' : ''}${idx.pct.toFixed(2)}%)</small></span>
        </div>
        ${marketSpark(s.index.slice(-90), 600, 90, 'market-index__chart market-line--' + idxDir)}
        <p class="market-index__note">直近90日の動き。全${companies.length}社の値動きの平均です（年初＝1000）。</p>
      </section>

      <section class="market-movers">
        <div class="market-movers__col">
          <p class="market-movers__label">値上がり</p>
          ${movers.slice(0, 3).map(c => `<button class="market-mover" data-id="${c.id}"><span>${c.title}</span>${marketChange(quotes[c.id])}</button>`).join('')}
        </div>
        <div class="market-movers__col">
          <p class="market-movers__label">値下がり</p>
          ${movers.slice(-3).reverse().map(c => `<button class="market-mover" data-id="${c.id}"><span>${c.title}</span>${marketChange(quotes[c.id])}</button>`).join('')}
        </div>
      </section>

      <div class="market-sort" role="group" aria-label="並べ替え">
        ${[['chg-desc', '値上がり順'], ['chg-asc', '値下がり順'], ['price', '株価の高い順'], ['name', '名前順']]
          .map(([k, label]) => `<button class="market-sort__btn${marketSort === k ? ' is-active' : ''}" data-sort="${k}">${label}</button>`).join('')}
      </div>

      <div class="market-list" id="market-list"></div>
      <p class="market-foot">※ 株価は物語の中の数字です。会社の記事やニュースが増えると、値動きにも反映されます。</p>
    </div>

    <div class="news-modal" id="market-modal" hidden>
      <div class="news-modal__backdrop" id="market-modal-backdrop"></div>
      <div class="news-modal__card market-modal__card" role="dialog" aria-modal="true">
        <button class="news-modal__close" id="market-modal-close" aria-label="閉じる">×</button>
        <div class="news-modal__body" id="market-modal-body"></div>
      </div>
    </div>
  `;

  const drawList = () => {
    const sorted = [...companies].sort((a, b) => {
      if (marketSort === 'chg-desc') return quotes[b.id].pct - quotes[a.id].pct;
      if (marketSort === 'chg-asc') return quotes[a.id].pct - quotes[b.id].pct;
      if (marketSort === 'price') return quotes[b.id].price - quotes[a.id].price;
      return a.title.localeCompare(b.title, 'ja');
    });
    document.getElementById('market-list').innerHTML = sorted.map(c => {
      const q = quotes[c.id];
      const dir = q.change > 0 ? 'up' : q.change < 0 ? 'down' : 'flat';
      return `
        <button class="market-row" data-id="${c.id}">
          <span class="market-row__name">${c.title}<small>${c.hq || '—'}</small></span>
          <span class="market-row__type">${c.type}<small>${MARKET_TYPE_NAME[c.type]}</small></span>
          ${marketSpark(s.prices[c.id].slice(-30), 120, 32, 'market-row__spark market-line--' + dir)}
          <span class="market-row__price">${q.price.toLocaleString('ja-JP')}<small>円</small></span>
          ${marketChange(q)}
        </button>`;
    }).join('');
    document.querySelectorAll('.market-row').forEach(el => el.addEventListener('click', () => openMarketModal(el.dataset.id)));
    document.querySelectorAll('.market-sort__btn').forEach(b => b.classList.toggle('is-active', b.dataset.sort === marketSort));
  };

  document.querySelectorAll('.market-sort__btn').forEach(b => b.addEventListener('click', () => { marketSort = b.dataset.sort; drawList(); }));
  document.querySelectorAll('.market-mover').forEach(el => el.addEventListener('click', () => openMarketModal(el.dataset.id)));
  document.getElementById('market-modal-close').addEventListener('click', closeMarketModal);
  document.getElementById('market-modal-backdrop').addEventListener('click', closeMarketModal);
  drawList();
  if (openId) openMarketModal(openId);
}

function openMarketModal(id) {
  const c = marketCompanies().find(x => x.id === id);
  if (!c) return;
  const s = marketSeries();
  const q = marketQuote(id);
  const dir = q.change > 0 ? 'up' : q.change < 0 ? 'down' : 'flat';
  const series = s.prices[id].slice(-90);
  const news = marketNewsFor(id);
  document.getElementById('market-modal-body').innerHTML = `
    <span class="news-modal__cat">${c.type}　${MARKET_TYPE_NAME[c.type]}${c.hq ? '　｜　' + c.hq : ''}</span>
    <h3 class="news-modal__title">${c.title}</h3>
    <div class="market-modal__price">
      <span>${q.price.toLocaleString('ja-JP')}<small>円</small></span>
      ${marketChange(q)}
    </div>
    ${marketSpark(series, 600, 140, 'market-modal__chart market-line--' + dir)}
    <dl class="market-modal__stats">
      <div><dt>前の営業日</dt><dd>${q.prev.toLocaleString('ja-JP')}円</dd></div>
      <div><dt>1年の最高値</dt><dd>${q.high.toLocaleString('ja-JP')}円</dd></div>
      <div><dt>1年の最安値</dt><dd>${q.low.toLocaleString('ja-JP')}円</dd></div>
    </dl>
    ${news.length ? `
      <div class="news-modal__related">
        <p class="news-modal__related-label">株価に影響したニュース</p>
        ${news.slice(0, 5).map(n => `<a href="#/news/${n.id}" class="news-modal__link" onclick="closeMarketModal()">${n.updated}　${n.title} →</a>`).join('')}
      </div>` : ''}
    <div class="news-modal__related">
      <a href="#/article/${c.id}" class="news-modal__link" onclick="closeMarketModal()">${c.title} の記事を読む →</a>
    </div>
  `;
  document.getElementById('market-modal').hidden = false;
}

function closeMarketModal() {
  const el = document.getElementById('market-modal');
  if (el) el.hidden = true;
}

document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMarketModal(); });
