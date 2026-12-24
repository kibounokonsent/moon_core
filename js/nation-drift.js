/* 国家の記事を開いたとき、背景をゆっくり流れる国の模様。
   ふだんと違う行事の時期は、国家のほかのページに季節のものも流す（season.js）。
   形は、転送で着くときに舞う粒（warp.js の GRAIN）と同じ。粒のない三つの国だけ、ここで決める。
   SET … [動き, 数, 小さい時の大きさ, 大きい時の大きさ, 明るい画面の色, 暗い画面の色] */
(function(){
  const SET = {
    niporan:['petal', 28, 7, 16, '#e2859b', '#ffb9c8'],
    larliafrus:['petal', 22, 9, 20, '#3f9a58', '#a4ee8c'],
    belnea:['rise', 22, 6, 22, '#1f8f7a', '#7feccb'],
    tasumenio:['drop', 24, 6, 15, '#1286b8', '#66dff2'],
    hubert:['fall', 16, 10, 20, '#1b7fd6', '#84cdff'],
    kyuma:['gear', 10, 20, 52, '#a8682c', '#ffb673'],
    yuretsuea:['fall', 12, 15, 34, '#8a45d0', '#c99cff'],
    sanrudo:['coin', 18, 10, 22, '#b98a10', '#ffdc7a'],
    orgaron:['rise', 16, 11, 24, '#d2502e', '#ff9b78'],
    wonhead:['steam', 20, 16, 40, '#cf6a26', '#ffae5c'],
    'fumora-skypill':['side', 14, 12, 34, '#dcae14', '#fff07a'],
    'chiriludo-ailtsua':['snow', 28, 7, 22, '#5fa9d6', '#d3efff'],
    sertcity:['light', 30, 3, 8, '#2b55e8', '#8ea6ff'],
    garhyura:['blizzard', 46, 10, 30, '#8a3b34', '#ff8d7e'],
    maimok:['fog', 9, 150, 320, '#ee6fbf', '#ff9ddd'],
    // 季節（season.js）。国家の記事では、国の模様のほうを出す
    '@christmas':['snowfall', 60, 3, 13, '#6fa9d2', '#eef8ff'],
    '@new-year':['light', 34, 2, 7, '#d9a21c', '#ffdf86'],
    '@halloween':['bat', 11, 14, 38, '#7a48b8', '#b98af0'],
    '@space-day':['meteor', 9, 60, 170, '#4b63e0', '#c6d2ff']
  };
  const host = document.querySelector('.bg-canvas'); if(!host) return;
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, R = Math.random, TAU = Math.PI * 2;
  const UP = ['rise', 'steam', 'light'], SIDE = ['side', 'fog', 'bat'];
  let cv = null, c = null, id = '', kind = '', bits = [], W = 0, H = 0, raf = 0, before = 0, art = null;

  /* 模様は一度だけ描いておき、動かすときは貼るだけにする */
  function sprite(col){
    const o = document.createElement('canvas'); o.width = o.height = 180; const x = o.getContext('2d'); x.translate(90, 90); x.fillStyle = x.strokeStyle = col; x.lineCap = x.lineJoin = 'round';
    if(kind === 'fog'){ const g = x.createRadialGradient(0, 0, 0, 0, 0, 90); g.addColorStop(0, col + '88'); g.addColorStop(.5, col + '33'); g.addColorStop(1, col + '00'); x.fillStyle = g; x.fillRect(-90, -90, 180, 180); }
    else if(kind === 'light'){ x.beginPath(); x.arc(0, 0, 60, 0, TAU); x.fill(); }
    else if(kind === 'bat'){ x.beginPath(); x.moveTo(0, -14); x.lineTo(7, -24); x.lineTo(10, -10); x.quadraticCurveTo(34, -34, 78, -26); x.quadraticCurveTo(60, -10, 62, 12); x.quadraticCurveTo(46, 0, 36, 18); x.quadraticCurveTo(22, 6, 0, 30); x.quadraticCurveTo(-22, 6, -36, 18); x.quadraticCurveTo(-46, 0, -62, 12); x.quadraticCurveTo(-60, -10, -78, -26); x.quadraticCurveTo(-34, -34, -10, -10); x.lineTo(-7, -24); x.closePath(); x.fill(); }
    else { x.lineWidth = kind === 'snowfall' ? 11 : 9; (mcGrain[id] || mcGrain['chiriludo-ailtsua'])(x, 60); }
    return o;
  }
  function born(b, first){
    const s = SET[id], up = UP.includes(kind); b.z = R(); b.s = s[2] + (s[3] - s[2]) * b.z * b.z; b.a = R() * TAU; b.p = R() * TAU; b.q = .5 + R() * .7;
    b.w = kind === 'gear' ? (R() < .5 ? -1 : 1) * (.1 + .12 * R()) : (R() - .5) * .5;
    b.v = { petal:20 + 18 * b.z, gear:5 + 5 * b.z, blizzard:150 + 170 * b.z, drop:36 + 34 * b.z, side:6 + 10 * b.z, fog:6 + 10 * b.z, bat:30 + 40 * b.z, meteor:260 + 200 * b.z, snowfall:16 + 26 * b.z }[kind] || 11 + 16 * b.z;
    b.x = R() * W * (kind === 'blizzard' && !first ? 1.5 : 1); b.y = first ? R() * H : up ? H + b.s * 1.4 : -b.s * 1.4;
    if(kind === 'meteor'){ b.x = W * (.2 + R() * 1.1); b.y = -b.s - R() * H * 4; }
    if(SIDE.includes(kind)){ b.y = R() * H * (kind === 'bat' ? .7 : 1); if(!first) b.x = -b.s * 1.4; }
    return b;
  }
  function draw(dt){
    const col = SET[id][document.documentElement.dataset.theme === 'dark' ? 5 : 4], up = UP.includes(kind), side = SIDE.includes(kind);
    if(!art || art.col !== col) art = { col, img:kind === 'blizzard' || kind === 'meteor' ? null : sprite(col) };
    c.clearRect(0, 0, W, H); c.strokeStyle = col; c.lineCap = 'round';
    for(const b of bits){
      b.p += dt * b.q; b.a += dt * b.w; const e = b.s * 1.5;
      if(side) b.x += b.v * dt; else b.y += (up ? -1 : 1) * b.v * dt;
      if(kind === 'bat') b.y += Math.sin(b.p * 2) * 16 * dt;
      if(kind === 'blizzard' || kind === 'meteor') b.x -= b.v * (kind === 'meteor' ? 1.3 : .62) * dt; else if(!side && kind !== 'drop' && kind !== 'gear') b.x += (Math.sin(b.p) * (kind === 'petal' ? 20 : 8) + (kind === 'petal' ? 14 : 0)) * dt;
      if(side ? b.x > W + e : up ? b.y < -e : b.y > H + e) born(b);
      if(!side && kind !== 'blizzard' && kind !== 'meteor'){ if(b.x > W + e) b.x = -e; else if(b.x < -e) b.x = W + e; }
      c.save(); c.translate(b.x, b.y); c.globalAlpha = kind === 'fog' ? .8 : .28 + .32 * b.z;
      if(kind === 'blizzard'){ c.lineWidth = 1 + b.z * 1.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(b.s * .55, -b.s * .88); c.stroke(); }
      else if(kind === 'meteor'){ const g = c.createLinearGradient(0, 0, b.s * .8, -b.s * .61); g.addColorStop(0, col); g.addColorStop(1, col + '00'); c.globalAlpha = .75; c.strokeStyle = g; c.lineWidth = 1.2 + b.z * 1.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(b.s * .8, -b.s * .61); c.stroke(); }
      else if(kind === 'snowfall' && b.z < .8){ c.fillStyle = col; c.beginPath(); c.arc(0, 0, 1.2 + b.z * 2.2, 0, TAU); c.fill(); }
      else {
        if(kind === 'bat') c.scale(1, .72 + .28 * Math.sin(b.p * 9));
        if(kind === 'steam') c.globalAlpha *= Math.sin(Math.PI * Math.max(.04, Math.min(1, 1 - b.y / H)));
        if(['petal', 'gear', 'snow', 'snowfall'].includes(kind)) c.rotate(b.a); else if(kind !== 'drop' && !side) c.rotate(Math.sin(b.p * .7) * .24);
        if(kind === 'petal') c.scale(1, .45 + .55 * Math.abs(Math.cos(b.p * .8))); else if(kind === 'coin') c.scale(Math.cos(b.p * .8), 1);
        const m = kind === 'fog' ? b.s : b.s * 3; c.drawImage(art.img, -m / 2, -m / 2, m, m);
      }
      c.restore();
    }
  }
  function size(){ const d = Math.min(1.5, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); }
  function frame(t){ raf = requestAnimationFrame(frame); if(t - before < 30) return; const dt = Math.min(.08, (t - before) / 1000); before = t; draw(dt); }
  function stop(){ cancelAnimationFrame(raf); raf = 0; }
  function go(){ if(!id || raf || document.hidden) return; if(still) draw(0); else { before = performance.now(); raf = requestAnimationFrame(frame); } }
  function set(){
    const m = /^#\/article\/([\w-]+)/.exec(location.hash), sea = window.mcSeason ? '@' + mcSeason() : '', next = m && SET[m[1]] ? m[1] : SET[sea] ? sea : ''; if(next === id) return;
    stop(); id = next; art = null; document.body.classList.toggle('has-drift', !!id && id[0] !== '@'); document.body.classList.toggle('has-season', id[0] === '@');
    if(!id){ if(cv) c.clearRect(0, 0, W, H); return; }
    kind = SET[id][0]; if(!cv){ cv = document.createElement('canvas'); cv.className = 'nation-drift'; host.appendChild(cv); c = cv.getContext('2d'); }
    size(); bits = Array.from({ length:Math.max(5, Math.round(SET[id][1] * (W < 700 ? .55 : W > 1700 ? 1.3 : 1))) }, () => born({}, true)); go();
  }
  window.mcDriftUpdate = set; addEventListener('hashchange', set); document.addEventListener('visibilitychange', () => document.hidden ? stop() : go());
  addEventListener('resize', () => { if(!id || W === innerWidth && Math.abs(H - innerHeight) < 140) return; size(); if(still) draw(0); });
  if(still) new MutationObserver(() => id && draw(0)).observe(document.documentElement, { attributes:true, attributeFilter:['data-theme'] });
  set();
})();
