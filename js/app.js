const ICONS = {
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  flag:'<path d="M5 3v18"/><path d="M5 4h13l-3 4 3 4H5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
  chip:'<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
  crystal:'<path d="M12 2l7 6-2.5 12h-9L5 8z"/>',
  bolt:'<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>',
  org:'<circle cx="12" cy="6" r="2.4"/><circle cx="6" cy="17" r="2.4"/><circle cx="18" cy="17" r="2.4"/><path d="M12 8.4V13M8 15.6l2.2-2M16 15.6l-2.2-2"/>',
  creature:'<path d="M12 3c4 0 7 3 7 8s-3 9-7 9-7-4-7-9 3-8 7-8z"/><circle cx="9.5" cy="10" r="0.8" fill="currentColor" stroke="none"/><circle cx="14.5" cy="10" r="0.8" fill="currentColor" stroke="none"/>',
  shrine:'<path d="M4 21V10l8-6 8 6v11"/><path d="M2 10h20"/><path d="M9 21v-7h6v7"/>',
  person:'<circle cx="12" cy="8" r="3.6"/><path d="M5 21c0-4 3-6.5 7-6.5S19 17 19 21"/>',
  book:'<path d="M4 5.5C4 4.7 4.7 4 5.5 4H12v16H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M20 5.5c0-.8-.7-1.5-1.5-1.5H12v16h6.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
  leaf:'<path d="M4 20c8 0 14-6 14-14 0 0-10 0-14 6-3 4-2 8 0 8z"/><path d="M4 20c0-4 2-8 6-10"/>',
  scale:'<path d="M12 3v18M5 7h14M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"/>',
};

/* 管理者情報（裏設定）は js/data/admin-notes.js にだけ入っている。
   このファイルは .gitignore で公開しないため、公開サイトでは ADMIN_NOTES が存在せず、
   管理者情報は一切表示されない（データそのものが公開されない）。
   手元で開いたときだけ表示される。管理画面で一時的に隠して「公開版の見え方」も確認できる。 */
const ADMIN_AVAILABLE = (typeof ADMIN_NOTES !== 'undefined');
let isAdmin = false;
try { isAdmin = ADMIN_AVAILABLE && sessionStorage.getItem('moonCoreAdminHidden') !== 'true'; } catch(e){ isAdmin = ADMIN_AVAILABLE; }

function catByKey(key){ return CATEGORIES.find(c => c.key === key); }

function setBackgroundTheme(theme){
  const themes = [
    "theme-world",
    "theme-history",
    "theme-life",
    "theme-tech",
    "theme-substance",
    "theme-nation",
    "theme-creature",
    "theme-org",
    "theme-mutant",
    "theme-culture",
    "theme-law",
    "theme-glossary"
  ];

  document.body.classList.remove(...themes);

  if(theme){
    document.body.classList.add("theme-" + theme);
  }
}

function articleById(id){ return ARTICLES.find(a => a.id === id); }

/* ---------------- 関連記事の自動補完 ----------------
   related が空・不足していても、記事ページには関連記事を表示する。
   既存relatedを最優先し、本文中のタイトル参照→同一カテゴリの共通語→
   最終フォールバックの順で補完する。 */
function autoRelatedIds(article){
  const existing = new Set((article.related || []).filter(id => !!articleById(id)));
  const textOf = a => {
    let text = `${a.title || ''} ${a.lede || ''}`;
    (a.sections || []).forEach(s => {
      text += ` ${s.title || ''}`;
      (s.blocks || []).forEach(b => {
        if(b.text) text += ` ${b.text}`;
        if(b.items) b.items.forEach(it => {
          text += ` ${[it.label,it.value,it.name,it.desc,it.role].filter(Boolean).join(' ')}`;
        });
      });
    });
    return text;
  };

  const text = textOf(article);
  const scored = [];

  ARTICLES.forEach(o => {
    if(o.id === article.id || existing.has(o.id) || !o.title || o.title.length < 2) return;
    const occ = text.split(o.title).length - 1;
    if(occ > 0){
      let score = occ * 2;
      if(o.cat === article.cat) score += 1;
      if(textOf(o).split(article.title).length - 1 > 0) score += 3;
      scored.push({id:o.id, score});
    }
  });

  let candidates = scored
    .sort((a,b) => b.score - a.score)
    .map(x => x.id);

  // 明示的なタイトル参照が無い場合は、同一カテゴリ内の共通語で補完
  if(candidates.length === 0){
    const tokens = s => [...new Set(
      (s || '').match(/[一-龯々〆ヵヶ]{2,}|[ぁ-んァ-ヶー]{3,}|[A-Za-z]{3,}/g) || []
    )];
    const aTokens = tokens(text);

    candidates = ARTICLES
      .filter(o => o.id !== article.id && !existing.has(o.id) && o.cat === article.cat)
      .map(o => {
        const oText = textOf(o);
        const overlap = aTokens.filter(t => oText.includes(t)).length;
        return {id:o.id, score:overlap};
      })
      .sort((a,b) => b.score - a.score || articleById(a.id).title.localeCompare(articleById(b.id).title,'ja'))
      .map(x => x.id);
  }

  return [...existing, ...candidates].slice(0, 4);
}
function articlesInCat(key){ return ARTICLES.filter(a => a.cat === key); }
function articlesInCollection(name){ return ARTICLES.filter(a => Array.isArray(a.collection) && a.collection.includes(name)); }
function iconSvg(key, cls){ return `<svg class="${cls||''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONS[key]||''}</svg>`; }


/* ---------------- 読みどころ：記事の厚みが大きい順に代表項目を選ぶ ---------------- */
function catPeek(c, n){
  if(!c) return [];
  if(c.renderMode === 'glossary') return GLOSSARY.slice(0, n).map(g => ({ title: g.term }));
  return articlesInCat(c.key)
    .slice()
    .sort((x, y) => (y.sections ? y.sections.length : 0) - (x.sections ? x.sections.length : 0))
    .slice(0, n)
    .map(a => ({ id: a.id, title: a.title, lede: a.lede || '' }));
}

function navLinkFor(c){
  return `<a href="#/category/${c.key}" style="--nav-color:${c.color};">${c.name}</a>`;
}

function renderNav(){

  // ヘッダーに常時表示する主要カテゴリー
  const main = [
    'world',
    'history',
    'tech',
    'mutant',
    'nation'
  ];

  // その他に入れるカテゴリー
  const others = [
  'life',
  'substance',
  'creature',
  'org',
  'culture',
  'law',
  'glossary'
];

  const nav =
    main.map(k => navLinkFor(catByKey(k))).join('') +

    `
      <div class="nav-dropdown">
        <button
  type="button"
  class="nav-dropdown-btn"
  onclick="toggleNavDropdown(event)"
>
  その他
  <svg viewBox="0 0 24 24" fill="none"
       stroke="currentColor"
       stroke-width="2"
       stroke-linecap="round"
       stroke-linejoin="round">
    <polyline points="6 9 12 15 18 9"></polyline>
  </svg>
</button>

        <div class="nav-dropdown-menu">
          ${others.map(k => navLinkFor(catByKey(k))).join('')}
        </div>
      </div>

      <a href="#/articles">
        全記事一覧
      </a>
    `;

  document.getElementById('main-nav').innerHTML = nav;

  // スマホ・タブレット用：ヘッダー下段に全カテゴリーを横スクロールで並べる
  let mnav = document.getElementById('mobile-nav');
  if(!mnav){
    mnav = document.createElement('nav');
    mnav.id = 'mobile-nav';
    mnav.className = 'mobile-nav';
    mnav.setAttribute('aria-label', 'カテゴリー');
    document.querySelector('header.site-header').appendChild(mnav);
  }
  mnav.innerHTML =
    main.concat(others).map(k => {
      const c = catByKey(k);
      return `<a href="#/category/${c.key}" data-key="${c.key}" style="--nav-color:${c.color};">${c.name}</a>`;
    }).join('') +
    `<a href="#/world-map" data-key="world-map">世界地図</a>` +
    `<a href="#/articles" data-key="articles">全記事一覧</a>`;
  syncMobileNav();
}

// いま見ているカテゴリーをスマホのカテゴリーバーで強調し、見える位置まで送る
function syncMobileNav(){
  const mnav = document.getElementById('mobile-nav');
  if(!mnav) return;
  const h = location.hash;
  let key = null, m;
  if((m = h.match(/^#\/category\/([^/?#]+)/))) key = m[1];
  else if((m = h.match(/^#\/article\/([^/?#]+)/))){ const a = articleById(m[1]); key = a ? a.cat : null; }
  else if(h === '#/world-map') key = 'world-map';
  else if(h === '#/articles') key = 'articles';
  mnav.querySelectorAll('a').forEach(a => {
    const on = a.dataset.key === key;
    a.classList.toggle('is-active', on);
    if(on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    if(on && mnav.scrollWidth > mnav.clientWidth){
      mnav.scrollTo({ left:a.offsetLeft - (mnav.clientWidth - a.offsetWidth) / 2, behavior:'smooth' });
    }
  });
}
window.addEventListener('hashchange', () => setTimeout(syncMobileNav, 0));
function toggleNavDropdown(event){
  event.stopPropagation();

  const dropdown = event.currentTarget.parentElement;
  dropdown.classList.toggle('open');
}

document.addEventListener('click', () => {
  document.querySelectorAll('.nav-dropdown.open')
    .forEach(el => el.classList.remove('open'));
});

function relatedChip(ref){
  const a = articleById(ref);
  if(a){ return `<a class="related-chip" href="#/article/${a.id}">${a.title}</a>`; }
  return `<span class="related-chip" onclick="toastMsg('「${ref}」— 詳細ページは準備中です')">${ref}</span>`;
}

function renderBlocks(blocks){
  return blocks.map(b => {
    if(b.t === 'p') return `<p>${b.text}</p>`;
    if(b.t === 'h3') return `<h3>${b.text}</h3>`;
    if(b.t === 'quote') return `<blockquote class="${b.warn?'warn':''}">${b.text}</blockquote>`;
    if(b.t === 'figure'){
      const art = b.svg === 'tenyoku' && typeof tenyokuSvg === 'function' ? tenyokuSvg({ cls:'article-figure-svg', sw:b.sw || .55, label:b.alt || '' }) : (b.src ? `<img src="${b.src}" alt="${b.alt||''}" loading="lazy">` : '');
      return `<figure class="article-figure${b.size ? ' is-' + b.size : ''}"><div class="article-figure-art">${art}</div>${b.caption ? `<figcaption>${b.caption}</figcaption>` : ''}</figure>`;
    }
    if(b.t === 'list') return `<ul>${b.items.map(i=>`<li>${i}</li>`).join('')}</ul>`;
    if(b.t === 'info') return `<div class="info-card-row">${b.items.map(i=>`<div class="info-card"><div class="info-card-label">${i.label}</div><div class="info-card-value">${i.value}</div></div>`).join('')}</div>`;
    if(b.t === 'cities') return `<div class="city-grid">${b.items.map(c=>`<div class="city-card"><div class="city-card-name">${c.name}</div><div class="city-card-role">${c.role}</div><div class="city-card-desc">${c.desc}</div></div>`).join('')}</div>`;
    if(b.t === 'facilities') return `${b.items.map(fc=>`<div class="facility-item"><div class="facility-name">${fc.name}</div><div class="facility-desc">${fc.desc}</div></div>`).join('')}`;
    if(b.t === 'table')
  return `
    <div class="table-wrap">
      <table class="archive-table cols-${b.headers.length}">
        <thead>
          <tr>
            ${b.headers.map(h=>`<th>${h}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${b.rows.map(r=>`
            <tr>
              ${r.map((c,ci)=>`<td data-label="${String(b.headers[ci]||'').replace(/"/g,'&quot;')}">${c}</td>`).join('')}
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
    return '';
  }).join('');
}

/* ---------------- ホーム ---------------- */
function renderHome(){

  setBackgroundTheme(null);

  document.getElementById('home-hero').style.display = 'block';
  const _counts = CATEGORIES.map(c => c.renderMode === 'glossary' ? GLOSSARY.length : (c.renderMode === 'timeline' ? TIMELINE.length : articlesInCat(c.key).length));
  const _max = Math.max(1, ..._counts);
  const grid = CATEGORIES.map(c => {
  const count =
    c.renderMode === 'glossary'
      ? GLOSSARY.length
      : (c.renderMode === 'timeline'
          ? TIMELINE.length
          : articlesInCat(c.key).length);

  return `
    <a class="cat-card theme-${c.key}" href="#/category/${c.key}" style="--fill:${(count/_max).toFixed(3)}">
      <div class="cat-top"><div class="cat-icon">${iconSvg(c.icon)}</div><div class="cat-name">${c.name}</div></div>
      <div class="cat-window">${catWindow(c)}</div>
      <div class="cat-count">${count}項目</div>
    </a>`;
}).join('');

  const recent = [...ARTICLES]
  .sort((a, b) => new Date(b.updated) - new Date(a.updated))
  .slice(0, 6)
  .map(a => `
    <a class="update-row" href="#/article/${a.id}">
      <span class="update-date">${a.updated}</span>
      <span class="update-name">${a.title}</span>
      <span class="update-cat">${catByKey(a.cat).name}</span>
    </a>
  `).join('');

  document.getElementById('app').innerHTML = `
    ${typeof tdHomeSection === 'function' ? tdHomeSection() : ''}
    <section class="section">
      <div class="section-inner">
        <div class="section-head">
          <div>
            <div class="section-title">カテゴリー</div>
            <div class="section-sub">CATEGORIES — ${CATEGORIES.length} SECTIONS</div>
          </div>
          <div class="xg-total" id="xg-total"></div>
        </div>
        <div class="category-grid" id="category-grid">${grid}</div>
      </div>
    </section>
    <section class="section" style="padding-top:0;">
      <div class="section-inner">
        <div class="section-head">
          <div>
            <div class="section-title">最近更新された項目</div>
            <div class="section-sub">RECENTLY UPDATED</div>
          </div>
        </div>
        <div class="update-list">${recent}</div>
      </div>
    </section>`;
  initCardObserver();
}

/* ---------------- カテゴリーページ ---------------- */
function renderCategoryPage(key){

  setBackgroundTheme(key);

  const c = catByKey(key);

  if(!c){
    renderNotFound(key);
    return;
  }

  // 背景アイコンを切り替え
  const bg = document.getElementById("bg-icon");
  if(bg){
    bg.innerHTML = iconSvg(c.icon);
  }

  document.getElementById("home-hero").style.display = "none";

  let body = "";
  const note = c.note ? `<div class="cat-note">${c.note}</div>` : "";

  if(c.renderMode === "glossary"){

    body = `
      <div class="glossary-list">
        ${GLOSSARY.map(g=>`
          <div class="glossary-item">

            <div class="glossary-term"
              onclick="${
                g.articleId
                ? `location.hash='#/article/${g.articleId}'`
                : `toastMsg('「${g.term}」— 詳細ページは準備中です')`
              }">

              ${g.term}

              ${
                g.articleId
                ? `<span class="glossary-link-icon">記事を見る</span>`
                : ""
              }

            </div>

            <div class="glossary-def">
              ${g.def}
            </div>

          </div>
        `).join("")}
      </div>
    `;

    }else if(c.renderMode==="nation"){

    const arts = ARTICLES.filter(a => a.cat === "nation");

    body = `
        ${note}

        <div class="category-actions nation-entry">
    <a class="btn btn-ghost nation-button" href="#/world-map">
        世界地図を見る
    </a>
    <a class="btn btn-ghost nation-button" href="#/diagnosis/nation">
        国家適性診断
    </a>
</div>

        <div class="article-grid nation-grid">

            ${arts.map(a=>`
                <div class="nw-tile" style="--nc:${a.accentColor||'#1F6BFF'}">
                <a class="article-card nation-card${isAdmin && a.admin ? ' admin-article' : ''}" href="#/article/${a.id}" style="--nc:${a.accentColor||'#1F6BFF'}">

                    ${typeof nationWindow === 'function' ? nationWindow(a) : ''}
                    <div class="article-card-title nw-name">
                        ${a.flagUrl ? `<img class="nw-flag" src="${a.flagUrl}" alt="" width="45" height="30" loading="lazy" decoding="async">` : ''}<span>${isAdmin && a.admin ? '<span class="admin-article-label">ADMIN</span>' : ''}${a.title}</span>
                    </div>

                    <div class="article-card-lede">
                        ${a.lede}
                    </div>

                </a>
                <a class="nw-enter" href="#/room/${a.id}" aria-label="${a.title}の部屋に入る">部屋に入る</a>
                </div>
            `).join("")}

        </div>
    `;

}else if(c.renderMode==="history"){

    body = `
        ${note}

        <div class="category-actions history-entry">
    <a class="btn btn-ghost" href="#/history/timeline">
        歴史年表を見る
    </a>
</div>


        ${faceHistory()}
    `;

}else if(c.renderMode==="life"){

    const arts = ARTICLES.filter(
        a => a.cat === "life" && a.type !== "novel"
    );

    body = `
        ${note}

        <div class="category-actions life-entry">

  <a class="btn btn-ghost calendar-button" href="#/calendar">
    世界カレンダーを見る
  </a>

  <a class="btn btn-ghost calendar-button" href="#/news">
    世界ニュースを見る
  </a>

  <a class="btn btn-ghost" href="#/life/novels">
    小説・短編
  </a>

</div>

        ${catGrouped(key, arts)}
    `;

}else if(key === "creature"){

    const activeSubcat = creatureFilter;

    const subcats = [
      { key:"plant",   name:"植物" },
      { key:"land",    name:"陸上生物" },
      { key:"aquatic", name:"水生生物" },
      { key:"fungus",  name:"菌類・微生物" }
    ];

    const filterButtons = `
      <div class="timeline-filter creature-filter">

        <div class="timeline-filter-title">
          生物カテゴリー
        </div>

        <div class="timeline-filter-list">

          ${subcats.map(sub => `
            <button
              class="btn btn-ghost timeline-filter-btn ${activeSubcat === sub.key ? "active" : ""}"
              onclick="setCreatureFilter('${sub.key}')"
            >
              ${sub.name}
            </button>
          `).join("")}

        </div>

      </div>
    `;

    const arts = ARTICLES.filter(a =>
      a.cat === "creature" &&
      a.subcat === activeSubcat
    );

    if(arts.length === 0){

      body = `
        ${note}

        ${filterButtons}

        <div class="empty-state">
          このカテゴリーにはまだ記事がありません。
        </div>
      `;

    }else{

      body = `
        ${note}

        ${filterButtons}

        <div class="article-grid fc-grid">${arts.map(creatureCard).join("")}        </div>
      `;

    }

  }else if(key === "culture"){

    /*
     * collection配列に 'recipe' を持つ記事（料理そのものを扱う記事）は、
     * 小説・短編が「人々の暮らし」の一覧から除外され #/life/novels 専用ページに
     * まとめられているのと同じ扱いで、この一般一覧には出さず #/culture/food
     * 専用ページにのみ表示する。
     */
    const arts = articlesInCat(key).filter(
      a => !(Array.isArray(a.collection) && a.collection.includes("recipe"))
    );

    const cultureActions = `
      <div class="category-actions culture-entry">

        <a class="btn btn-ghost" href="#/culture/food">
          料理記事を見る
        </a>

      </div>
    `;

    if(arts.length===0){

      body = `
        ${note}

        ${cultureActions}

        <div class="empty-state">
          この分類にはまだ記事がありません。<br>
          設定は今後追加される予定です。
        </div>
      `;

    }else{

      body = `
        ${note}

        ${cultureActions}

        ${catGrouped(key, arts)}
      `;

    }

  }else{

    const arts = articlesInCat(key);

    if(arts.length===0){

      body = `
        ${note}
        <div class="empty-state">
          この分類にはまだ記事がありません。<br>
          設定は今後追加される予定です。
        </div>
      `;

    }else{

      const orgActions = key === 'org' ? `
        <div class="category-actions org-entry">
          <a class="btn btn-ghost" href="#/diagnosis">企業適性診断</a>
          <a class="btn btn-ghost" href="#/market">世界株価</a>
        </div>` : key === 'mutant' ? `
        <div class="category-actions mutant-entry">
          <a class="btn btn-ghost" href="#/diagnosis/giir">リンクチン測定</a>
          <a class="btn btn-ghost" href="#/diagnosis/svh">SVH適性検査</a>
        </div>` : '';

      body = `
        ${note}

        ${orgActions}

        ${key === 'substance' ? faceSubstance(arts) : key === 'mutant' ? faceMutant(arts) : key === 'law' ? faceLaw(arts) : catGrouped(key, arts)}
      `;

    }

  }

  

  document.getElementById("app").innerHTML = `

    <div class="page-header">

      <div class="breadcrumb">
        <a href="#/">MOON CORE</a>
        <span>/</span>
        <span style="color:var(--text-primary)">
          ${c.name}
        </span>
      </div>

      <div class="title-block fade-seq"
           style="border-bottom:none;padding-bottom:36px;">

        <span class="cat-badge">
          ${c.name} — CATEGORY
        </span>

        <h1 style="font-size:clamp(28px,4vw,42px);">
          ${c.name}
        </h1>

        <p class="lede">
          ${c.desc}
        </p>

      </div>

    </div>

    <div class="wrap"
         style="padding-top:8px;padding-bottom:100px;">

      <div class="cat-top"></div>

      ${(() => {
        if(c.renderMode === 'glossary' || ['nation', 'history', 'creature'].includes(key) || CAT_GROUPS[key] || articlesInCat(key).length < 20) return '';   // 少ない分類と、小見出しのある分類では、すぐ下の一覧と重なるので出さない
        const pk = catPeek(c, 3).filter(p => p.id);
        if(pk.length < 3) return '';
        return `<div class="featured"><div class="featured-title">読みどころ</div><div class="featured-row">${
          pk.map(p => `<a class="featured-card" href="#/article/${p.id}"><span class="featured-name">${p.title}</span><span class="featured-lede">${p.lede}</span></a>`).join('')
        }</div></div>`;
      })()}

      ${body}

    </div>

  `;

  bindFaces();
  // 入口ボタンは、読みどころより先に置く
  const top = document.querySelector('#app .cat-top'), act = document.querySelector('#app .wrap > .category-actions');
  if(top) act ? top.replaceWith(act) : top.remove();
  document.querySelectorAll('#app .cat-jump button').forEach(b => b.addEventListener('click', () => { const s = document.getElementById(b.dataset.to); if(s) s.scrollIntoView({ behavior:matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block:'start' }); }));

}

function renderHistoryPage(title, subtitle, body, breadcrumbText){

  document.getElementById("app").innerHTML = `

    <div class="page-header">

      <div class="breadcrumb">
        <a href="#/">MOON CORE</a>
        <span>/</span>
        <a href="#/category/history">歴史</a>
        <span>/</span>
        <span>${breadcrumbText}</span>
      </div>

      <div class="title-block">
        <span class="cat-badge">HISTORY</span>
        <h1>${title}</h1>
        <p class="lede">
          ${subtitle}
        </p>
      </div>

    </div>

    <div class="wrap">
      ${body}
    </div>

  `;

  bindFaces();
}

function renderHistoryArticles(){

  setBackgroundTheme("history");
  document.getElementById("home-hero").style.display = "none";

  const arts = articlesInCat("history");

  const body = arts.length === 0
    ? `
      <div class="empty-state">
        歴史記事はまだありません。
      </div>
    `
    : `
      <div class="article-grid">

        ${arts.map(a=>`

          <a class="article-card${isAdmin && a.admin ? ' admin-article' : ''}"
             href="#/article/${a.id}">

            <div class="article-card-title">
              ${isAdmin && a.admin ? '<span class="admin-article-label">ADMIN</span>' : ''}${a.title}
            </div>

            <div class="article-card-lede">
              ${a.lede}
            </div>

          </a>

        `).join("")}

      </div>
    `;

  renderHistoryPage(
    "歴史記事",
    "世界史を詳しく解説した資料一覧です。",
    body,
    "歴史記事"
  );

}

/* ---------------- 小説・短編一覧 ---------------- */

function renderLifeNovels(){

  setBackgroundTheme("life");
  document.getElementById("home-hero").style.display = "none";

  /*
   * 小説・短編として登録した記事だけを表示
   * form:'novel' / form:'short' で「小説」「短編」を視覚的に区別する
   * （未指定のものは短編として扱う）
   */
  const novels = ARTICLES.filter(a => a.type === "novel");
  mcMincho();

  const body = novels.length === 0
    ? `
      <div class="empty-state">
        小説・短編はまだありません。
      </div>
    `
    : `
      <div class="story-grid">

        ${novels.map(a=>{
          const form = a.form === "novel" ? "novel" : "short";
          const formLabel = form === "novel" ? "小説" : "短編";
          return `

          <a class="story-card story-card--${form}${isAdmin && a.admin ? ' admin-article' : ''}"
             href="#/article/${a.id}">

            <span class="story-card__badge">
              ${isAdmin && a.admin ? '<span class="admin-article-label">ADMIN</span>' : ''}${formLabel}
            </span>

            <div class="story-card__title">
              ${a.title}
            </div>

            <div class="story-card__lede">
              ${a.lede}
            </div>

            <div class="story-card__meta">
              更新：${a.updated}
            </div>

          </a>

        `;}).join("")}

      </div>
    `;

  document.getElementById("app").innerHTML = `

    <div class="page-header">

      <div class="breadcrumb">

        <a href="#/">MOON CORE</a>

        <span>/</span>

        <a href="#/category/life">人々の暮らし</a>

        <span>/</span>

        <span style="color:var(--text-primary)">
          小説・短編
        </span>

      </div>

      <div class="title-block fade-seq">

        <span class="cat-badge">
          SHORT STORIES
        </span>

        <h1>
          小説・短編
        </h1>

        <p class="lede">
          未来世界に暮らす人々の、日常や小さな出来事を描いた短編小説。
        </p>

      </div>

    </div>

    <div class="wrap" style="padding-top:8px;padding-bottom:100px;">

      ${body}

    </div>

  `;

}

/* ---------------- 文化：料理記事一覧 ---------------- */

function renderCultureFood(){

  setBackgroundTheme("culture");
  document.getElementById("home-hero").style.display = "none";

  /*
   * collection配列に 'recipe'（料理そのもの）を持つ記事だけを表示する。
   * 「料理に関係する記事」全般（企業・食材・食文化トレンド・小説など）は含めない。
   * cat（宗教・文化 / 科学技術 / 組織・企業など）を横断しつつ、
   * 「実際の料理記事」だけに絞り込むための専用コレクション。
   */
  const foodArticles = articlesInCollection('recipe');

  const body = foodArticles.length === 0
    ? `
      <div class="empty-state">
        料理そのものを扱った記事はまだありません。<br>
        記事データに <code>collection:['recipe']</code> を追加すると、ここに表示されます。
      </div>
    `
    : `
      <div class="article-grid">

        ${foodArticles.map(a=>`

          <a class="article-card${isAdmin && a.admin ? ' admin-article' : ''}" href="#/article/${a.id}">

            <div class="article-card-title">
              ${isAdmin && a.admin ? '<span class="admin-article-label">ADMIN</span>' : ''}${a.title}
            </div>

            <div class="article-card-lede">
              ${a.lede}
            </div>

          </a>

        `).join("")}

      </div>
    `;

  document.getElementById("app").innerHTML = `

    <div class="page-header">

      <div class="breadcrumb">

        <a href="#/">MOON CORE</a>

        <span>/</span>

        <a href="#/category/culture">宗教・文化</a>

        <span>/</span>

        <span style="color:var(--text-primary)">
          料理記事
        </span>

      </div>

      <div class="title-block fade-seq">

        <span class="cat-badge">
          FOOD CULTURE
        </span>

        <h1>
          料理記事
        </h1>

        <p class="lede">
          未来世界に登場する料理・食材・食文化に関わる記事をまとめて読める、食文化の入り口。
        </p>

      </div>

    </div>

    <div class="wrap" style="padding-top:8px;padding-bottom:100px;">

      ${body}

    </div>

  `;

}

/* ---------------- 世界地図 ---------------- */

function renderWorldMap(){

  setBackgroundTheme("nation");
  document.getElementById("home-hero").style.display = "none";

  const climateHtml = Object.keys(CLIMATE_DATA)
    .map(id => renderClimateCard(id))
    .join("");

  document.getElementById("app").innerHTML = `

    <div class="page-header">

      <div class="breadcrumb">
        <a href="#/">MOON CORE</a>
        <span>/</span>
        <span style="color:var(--text-primary)">
          世界地図
        </span>
      </div>

      <div class="title-block fade-seq">

        <span class="cat-badge">
          WORLD MAP
        </span>

        <h1>世界地図</h1>

        <p class="lede">
          未来世界における各国家の位置関係を確認できます。国をタップすると、その国の資料を開けます。
        </p>

      </div>

    </div>

    <div class="wrap world-map-wrap">

      <div class="world-map-card" id="world-map-root"></div>

      ${climateHtml}

    </div>

  `;

  mountWorldMap(document.getElementById("world-map-root"));


}

function renderHistoryTimeline(){

  setBackgroundTheme("history");
  document.getElementById("home-hero").style.display = "none";

  /*
   * 現在選択されている年表カテゴリー
   * "all" = すべて
   */
  const activeTag =
    window.historyTimelineFilter || "all";

  /*
   * TIMELINE に登録されているカテゴリーを自動取得
   *
   * 手動でカテゴリー名を追加する必要はありません。
   */
  const tags = [
    ...new Set(
      TIMELINE
        .map(ev => ev.tag)
        .filter(Boolean)
    )
  ];

  /*
   * フィルター用ボタン
   */
 const filterButtons = `
  <div class="timeline-filter">

    <div class="timeline-filter-title">
      年表カテゴリー
    </div>

    <div class="timeline-filter-list">

      <button
        class="btn btn-ghost timeline-filter-btn ${activeTag === "all" ? "active" : ""}"
        onclick="setHistoryTimelineFilter('all')"
      >
        すべて
      </button>

      ${tags.map(tag => `
        <button
          class="btn btn-ghost timeline-filter-btn ${activeTag === tag ? "active" : ""}"
          onclick="setHistoryTimelineFilter('${tag}')"
        >
          ${tag}
        </button>
      `).join("")}

    </div>

  </div>
`;

  /*
   * 選択されたカテゴリーで年表を絞り込む
   */
  const filteredTimeline =
    activeTag === "all"
      ? TIMELINE
      : TIMELINE.filter(ev => ev.tag === activeTag);

  let body = "";

  if(filteredTimeline.length === 0){

    body = `
      ${filterButtons}

      <div class="empty-state">
        このカテゴリーの年表項目はまだありません。
      </div>
    `;

  }else{

    body = `
      ${eraBand()}
      ${filterButtons}

      <div class="timeline-list">

        ${filteredTimeline.map((ev, i)=>`${i === 0 || mcEraKey(ev) !== mcEraKey(filteredTimeline[i - 1]) ? mcEraHead(mcEraKey(ev)) : ''}

          <div class="timeline-item">

            <div class="timeline-dot"></div>

            <div class="timeline-content">

              <div class="timeline-era">
                ${ev.era}
                ${ev.tag
                  ? `<span class="timeline-tag">${ev.tag}</span>`
                  : ""}
              </div>

              <div class="timeline-title">
                ${ev.title}
              </div>

              <div class="timeline-desc">
                ${ev.desc}
              </div>
              ${timelineLinksHtml(ev)}

            </div>

          </div>

        `).join("")}

      </div>
    `;
  }

  renderHistoryPage(
    "歴史年表",
    "統合暦の出来事を年代順に閲覧できます。",
    body,
    "歴史年表"
  );

}


/* ---------------- 歴史年表 カテゴリーフィルター ---------------- */

function setHistoryTimelineFilter(tag){

  /*
   * 選択中のカテゴリーを保存
   */
  window.historyTimelineFilter = tag;

  /*
   * 年表を再描画
   */
  renderHistoryTimeline();

}

/* ---------------- 生物カテゴリー フィルター ---------------- */

let creatureFilter = 'plant';

function setCreatureFilter(subcat){

  creatureFilter = subcat;

  renderCategoryPage("creature");


}
/* ---------------- 全記事一覧 ---------------- */

let articleIndexSort = 'updated';

/* ---------------- 全記事一覧 データ統合 ---------------- */
// ARTICLES と NEWS_ITEMS を統合し、全記事一覧で扱える共通の形に正規化する
function buildArticleIndexList(){

  const fromArticles = ARTICLES.map(a => ({
    id: a.id,
    title: a.title,
    lede: a.lede || "詳細情報は資料ページを参照してください。",
    updated: a.updated,
    href: `#/article/${a.id}`,
    themeKey: a.cat,
    catLabel: catByKey(a.cat).name,
    admin: !!a.admin,
  }));

  const fromNews = (typeof NEWS_ITEMS !== 'undefined' ? NEWS_ITEMS : []).map(n => ({
    id: n.id,
    title: n.title,
    lede: n.text,
    updated: n.updated,
    href: `#/news/${n.id}`,
    themeKey: 'news',
    catLabel: 'ニュース',
    admin: false,
  }));

  return fromArticles.concat(fromNews);
}

function renderAllArticles(){

  setBackgroundTheme(null);
  document.getElementById("home-hero").style.display = "none";


let list = buildArticleIndexList();


if(articleIndexSort === 'updated'){

  list.sort((a,b)=>
    b.updated.localeCompare(a.updated)
  );

}else if(articleIndexSort === 'title'){

  list.sort((a,b)=>
    a.title.localeCompare(b.title,"ja")
  );

}else if(articleIndexSort === 'category'){

  list.sort((a,b)=>
    a.catLabel.localeCompare(b.catLabel,"ja")
  );

}


  const rowArr = list.map(a=>`

    <a class="article-index-card theme-${a.themeKey}${isAdmin && a.admin ? ' admin-article' : ''}"
   href="${a.href}">

      <div class="article-index-main">

        <div class="article-index-title">
          ${isAdmin && a.admin ? '<span class="admin-article-label">ADMIN</span>' : ''}${a.title}
        </div>

        <div class="article-index-lede">
          ${a.lede}
        </div>

      </div>


      <div class="article-index-meta">

        <span class="article-index-cat">
          ${a.catLabel}
        </span>

        <span class="article-index-date">
          ${a.updated}
        </span>

      </div>

    </a>

  `);

  /* スマホ幅では最初の40件だけ表示し、「もっと見る」で増やす（2026.10.27） */
  const INDEX_PAGE = 40;
  const isNarrow = !!(window.matchMedia && window.matchMedia('(max-width: 640px)').matches);
  let shownCount = isNarrow ? Math.min(INDEX_PAGE, rowArr.length) : rowArr.length;
  const rows = rowArr.slice(0, shownCount).join("");
  const moreHtml = shownCount < rowArr.length
    ? `<button type="button" class="btn btn-ghost article-index-more" id="article-index-more">もっと見る（残り${rowArr.length - shownCount}件）</button>`
    : '';



  document.getElementById("app").innerHTML = `

    <div class="page-header">

      <div class="breadcrumb">

        <a href="#/">MOON CORE</a>

        <span>/</span>

        <span style="color:var(--text-primary)">
          全記事一覧
        </span>

      </div>


      <div class="title-block fade-seq">

        <span class="cat-badge">
          ARTICLE INDEX
        </span>


        <h1>
          全記事一覧
        </h1>


        <p class="lede">

  MOON COREに登録されている
  すべての記事一覧です。<br>

  現在登録資料：
  <strong>${list.length}項目</strong>

</p>


<div class="index-sort">

  <button
    class="btn btn-ghost ${articleIndexSort === 'updated' ? 'active' : ''}"
    onclick="setArticleSort('updated')"
  >
    更新順
  </button>

  <button
    class="btn btn-ghost ${articleIndexSort === 'title' ? 'active' : ''}"
    onclick="setArticleSort('title')"
  >
    名前順
  </button>

  <button
    class="btn btn-ghost ${articleIndexSort === 'category' ? 'active' : ''}"
    onclick="setArticleSort('category')"
  >
    カテゴリ順
  </button>

</div>

    </div>




    <div class="wrap article-index-wrap">

      <div class="article-index-list" id="article-index-list">

        ${rows}

      </div>

      ${moreHtml}

    </div>

  `;

  const moreBtn = document.getElementById('article-index-more');
  if(moreBtn){
    moreBtn.addEventListener('click', () => {
      const next = Math.min(shownCount + INDEX_PAGE, rowArr.length);
      document.getElementById('article-index-list')
        .insertAdjacentHTML('beforeend', rowArr.slice(shownCount, next).join(""));
      shownCount = next;
      if(shownCount >= rowArr.length) moreBtn.remove();
      else moreBtn.textContent = `もっと見る（残り${rowArr.length - shownCount}件）`;
    });
  }

}

/* ---------------- 全記事一覧 並び替え ---------------- */

function setArticleSort(type){

  articleIndexSort = type;

  renderAllArticles();

}

/* ---------------- 記事ページ ---------------- */
/* ---------------- パンくず：どこから記事を開いたか（2026.10.27） ----------------
 * 小説・短編／料理記事／全記事一覧から開いた記事は、パンくずにその一覧を挟む。
 *   小説から   → MOON CORE / 人々の暮らし / 小説・短編 / 記事
 *   全記事一覧 → MOON CORE / 全記事一覧 / 記事
 * 記事から記事へ移ったときは、同じ一覧に属する記事なら引き継ぐ（全記事一覧は引き継がない）。 */
const ARTICLE_ORIGINS = {
  '#/life/novels':  { cat:'life',    label:'小説・短編', test:a => a.type === 'novel' },
  '#/culture/food': { cat:'culture', label:'料理記事',   test:a => Array.isArray(a.collection) && a.collection.includes('recipe') },
  '#/articles':     { all:true,      label:'全記事一覧' }
};
let prevRouteHash = '';
let articleOriginKey = null;
let lastCrumbKey = null;
window.addEventListener('hashchange', e => {
  try{ const h = new URL(e.oldURL).hash; if(h.startsWith('#/')) prevRouteHash = h; }catch(_){}
});
function articleCrumbs(a, c){
  const p = prevRouteHash;
  const crumbKey = location.hash + '|' + p;
  if(lastCrumbKey === crumbKey){
    /* 同じ記事の描き直し（言語・表示の切り替えなど）では、そのまま */
  } else if(ARTICLE_ORIGINS[p]){
    const o = ARTICLE_ORIGINS[p];
    articleOriginKey = (o.all || o.test(a)) ? p : null;
  } else if(p.startsWith('#/article/') && articleOriginKey){
    const o = ARTICLE_ORIGINS[articleOriginKey];
    if(o.all || !o.test(a)) articleOriginKey = null;
  } else {
    articleOriginKey = null;
  }
  lastCrumbKey = crumbKey;
  const catLink = `<a href="#/category/${c.key}">${c.name}</a><span>/</span>`;
  if(!articleOriginKey) return catLink;
  const o = ARTICLE_ORIGINS[articleOriginKey];
  if(o.all) return `<a href="${articleOriginKey}">${o.label}</a><span>/</span>`;
  const oc = catByKey(o.cat) || c;
  return `<a href="#/category/${oc.key}">${oc.name}</a><span>/</span><a href="${articleOriginKey}">${o.label}</a><span>/</span>`;
}

/* 管理者用設定の開け閉め。最後の状態を覚える */
function adminNotesOpen(v){
  try { if(v === undefined) return localStorage.getItem('moonCoreAdminOpen') === '1'; localStorage.setItem('moonCoreAdminOpen', v ? '1' : '0'); } catch(e){}
  return false;
}

function renderArticlePage(id){

  const a = articleById(id);

  if(a){
    setBackgroundTheme(a.cat);
  }
  document.getElementById('home-hero').style.display = 'none';
  if(!a){ renderNotFound(id); return; }
  if(a.type === 'novel') mcMincho();

  // 背景テーマを切り替える
  CATEGORIES.forEach(c => {
    document.body.classList.remove("theme-" + c.key);
  });

  document.body.classList.add("theme-" + a.cat);

  const c = catByKey(a.cat);

const doc = typeof mcDocument === 'function' ? mcDocument(a) : null;   // 書類の形で見せる記事（documents.js）
const toc = (doc ? doc.sections : a.sections).map(s => `<a href="#${s.id}">${s.title}</a>`).join('');
const miniCats = CATEGORIES.map(cc => `<a href="#/category/${cc.key}" class="${cc.key===a.cat?'active':''}">${cc.name}</a>`).join('');
const sectionsHtml = doc ? doc.html : a.sections.map(s => `<h2 id="${s.id}">${s.title}</h2>${renderBlocks(s.blocks)}`).join('');

const adminSectionsHtml = isAdmin && a.admin?.sections
  ? `<details class="admin-section-block"${adminNotesOpen() ? ' open' : ''} ontoggle="adminNotesOpen(this.open)">
       <summary><span class="admin-section-badge">ADMIN — 管理者用設定</span><span class="admin-section-count">非公開のメモ　${a.admin.sections.length}項目</span></summary>
       ${a.admin.sections.map(s =>
         `<h2 id="${s.id}">${s.title}</h2>${renderBlocks(s.blocks)}`
       ).join('')}
     </details>`
  : '';

// related が無い・不足している記事でも、自動補完して関連記事を表示する。
const validRelated = autoRelatedIds(a);
const related = validRelated.map(relatedChip).join('');


  const isNation = a.cat === 'nation';
  const accentStyle = isNation && a.accentColor ? ` style="--nation-accent:${a.accentColor};background:${a.accentColor}11;"` : '';
  const flagHtml = isNation ? `<div class="flag-box">${a.flagUrl ? `<img src="${a.flagUrl}" alt="${a.title}の国旗" onerror="this.parentElement.innerHTML='国旗&lt;br&gt;（未設定）'">` : '国旗<br>（未設定）'}</div>` : '';
  const imageHtml = a.image ? `<div class="article-hero-image-wrap"><img class="article-hero-image" src="${a.image}" alt="${a.title}" onerror="this.parentElement.style.display='none'"></div>` : '';

const mark = articleCrest(a), creatureImageHtml = '';

  document.getElementById('app').innerHTML = `
    <div class="page-header ${isNation?'nation-page':''}"${accentStyle}>
      ${isNation ? '<div class="nation-banner-strip"></div>' : ''}
      <div class="breadcrumb">
        <a href="#/">MOON CORE</a><span>/</span>
        ${articleCrumbs(a, c)}
        <span style="color:var(--text-primary)">${a.title}</span>
      </div>
      <div class="title-block fade-seq${mark ? ' has-mark' : ''}">
        ${isNation ? `<div class="nation-header-row">${flagHtml}<div>` : ''}
        ${mark ? `<div class="ar-mark">${mark}</div>` : ''}<span class="cat-badge">${c.name}</span>
        <h1>${a.title}</h1>
        <p class="lede">${a.lede}</p>
        <div class="meta-row"><span>更新日：文明統合暦 ${a.updated}</span><span>カテゴリ：${c.name}</span></div>
        ${isNation ? `</div></div>${typeof nationWindowHead === 'function' ? nationWindowHead(a) : ''}` : ''}
      </div>
      ${isNation ? '' : creatureImageHtml}
${imageHtml}
    </div>
    <div class="body-wrap ${isNation?'nation-page':''}"${accentStyle}>
      <aside class="sidebar">
        <div class="side-toc"><div class="side-block-title">目次</div><nav class="toc-list" id="toc-list">${toc}</nav></div>
        <div class="side-cats"><div class="side-block-title">カテゴリー</div><nav class="mini-cat-list">${miniCats}</nav></div>
        <div class="side-search"><div class="side-block-title">資料集を探す</div>
          <div class="btn btn-ghost" style="width:100%; justify-content:center;" onclick="openSearch()">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.4" y2="16.4"/></svg>
            検索する
          </div>
        </div>
      </aside>
      <div class="article-content">
${typeof articleTryLinks === 'function' ? articleTryLinks(a) : ''}
${substanceStage(a)}
<div class="content-card${doc ? ' dc dc-' + doc.kind : ''}${a.type === 'novel' ? ' is-novel' : ''}">
  ${sectionsHtml}
  ${adminSectionsHtml}

  ${typeof tdArticleLinks === 'function' ? tdArticleLinks(a) : ''}

  ${validRelated.length ? `<h2>関連項目</h2><div class="related-links">${related}</div>` : ''}
</div>

        <a class="back-top-link" href="#/">← 資料集トップへ戻る</a>
      </div>
      ${validRelated.length ? `<aside class="article-rail" aria-label="つながる記事"><div class="rail-title">つながる記事</div>${validRelated.slice(0, 6).map(articleById).filter(Boolean).map(r => `<a href="#/article/${r.id}" style="--rc:${r.accentColor || catByKey(r.cat).color}"><b>${r.title}</b><small>${catByKey(r.cat).name}</small></a>`).join('')}</aside>` : ''}
    </div>`;
  initScrollSpy();
  if(doc && doc.bind) doc.bind(document.querySelector('#app .dc'));
  bindFaces();
}


function renderAdminPage(){

  document.getElementById('home-hero').style.display = 'none';

  if(!ADMIN_AVAILABLE){
    document.getElementById('app').innerHTML = `
      <div class="article-page">
        <div class="content-card">
          <h1>MOON CORE ADMIN</h1>
          <p>この環境には管理者データ（admin-notes.js）がありません。</p>
          <p>公開サイトでは、管理者用の設定は表示されません。</p>
        </div>
      </div>
    `;
    return;
  }

  const count = Object.keys(ADMIN_NOTES).length;

  document.getElementById('app').innerHTML = `
    <div class="article-page">

      <div class="content-card">

        <h1>MOON CORE ADMIN</h1>

        <p>管理者データを読み込んでいます（${count}記事）。</p>
        <p>${isAdmin ? '現在、記事ページに管理者用設定を表示しています。' : '現在、管理者用設定を隠して「公開版の見え方」で表示しています。'}</p>

        <a class="btn" href="#/admin/related">RELATED CHECK を開く</a>

        <button onclick="toggleAdminView()">
          ${isAdmin ? '管理者用設定を隠す（公開版の見え方）' : '管理者用設定を表示する'}
        </button>

      </div>

    </div>
  `;

}


function toggleAdminView(){

  isAdmin = !isAdmin;

  try { sessionStorage.setItem('moonCoreAdminHidden', isAdmin ? 'false' : 'true'); } catch(e){}

  renderAdminPage();

}

/* ---------------- related管理（管理者用） ----------------
   node analyze_related.js と同じロジックのブラウザ版。今後、新しい記事を
   追加した際に「関連記事の設定忘れ」を見つけるための常設ツール。 */
function levenshteinJS(a, b){
  const m=a.length, n=b.length;
  const dp=Array.from({length:m+1},()=>new Array(n+1).fill(0));
  for(let i=0;i<=m;i++) dp[i][0]=i;
  for(let j=0;j<=n;j++) dp[0][j]=j;
  for(let i=1;i<=m;i++) for(let j=1;j<=n;j++)
    dp[i][j]=Math.min(dp[i-1][j]+1, dp[i][j-1]+1, dp[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
  return dp[m][n];
}

function relatedLooksLikeTerm(ref){
  const isJapanese = /[\u3040-\u30ff\u4e00-\u9fff]/.test(ref);
  const hasHyphen = ref.includes('-');
  return (isJapanese && !hasHyphen) || CATEGORIES.some(c=>c.key===ref);
}

function relatedIdTypoMatch(ref, ownerId, allIds){
  if(/^[a-z]+$/.test(ref) && ref.length<=6) return null; // 短い英単語はIDの断片ではなく用語の残骸の可能性が高い
  const refLower = ref.toLowerCase();
  const exact = allIds.find(id=>id.toLowerCase()===refLower && id!==ownerId);
  if(exact) return {id:exact, dist:0};
  const selfPrefixHit = allIds.some(id=>id===ownerId && id.toLowerCase().split('-')[0]===refLower && refLower.length>=3);
  if(selfPrefixHit) return null; // 本来別記事を指すはずが対象がまだ存在しない
  const prefixHit = allIds.find(id=>{
    if(id===ownerId) return false;
    return id.toLowerCase().split('-')[0]===refLower && refLower.length>=3;
  });
  if(prefixHit) return {id:prefixHit, dist:1};
  let best=null, bestDist=Infinity;
  allIds.forEach(id=>{
    if(id===ownerId) return;
    const d=levenshteinJS(refLower, id.toLowerCase());
    if(d<bestDist){bestDist=d; best=id;}
  });
  const threshold = ref.length<=6 ? 1 : Math.max(2, Math.floor(Math.max(ref.length, best?best.length:0)*0.3));
  if(best && bestDist<=threshold) return {id:best, dist:bestDist};
  return null;
}

function relatedArticleText(a){
  let text=(a.title||'')+' '+(a.lede||'');
  (a.sections||[]).forEach(s=>{
    text+=' '+(s.title||'');
    (s.blocks||[]).forEach(b=>{
      if(b.text) text+=' '+b.text;
      if(b.items) b.items.forEach(it=>{
        text+=' '+[it.label,it.value,it.name,it.desc,it.role].filter(Boolean).join(' ');
      });
    });
  });
  return text;
}

function computeRelatedAnalysis(){
  const idSet = new Set(ARTICLES.map(a=>a.id));
  const allIds = [...idSet];
  const titleToId = {}, sectionTitleToIds = {}, glossaryToId = {};
  (typeof GLOSSARY!=='undefined'?GLOSSARY:[]).forEach(g=>{ if(g.articleId) glossaryToId[g.term]=g.articleId; });
  ARTICLES.forEach(a=>{
    titleToId[a.title]=a.id;
    (a.sections||[]).forEach(s=>{
      if(!s.title) return;
      if(!sectionTitleToIds[s.title]) sectionTitleToIds[s.title]=[];
      sectionTitleToIds[s.title].push(a.id);
    });
  });

  function resolveBrokenRef(ref, ownerId){
    if(glossaryToId[ref] && glossaryToId[ref]!==ownerId) return {id:glossaryToId[ref], method:'glossary'};
    if(titleToId[ref] && titleToId[ref]!==ownerId) return {id:titleToId[ref], method:'title-exact'};
    const owners = (sectionTitleToIds[ref]||[]).filter(id=>id!==ownerId);
    if(owners.length===1) return {id:owners[0], method:'section-title'};
    if(owners.length===2) return {multi:owners, method:'section-title-multi'};
    if(relatedLooksLikeTerm(ref)) return null;
    const typo = relatedIdTypoMatch(ref, ownerId, allIds);
    if(typo) return {id:typo.id, method:'id-typo'};
    return null;
  }

  const dupRefs=[], resolvedFixes=[], removedRefs=[];
  ARTICLES.forEach(a=>{
    const rel=a.related||[];
    const seen=new Set();
    rel.forEach(ref=>{
      if(seen.has(ref)) dupRefs.push({id:a.id, title:a.title, ref});
      seen.add(ref);
      if(idSet.has(ref)) return;
      const result = resolveBrokenRef(ref, a.id);
      if(!result) removedRefs.push({ownerId:a.id, ownerTitle:a.title, ref, method:'unresolved'});
      else if(result.multi) result.multi.forEach(id=>resolvedFixes.push({ownerId:a.id, ownerTitle:a.title, ref, target:id, method:result.method}));
      else resolvedFixes.push({ownerId:a.id, ownerTitle:a.title, ref, target:result.id, method:result.method});
    });
  });

  const textCache={};
  ARTICLES.forEach(a=>{ textCache[a.id]=relatedArticleText(a); });
  const titleIndex = ARTICLES.map(a=>({id:a.id, title:a.title, cat:a.cat}));

  function candidatesFor(a, resolvedIds){
    const text=textCache[a.id];
    const existing=new Set(resolvedIds);
    const hits=[];
    titleIndex.forEach(o=>{
      if(o.id===a.id || existing.has(o.id) || o.title.length<2) return;
      const occAtoB = text.split(o.title).length-1;
      if(occAtoB===0) return;
      const occBtoA = textCache[o.id].split(a.title).length-1;
      let score = occAtoB*2;
      if(o.cat===a.cat) score+=1;
      if(occBtoA>0) score+=3;
      const confidence = score>=8 ? '✓' : (score>=4 ? '△' : null);
      if(confidence) hits.push({id:o.id, title:o.title, score, confidence});
    });
    return hits.sort((x,y)=>y.score-x.score).slice(0,6);
  }

  const perArticle={};
  ARTICLES.forEach(a=>{
    const rel=a.related||[];
    const kept=rel.filter(ref=>idSet.has(ref));
    const fixedHere=resolvedFixes.filter(f=>f.ownerId===a.id).map(f=>f.target);
    const resolvedIds=[...new Set([...kept, ...fixedHere])];
    const candidates=candidatesFor(a, resolvedIds);
    const highConf=candidates.filter(c=>c.confidence==='✓').map(c=>c.id);
    const medConf=candidates.filter(c=>c.confidence==='△');
    let autoAdded=[];
    if(resolvedIds.length<3) autoAdded=highConf.slice(0,4-resolvedIds.length);
    const finalIds=[...new Set([...resolvedIds, ...autoAdded])];
    const brokenCount = rel.length - kept.length;
    let status;
    if(brokenCount>0) status='自動修正可能';
    else if(finalIds.length===0) status='関連記事なし';
    else if(rel.length===0 && autoAdded.length>0) status='関連記事不足（自動補完）';
    else if(kept.length<2 && medConf.length>0) status='関連記事不足';
    else status='正常';
    perArticle[a.id]={title:a.title, status, before:rel, after:finalIds, autoAdded, mediumCandidates:medConf, brokenCount};
  });

  return {resolvedFixes, removedRefs, dupRefs, perArticle};
}

const relatedDecisions = { fixes:{}, addedCandidates:{} };

function relatedDecisionKey(articleId, ref){ return articleId+'::'+ref; }

function setRelatedFixDecision(articleId, ref, action, customValue){
  const key = relatedDecisionKey(articleId, ref);
  if(action==='ignore'){ delete relatedDecisions.fixes[key]; return; }
  relatedDecisions.fixes[key] = {articleId, ref, action, value: customValue};
}

function toggleRelatedCandidate(articleId, candidateId, checked){
  if(!relatedDecisions.addedCandidates[articleId]) relatedDecisions.addedCandidates[articleId]=[];
  const arr = relatedDecisions.addedCandidates[articleId];
  const idx = arr.indexOf(candidateId);
  if(checked && idx===-1) arr.push(candidateId);
  if(!checked && idx!==-1) arr.splice(idx,1);
}

function exportRelatedDecisions(){
  const data = JSON.stringify(relatedDecisions, null, 2);
  const blob = new Blob([data], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'related_decisions.json';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  toastMsg('related_decisions.json をダウンロードしました');
}

function renderRelatedAdminPage(){
  document.getElementById('home-hero').style.display = 'none';

  if(!ADMIN_AVAILABLE){ renderAdminPage(); return; }

  const {resolvedFixes, removedRefs, perArticle} = computeRelatedAnalysis();

  const statusCounts = {};
  Object.values(perArticle).forEach(p => { statusCounts[p.status] = (statusCounts[p.status]||0)+1; });
  const statusOrder = ['正常','自動修正可能','関連記事不足（自動補完）','関連記事不足','関連記事なし'];
  const summaryRows = statusOrder
    .filter(s => statusCounts[s])
    .map(s => `<div class="related-summary-row"><span>${s}</span><strong>${statusCounts[s]}</strong></div>`)
    .join('');

  const fixRows = resolvedFixes.map(f => `
    <div class="related-check-row">
      <div class="related-check-main">
        <strong>${f.ownerTitle}</strong>（${f.ownerId}）: <code>${f.ref}</code> → <code>${f.target}</code>（${f.method}）
      </div>
      <div class="related-check-actions">
        <label><input type="radio" name="fix-${f.ownerId}-${f.ref}-${f.target}" checked onchange="setRelatedFixDecision('${f.ownerId}','${f.ref}','apply','${f.target}')"> 適用する</label>
        <label><input type="radio" name="fix-${f.ownerId}-${f.ref}-${f.target}" onchange="setRelatedFixDecision('${f.ownerId}','${f.ref}','keep')"> 見送る</label>
      </div>
    </div>`).join('');

  const removeRows = removedRefs.map(r => `
    <div class="related-check-row">
      <div class="related-check-main"><strong>${r.ownerTitle}</strong>（${r.ownerId}）: <code>${r.ref}</code> — 対応する記事が見つからないため削除候補</div>
      <div class="related-check-actions">
        <label><input type="radio" name="remove-${r.ownerId}-${r.ref}" checked onchange="setRelatedFixDecision('${r.ownerId}','${r.ref}','remove')"> 削除する</label>
        <label><input type="radio" name="remove-${r.ownerId}-${r.ref}" onchange="setRelatedFixDecision('${r.ownerId}','${r.ref}','keep')"> そのまま残す</label>
      </div>
    </div>`).join('');

  const shortageBlocks = Object.entries(perArticle)
    .filter(([, p]) => p.status !== '正常' && p.brokenCount === 0)
    .map(([id, p]) => {
      const items = [...p.autoAdded.map(cid=>({id:cid, mark:'✓', auto:true})),
                     ...p.mediumCandidates.map(c=>({id:c.id, mark:'△', title:c.title, auto:false}))];
      const rows = items.map(it => `
        <label class="related-candidate-item">
          <input type="checkbox" ${it.auto?'checked':''} onchange="toggleRelatedCandidate('${id}','${it.id}',this.checked)">
          ${it.mark} ${it.title || articleById(it.id)?.title || it.id}（${it.id}）
        </label>`).join('');
      return `<div class="related-check-row">
        <div class="related-check-main"><strong>${p.title}</strong>（${id}）｜${p.status}｜現在: ${(p.before||[]).join(', ')||'(なし)'}</div>
        <div class="related-candidate-list">${rows || '<span>候補なし</span>'}</div>
      </div>`;
    }).join('');

  document.getElementById('app').innerHTML = `
    <div class="article-page">
      <div class="content-card">
        <h1>RELATED AUTO CHECK</h1>
        <p>全記事 ${ARTICLES.length}</p>
        <div class="related-summary">${summaryRows}</div>
        <p>各項目を確認し、下部の「変更をエクスポート」でJSONを書き出せます。実データへの反映は <code>apply_related_decisions.js</code> で行います。</p>
        <button class="btn" onclick="exportRelatedDecisions()">変更をエクスポート</button>
        <a class="btn btn-ghost" href="#/admin">管理画面トップへ</a>
      </div>

      <div class="content-card">
        <h2>① 自動修正できる壊れた参照（${resolvedFixes.length}件）</h2>
        ${fixRows || '<p>該当なし</p>'}
      </div>

      <div class="content-card">
        <h2>② 対応する記事が見つからない参照（${removedRefs.length}件）</h2>
        ${removeRows || '<p>該当なし</p>'}
      </div>

      <div class="content-card">
        <h2>③ 関連記事が不足／未設定の記事（✓＝自動追加候補・△＝要検討）</h2>
        ${shortageBlocks || '<p>該当なし</p>'}
      </div>
    </div>`;
}


/* ---------------- はじめての人へ（読み順ガイド）・ランダムに読む（2026.10.27） ----------------
 * #/guide  … 目的別の読み順。存在しない記事は自動で除く。
 * #/random … 記事をランダムに1本開く（履歴に残さず置き換える）。 */
const GUIDE_PATHS = [
  { title:'まず、この世界の輪郭をつかむ', years:'最初の5本',
    desc:'未来世界がどんな世界なのか、どこから来て、何を抱えているのか。ここから読むと、ほかの記事がぐっと読みやすくなる。',
    ids:['world-overview','human-civilization-restart','calendar-eras','fire-taboo','modern-civilization'],
    extra:[{href:'#/history/timeline', label:'歴史年表を見る'},{href:'#/world-map', label:'世界地図を見る'}] },
  { title:'人々の暮らしをのぞく', years:'暮らし',
    desc:'寿命が約200年ある世界で、人は何を食べ、どこに住み、どう働いているのか。',
    ids:['daily-life','one-day-routine','age-perception','food-culture','future-housing','future-work','travel'] },
  { title:'国を知る', years:'国家',
    desc:'15の国は、それぞれまったく違う思想で動いている。まずは性格のはっきりした国から。',
    ids:['niporan','hubert','belnea','fumora-skypill'],
    extra:[{href:'#/category/nation', label:'国家の一覧へ'},{href:'#/diagnosis/nation', label:'国家適性診断を受ける'}] },
  { title:'未来の技術にふれる', years:'科学技術',
    desc:'スマートフォンの代わりの端末、瞬間移動、人工の太陽。未来世界の当たり前を支える技術。',
    ids:['neuro-sync','teleporter','solar-core','energy-tech','utility-fog'] },
  { title:'変異体という脅威', years:'変異体',
    desc:'未来世界が抱える最大の問題。変異体とは何か、誰がどう立ち向かっているのか。',
    ids:['variant','mother-colony','svh','kansai-disaster'] },
  { title:'物語から入る', years:'小説・短編',
    desc:'設定を読むより先に、そこで生きる人の目から世界を見てみたい人へ。',
    ids:['one-day-routine','silly-news','rainy-day','svh-hero'],
    extra:[{href:'#/life/novels', label:'小説・短編の一覧へ'}] },
  { title:'さらに深いところへ', years:'信仰と古代',
    desc:'世界のはじまり、神、そして古代文明。読み進めるほど、記事どうしがつながって見えてくる。',
    ids:['ancient-civilization','dragon-book','dragon-religion','god-and-the-world','emotional-ai','horai'] }
];
function renderGuidePage(){
  setBackgroundTheme(null);
  document.getElementById('home-hero').style.display = 'none';
  const card = a => `
    <a class="article-card${isAdmin && a.admin ? ' admin-article' : ''}" href="#/article/${a.id}">
      <div class="article-card-title">${isAdmin && a.admin ? '<span class="admin-article-label">ADMIN</span>' : ''}${a.title}</div>
      <div class="article-card-lede">${a.lede || ''}</div>
    </a>`;
  const body = GUIDE_PATHS.map((g, i) => {
    const arts = g.ids.map(articleById).filter(Boolean);
    if(!arts.length) return '';
    return `
      <section class="history-era guide-path">
        <h2 class="history-era-title"><span class="guide-step">${String(i+1).padStart(2,'0')}</span>${g.title}<span class="history-era-years">${g.years}</span></h2>
        <p class="guide-desc">${g.desc}</p>
        <div class="article-grid">${arts.map(card).join('')}</div>
        ${g.extra ? `<div class="guide-extra">${g.extra.map(x => `<a class="btn btn-ghost" href="${x.href}">${x.label}</a>`).join('')}</div>` : ''}
      </section>`;
  }).join('');
  document.getElementById('app').innerHTML = `
    <div class="page-header">
      <div class="breadcrumb">
        <a href="#/">MOON CORE</a><span>/</span>
        <span style="color:var(--text-primary)">はじめての人へ</span>
      </div>
      <div class="title-block fade-seq">
        <span class="cat-badge">GUIDE</span>
        <h1>はじめての人へ</h1>
        <p class="lede">${ARTICLES.length}本の記事の中から、目的に合わせた読み順をまとめた案内。どこから読んでもかまわないが、迷ったら上から順に。</p>
      </div>
    </div>
    <div class="wrap" style="padding-top:8px;padding-bottom:100px;">
      ${body}
      <div class="guide-random">
        <p>どれを読むか決められないときは、偶然にまかせてみるのもいい。</p>
        <a class="btn btn-primary" href="#/random">ランダムに1本読む</a>
      </div>
    </div>`;
}
function openRandomArticle(){
  const pool = ARTICLES.filter(a => a.cat && a.sections && a.sections.length);
  if(!pool.length){ location.replace('#/'); return; }
  let pick = pool[Math.floor(Math.random() * pool.length)];
  if(pool.length > 1 && location.hash === '#/random' && window.__lastRandom === pick.id) pick = pool[(pool.indexOf(pick) + 1) % pool.length];
  window.__lastRandom = pick.id;
  location.replace('#/article/' + pick.id);
}

/* 戻ったときに、前に見ていた高さへ帰る。履歴の1件ごとに番号をつけ、高さを覚えておく */
const SCROLL_POS = {};
let scrollKey = null;
try { Object.assign(SCROLL_POS, JSON.parse(sessionStorage.getItem('moonCoreScroll') || '{}')); history.scrollRestoration = 'manual'; } catch(e){}
window.addEventListener('scroll', () => { if(scrollKey) SCROLL_POS[scrollKey] = Math.round(window.scrollY); }, { passive:true });
window.addEventListener('pagehide', () => { try { sessionStorage.setItem('moonCoreScroll', JSON.stringify(SCROLL_POS)); } catch(e){} });
function settleScroll(){
  let y = 0;
  try {
    const st = history.state;
    if(st && st.mc){ scrollKey = st.mc; y = SCROLL_POS[scrollKey] || 0; }
    else { scrollKey = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); history.replaceState({ mc:scrollKey }, ''); }
  } catch(e){}
  window.scrollTo({ top:y, behavior:'instant' });
  if(y) requestAnimationFrame(() => window.scrollTo({ top:y, behavior:'instant' }));
}
/* 目次などのページ内リンク：URLを変えずに、その場所まで動く（戻るボタンが効かなくなるのを防ぐ） */
document.addEventListener('click', e => {
  const l = e.target.closest && e.target.closest('a[href^="#"]');
  if(!l || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const h = l.getAttribute('href');
  if(h.length < 2 || h.startsWith('#/')) return;
  const t = document.getElementById(decodeURIComponent(h.slice(1)));
  if(!t) return;
  e.preventDefault();
  const top = t.getBoundingClientRect().top + window.scrollY - (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 76) - 18;
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top, behavior:still ? 'instant' : 'smooth' });
});

/* ブラウザのタブに出す名前 */
const SITE_TITLE = document.title;
function setTabTitle(){
  const home = ['', '#', '#/'].includes(location.hash), h = document.querySelector('#app h1');
  document.title = !home && h && h.textContent.trim() ? h.textContent.trim() + '｜MOON CORE' : SITE_TITLE;
}

/* 記録にない場所を開いたとき。よく似た名前の記事があれば挙げる */
function renderNotFound(ref){
  setBackgroundTheme(null);
  document.getElementById('home-hero').style.display = 'none';
  let q = ref || ''; try { q = decodeURIComponent(q); } catch(e){}
  q = q.slice(0, 40);
  const near = q ? ARTICLES.map(a => ({ a, d:Math.min(levenshteinJS(q.toLowerCase(), a.id.toLowerCase()) / Math.max(q.length, a.id.length), levenshteinJS(q, a.title) / Math.max(q.length, a.title.length)) }))
    .filter(x => x.d < .55).sort((x, y) => x.d - y.d).slice(0, 4).map(x => x.a) : [];
  const app = document.getElementById('app');
  app.innerHTML = `
    <section class="nf-page">
      <svg class="nf-art" viewBox="0 0 220 220" aria-hidden="true"><circle cx="110" cy="110" r="96"/><circle cx="110" cy="110" r="66"/><circle cx="110" cy="110" r="36" stroke-dasharray="3 9"/><path class="nf-sweep" d="M110 110L110 14A96 96 0 0 1 193 62Z"/></svg>
      <h1>この記録は見つかりません</h1>
      <p>資料集のどこを探しても、<b class="nf-ref"></b>に当たる記録がありませんでした。名前が変わったか、まだ書かれていないのかもしれません。</p>
      ${near.length ? `<div class="nf-near"><h2>近い名前の記録</h2><div class="related-links">${near.map(a => relatedChip(a.id)).join('')}</div></div>` : ''}
      <div class="nf-act"><button type="button" class="btn btn-primary" onclick="openSearch()">資料集を検索する</button><a class="btn btn-ghost" href="#/articles">全記事一覧</a><a class="btn btn-ghost" href="#/">ホームへ戻る</a></div>
    </section>`;
  app.querySelector('.nf-ref').textContent = q ? '「' + q + '」' : 'この場所';
}

function router(){

  const hash = location.hash;

if(hash === '#/articles'){

  renderAllArticles();

} else if(hash === '#/diagnosis/nation'){

  setBackgroundTheme(null);
  document.getElementById('home-hero').style.display = 'none';
  renderNationDiagnosisPage(document.getElementById('app'));

} else if(hash === '#/port' || hash.startsWith('#/port/') || hash === '#/play'){

  setBackgroundTheme(null);
  document.getElementById('home-hero').style.display = 'none';
  if(hash === '#/play') renderPlayPage(document.getElementById('app'));
  else renderPortPage(document.getElementById('app'), hash.slice(7));

} else if(['#/diagnosis/svh', '#/diagnosis/survival', '#/diagnosis/life'].includes(hash)){

  setBackgroundTheme(null);
  document.getElementById('home-hero').style.display = 'none';
  ({ '#/diagnosis/svh':renderSvhExam, '#/diagnosis/survival':renderSurvival, '#/diagnosis/life':renderLife200 })[hash](document.getElementById('app'));

} else if(hash === '#/diagnosis/giir'){

  setBackgroundTheme(null);
  document.getElementById('home-hero').style.display = 'none';
  renderGiirScan(document.getElementById('app'));

} else if(hash === '#/diagnosis'){

  setBackgroundTheme(null);
  document.getElementById('home-hero').style.display = 'none';
  renderDiagnosisPage(document.getElementById('app'));

} else if(hash.startsWith('#/calendar/')){

  setBackgroundTheme(null);
  document.getElementById('home-hero').style.display = 'none';
  renderCalendarPage(document.getElementById('app'), hash.replace('#/calendar/',''));

} else if(hash === '#/calendar'){

  setBackgroundTheme(null);
  document.getElementById('home-hero').style.display = 'none';
  renderCalendarPage(document.getElementById('app'));

} else if(hash.startsWith('#/news/')){

  renderNewsPage(hash.replace('#/news/',''));

} else if(hash === '#/news'){

  renderNewsPage();

} else if(hash.startsWith('#/market/')){

  renderMarketPage(hash.replace('#/market/',''));

} else if(hash === '#/market'){

  renderMarketPage();

} else if(hash === '#/credits'){

  setBackgroundTheme(null);
  document.getElementById('home-hero').style.display = 'none';
  renderCredits(document.getElementById('app'));

} else if(hash === '#/guide'){

  renderGuidePage();

} else if(hash === '#/random'){

  openRandomArticle();

} else if(hash === '#/life/novels'){

  renderLifeNovels();

} else if(hash === '#/culture/food'){

  renderCultureFood();

} else if(hash === '#/room' || hash.startsWith('#/room/')){

  renderRoomPage(hash.replace(/^#\/room\/?/, ''));

} else if(hash === '#/world-map'){

  renderWorldMap();

} else if(hash === '#/history/articles'){

  renderHistoryArticles();

} else if(hash === '#/history/timeline'){

  renderHistoryTimeline();

} else if(hash.startsWith('#/article/')){

    renderArticlePage(hash.replace('#/article/',''));

} else if(hash === '#/admin'){

    renderAdminPage();

} else if(hash === '#/admin/related'){

    renderRelatedAdminPage();

} else if(hash.startsWith('#/category/')){

    renderCategoryPage(hash.replace('#/category/',''));

} else if(hash === '' || hash === '#/' || hash === '#'){

    renderHome();

} else if(hash.startsWith('#/')){

    renderNotFound(hash.slice(2));

} else {

    // ページ内アンカー（目次リンクなど）は無視
    return;

}

  setTabTitle();
  settleScroll();

}

window.addEventListener('hashchange', router);

/* ---------------- トースト ---------------- */
let toastTimer;
function toastMsg(msg){
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>t.classList.remove('show'), 2200);
}

/* ---------------- 検索 ---------------- */
function buildSearchIndex(){
  // 2026.10.27：記事名に加えて、別名（aliases）・用語集の語・見出し・関連記事名・リード文も検索対象にする。
  // 「豪快食い」「半ナマ」のように、記事名ではない語からでも記事にたどり着けるようにするため。
  const titleById = {};
  ARTICLES.forEach(a => { titleById[a.id] = a.title; });
  const termsById = {};
  GLOSSARY.forEach(g => { if(g.articleId){ (termsById[g.articleId] = termsById[g.articleId] || []).push(g.term); } });

  const fromArticles = ARTICLES.map(a => {
    const relatedTitles = (a.related || []).map(id => titleById[id]).filter(Boolean);
    const strong = [...new Set([...(a.keywords || []), ...(a.aliases || []), ...(termsById[a.id] || [])])];
    const heads = (a.sections || []).map(s => s.title).filter(t => !/^(概要|歴史|食文化として|食べ方|味・香り・食感|作り方|由来|材料)$/.test(t));
    const body = () => (a.sections || []).map(s => (s.blocks || []).map(b => [b.text, ...(b.items || []).map(x => typeof x === 'string' ? x : [x.label, x.value, x.name, x.desc].join(' ')), ...(b.rows || []).map(r => r.join(' '))].join(' ')).join(' ')).join(' ').replace(/<[^>]+>/g, '');
    return {name:a.title, cat:catByKey(a.cat).name, href:`#/article/${a.id}`, strong, heads, keywords:relatedTitles, lede:a.lede || '', body};
  });
  const fromGlossary = GLOSSARY.filter(g => !g.articleId || !titleById[g.articleId]).map(g => ({name:g.term, cat:'用語集', href:null, keywords:[], lede:g.def || ''}));
  const fromNews = (typeof NEWS_ITEMS !== 'undefined' ? NEWS_ITEMS : []).map(n => ({name:n.title, cat:'ニュース', href:`#/news/${n.id}`, keywords:[]}));
  const fromCalendar = (typeof CALENDAR_EVENTS !== 'undefined' ? CALENDAR_EVENTS : []).map(ev => ({name:ev.name, cat:'カレンダー', href:`#/calendar/${ev.id}`, keywords:[]}));
  const fromWorldMap = [{name:'世界地図', cat:'地図', href:'#/world-map', keywords:[]}];
  return fromArticles.concat(fromGlossary, fromNews, fromCalendar, fromWorldMap);
}
const SEARCH_INDEX = buildSearchIndex();

function openSearch(){
  document.getElementById('search-overlay').classList.add('open');
  document.getElementById('search-input').value = '';
  runSearch('');
  setTimeout(()=>document.getElementById('search-input').focus(), 60);
}
function closeSearch(){ document.getElementById('search-overlay').classList.remove('open'); }
function runSearch(q){
  const results = document.getElementById('search-results');
  const query = q.trim();
  const norm = t => String(t || '').toLowerCase().replace(/[\s・]/g, '');
  const nq = norm(query);
  let filtered;
  if(query === ''){
    filtered = SEARCH_INDEX;
  } else {
    // 一致した場所ごとに点数をつけ、記事名の一致を最優先に並べる
    filtered = SEARCH_INDEX.map(i => {
      const has = t => norm(t).includes(nq);
      if(has(i.name)) return {...i, via:null, score: norm(i.name) === nq ? 0 : (norm(i.name).startsWith(nq) ? 1 : 2)};
      const s = (i.strong || []).find(has); if(s) return {...i, via:`「${s}」から`, score:3};
      const h = (i.heads || []).find(has);  if(h) return {...i, via:`見出し「${h}」`, score:4};
      if(has(i.cat)) return {...i, via:null, score:5};
      const k = (i.keywords || []).find(t => has(t) && t !== i.name); if(k) return {...i, via:`関連「${k}」`, score:6};
      if(nq.length >= 2 && has(i.lede)) return {...i, via:'説明文から', score:7};
      if(nq.length >= 2 && typeof i.body === 'function'){ if(i._body === undefined) i._body = norm(i.body()); if(i._body.includes(nq)) return {...i, via:'本文から', score:8}; }
      return null;
    }).filter(Boolean).sort((x, y) => x.score - y.score);
  }
  if(filtered.length === 0){
    results.innerHTML = `<div class="search-empty">「${q}」に一致する項目が見つかりませんでした</div>`;
    return;
  }
  results.innerHTML = filtered.slice(0, 120).map(i => `
    <div class="search-result-item" onclick="${i.href ? `closeSearch(); location.hash='${i.href}';` : `closeSearch(); toastMsg('「${i.name}」— 詳細ページは準備中です')`}">
      <span class="sr-main"><span class="sr-name">${i.name}</span>${i.via ? `<span class="sr-via">${i.via}</span>` : ''}</span><span class="sr-cat">${i.cat}</span>
    </div>`).join('');
}
document.addEventListener('keydown', (e) => {
  if(e.key === 'Escape') closeSearch();
  if((e.metaKey || e.ctrlKey) && e.key === 'k'){ e.preventDefault(); openSearch(); }
});

/* ---------------- テーマ切替 ---------------- */
function toggleTheme(){
  const html = document.documentElement;
  html.setAttribute('data-theme', html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');

const heroLogo = document.getElementById('hero-logo');

if (heroLogo) {
    heroLogo.src =
        document.documentElement.dataset.theme === 'dark'
        ? 'assets/mooncore4.svg'
        : 'assets/mooncore3.svg';
}}

/* ---------------- カードのフェードイン ---------------- */
function initCardObserver(){
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(en => { if(en.isIntersecting){ en.target.classList.add('in'); obs.unobserve(en.target); } });
  }, {threshold:0.1});
  document.querySelectorAll('.cat-card').forEach(el => obs.observe(el));
}

/* ---------------- 目次スクロールスパイ ---------------- */
function initScrollSpy(){
  const links = Array.from(document.querySelectorAll('#toc-list a'));
  const targets = links.map(l => document.querySelector(l.getAttribute('href')));
  window.onscroll = () => {
    let current = targets[0];
    const pos = window.scrollY + 140;
    targets.forEach(t => { if(t && t.offsetTop <= pos) current = t; });
    links.forEach(l => l.classList.toggle('active', current && l.getAttribute('href') === '#' + current.id));
  };
}

/* ---------------- 初期化 ---------------- */
renderNav();
router();
if(!location.hash) renderHome();


/* ---------- 充電バー：読み進めた量を灰→青で表示 ---------- */
(function(){
  const root = document.documentElement;
  function update(){
    const reading = /^#\/(article|news)\//.test(location.hash);
    document.body.classList.toggle('is-reading', reading);
    if(!reading){ root.style.setProperty('--charge', 0); return; }
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const r = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    root.style.setProperty('--charge', r.toFixed(3));
  }
  window.addEventListener('scroll', update, {passive:true});
  window.addEventListener('hashchange', () => setTimeout(update, 60));
  window.addEventListener('resize', update);
  update();
})();
