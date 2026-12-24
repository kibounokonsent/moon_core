/* 季節の雰囲気：世界中で祝う大きな行事が近づくと、サイト全体が少しだけ変わる。
   行事そのものは calendar-events.js にあるもの。期間・言葉はここで決める（event は行事の id）。
   from〜to … 飾る期間（月, 日）。?date=10-31 を付けると、その日の見え方を確かめられる。
   ・飾りは「上の縁の明かり」「背景を流れるもの」「色」「ホームの一行」だけ。記事の読みやすさは変えない
   ・追悼日は、ほかの飾りをすべて消す
   ・⋯メニューの「季節の飾り」で切れる */
(function(){
  const LIST = [
    { key:'memorial',  event:'kansai-mutation-disaster-memorial', from:[12, 20], to:[12, 20], day:'今日は、関西変異災害の追悼日。飾りはすべて消してある。' },
    { key:'christmas', event:'world-christmas', from:[12, 10], to:[12, 25], near:'クリスマスまで、あと', day:'今日はクリスマス。' },
    { key:'new-year',  event:'new-year', from:[12, 27], to:[1, 2], near:'新年まで、あと', day:'新しい年が始まった。', after:'今日は、人類が目覚めた日。' },
    { key:'space-day', event:'space-day', from:[7, 18], to:[7, 24], near:'宇宙の日まで、あと', day:'今日は宇宙の日。夜空の公開観測が行われている。' },
    { key:'halloween', event:'world-halloween', from:[10, 18], to:[10, 31], near:'ハロウィーンまで、あと', day:'今日はハロウィーン。' }
  ];
  const n = (m, d) => m * 100 + d, html = document.documentElement;
  const off = () => { try { return localStorage.getItem('moonCoreSeason') === 'off'; } catch(e){ return false; } };
  const find = () => { const t = tdNow(), v = n(t.getMonth() + 1, t.getDate()); return LIST.find(s => { const a = n(...s.from), b = n(...s.to); return a <= b ? v >= a && v <= b : v >= a || v <= b; }) || null; };
  // 季節の曲：[bgm.js の名前, 曲名]
  window.mcSeasonSong = () => { const k = mcSeason(); return !k ? null : k === 'new-year' ? (tdNow().getMonth() > 5 ? ['s-year-end', 'オールド・ラング・サイン'] : ['s-new-year', '新年の曲']) : ['s-' + k, { christmas:'ジングル・ベル', 'space-day':'きらきら星', halloween:'ハロウィーンの曲', memorial:'追悼の日の曲' }[k]]; };
  window.mcSeason = () => { const s = off() ? null : find(); return s ? s.key : ''; };

  function line(s){
    const t = tdNow(), e = CALENDAR_EVENTS.find(x => x.id === s.event); if(!e) return '';
    const today = new Date(t.getFullYear(), t.getMonth(), t.getDate()), d = new Date(t.getFullYear() + (e.month < t.getMonth() + 1 && t.getMonth() > 10 ? 1 : 0), e.month - 1, e.day), left = Math.round((d - today) / 864e5);
    return `<a href="#/calendar/${s.event === 'new-year' && left < 0 ? 'world-awakening-day' : s.event}">${left > 0 ? `${s.near}<b>${left}日</b>` : left < 0 ? s.after || s.day : s.day}</a>`;
  }
  /* 上の縁の明かり。線に下がる電球を、交互にゆっくり明るくする（火は使わないので、すべて電灯） */
  const bulbs = (cols, only) => { const W = 240, P = [[30, 8.5], [70, 12.5], [120, 14.4], [170, 12.5], [210, 8.5]];
    const b = P.map((p, i) => only !== i % 2 ? '' : `<circle cx="${p[0]}" cy="${p[1] + 5}" r="8" fill="${cols[i % cols.length]}" opacity=".22"/><path d="M${p[0] - 1.6} ${p[1] - .6}h3.2v2.4h-3.2z" fill="#5d6c7c"/><path d="M${p[0]} ${p[1] + 1.4}c3.600 1.600 3.600 5.600 0 8.200c-3.600-2.600-3.600-6.600 0-8.200z" fill="${cols[i % cols.length]}"/>`).join('');
    const wire = only ? '' : `<path d="M0 0Q120 29 240 0" fill="none" stroke="#5d6c7c" stroke-width="1.100"/>`;
    return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="32" viewBox="0 0 ${W} 32">${wire}${b}</svg>`)}")`; };
  const LIGHTS = { christmas:['#ffcf5a', '#e2483d', '#35a96b', '#ffcf5a', '#3f8dff'], halloween:['#ff9a2e', '#9a5be0', '#ff9a2e', '#ff9a2e', '#9a5be0'] };

  let now = null;
  function apply(){
    const k = mcSeason();
    if(k !== now){
      now = k; if(k) html.dataset.season = k; else delete html.dataset.season;
      const old = document.querySelector('.season-lights'); if(old) old.remove();
      if(LIGHTS[k]){ const el = document.createElement('div'); el.className = 'season-lights'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<i></i><i></i>'; [0, 1].forEach(i => el.children[i].style.backgroundImage = bulbs(LIGHTS[k], i)); document.querySelector('.site-header').appendChild(el); }
      const bg = document.querySelector('.bg-canvas'); if(k && bg && !bg.querySelector('.season-tint')) bg.insertAdjacentHTML('beforeend', '<div class="season-tint"></div>');
      if(window.mcDriftUpdate) mcDriftUpdate();
    }
    const eye = document.querySelector('#home-hero .hero-eyebrow'), s = k && LIST.find(x => x.key === k); let p = document.querySelector('.season-note');
    if(!s){ if(p) p.remove(); } else if(eye){ if(!p){ p = document.createElement('p'); p.className = 'season-note'; eye.after(p); } const h = line(s); if(p.innerHTML !== h) p.innerHTML = h; }
    const b = document.querySelector('[data-act="season"]'); if(b){ b.hidden = !find(); b.querySelector('span').textContent = off() ? '季節の飾りをつける' : '季節の飾りを消す'; }
  }
  document.addEventListener('click', e => { if(!e.target.closest || !e.target.closest('[data-act="season"]')) return; try { localStorage.setItem('moonCoreSeason', off() ? 'on' : 'off'); } catch(x){} apply(); window.dispatchEvent(new Event('mcseason')); });
  window.addEventListener('hashchange', apply); document.addEventListener('visibilitychange', () => document.hidden || apply()); apply();
})();
