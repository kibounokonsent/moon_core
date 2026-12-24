/* ==========================================================================
   転送の途中に見えるもの（port.js から使う）
   - mcWarp … 閉じたまぶたの裏を流れる光。輪と粒が奥から手前へ来る。
     色は奥で生まれた瞬間に決まるので、行き先の色は中心から広がってくる
     着く直前からは、行き先の国らしい粒（GRAIN）が混ざり、目を開けたあと部屋に少し残って消える
   - mcHubSvg … タハルンの中継施設。薄目を開けていた人にだけ見える円形の広間
     円筒の内側に立っている見え方を、角度ごとに計算して描いている（正面の扉が行き先の国）
   ========================================================================== */
(function(){
  const TAU = Math.PI * 2;
  /* ---- 国ごとの粒（s は大きさ） ---- */
  const line = (c, pts) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); };
  const dot = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const GRAIN = {
    niporan(c, s){ c.beginPath(); c.moveTo(0, s); c.bezierCurveTo(-s * 1.1, s * .1, -s * .7, -s, -s * .16, -s * .92); c.lineTo(0, -s * .66); c.lineTo(s * .16, -s * .92); c.bezierCurveTo(s * .7, -s, s * 1.1, s * .1, 0, s); c.fill(); },      // 花びら
    hubert(c, s){ c.beginPath(); c.moveTo(0, -s * .02); c.bezierCurveTo(s * .5, -s * .02, s * .82, s * .76, s * .36, s * .84); c.quadraticCurveTo(0, s * .62, -s * .36, s * .84); c.bezierCurveTo(-s * .82, s * .76, -s * .5, -s * .02, 0, -s * .02); c.fill();
      [[-.74, -.08, .2], [-.3, -.55, .23], [.3, -.55, .23], [.74, -.08, .2]].forEach(p => dot(c, p[0] * s, p[1] * s, p[2] * s)); },                                                                            // 猫の足あと
    larliafrus(c, s){ c.beginPath(); c.moveTo(0, -s); c.quadraticCurveTo(s * .95, -s * .1, 0, s * .8); c.quadraticCurveTo(-s * .95, -s * .1, 0, -s); c.fill(); line(c, [[0, s * .7], [0, s * 1.2]]); },                          // 葉
    belnea(c, s){ c.beginPath(); c.arc(0, 0, s * .8, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, s * .52, -2.5, -1.5); c.stroke(); },                                                             // 泡
    tasumenio(c, s){ c.beginPath(); c.moveTo(0, -s); c.bezierCurveTo(s * .2, -s * .4, s * .7, 0, s * .7, s * .4); c.arc(0, s * .4, s * .7, 0, Math.PI); c.bezierCurveTo(-s * .7, 0, -s * .2, -s * .4, 0, -s); c.fill(); },            // しずく
    kyuma(c, s){ c.beginPath(); for(let i = 0; i < 9; i++){ const a = i / 9 * TAU; [[-.24, .72], [-.13, 1], [.13, 1], [.24, .72]].forEach(p => c.lineTo(Math.cos(a + p[0]) * s * p[1], Math.sin(a + p[0]) * s * p[1])); } c.closePath(); c.moveTo(s * .3, 0); c.arc(0, 0, s * .3, 0, TAU, true); c.fill('evenodd'); },   // 歯車
    sanrudo(c, s){ c.save(); c.scale(.62, 1); c.beginPath(); c.arc(0, 0, s, 0, TAU); c.fill(); c.globalCompositeOperation = 'destination-out'; c.lineWidth = s * .13; c.beginPath(); c.arc(0, 0, s * .7, 0, TAU); c.stroke(); c.restore(); },           // 金貨
    yuretsuea(c, s){ c.beginPath(); c.arc(0, 0, s, 0, TAU); c.stroke(); line(c, [[0, -s * .66], [0, 0], [s * .45, s * .26]]); },                                                                        // 時計
    orgaron(c, s){ c.save(); c.rotate(-.3); c.beginPath(); c.ellipse(-s * .3, s * .7, s * .46, s * .32, 0, 0, TAU); c.fill(); c.restore(); c.beginPath(); c.moveTo(s * .26, s * .55); c.lineTo(s * .26, -s); c.quadraticCurveTo(s * .95, -s * .55, s * .66, 0); c.stroke(); },   // 音符
    wonhead(c, s){ c.beginPath(); c.moveTo(0, s); c.bezierCurveTo(-s * .9, s * .4, s * .9, -s * .4, 0, -s); c.stroke(); },                                                                              // 湯気
    'fumora-skypill'(c, s){ dot(c, -s * .56, s * .14, s * .42); dot(c, 0, -s * .14, s * .58); dot(c, s * .58, s * .12, s * .44); c.fillRect(-s * .56, s * .1, s * 1.14, s * .46); },                          // 雲
    'chiriludo-ailtsua'(c, s){ for(let i = 0; i < 3; i++){ const a = i * Math.PI / 3, x = Math.cos(a) * s, y = Math.sin(a) * s; line(c, [[-x, -y], [x, y]]); for(const k of [-1, 1]) for(const b of [-.6, .6]) line(c, [[x * k * .58, y * k * .58], [x * k * .58 + Math.cos(a + b) * s * .34 * k, y * k * .58 + Math.sin(a + b) * s * .34 * k]]); } }   // 雪
  };
  const plain = (c, s) => dot(c, 0, 0, s * .3);
  window.mcGrain = GRAIN;   // 国家の記事の背景（nation-drift.js）でも同じ粒を使う

  window.mcWarp = function(cv, from, to){
    const c = cv.getContext('2d'), P = Math.min(innerWidth < 760 ? 1.25 : 1.5, window.devicePixelRatio || 1);
    let W = 0, H = 0; const fit = () => { W = cv.width = Math.round(innerWidth * P); H = cv.height = Math.round(innerHeight * P); }; fit(); window.addEventListener('resize', fit);
    let col = mcLight(from), kind = null, mode = 'fly', glow = 0, dim = 1, dimTo = 1, raf = 0, last = performance.now(), birth = 0, jolt = 0;
    const rings = [], bits = [], drift = [], small = innerWidth < 760;
    const spawn = z => ({ a:Math.random() * TAU, d:.16 + Math.random() * .9, z, c:col, k:kind && Math.random() < .7 ? kind : null, r:Math.random() * TAU, w:(Math.random() - .5) * 3 });
    for(let i = 0; i < (small ? 60 : 110); i++) bits.push(spawn(.1 + Math.random() * 1.2));
    function frame(now){
      raf = requestAnimationFrame(frame);
      const dt = Math.min(.05, (now - last) / 1000); last = now; dim += (dimTo - dim) * Math.min(1, dt * 7);
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H);
      const cx = W / 2, cy = H / 2, F = Math.hypot(W, H) * .2; c.lineCap = c.lineJoin = 'round';
      if(mode === 'fly'){
        glow = Math.min(1, glow + dt * 1.6);
        const sp = jolt ? -.9 : 1.05;
        const g = c.createRadialGradient(cx, cy, 0, cx, cy, F * 2.1); g.addColorStop(0, col[0]); g.addColorStop(.07, col[1]); g.addColorStop(.3, col[2] + 'd0'); g.addColorStop(.62, col[2] + '58'); g.addColorStop(1, col[2] + '00');
        c.globalAlpha = .9 * glow * dim; c.fillStyle = g; c.fillRect(0, 0, W, H);
        birth -= dt; if(birth <= 0 && !jolt){ birth = .13; rings.push({ z:1.5, c:col, t:Math.random() * TAU, n:rings.length % 3 }); }
        c.setTransform(1, 0, 0, 1, cx, cy);
        for(let i = rings.length - 1; i >= 0; i--){ const q = rings[i]; q.z -= dt * sp; if(q.z < .1 || q.z > 1.7){ rings.splice(i, 1); continue; }
          const r = F * .62 / q.z, al = Math.min(1, (1.5 - q.z) * 2.4) * Math.min(1, (q.z - .1) * 3);
          c.globalAlpha = Math.max(0, al) * .85 * glow * dim; c.strokeStyle = q.c[q.n ? 1 : 0]; c.lineWidth = Math.min(9, 1.3 / q.z) * P;
          c.setLineDash(q.n === 0 ? [] : q.n === 1 ? [r * .5, r * .13] : [r * .06, r * .1]); c.beginPath(); c.arc(0, 0, r, q.t, q.t + TAU); c.stroke(); }
        c.setLineDash([]);
        bits.forEach((b, i) => { const z0 = b.z; b.z -= dt * sp * 1.25; b.r += b.w * dt; if(b.z < .07 || b.z > 1.7){ bits[i] = spawn(jolt ? .1 : 1.3 + Math.random() * .3); return; }
          const x = Math.cos(b.a) * b.d * F, y = Math.sin(b.a) * b.d * F, al = Math.min(1, (1.5 - b.z) * 2) * glow * dim;
          c.globalAlpha = Math.max(0, al);
          if(b.k){ const s = Math.min(30, 5 / b.z) * P; c.save(); c.translate(x / b.z, y / b.z); c.rotate(b.r); c.fillStyle = c.strokeStyle = b.c[0]; c.lineWidth = Math.max(1, s * .13); (GRAIN[b.k] || plain)(c, s); c.restore(); }
          else { const zt = z0 + .05; c.strokeStyle = b.c[0]; c.lineWidth = Math.min(5, .9 / b.z) * P; c.beginPath(); c.moveTo(x / zt, y / zt); c.lineTo(x / b.z, y / b.z); c.stroke(); } });
      } else {
        let alive = false;
        drift.forEach(b => { b.t += dt; const q = b.t / b.life; if(q <= 0){ alive = true; return; } if(q >= 1) return; alive = true;
          b.y -= b.v * dt; b.r += b.w * dt; const x = b.x + Math.sin(b.t * 1.3 + b.r0) * 16 * P;
          c.setTransform(1, 0, 0, 1, x, b.y); c.rotate(b.k === 'wonhead' || b.k === 'fumora-skypill' || b.k === 'orgaron' ? Math.sin(b.r) * .2 : b.r); c.globalAlpha = Math.sin(Math.PI * Math.min(1, q)) * .92;
          c.fillStyle = c.strokeStyle = b.c; c.shadowColor = b.g; c.shadowBlur = 9 * P; c.lineWidth = Math.max(1.2, b.s * .15); (GRAIN[b.k] || plain)(c, b.s); c.shadowBlur = 0; });
        if(!alive) stop();
      }
    }
    function stop(){ cancelAnimationFrame(raf); window.removeEventListener('resize', fit); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); }
    raf = requestAnimationFrame(frame);
    return {
      color(id, grain){ col = mcLight(id); kind = grain ? id : null; },
      dim(v){ dimTo = v; },
      reverse(){ jolt = 1; col = ['#ffd9d2', '#ff7a68', '#a3140c']; },
      // 着いたあと：粒だけが部屋に残って、ゆっくり消える
      land(id){ mode = 'land'; const L = mcLight(id), n = small ? 26 : 46;
        for(let i = 0; i < n; i++) drift.push({ x:Math.random() * W, y:H * (.35 + Math.random() * .75), v:(26 + Math.random() * 60) * P, s:(6 + Math.random() * 11) * P, r:Math.random() * TAU, r0:Math.random() * TAU, w:(Math.random() - .5) * 1.6, t:-Math.random() * .7, life:1.5 + Math.random() * 1.3, c:L[Math.random() < .5 ? 0 : 1], g:L[2], k:id }); },
      stop
    };
  };

  /* ---------------- タハルンの中継施設 ---------------- */
  window.mcHubSvg = function(to, gates){
    const X0 = 600, Y0 = 392, F = 500, rad = d => d * Math.PI / 180, n1 = v => v.toFixed(1);
    // 半径 r（壁=1）・角度 a（度）・目の高さから h だけ上の点
    const P = (a, h, r = 1) => [X0 + F * Math.tan(rad(a)), Y0 - F * h / (r * Math.cos(rad(a)))];
    const arc = (h, r, a0 = -56, a1 = 56) => { let s = ''; for(let a = a0; a <= a1 + .01; a += 2){ const p = P(a, h, r); s += (s ? 'L' : 'M') + n1(p[0]) + ' ' + n1(p[1]); } return s; };
    const band = (h0, h1, r0 = 1, r1 = 1) => { let s = arc(h0, r0); for(let a = 56; a >= -56.01; a -= 2){ const p = P(a, h1, r1); s += 'L' + n1(p[0]) + ' ' + n1(p[1]); } return s + 'Z'; };
    const quad = (a0, a1, h0, h1) => { const q = [P(a0, h0), P(a1, h0), P(a1, h1), P(a0, h1)]; return 'M' + q.map(p => n1(p[0]) + ' ' + n1(p[1])).join('L') + 'Z'; };
    const list = gates.filter(g => g.id !== to), me = gates.find(g => g.id === to), show = []; for(let i = 0; i < 9; i++) show.push(i === 4 ? me : list[(i < 4 ? i : i - 1) % list.length]);
    const FL = -.15, G = 11.8;
    const gate = (g, i) => { const a = (i - 4) * G, w = 3.7, L = mcLight(g.id), top = .2, p = (x, h) => { const q = P(a + x, h); return n1(q[0]) + ' ' + n1(q[1]); };
      const shape = (k, e) => `M${p(-w * k, FL)}L${p(-w * k, top - .07)}Q${p(-w * k, top + e)} ${p(0, top + e)}Q${p(w * k, top + e)} ${p(w * k, top - .07)}L${p(w * k, FL)}Z`;
      const c = P(a, top + .078), s = 1 / Math.cos(rad(a));
      return `<path d="${shape(1.36, .036)}" fill="#e9f0f6"/><path d="${shape(1.2, .02)}" fill="#8ea1b6"/><path d="${shape(1, 0)}" fill="url(#hbG${i})"/><path d="${shape(1, 0)}" fill="none" stroke="${L[0]}" stroke-width="${(2.4 * s).toFixed(1)}"/>
        <path d="M${p(-w * 1.25, FL)}L${p(w * 1.25, FL)}L${(() => { const q = P(a + w * 1.7, FL, .72); return n1(q[0]) + ' ' + n1(q[1]); })()}L${(() => { const q = P(a - w * 1.7, FL, .72); return n1(q[0]) + ' ' + n1(q[1]); })()}Z" fill="${L[1]}" opacity=".3"/>
        <text x="${n1(c[0])}" y="${n1(c[1])}" font-size="${(15 * s).toFixed(1)}" text-anchor="middle">${g.name}</text>`; };
    let ribs = ''; for(let i = -5; i <= 4; i++){ const a = (i + .5) * G; ribs += `<path d="${quad(a - .85, a + .85, FL, .5)}" fill="#cfdae5"/><path d="${quad(a + .5, a + .85, FL, .5)}" fill="#a6b6c8"/>`; }
    let win = ''; for(let a = -55; a <= 55; a += G / 4){ if(Math.abs((((a / G) % 1) + 1.5) % 1 - 0) < .02) continue; win += `<path d="${quad(a - 1.1, a + 1.1, .355, .44)}"/>`; }
    let rays = ''; for(let a = -84; a <= 84; a += G / 2){ const A = rad(a), q = r => [X0 + F * Math.tan(A) , 0]; const s = P(Math.max(-56, Math.min(56, a)), FL, 1), e = P(Math.max(-56, Math.min(56, a)), FL, .3); rays += `<path d="M${n1(s[0])} ${n1(s[1])}L${n1(s[0])} ${n1(Math.min(760, e[1]))}"/>`; }
    return `<svg class="pt-hub" viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
        <linearGradient id="hbW" x2="0" y2="1"><stop stop-color="#93a8be"/><stop offset=".5" stop-color="#e3ebf2"/><stop offset="1" stop-color="#b9c8d7"/></linearGradient>
        <linearGradient id="hbF" x2="0" y2="1"><stop stop-color="#8fd0dd"/><stop offset=".35" stop-color="#3b98b4"/><stop offset="1" stop-color="#0d4d70"/></linearGradient>
        <radialGradient id="hbC" cx=".5" cy="1" r="1"><stop stop-color="#f4f9fc"/><stop offset="1" stop-color="#6f86a0"/></radialGradient>
        ${show.map((g, i) => { const L = mcLight(g.id); return `<radialGradient id="hbG${i}" cy=".6"><stop stop-color="${L[0]}"/><stop offset=".5" stop-color="${L[1]}"/><stop offset="1" stop-color="${L[2]}"/></radialGradient>`; }).join('')}</defs>
      <rect width="1200" height="760" fill="url(#hbC)"/>
      ${[.34, .46, .64, .86].map((r, i) => `<path d="${arc(.5, r)}" fill="none" stroke="${i % 2 ? '#eefaff' : '#8ba0b7'}" stroke-width="${(i % 2 ? 9 : 4) / r * .8}"/>`).join('')}
      <path d="${band(FL, .5)}" fill="url(#hbW)"/>${ribs}
      <path d="${band(.33, .46)}" fill="#7b90a7"/><g fill="#d8f4fb">${win}</g><path d="${band(.3, .335)}" fill="#f3f7fa"/><path d="${arc(.3, 1)}" fill="none" stroke="#7f93a9" stroke-width="3"/><path d="${arc(.468, 1)}" fill="none" stroke="#f8fcff" stroke-width="7"/>
      <path d="${arc(FL, 1)}L1500 900H-300Z" fill="url(#hbF)"/>
      <g fill="none" stroke="#d9f6fb" opacity=".5">${[.88, .7, .54, .42].map((r, i) => `<path d="${arc(FL, r)}" stroke-width="${1.6 / r}"/>`).join('')}</g>
      <g fill="#c8f3f6" opacity=".22"><path d="M180 610q80-26 170 0q-90 20-170 0zM780 660q110-30 220 4q-120 24-220-4zM470 560q60-16 130 0q-70 14-130 0zM560 710q90-20 180 2q-90 18-180-2z"/></g>
      <g class="hb-name">${show.map(gate).join('')}</g>
    </svg>`;
  };
})();
