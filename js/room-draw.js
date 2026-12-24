/* ==========================================================================
   部屋の絵（窓の景色・家具・小物）。today.js から分けたもの。
   大きいので最初には読み込まず、部屋や国の窓を出すときに tdRoomReady() が読み込む。
   色・天気・時刻の計算は today.js、軽くする処理は room-bake.js にある。
   ========================================================================== */

/* --------------------------------------------------------------------------
   8. 部屋の窓から見える景色
      国ごとの景色の種類。新しい国を足すときはここに1行追加する
      （書かなかった国は 'plains' になる）
   -------------------------------------------------------------------------- */

const ROOM_VIEW = {
  niporan:'city',            // 山を背にした大都市
  sertcity:'indoor',         // 閉鎖型施設の内部の都市
  hubert:'hillcity',         // 丘陵と緑の多い街
  larliafrus:'forest',       // リフィネスの森
  yuretsuea:'plains',        // 平野と大河
  garhyura:'taiga',          // 針葉樹林と凍土
  maimok:'taiga',            // 霧の針葉樹林
  orgaron:'coast',           // 丘陵と海辺の街
  sanrudo:'goldcoast',       // 沿岸の金融都市
  kyuma:'desert',            // 砂漠と岩
  belnea:'dome',             // 環境ドームの内側
  wonhead:'lake',            // 山脈と湖沼
  'chiriludo-ailtsua':'ice', // 氷河とフィヨルド
  tasumenio:'sea',           // 島と海
  'fumora-skypill':'sky'     // 雲海の上
};

function tdScene(id, now, wx, ph, WW, WH){
  const W = WW || 500, H = WH || 350, L = ph.light;
  const r = tdRand('view:' + id);
  const night = '#0b1226';
  const sh = (c, k) => tdMix(night, c, .18 + .82 * L * (k == null ? 1 : k));
  const snowy = wx && wx.snowyGround;
  const lit = L < .5;
  const out = [];

  const mountains = (y, amp, color, n) => {
    let p = `M0 ${H} L0 ${y}`;
    for(let i = 0; i <= n; i++){ const x = i / n * W; p += ` L${x.toFixed(1)} ${(y - r() * amp).toFixed(1)}`; }
    out.push(`<path d="${p} L${W} ${H}Z" fill="${color}"/>`);
  };
  const hills = (y, amp, color) => {
    const a = r() * 6;
    let p = `M0 ${H} L0 ${y}`;
    for(let x = 0; x <= W; x += 20) p += ` L${x} ${(y - Math.sin(x / 90 + a) * amp - Math.sin(x / 37 + a * 2) * amp * .3).toFixed(1)}`;
    out.push(`<path d="${p} L${W} ${H}Z" fill="${color}"/>`);
  };
  const water = (y, color) => {
    out.push(`<rect x="0" y="${y}" width="${W}" height="${H - y}" fill="${color}"/>`);
    for(let i = 0; i < 9; i++){
      const yy = y + 6 + r() * (H - y - 10), x = r() * W;
      out.push(`<line x1="${x.toFixed(0)}" y1="${yy.toFixed(0)}" x2="${(x + 20 + r() * 40).toFixed(0)}" y2="${yy.toFixed(0)}" stroke="${tdMix(color, '#ffffff', .35 * L + .1)}" stroke-width="1.2" opacity=".6"/>`);
    }
  };
  const buildings = (n, yBase, minH, maxH, color, opt) => {
    opt = opt || {};
    let x = -5;
    for(let i = 0; i < n && x < W; i++){
      const w = (opt.w || 22) + r() * (opt.wv || 20), h = minH + r() * (maxH - minH);
      const y = yBase - h;
      out.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${(h + 2).toFixed(1)}" fill="${color}"/>`);
      if(opt.cap && r() < .4) out.push(`<rect x="${(x + w / 2 - 1).toFixed(1)}" y="${(y - 10).toFixed(1)}" width="2" height="10" fill="${color}"/>`);
      if(lit){
        for(let wy = y + 6; wy < yBase - 6; wy += 9){
          for(let wx2 = x + 4; wx2 < x + w - 5; wx2 += 7){
            if(r() < .32) out.push(`<rect x="${wx2.toFixed(1)}" y="${wy.toFixed(1)}" width="3" height="4" fill="${opt.win || '#cfeaff'}" opacity="${(.55 + r() * .45) * (1 - L * 1.6)}"/>`);
          }
        }
      }
      x += w + (opt.gap != null ? opt.gap : 2 + r() * 6);
    }
  };
  const conifers = (n, yBase, size, color, snowCap) => {
    for(let i = 0; i < n; i++){
      const x = r() * W, s = size * (.6 + r() * .6), y = yBase + r() * 30;
      out.push(`<path d="M${x.toFixed(1)} ${(y - s * 2.4).toFixed(1)} L${(x - s * .8).toFixed(1)} ${y.toFixed(1)} L${(x + s * .8).toFixed(1)} ${y.toFixed(1)}Z" fill="${color}"/>`);
      if(snowCap) out.push(`<path d="M${x.toFixed(1)} ${(y - s * 2.4).toFixed(1)} L${(x - s * .3).toFixed(1)} ${(y - s * 1.5).toFixed(1)} L${(x + s * .3).toFixed(1)} ${(y - s * 1.5).toFixed(1)}Z" fill="${sh('#f2f6fa')}"/>`);
    }
  };
  const canopy = (n, yBase, size, colors) => {
    for(let i = 0; i < n; i++){
      const x = r() * (W + 40) - 20, s = size * (.6 + r() * .7), y = yBase + r() * 40;
      out.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${s.toFixed(1)}" fill="${colors[i % colors.length]}"/>`);
    }
  };
  const ground = (y, c) => out.push(`<rect x="0" y="${y}" width="${W}" height="${H - y}" fill="${c}"/>`);
  const G = snowy ? '#e6edf3' : null;

  switch(ROOM_VIEW[id] || 'plains'){
    case 'city':
      mountains(215, 70, sh('#7d93ad', .8), 7);
      buildings(30, 352, 40, 150, sh('#56677f'), { cap:true });
      buildings(24, 352, 20, 70, sh('#3e4b5f'), { w:28, gap:0 });
      break;
    case 'tower':
      buildings(18, 352, 120, 260, sh('#6d7f97', .85), { w:20, wv:14, cap:true });
      buildings(22, 352, 60, 140, sh('#465670'), { w:26, gap:1 });
      canopy(14, 345, 16, [sh('#3f6b55'), sh('#355d49')]);
      break;
    case 'hillcity':
      hills(220, 22, sh(G || '#86a68a', .85));
      buildings(22, 300, 25, 80, sh('#6d7b8e'), { w:24 });
      canopy(26, 305, 20, [sh(G ? '#9fb0a3' : '#4f7a59'), sh(G ? '#b8c4bb' : '#5d8a63')]);
      ground(320, sh(G || '#557a5c'));
      break;
    case 'forest':
      hills(210, 26, sh('#4c7f5a', .8));
      canopy(40, 245, 26, [sh('#2f6b43'), sh('#3a7d4f'), sh('#285c3a')]);
      canopy(30, 300, 32, [sh('#245535'), sh('#2f6a42'), sh('#1d4a2d')]);
      break;
    case 'plains':
      mountains(200, 40, sh('#8ea2b6', .75), 6);
      ground(250, sh(G || '#93a86f'));
      out.push(`<path d="M-10 330 C120 300 200 285 260 268 S420 248 520 255 L520 268 C430 262 330 275 270 284 S120 320 -10 350Z" fill="${sh('#7fa9c8')}"/>`);
      canopy(10, 255, 10, [sh(G ? '#a9b6b0' : '#5f7d4c')]);
      break;
    case 'taiga':
      mountains(215, 35, sh('#a5b3c2', .7), 5);
      ground(258, sh(G || '#c9d4dd'));
      conifers(26, 250, 12, sh('#2e4a3d'), snowy);
      conifers(16, 290, 20, sh('#22392f'), snowy);
      break;
    case 'coast':
      water(250, sh('#5c8fb8'));
      hills(250, 30, sh('#b8a77c', .9));
      buildings(14, 300, 18, 46, sh('#e6ddcf'), { w:20, wv:10, win:'#ffe7c2' });
      ground(298, sh('#9c8f66'));
      canopy(10, 300, 10, [sh('#6c7d4a')]);
      break;
    case 'goldcoast':
      water(262, sh('#4f86b3'));
      buildings(20, 300, 50, 150, sh('#c9b27a'), { w:22, cap:true, win:'#fff1c9' });
      buildings(18, 300, 20, 70, sh('#a88f56'), { w:28, gap:1, win:'#fff1c9' });
      ground(298, sh('#b9a77e'));
      break;
    case 'desert':
      mountains(225, 40, sh('#c99c6b', .85), 4);
      hills(265, 14, sh('#e1bd88'));
      hills(305, 18, sh('#d4a873'));
      out.push(`<ellipse cx="380" cy="320" rx="46" ry="8" fill="${sh('#6d9fa8')}"/>`);
      canopy(5, 312, 9, [sh('#5f7d43')]);
      break;
    case 'dome':
      hills(240, 20, sh('#5c9b74', .85));
      canopy(30, 280, 22, [sh('#3f8a5e'), sh('#4c9a6a'), sh('#2f7550')]);
      water(318, sh('#5aa3a0'));
      // 環境ドームの骨組み
      for(let i = 0; i < 6; i++){
        const x = 40 + i * 85;
        out.push(`<path d="M${x} 0 Q${x + 20} 150 ${x - 10} 360" fill="none" stroke="${tdMix('#dfe9ee', '#ffffff', L)}" stroke-width="1.4" opacity="${.25 + .2 * L}"/>`);
      }
      out.push(`<path d="M-10 60 Q250 10 510 60" fill="none" stroke="#e8f1f4" stroke-width="1.4" opacity="${.25 + .2 * L}"/>`);
      out.push(`<path d="M-10 140 Q250 95 510 140" fill="none" stroke="#e8f1f4" stroke-width="1.2" opacity="${.18 + .15 * L}"/>`);
      break;
    case 'lake':
      mountains(195, 75, sh(G ? '#d7dee6' : '#7b8fa6', .75), 6);
      water(262, sh('#6a9dc4'));
      ground(300, sh(G || '#8aa36a'));
      conifers(10, 290, 12, sh('#355a40'), snowy);
      break;
    case 'ice':
      mountains(200, 60, sh('#dce6ef', .9), 5);
      water(270, sh('#30566f'));
      out.push(`<path d="M0 ${H} L0 230 L90 220 L150 270 L120 ${H}Z" fill="${sh('#eef3f8')}"/>`);
      out.push(`<path d="M${W} ${H} L${W} 215 L410 228 L360 275 L380 ${H}Z" fill="${sh('#e4ecf3')}"/>`);
      for(let i = 0; i < 6; i++) out.push(`<rect x="${(160 + r() * 180).toFixed(0)}" y="${(285 + r() * 50).toFixed(0)}" width="${(10 + r() * 22).toFixed(0)}" height="4" rx="2" fill="${sh('#f4f8fb')}"/>`);
      break;
    case 'sea':
      water(240, sh('#2f8fb7'));
      out.push(`<path d="M300 242 Q340 200 390 242Z" fill="${sh('#4e7b53')}"/>`);
      out.push(`<path d="M40 244 Q70 225 110 244Z" fill="${sh('#5a8a5a')}"/>`);
      out.push(`<path d="M0 ${H} L0 310 Q120 296 220 316 L240 ${H}Z" fill="${sh('#d8c99c')}"/>`);
      canopy(4, 305, 9, [sh('#3e6e44')]);
      break;
    case 'indoor': {
      // 閉鎖型施設の内部：天井のパネル、内部の高層棟、中央のセルトタワー、人工緑地
      const ceil = tdMix('#1d2a40', '#dfe9f2', L);
      out.push(`<rect x="0" y="-40" width="${W}" height="${H + 40}" fill="${tdMix('#24344e', '#cddceb', L)}"/>`);
      out.push(`<rect x="0" y="-40" width="${W}" height="90" fill="${ceil}"/>`);
      for(let x = 0; x <= W; x += 50) out.push(`<line x1="${x}" y1="-40" x2="${x}" y2="50" stroke="${tdMix(ceil, '#000', .12)}" stroke-width="1"/>`);
      for(let x = 25; x < W; x += 100) out.push(`<rect x="${x - 18}" y="40" width="36" height="5" rx="2" fill="#eaf6ff" opacity=".9"/>`);
      out.push(`<rect x="${W / 2 - 16}" y="50" width="32" height="${H}" fill="${sh('#8fa3bb')}"/><rect x="${W / 2 - 4}" y="50" width="8" height="${H}" fill="#4FDAE0" opacity=".5"/>`);
      buildings(16, 352, 90, 220, sh('#7f93ab', .9), { w:24, wv:16 });
      buildings(18, 352, 40, 110, sh('#5b6f88'), { w:30, gap:2 });
      out.push(`<rect x="0" y="296" width="${W}" height="4" fill="#4FDAE0" opacity=".35"/>`);
      canopy(16, 340, 14, [sh('#3f7a5e'), sh('#4f8a6a')]);
      break;
    }
    case 'sky': {
      // 雲海
      for(let i = 0; i < 20; i++){
        const x = r() * (W + 120) - 60, y = 250 + r() * 70, rx = 50 + r() * 70;
        out.push(`<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${rx.toFixed(0)}" ry="${(rx * .32).toFixed(0)}" fill="${tdMix(tdMix('#2b3a66', '#ffffff', L * .9 + .05), ph.bottom, .2)}"/>`);
      }
      out.push(`<rect x="-60" y="320" width="${W + 120}" height="${H - 320}" fill="${tdMix('#2b3a66', '#f4f7fb', L * .9 + .05)}"/>`);
      break;
    }
  }
  return out.join('');
}

/* --------------------------------------------------------------------------
   8b. 窓の景色（全15カ国）
   描き方の決まり：
     ・遠景 → 中景 → 近景を 4〜6 層で重ねる。遠い層ほど空の色（もや）に溶かす
     ・輪郭はなめらかに。でたらめな点や線は散らさない
     ・見せ場（塔・樹・建物）は1つ。空を広く残す
     ・夜は近い建物の窓だけ灯す。光は控えめに
   -------------------------------------------------------------------------- */

/* ---------- 未来の塔（各国の窓の外で共用） ---------- */
// 丸い胴の塔。prof(k) は高さ k（0〜1）での半幅の割合。床の帯は胴の丸みに沿って下へたわむ。
// o: { c:[明,中,暗], glass, win, winOn, n:階の帯の数, ribs, ribC, terr:[[k, 張り出し, 緑か]], cap:'dome'|'spire'|'flat', capC, bow, rl }
function tdFutureTower(v, x, base, w, h, prof, o){
  v._ft = (v._ft || 0) + 1;
  const id = `ft-${v._ft}-${Math.round(x)}`, f = n => n.toFixed(1), rl = o.rl, N = v.N, bow = o.bow == null ? .16 : o.bow;
  const hw = k => w * prof(k), Y = k => base - h * k;
  const [cl, cm, cd] = o.c;
  let g = `<linearGradient id="${id}"><stop offset="0" stop-color="${cm}"/><stop offset=".22" stop-color="${cl}"/><stop offset=".55" stop-color="${cm}"/><stop offset="1" stop-color="${cd}"/></linearGradient>`;
  const Lp = [], Rp = [], S = 24;
  for(let i = 0; i <= S; i++){ const k = i / S; Lp.push(`${f(x - hw(k))} ${f(Y(k))}`); Rp.unshift(`${f(x + hw(k))} ${f(Y(k))}`); }
  g += `<path d="M${Lp.join(' L')} L${Rp.join(' L')}Z" fill="url(#${id})"/>`;
  const arc = (k, e, sh) => { const q = hw(k) * (e || 1), y = Y(k) + (sh || 0); return `M${f(x - q)} ${f(y)} Q${f(x)} ${f(y + q * bow * 2)} ${f(x + q)} ${f(y)}`; };
  // 窓の帯（点線で窓を割る）と、階の境の明るい線
  const n = o.n || 0, th = n ? h / n : 0;
  for(let i = 0; i < n; i++){
    const k = (i + .5) / n; if(k > (o.top || .97)) break;
    const on = N > .15 && rl() < (o.win == null ? .8 : o.win), ww = Math.max(1.2, th * .32);
    g += `<path d="${arc(k, .95)}" stroke="${o.glass}" stroke-width="${f(th * (o.gw || .5))}"${o.arch ? ` stroke-dasharray="${f(ww * 1.1)} ${f(ww * 1.3)}"` : ''} fill="none" opacity=".85"/>`;
    if(on) g += `<path d="${arc(k, .92)}" stroke="${o.winOn || '#ffe2b0'}" stroke-width="${f(th * (o.arch ? o.gw || .5 : .34))}" stroke-dasharray="${o.arch ? `${f(ww * 1.1)} ${f(ww * 1.3)} ${f(ww * 1.1)} ${f(ww * 3.7)}` : `${f(ww * (1 + rl() * 2))} ${f(ww * (.6 + rl()))} ${f(ww)} ${f(ww * (.5 + rl() * 3))}`}" fill="none" opacity="${f(.35 + .6 * N * (.5 + .5 * rl()))}"/>`;
    else if(v.L > .3) g += `<path d="${arc(k, .5)}" stroke="#ffffff" stroke-width="${f(th * .3)}" fill="none" opacity="${(.14 * v.L).toFixed(2)}" transform="translate(${f(-hw(k) * .35)} ${f(-hw(k) * bow * .3)})"/>`;
    g += `<path d="${arc((i + .98) / n, 1.01)}" stroke="${cl}" stroke-width="${f(Math.max(.5, th * .16))}" fill="none" opacity=".8"/>`;
  }
  // 縦の筋
  for(let i = 0; i < (o.ribs || 0); i++){ const q = -.82 + 1.64 * i / ((o.ribs - 1) || 1), pts = []; for(let j = 0; j <= 12; j++){ const k = j / 12 * (o.ribTop || .96); pts.push(`${f(x + hw(k) * q)} ${f(Y(k) + hw(k) * bow * (1 - q * q))}`); } g += `<path d="M${pts.join(' L')}" stroke="${o.ribC || cl}" stroke-width="${f(Math.max(.6, w * .022))}" fill="none" opacity="${o.ribO || .8}"/>`; }
  // 頂
  const tk = hw(1);
  if(o.cap === 'dome') g += `<path d="M${f(x - tk * 1.08)} ${f(Y(1) + 1)} C${f(x - tk * 1.05)} ${f(Y(1) - tk * 1.5)} ${f(x + tk * 1.05)} ${f(Y(1) - tk * 1.5)} ${f(x + tk * 1.08)} ${f(Y(1) + 1)} Q${f(x)} ${f(Y(1) + 1 + tk * bow * 2)} ${f(x - tk * 1.08)} ${f(Y(1) + 1)}Z" fill="${o.capC || cm}"/><path d="M${f(x - tk * .7)} ${f(Y(1) - tk * .3)} Q${f(x - tk * .5)} ${f(Y(1) - tk * .9)} ${f(x - tk * .05)} ${f(Y(1) - tk * 1.02)}" stroke="#ffffff" stroke-width="${f(Math.max(.8, tk * .14))}" fill="none" opacity=".4" stroke-linecap="round"/><path d="M${f(x)} ${f(Y(1) - tk * 1.1)} v${f(-tk * .7)}" stroke="${cd}" stroke-width="1.2"/>`;
  if(o.cap === 'spire') g += `<path d="M${f(x - Math.max(1, tk * .5))} ${f(Y(1) + 1)} L${f(x)} ${f(Y(1) - (o.spire || h * .16))} L${f(x + Math.max(1, tk * .5))} ${f(Y(1) + 1)}Z" fill="${o.capC || cl}"/>`;
  // 張り出しの円い床（下に影、縁に光、上に植栽）
  (o.terr || []).slice().sort((a, b) => a[0] - b[0]).forEach(([k, ext, green]) => {
    const rx = hw(k) + ext, ry = rx * bow, y = Y(k), hh = Math.max(2, ext * .16);
    g += `<path d="M${f(x - hw(k))} ${f(y + hh)} Q${f(x)} ${f(y + hh + ry * 2.4)} ${f(x + hw(k))} ${f(y + hh)} V${f(y + hh + ext * .5)} Q${f(x)} ${f(y + hh + ext * .5 + hw(k) * bow * 2)} ${f(x - hw(k))} ${f(y + hh + ext * .5)}Z" fill="#000" opacity=".18"/>`;
    g += `<path d="M${f(x - rx)} ${f(y)} A${f(rx)} ${f(ry)} 0 0 0 ${f(x + rx)} ${f(y)} L${f(x + rx * .93)} ${f(y + hh)} A${f(rx * .93)} ${f(ry)} 0 0 1 ${f(x - rx * .93)} ${f(y + hh)}Z" fill="${o.discD || cd}"/>`;
    g += `<path d="M${f(x - rx * .97)} ${f(y + hh * .55)} A${f(rx * .97)} ${f(ry)} 0 0 0 ${f(x + rx * .97)} ${f(y + hh * .55)}" stroke="${o.rim || o.winOn || '#ffe2b0'}" stroke-width="${f(Math.max(.7, hh * .22))}" fill="none" opacity="${(.35 + .6 * N).toFixed(2)}"/>`;
    // 上の面は手前半分だけ（奥は胴に隠れる）
    g += `<path d="M${f(x - rx)} ${f(y)} A${f(rx)} ${f(ry)} 0 0 0 ${f(x + rx)} ${f(y)} L${f(x + hw(k))} ${f(y)} Q${f(x)} ${f(y + hw(k) * bow * 2)} ${f(x - hw(k))} ${f(y)}Z" fill="${o.disc || cl}"/><path d="M${f(x - rx)} ${f(y)} A${f(rx)} ${f(ry)} 0 0 1 ${f(x - hw(k))} ${f(y - ry * Math.sqrt(Math.max(0, 1 - Math.pow(hw(k) / rx, 2))))} L${f(x - hw(k))} ${f(y)}Z M${f(x + rx)} ${f(y)} A${f(rx)} ${f(ry)} 0 0 0 ${f(x + hw(k))} ${f(y - ry * Math.sqrt(Math.max(0, 1 - Math.pow(hw(k) / rx, 2))))} L${f(x + hw(k))} ${f(y)}Z" fill="${o.disc || cl}"/>`;
    if(green) for(let a = .04; a < 1; a += Math.min(.12, 3.4 / rx)){ const th2 = Math.PI * a, px = x - Math.cos(th2) * rx * .9, py = y + Math.sin(th2) * ry * .82, s = ext * (.09 + rl() * .1); g += `<circle cx="${f(px)}" cy="${f(py - s * .6)}" r="${f(s)}" fill="${rl() < .5 ? green : tdMix(green, '#ffffff', .16)}"/>`; }
  });
  return g;
}

function tdLS(W, H, L, ph, seed){
  const r = tdRand('ls:' + seed);
  const N = 1 - L;
  const hz = tdMix(ph.bottom, ph.top, .18);                         // もやの色
  const night = c => tdMix('#0a1022', c, .22 + .78 * L);           // 夜は暗く
  const depth = (c, t) => tdMix(hz, night(c), .04 + .96 * Math.pow(Math.max(0, t), 1.7));  // t: 0=遠い 1=近い（遠いほど強く空に溶ける）
  const defs = [];
  let gid = 0;
  const grad = (c1, c2, horiz) => { const id = `ls-${seed}-${gid++}`; defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="${horiz ? 1 : 0}" y2="${horiz ? 0 : 1}"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`); return `url(#${id})`; };
  const rgrad = (c, op) => { const id = `lr-${seed}-${gid++}`; defs.push(`<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${op}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`); return `url(#${id})`; };
  // なめらかな線（Catmull-Rom → ベジェ）
  const smooth = pts => {
    let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for(let i = 0; i < pts.length - 1; i++){
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d;
  };
  // 山・丘の稜線
  const ridge = (base, amp, n, color, t, opt) => {
    opt = opt || {};
    const ph0 = r() * 10, pts = [];
    for(let i = 0; i <= n; i++){
      const x = -30 + (W + 60) * i / n;
      const v = .55 * Math.sin(i * 1.7 + ph0) + .3 * Math.sin(i * 3.1 + ph0 * 2) + .15 * (r() * 2 - 1);
      pts.push([x, base - amp * (.5 + .5 * v) * (opt.peak ? Math.pow(Math.sin(Math.PI * i / n), .3) : 1)]);
    }
    const top = depth(color, t), bot = depth(tdMix(color, '#000', .18), t);
    return `<path d="${smooth(pts)} L${W + 30} ${H + 10} L-30 ${H + 10}Z" fill="${grad(tdMix(top, '#ffffff', opt.snow ? .5 : 0), bot)}"/>`;
  };
  // もやの帯
  const mist = (y, h, op) => `<rect x="-40" y="${y.toFixed(0)}" width="${W + 80}" height="${h.toFixed(0)}" fill="url(#rm-hz)" opacity="${op}"/>`;
  // 建物（窓は近い層だけ）
  const building = (x, base, w, h, color, t, opt) => {
    opt = opt || {};
    const c = depth(color, t), cd = depth(tdMix(color, '#000', .22), t);
    let s = `<rect x="${x.toFixed(1)}" y="${(base - h).toFixed(1)}" width="${w.toFixed(1)}" height="${(h + 2).toFixed(1)}" fill="${grad(c, cd)}"${opt.rx ? ` rx="${opt.rx}"` : ''}/>`;
    s += `<rect x="${x.toFixed(1)}" y="${(base - h).toFixed(1)}" width="${(w * .18).toFixed(1)}" height="${(h + 2).toFixed(1)}" fill="#ffffff" opacity="${(.08 * L * t).toFixed(3)}"/>`;
    if(opt.roof === 'gable') s += `<path d="M${(x - 2).toFixed(1)} ${(base - h).toFixed(1)} L${(x + w / 2).toFixed(1)} ${(base - h - w * .45).toFixed(1)} L${(x + w + 2).toFixed(1)} ${(base - h).toFixed(1)}Z" fill="${depth(opt.roofColor || '#6a4a3a', t)}"/>`;
    if(opt.roof === 'dome') s += `<path d="M${x.toFixed(1)} ${(base - h).toFixed(1)} A${(w / 2).toFixed(1)} ${(w * .42).toFixed(1)} 0 0 1 ${(x + w).toFixed(1)} ${(base - h).toFixed(1)}Z" fill="${depth(opt.roofColor || '#8aa0b0', t)}"/>`;
    if(opt.spire) s += `<rect x="${(x + w / 2 - .8).toFixed(1)}" y="${(base - h - opt.spire).toFixed(1)}" width="1.6" height="${opt.spire}" fill="${c}"/>`;
    if(opt.win && t > .35){
      const cols = Math.max(1, Math.floor((w - 4) / 6)), rows = Math.max(1, Math.floor((h - 8) / 9));
      const lit = N > .15;
      for(let i = 0; i < rows; i++) for(let k = 0; k < cols; k++){
        if(r() > (lit ? opt.win : .18)) continue;
        s += `<rect x="${(x + 3 + k * 6).toFixed(1)}" y="${(base - h + 6 + i * 9).toFixed(1)}" width="2.6" height="4" fill="${lit ? (opt.winColor || '#ffd9a0') : tdMix(c, '#ffffff', .2)}" opacity="${lit ? (.55 + .45 * N).toFixed(2) : '.35'}"/>`;
      }
    }
    return s;
  };
  // 光のにじみ（夜の街あかり・塔の光）
  const glow = (cx, cy, rx, ry, c, op) => `<ellipse cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" rx="${rx.toFixed(0)}" ry="${ry.toFixed(0)}" fill="${rgrad(c, op)}"/>`;
  // 針葉樹・広葉樹の並び（規則的なリズム）
  const conifers = (base, size, color, t, gap) => {
    let s = '';
    for(let x = -10; x < W + 20; x += gap * (.8 + r() * .4)){
      const sz = size * (.75 + r() * .5), c = depth(color, t);
      s += `<path d="M${x.toFixed(1)} ${(base - sz * 2.6).toFixed(1)} L${(x - sz * .7).toFixed(1)} ${(base - sz * 1.1).toFixed(1)} L${(x - sz * .4).toFixed(1)} ${(base - sz * 1.1).toFixed(1)} L${(x - sz).toFixed(1)} ${(base + 2).toFixed(1)} L${(x + sz).toFixed(1)} ${(base + 2).toFixed(1)} L${(x + sz * .4).toFixed(1)} ${(base - sz * 1.1).toFixed(1)} L${(x + sz * .7).toFixed(1)} ${(base - sz * 1.1).toFixed(1)}Z" fill="${c}"/>`;
    }
    return s + `<rect x="-20" y="${base}" width="${W + 40}" height="${H - base + 10}" fill="${depth(color, t)}"/>`;
  };
  const canopy = (base, size, color, t, gap) => {
    let s = '';
    for(let x = -20; x < W + 30; x += gap * (.7 + r() * .5)) s += `<circle cx="${x.toFixed(1)}" cy="${(base - size * (.4 + r() * .5)).toFixed(1)}" r="${(size * (.8 + r() * .5)).toFixed(1)}" fill="${depth(color, t)}"/>`;
    return s + `<rect x="-20" y="${(base - size * .3).toFixed(0)}" width="${W + 40}" height="${H}" fill="${depth(color, t)}"/>`;
  };
  // ふわっとした雲（数個だけ）
  const cloud = (x, y, s, op) => {
    const c = tdMix(tdMix('#3a4468', '#ffffff', L * .92 + .05), ph.bottom, .15), cs = tdMix(c, ph.top, .25);
    let p = `<g opacity="${op}">`;
    p += `<ellipse cx="${x}" cy="${y + s * .18}" rx="${s * 1.5}" ry="${s * .32}" fill="${cs}"/>`;
    [[0, 0, .62], [-.6, .12, .45], [.62, .1, .5], [-.25, -.22, .5], [.3, -.2, .42]].forEach(([dx, dy, k]) => { p += `<circle cx="${(x + dx * s).toFixed(0)}" cy="${(y + dy * s).toFixed(0)}" r="${(s * k).toFixed(0)}" fill="${c}"/>`; });
    return p + `</g>`;
  };
  // 建物の列の下を、画面の下まで街並みで埋める（街が浮いて見えないように）
  const ground = (base, color, t) => {
    if(base >= H + 10) return '';   // 窓の外（下端より下）の地面は描かない
    let g = `<rect x="-30" y="${(base - .5).toFixed(1)}" width="${W + 60}" height="${(H - base + 14).toFixed(1)}" fill="${grad(depth(tdMix(color, '#000', .28), t), depth(tdMix(color, '#000', .4), Math.min(1, t + .1)))}"/>`;
    // 低い屋根の連なりで、ただの帯に見えないようにする
    for(let x = -20; x < W + 20;){ const w = 10 + r() * 18, h = 3 + r() * 7; g += `<rect x="${x.toFixed(1)}" y="${(base + 2 + r() * 6).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${depth(tdMix(color, '#000', .18), t)}" opacity=".7"/>`; x += w + 4 + r() * 10; }
    if(N > .2 && t > .3) for(let i = 0; i < 10; i++) g += `<rect x="${(r() * W).toFixed(1)}" y="${(base + 6 + r() * Math.min(40, H - base - 8)).toFixed(1)}" width="2.4" height="2.4" fill="#ffd9a0" opacity="${(N * .6).toFixed(2)}"/>`;
    return g;
  };
  // 鳥の群れ（昼だけ）
  const birds = (y, n, size, t) => {
    if(L < .3) return '';
    const col = depth('#2a2f3a', t || .6);
    let s = `<g class="rm-fly" style="animation-duration:${(50 + r() * 30).toFixed(0)}s;animation-delay:-${(r() * 50).toFixed(0)}s"><g transform="translate(0 ${y.toFixed(0)})">`;
    for(let i = 0; i < n; i++){
      const bx = (r() - .5) * 60 - i * 6, by = (r() - .5) * 26, sz = size * (.7 + r() * .5);
      s += `<path class="rm-flap" style="animation-delay:-${r().toFixed(2)}s" d="M${bx.toFixed(1)} ${by.toFixed(1)} q${sz} ${-sz} ${sz * 2} 0 q${sz} ${-sz} ${sz * 2} 0" stroke="${col}" stroke-width="${(1 + size * .15).toFixed(1)}" fill="none" stroke-linecap="round"/>`;
    }
    return s + `</g></g>`;
  };
  // 飛行機（昼は飛行機雲、夜は点滅灯）
  const plane = (y, sc, dir, dur) => {
    const col = depth('#e8ecf2', .5), cls = dir > 0 ? 'rm-fly' : 'rm-fly-rev';
    let p = `<g class="${cls}" style="animation-duration:${dur || 70}s;animation-delay:-${(r() * (dur || 70)).toFixed(0)}s"><g transform="translate(0 ${y.toFixed(0)}) scale(${dir * sc} ${sc})">`;
    if(L > .3) p += `<line x1="-160" y1="0" x2="-14" y2="0" stroke="#ffffff" stroke-width="2" opacity="${(.45 * L).toFixed(2)}" stroke-linecap="round"/>`;
    p += `<path d="M-14 0 Q-14 -3 -6 -3 L14 -2 Q20 0 14 2 L-6 3 Q-14 3 -14 0Z" fill="${col}"/><path d="M0 -2 L-6 -12 L-1 -12 L6 -2Z M0 2 L-6 10 L-1 10 L6 2Z M-12 -2 L-16 -8 L-13 -8 L-9 -2Z" fill="${col}"/>`;
    if(N > .2) p += `<circle cx="-6" cy="-12" r="1.6" fill="#ff5a5a" class="rm-blink"/><circle cx="16" cy="0" r="1.4" fill="#ffffff" class="rm-blink" style="animation-delay:-.6s"/>`;
    return p + `</g></g>`;
  };
  // 道路と、行き交う車（夜はライト）
  const road = (y, h, t, n) => {
    let s = `<rect x="-20" y="${y.toFixed(1)}" width="${W + 40}" height="${h}" fill="${depth('#3a3e48', t)}"/><rect x="-20" y="${(y + h / 2 - .4).toFixed(1)}" width="${W + 40}" height=".8" fill="${depth('#e8e0c8', t)}" opacity=".5" stroke-dasharray="6 6"/>`;
    for(let i = 0; i < (n || 6); i++){
      const dir = i % 2 ? -1 : 1, ly = y + (dir > 0 ? h * .2 : h * .58), cw = h * 1.1, ch = h * .26;
      const col = ['#e3462e', '#2e7de3', '#f2f2f2', '#e3c22e', '#3a3a40'][Math.floor(r() * 5)];
      s += `<g class="${dir > 0 ? 'rm-fly' : 'rm-fly-rev'}" style="animation-duration:${(16 + r() * 14).toFixed(0)}s;animation-delay:-${(r() * 30).toFixed(0)}s"><rect x="0" y="${ly.toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" rx="${(ch / 2).toFixed(1)}" fill="${depth(col, t)}"/>`;
      if(N > .2) s += `<circle cx="${dir > 0 ? cw : 0}" cy="${(ly + ch / 2).toFixed(1)}" r="${(ch * .45).toFixed(1)}" fill="#fff4d0"/><circle cx="${dir > 0 ? 0 : cw}" cy="${(ly + ch / 2).toFixed(1)}" r="${(ch * .35).toFixed(1)}" fill="#ff4a4a"/>`;
      s += `</g>`;
    }
    return s;
  };
  // もりもりした森（大小の丸い樹冠を不規則に重ねる。上側に光）
  const forest = (base, size, color, t, density) => {
    let s = '';
    const c = depth(color, t), cl = depth(tdMix(color, '#ffffff', .18), t), cd = depth(tdMix(color, '#000', .25), t);
    s += `<rect x="-20" y="${(base - size * .4).toFixed(0)}" width="${W + 40}" height="${(H - base + size).toFixed(0)}" fill="${cd}"/>`;
    for(let x = -30; x < W + 30;){
      const rr = size * (.55 + r() * .9), y = base - size * (.2 + r() * .9);
      s += `<circle cx="${x.toFixed(1)}" cy="${(y + rr * .25).toFixed(1)}" r="${rr.toFixed(1)}" fill="${cd}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(rr * .92).toFixed(1)}" fill="${c}"/><circle cx="${(x - rr * .3).toFixed(1)}" cy="${(y - rr * .35).toFixed(1)}" r="${(rr * .45).toFixed(1)}" fill="${cl}" opacity="${(.5 + .4 * L).toFixed(2)}"/>`;
      x += rr * (density || .9) * (.6 + r() * .6);
    }
    return s;
  };
  // 街の段：y0（奥）から y1（手前）まで n 段。手前の段ほど建物が大きく、近い色になる
  const cityRows = (y0, y1, n, colors, t0, t1, opt) => {
    const rows = [];
    const baseAt = i => y0 + (y1 - y0) * Math.pow(i / (n - 1), 1.35);
    for(let i = 0; i < n; i++){
      const k = i / (n - 1), base = baseAt(i), t = t0 + (t1 - t0) * k, sc = .4 + 1.7 * k;
      let s = '';
      for(let x = -20 - r() * 20; x < W + 20;){
        const w = opt.w * sc * (.7 + r() * .6), h = opt.h * sc * (.5 + r() * .9);
        if(opt.skip && opt.skip(x + w / 2, k)){ x += w + opt.gap * sc; continue; }
        const roof = opt.roof ? opt.roof(r) : null;
        s += building(x, base, w, h, colors[Math.floor(r() * colors.length)], t, { win: opt.win, winColor: opt.winColor, rx: opt.rx ? opt.rx * sc : 0, roof, roofColor: opt.roofColors ? opt.roofColors[Math.floor(r() * opt.roofColors.length)] : null });
        x += w + opt.gap * sc;
      }
      s += ground(base, colors[0], t);
      rows.push(s);
    }
    rows.baseAt = baseAt;
    return rows;
  };
  const out = [];
  return { r, N, hz, night, depth, ground, cityRows, birds, plane, road, forest, grad, rgrad, smooth, ridge, mist, building, glow, conifers, canopy, cloud, out,
    done: () => `<defs>${defs.join('')}</defs>` + out.join('') };
}

const TD_VIEWS = {};

/* ニポラン：高層階から見る首都・東京。細い格子の塔が見せ場 */
/* セルトシティ：閉鎖型施設の中の街。天井を抜けて伸びるセルトタワー */
/* sertcity：下の「8c」にある */

/* ヒューバート：白い研究都市ハーネンス中央都市。中央の研究塔と光の紋章 */
/* ラリアフルス：リフランの郊外から。霧の丘の向こうの丘に月脈樹、根元にリフランの灯。夜は大きな月 */
// ラリアフルス（首都リフランを見下ろす丘の上の家から、谷の向こうの月脈樹を望む）
// 目の高さ140m（丘の上）。手前から奥へ、霧をはさんで森の尾根が重なる（空気遠近：遠いほど青く明るく、輪郭が空に溶ける）。
// 谷の底に首都リフランの灯り。夜は明かりを抑えて過ごすので灯は控えめ、森にはヒカリタケの青い微光。
// 月脈樹：高さ約900m。月光を受けると樹全体が淡い銀色に光る（月が出ている夜ほど明るい）
const TD_PLANTS = {
  conifer1:[226, 360], conifer2:[165, 360], conifer3:[164, 360], conifer4:[226, 360],
  broad1:[216, 360], broad2:[320, 360], broad3:[265, 360], broad4:[206, 360], broad5:[258, 335],
  vine1:[85, 220], vine2:[58, 220], vine3:[41, 220], leafplant:[531, 420]
};
// 素材（ユーザーさん作の植物。assets/images/room/plants/）を、根元の位置（x, y）と高さ h で置く
function tdPlant(name, x, y, h, attrs){
  const [w0, h0] = TD_PLANTS[name], w = w0 * h / h0;
  return `<image href="assets/images/room/plants/${name}.webp" x="${(x - w / 2).toFixed(1)}" y="${(y - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" preserveAspectRatio="none"${attrs ? ' ' + attrs : ''}/>`;
}
/* larliafrus：下の「8c」にある */

/* ユーレツェア：首都ミレタッツァ。石と金属の街並み、中央に時計塔ツェンタル・ネヘタ */
/* ガルヒューラ：煤煙に覆われた首都ガロラン。赤い空、黒い塔、雪 */
/* garhyura：下の「8c」にある */

/* マイモック：ホテルの窓から見下ろすマルネアの通り。ピンクのネオンと霧 */
/* ---------- 実寸の街並み ---------- */
// 単位はメートル。目の高さ eye から、まっすぐ奥（Z）を見るカメラ。X=左右、Y=高さ。
// 階の高さ・窓の間隔・人・車をすべて実寸で置くので、大きさの関係がくずれない。
// 壁は厚みを持つ：窓は壁の中へくぼみ（奥の枠と下の台が見える）、軒・柱・バルコニーは手前へ張り出す
function tdCam(vx, vy, F, eye){
  const f = n => n.toFixed(1), c = { vx, vy, F, eye };
  const P = c.P = (X, Y, Z) => [vx + F * X / Z, vy + F * (eye - Y) / Z];
  const S = c.S = (pts, fill, ex) => `<path d="M${pts.map(p => f(p[0]) + ' ' + f(p[1])).join('L')}Z" fill="${fill}"${ex || ''}/>`;
  c.k = Z => F / Z;                                                                        // 1m が何pxか
  // 通りに沿った壁（X一定）と、こちらを向いた壁（Z一定）、水平な面（Y一定）
  c.wall = (X, y0, y1, a, b, fill, ex) => S([P(X, y0, a), P(X, y0, b), P(X, y1, b), P(X, y1, a)], fill, ex);
  c.face = (X0, X1, y0, y1, Z, fill, ex) => S([P(X0, y0, Z), P(X1, y0, Z), P(X1, y1, Z), P(X0, y1, Z)], fill, ex);
  c.flat = (X0, X1, Y, a, b, fill, ex) => S([P(X0, Y, a), P(X1, Y, a), P(X1, Y, b), P(X0, Y, b)], fill, ex);
  // 直方体（見える面だけ）。cs：[正面, 側面, 上, 下]
  c.box = (X0, X1, y0, y1, a, b, cs) => { let g = ''; if(y1 < eye) g += c.flat(X0, X1, y1, a, b, cs[2]); if(y0 > eye) g += c.flat(X0, X1, y0, a, b, cs[3] || cs[1]); if(X0 > 0) g += c.wall(X0, y0, y1, a, b, cs[1]); if(X1 < 0) g += c.wall(X1, y0, y1, a, b, cs[1]); return g + c.face(X0, X1, y0, y1, a, cs[0]); };
  // 壁から d だけ張り出した部材（s：-1=左 1=右、X：壁までの距離）
  c.rel = (s, X, d, y0, y1, a, b, cs) => s < 0 ? c.box(-X, -X + d, y0, y1, a, b, cs) : c.box(X - d, X, y0, y1, a, b, cs);
  // くぼんだ窓。r：壁の厚み、o.arch：上のアーチの高さ、o.point：とがりアーチ
  c.win = (s, X, y0, y1, a, b, r, o) => {
    const xN = X * F / a, xO = X * F / b, xF = Math.max(xN, xO) === xN ? Math.min(xN, (X + r) * F / b) : xO, ah = o.arch || 0, ys = y1 - ah;
    const px = d => vx + s * d, sy = (d, Y, Xe) => vy + (eye - Y) * d / Xe;
    const shape = (d0, d1, X0b, X1t) => { const A = [px(d0), sy(d0, ys, X1t)], B = [px(d1), sy(d1, ys, X1t)]; let q = `M${f(px(d0))} ${f(sy(d0, y0, X0b))}L${f(A[0])} ${f(A[1])}`; if(ah){ const ta = sy(d0, ys + ah * 1.32, X1t), tb = sy(d1, ys + ah * 1.32, X1t); if(o.point){ const dm = 2 / (1 / d0 + 1 / d1), T = [px(dm), sy(dm, y1 + ah * .25, X1t)]; q += `Q${f(A[0])} ${f(sy(d0, ys + ah * .7, X1t))} ${f(T[0])} ${f(T[1])}Q${f(B[0])} ${f(sy(d1, ys + ah * .7, X1t))} ${f(B[0])} ${f(B[1])}`; } else q += `C${f(A[0])} ${f(ta)} ${f(B[0])} ${f(tb)} ${f(B[0])} ${f(B[1])}`; } else q += `L${f(B[0])} ${f(B[1])}`; return q + `L${f(px(d1))} ${f(sy(d1, y0, X0b))}Z`; };
    let g = `<path d="${shape(xN, xO, X, X)}" fill="${o.jamb}"/>`;
    if(y0 < eye) g += S([[px(xN), sy(xN, y0, X)], [px(xO), sy(xO, y0, X)], [px(xF), sy(xF, y0, X + r)], [px(xN), sy(xN, y0, X + r)]], o.sill || o.jamb);
    g += `<path d="${shape(xN, xF, y0 < eye ? X + r : X, y1 > eye ? X + r : X)}" fill="${o.glass}"/>`;
    if(o.mull && (xN - xF) > 5){ const dm = 2 / (1 / xN + 1 / xF); g += `<path d="M${f(px(dm))} ${f(sy(dm, y0, X + r))}L${f(px(dm))} ${f(sy(dm, ys + ah * .8, X + r))}M${f(px(xN))} ${f(sy(xN, y0 + (y1 - y0) * .62, X + r))}L${f(px(xF))} ${f(sy(xF, y0 + (y1 - y0) * .62, X + r))}" stroke="${o.mull}" stroke-width="${f(Math.max(.5, .07 * F / b))}"/>`; }
    return g;
  };
  // 人（1.7m）
  c.man = (X, Y, Z, top, leg, skin, hair, o) => { const k = F / Z, [x, y] = P(X, Y, Z), q = o || {}; return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(.42 * k)}" ry="${f(.12 * k)}" fill="#000" opacity=".22"/><path d="M${f(x - .19 * k)} ${f(y)}L${f(x - .17 * k)} ${f(y - .82 * k)}H${f(x + .17 * k)}L${f(x + .2 * k)} ${f(y)}H${f(x + .05 * k)}L${f(x)} ${f(y - .6 * k)}L${f(x - .05 * k)} ${f(y)}Z" fill="${leg}"/><path d="M${f(x - .23 * k)} ${f(y - .72 * k)}Q${f(x - .27 * k)} ${f(y - 1.42 * k)} ${f(x)} ${f(y - 1.45 * k)}Q${f(x + .27 * k)} ${f(y - 1.42 * k)} ${f(x + .23 * k)} ${f(y - .72 * k)}Z" fill="${top}"/><circle cx="${f(x)}" cy="${f(y - 1.58 * k)}" r="${f(.13 * k)}" fill="${skin}"/><path d="M${f(x - .14 * k)} ${f(y - 1.57 * k)}Q${f(x)} ${f(y - 1.86 * k)} ${f(x + .14 * k)} ${f(y - 1.57 * k)}Z" fill="${hair}"/>${q.x || ''}`; };
  // 車（長さ4.3m・幅1.8m・高さ1.45m）。通りの向きに止まる
  c.car = (X, Z, col, glass, lampOn) => { const d = tdMix(col, '#000000', .35), l = tdMix(col, '#ffffff', .25), a = Z, b = Z + 4.3, x0 = X - .9, x1 = X + .9, k = F / a; let g = c.flat(x0 - .15, x1 + .15, .02, a - .2, b + .2, '#000', ' opacity=".28"') + c.box(x0, x1, .28, .82, a, b, [d, d, l]) ; const A = [P(x0 + .1, .82, a + .5), P(x1 - .1, .82, a + .5), P(x1 - .2, 1.42, a + 1.2), P(x0 + .2, 1.42, a + 1.2)]; const sx = X > 0 ? x0 : x1, si = X > 0 ? .1 : -.1; g += S([P(sx + si, .82, a + .5), P(sx + si, .82, b - .9), P(sx + si * 2, 1.42, b - 1.5), P(sx + si * 2, 1.42, a + 1.2)], glass) + S(A, tdMix(glass, '#ffffff', .12)) + c.flat(x0 + .2, x1 - .2, 1.42, a + 1.2, b - 1.5, l); [x0 + .2, x1 - .5].forEach(w => { g += c.face(w, w + .3, 0, .4, a, '#141216') + c.face(w - .05, w + .32, .55, .7, a, lampOn || tdMix('#c8302a', col, .3)); }); return g; };
  return c;
}

/* マイモック：マルネアのホテルの上の階から。ピンクの霧、崩れた高層、つぎはぎの再利用、点きっぱなしのネオン、奥に霧を吐く製造施設 */
TD_VIEWS.maimok = (W, H, L, ph, wx) => {
  // 6階の部屋から。通りの幅22m、1階あたり3.4m、窓の間隔3.4m
  const v = tdLS(W, H, L, ph, 'maimok'), { r, N, out } = v, f = n => n.toFixed(1), rl = tdRand('mai-l');
  const c = tdCam(W * .47, H * .47, 430, 17), { P } = c, fog = tdMix('#6a2264', '#fba4d4', L), g = .75 + .25 * N, far = 92 + 14 * N;
  const C = (col, z) => tdMix(tdMix(tdMix('#1c0a22', col, .3 + .66 * L), '#ff6fbe', .1 + .05 * L), fog, Math.min(.95, 1 - Math.exp(-Math.max(0, z - 12) / far)));
  out.push(`<rect x="-10" y="-40" width="${W + 20}" height="${H + 60}" fill="${v.grad(tdMix('#1a0a26', '#ee86c2', L), fog)}"/>`);
  const puff = (x, y, s, col, op) => { let q = ''; for(let i = 0; i < 9; i++) q += `<ellipse cx="${f(x + (r() - .5) * s * 2.6)}" cy="${f(y + (r() - .5) * s * .7)}" rx="${f(s * (.5 + r() * .6))}" ry="${f(s * (.26 + r() * .26))}" fill="${col}"/>`; return `<g opacity="${op}" filter="url(#rm-blur8)">${q}</g>`; };
  out.push(v.glow(c.vx + 6, H * .2, 190, 170, fog, .95));   // 煙突のうしろの空にも霧がまわる
  // 通りの突きあたり：霧を吐く製造施設（400m先、煙突は120m）
  { const Z = 330, y = P(0, 0, Z)[1], k = c.k(Z), x0 = c.vx + 8, a = C('#8a6a8a', 74), b = C('#4a2a4e', 66);
    [[-34, 112, 9], [-17, 138, 10], [6, 126, 10], [27, 100, 8]].forEach(([dx, h, w], i) => { const x = x0 + dx * k * 1.05, yt = y - h * k; out.push(puff(x + 8, yt - 16, 22, tdMix('#ff8fd0', '#ffe2f2', L), .8), puff(x + 26, yt - 40, 34, tdMix('#e46ab8', '#ffd4ec', L), .65)); out.push(`<path d="M${f(x - w * k * .5)} ${f(y)}L${f(x - w * k * .34)} ${f(yt)}H${f(x + w * k * .34)}L${f(x + w * k * .5)} ${f(y)}Z" fill="${v.grad(a, b, true)}"/><path d="M${f(x - w * k * .36)} ${f(yt + 5)}h${f(w * k * .72)}M${f(x - w * k * .38)} ${f(yt + 14)}h${f(w * k * .76)}" stroke="#ff5ab4" stroke-width="2" opacity="${(.4 + .4 * N).toFixed(2)}"/>`); if(N > .2) out.push(`<circle cx="${f(x)}" cy="${f(yt)}" r="1.6" fill="#ff4a6a" class="rm-blink"/>`); });
    out.push(`<path d="M${f(x0 - 62)} ${f(y)}V${f(y - 30)}L${f(x0 - 50)} ${f(y - 38)}V${f(y - 30)}L${f(x0 - 38)} ${f(y - 38)}V${f(y - 28)}H${f(x0 + 56)}V${f(y)}Z" fill="${b}"/>`); }
  out.push(v.glow(c.vx, c.vy - 10, 130, 80, '#ff8fd0', .55));
  // 路面（割れ目、消えかけの中央線、濡れて光る所）と歩道
  const X0 = 11;
  out.push(c.flat(-X0, X0, 0, 24, 400, v.grad(fog, C('#7a5478', 40))), c.flat(-X0, -7.6, .15, 24, 300, C('#b08aa8', 60)), c.flat(7.6, X0, .15, 24, 300, C('#b08aa8', 60)));
  for(let z = 30; z < 200; z += 9) out.push(c.flat(-.12, .12, .01, z, z + 4, C('#f4d8e4', z), ' opacity=".7"'));
  for(let i = 0; i < 9; i++){ const z = 40 + r() * 70, p = P((r() * 2 - 1) * 6, 0, z), k = c.k(z), w = (.8 + r() * 1.6) * k; out.push(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(w)}" ry="${f(w * .16)}" fill="#ffb8de" opacity="${(.14 + .14 * N).toFixed(2)}"/>`); }

  // ---- 建物 ----
  const FH = 3.4;
  const bld = (s, X, z0, z1, fl, col, o) => {
    o = o || {}; const hh = fl * FH, n = Math.round((z1 - z0) / 3.4), dz = (z1 - z0) / n, dep = 15, wl = z => C(col, z), sd = z => C(tdMix(col, '#2a1030', .42), z), hi = z => C(tdMix(col, '#ffffff', .3), z); let q = '';
    // 上端：崩れた建物は、階がぎざぎざに欠けて、床の断面と鉄筋が見える
    const tops = []; for(let i = 0; i < n; i++) tops.push(o.broken ? fl - Math.floor(r() * r() * o.broken * 1.99) - (i > n * .55 ? Math.floor(o.broken * .6) : 0) : fl);
    // こちらを向いた側面（奥行きのある箱に見せる）
    const e0 = tops[0] * FH; q += s < 0 ? c.face(-X - dep, -X, 0, e0, z0, sd(z0)) : c.face(X, X + dep, 0, e0, z0, sd(z0));
    for(let i = 0; i < tops[0]; i++) for(let j = 0; j < 3; j++){ const a = X + 1.6 + j * 4.6, on = rl() < .22, y0 = i * FH + 1, gl = on ? ['#ff9fd6', '#ffd8a8'][j % 2] : C('#341838', z0), xa = s < 0 ? -a - 1.7 : a; q += c.face(xa, xa + 1.7, y0, y0 + 1.6, z0, gl, on ? ` opacity="${(.5 + .4 * N).toFixed(2)}"` : ''); }
    // 通りに面した壁
    for(let i = 0; i < n; i++){
      const a = z0 + dz * i, b = a + dz, zc = (a + b) / 2, T = tops[i];
      q += c.wall(s * X, 0, T * FH, a, b + .02, wl(zc));
      for(let j = 0; j < T; j++){
        const y0 = j * FH, bare = (o.bare && j >= fl - o.bare) || (o.broken && j === T - 1 && T < fl), z2 = a + dz * .24, z3 = a + dz * .78;
        if(c.P(X, 0, a)[0] - c.vx > W * 1.4) continue;
        if(bare){ q += c.win(s, X, y0 + .3, y0 + FH - .1, a + .15, b - .15, 2.2, { jamb:C('#a8909c', zc), sill:C('#c8b0bc', zc), glass:C('#241028', zc) }); continue; }
        if(j === 0){ // 1階：店の跡。シャッターか、割れた入口
          const on = rl() < .4; q += c.win(s, X, .1, 2.8, a + .3, b - .3, .5, { jamb:sd(zc), sill:sd(zc), glass:on ? tdMix('#ff7ac4', C('#ff7ac4', zc), .4) : C(i % 2 ? '#8a7080' : '#2a1430', zc) }); continue; }
        const lit = rl() < (o.lit || .3) * (.4 + .9 * N), gl = lit ? tdMix(['#ff8fd0', '#ffc4e6', '#ff5ab4', '#ffdca8', '#c88aff'][Math.floor(rl() * 5)], C('#ff9fd6', zc), .35 - .2 * N) : C('#3a1c40', zc);
        q += c.win(s, X, y0 + .95, y0 + 2.6, z2, z3, .32, { jamb:hi(zc), sill:C('#e0c0d0', zc), glass:gl });
        const u = r(); if(u < .12) { const A = P(s * X, y0 + 1, z2), B = P(s * X, y0 + 2.5, z3), D = P(s * X, y0 + 2.5, z2), E = P(s * X, y0 + 1, z3); q += `<path d="M${f(A[0])} ${f(A[1])}L${f(B[0])} ${f(B[1])}M${f(D[0])} ${f(D[1])}L${f(E[0])} ${f(E[1])}" stroke="${C('#b08a6a', zc)}" stroke-width="${f(.3 * c.k(zc))}"/>`; }
        else if(u < .3 && !lit) q += c.wall(s * (X + .05), y0 + .95, y0 + 2.6, z2 + .15, z2 + (z3 - z2) * .45, C(['#d86a94', '#a87ab4', '#e8b0c4'][j % 3], zc));
        else if(u < .5) q += c.rel(s, X, .55, y0 + .15, y0 + .75, z2 + .3, z2 + 1.2, [C('#c0b0bc', zc), C('#d8c8d4', zc), C('#eadce4', zc), C('#6a5468', zc)]);      // 室外機
        if(o.balc && (i + j) % 3 !== 1){ const bc = ['#c88a9a', '#a894b8', '#d0a088'][(i * 2 + j) % 3]; q += c.rel(s, X, 1.1, y0 - .12, y0 + .05, a + .2, b - .2, [C('#8a6a80', zc), C('#d8b8c8', zc), C('#c8a8b8', zc), C('#4a2c48', zc)]) + c.rel(s, X, 1.1, y0 + .05, y0 + .95, a + .2, a + .28, [C(tdMix(bc, '#2a1030', .35), zc), C(bc, zc), C(bc, zc)]) + c.wall(s * (X - 1.1), y0 + .05, y0 + .95, a + .2, b - .2, C(bc, zc)); }
      }
    }
    // 階の境の帯と、霧がしみた汚れ
    for(let j = 1; j < fl; j++){ let i = 0; while(i < n){ if(tops[i] <= j){ i++; continue; } let e = i; while(e < n && tops[e] > j) e++; const a = z0 + dz * i, b = z0 + dz * e; if(!o.balc) q += c.wall(s * X, j * FH - .12, j * FH + .16, a, b, v.grad(hi(a), hi(b), true)); i = e; } }
    for(let i = 0; i < 5; i++){ const z = z0 + r() * (z1 - z0), y = hh * (.3 + r() * .5); q += c.wall(s * X, y - 5 - r() * 6, y, z, z + .5 + r(), '#2a0a28', ' opacity=".14"'); }
    // 屋上：水のタンク、手すり、崩れた所の鉄筋
    if(!o.broken){ q += c.wall(s * X, hh, hh + .9, z0, z1, hi((z0 + z1) / 2)) + (s < 0 ? c.face(-X - dep, -X, hh, hh + .9, z0, sd(z0)) : c.face(X, X + dep, hh, hh + .9, z0, sd(z0))); }
    else for(let i = 0; i < n; i++) if(tops[i] < fl) for(let j = 0; j < 4; j++){ const p = P(s * X, tops[i] * FH, z0 + dz * (i + .12 + j * .24)), k = c.k(z0 + dz * i); q += `<path d="M${f(p[0])} ${f(p[1])}q${f((r() - .5) * k)} ${f(-.8 * k)} ${f((r() - .5) * 1.6 * k)} ${f(-(1 + r()) * k)}" stroke="${C('#8a5444', z0 + dz * i)}" stroke-width="${f(Math.max(.6, .06 * k))}" fill="none"/>`; }
    return q;
  };
  // ネオン看板：壁から直角に突き出す、幅1.5mの箱
  const sign = (s, X, z, y0, y1, col, txt, dead) => { const xa = s < 0 ? -X + .5 : X - 2, a = P(xa, y1, z), b = P(xa + 1.5, y0, z), w = b[0] - a[0], h = b[1] - a[1], fs = Math.min(w * .82, h / txt.length * .9); let q = `<rect x="${f(a[0] - 4)}" y="${f(a[1] - 4)}" width="${f(w + 8)}" height="${f(h + 8)}" fill="${col}" opacity="${(g * .5).toFixed(2)}" filter="url(#rm-blur8)"/>` + c.box(xa, xa + 1.5, y0, y1, z, z + .4, ['#2a0a2c', '#4a1a48', '#4a1a48', '#1a0618']) + `<rect x="${f(a[0] + 1)}" y="${f(a[1] + 1)}" width="${f(w - 2)}" height="${f(h - 2)}" fill="none" stroke="${col}" stroke-width="1.5"/>`; [.15, .85].forEach(k => { q += `<path d="M${f(s < 0 ? a[0] : b[0])} ${f(a[1] + h * k)}h${f(s * .5 * c.k(z))}" stroke="#3a1a38" stroke-width="2"/>`; }); txt.split('').forEach((t, i) => { const off = dead.includes(i); q += `<text x="${f(a[0] + w / 2)}" y="${f(a[1] + h * (i + .5) / txt.length + fs * .36)}" text-anchor="middle" font-size="${f(fs)}" font-weight="700" font-family="Arial, sans-serif" fill="${off ? '#6a3a62' : '#fff0fa'}"${!off && i === txt.length - 1 ? ' class="rm-flicker"' : ''}>${t}</text>`; }); return q; };
  const band = (z, op) => { const y = P(0, 0, z)[1]; return `<rect x="-20" y="${f(y - 26 * c.k(z))}" width="${W + 40}" height="${f(34 * c.k(z))}" fill="url(#ls-maiband)" opacity="${op}"/>`; };
  out.push(`<defs><linearGradient id="ls-maiband" x2="0" y2="1"><stop offset="0" stop-color="${fog}" stop-opacity="0"/><stop offset=".65" stop-color="${fog}"/><stop offset="1" stop-color="${fog}" stop-opacity="0"/></linearGradient></defs>`);
  // 奥から手前へ。高さも壁の位置も少しずつちがう
  out.push(bld(-1, 11, 170, 260, 13, '#b08aa8', { lit:.4 }), bld(1, 11.4, 165, 260, 10, '#a88a98', { lit:.35 }));
  out.push(bld(-1, 12, 124, 168, 8, '#b48a94', { lit:.35, broken:3 }), bld(1, 10.6, 118, 163, 15, '#9a7eac', { lit:.4 }), band(120, .5));
  out.push(bld(-1, 10.6, 88, 122, 14, '#a87c9c', { lit:.4 }), bld(1, 12, 84, 116, 7, '#c49a92', { lit:.3, broken:3, bare:1 }), sign(-1, 10.6, 90, 18, 32, '#ffb46a', 'HOTEL', [2]));
  out.push(bld(-1, 11.6, 62, 86, 9, '#b88a8e', { lit:.35, bare:2, broken:2 }), bld(1, 11, 56, 82, 12, '#8e74a4', { lit:.45, balc:1 }), sign(1, 11, 57, 14, 30, '#ff5ab4', 'HOTEL', [1]), band(64, .3));
  // がれき：崩れた建物の足もと
  for(let i = 0; i < 44; i++){ const z = 62 + r() * 22, x = -11.6 + Math.pow(r(), 1.6) * 7, p = P(x, 0, z), k = c.k(z), q = (.5 + r() * 1.5) * k * (1 - (x + 11.6) / 14); out.push(`<path d="M${f(p[0] - q)} ${f(p[1])}l${f(q * .5)} ${f(-q * .9)}l${f(q * .9)} ${f(q * .1)}l${f(q * .6)} ${f(q * .8)}Z" fill="${C(['#c8a8b4', '#8a6a80', '#d8bcc4'][i % 3], z)}"/>`); }
  // 車（乗りすてられたまま）、人、動きつづける掃除ロボット
  [[6.4, 92, '#a89ab8'], [-6.2, 58, '#c08a78'], [6.3, 50, '#8a7aa8'], [2.4, 74, '#c8b0a0']].forEach(([x, z, col]) => out.push(c.car(x, z, C(col, z), C('#4a2850', z))));
  [[-3.4, 66, '#e09ab4', '#5a3040'], [-2.8, 66.5, '#9a8ac0', '#d8a878'], [1.2, 88, '#d8b088', '#3a2030'], [1.9, 88.4, '#b86a90', '#6a3a4a'], [-8.8, 52, '#c87a9a', '#3a2038'], [8.8, 60, '#e0c0a8', '#5a3a30']].forEach(([x, z, a, h]) => out.push(c.man(x, x < -8 || x > 8 ? .15 : 0, z, C(a, z), C('#4a2c50', z), C('#e8b8a8', z), C(h, z))));
  { const z = 46, k = c.k(z), [x, y] = P(-1, 0, z); out.push(`<g class="rm-roam">${c.box(-1.5, -.5, .1, .95, z, z + 1.1, [C('#c8c0cc', z), C('#a89cb0', z), C('#eee8f0', z)])}<rect x="${f(x - .36 * k)}" y="${f(y - .8 * k)}" width="${f(.72 * k)}" height="${f(.2 * k)}" rx="1" fill="#2a1030"/><circle cx="${f(x - .16 * k)}" cy="${f(y - .7 * k)}" r="1" fill="#ff8fd0" class="rm-twinkle"/><circle cx="${f(x + .16 * k)}" cy="${f(y - .7 * k)}" r="1" fill="#ff8fd0" class="rm-twinkle"/></g>`); }
  out.push(bld(-1, 10.8, 36, 61, 15, '#9c7494', { lit:.42, balc:1 }), bld(1, 11.8, 33, 55, 6, '#c08c88', { lit:.3, broken:2 }));
  out.push(sign(-1, 10.8, 38, 17.5, 29, '#ff3fb0', 'HOTEL', [3]), sign(1, 11.8, 36, 9, 17, '#c07aff', 'CLUB', [2]));
  // 通りをわたる渡り板と洗濯物、たるんだ電線（つぎはぎの再利用）
  [[58, 13.7, '#a87a88'], [44, 20.4, '#8a6078']].forEach(([z, y, col]) => { out.push(c.box(-11, 11, y, y + .3, z, z + 1.4, [C(col, z), C(col, z), C(tdMix(col, '#ffffff', .3), z), C(tdMix(col, '#2a1030', .5), z)])); const k = c.k(z), a = P(-11, y + .3, z), b = P(11, y + .3, z); let ps = ''; for(let i = 0; i <= 22; i++){ const x = a[0] + (b[0] - a[0]) * i / 22; ps += `M${f(x)} ${f(a[1])}v${f(-1.05 * k)}`; } out.push(`<path d="${ps}M${f(a[0])} ${f(a[1] - 1.05 * k)}H${f(b[0])}" stroke="${C('#e0b0c4', z)}" stroke-width="${f(Math.max(.7, .07 * k))}" fill="none"/>`); [2, 5, 9, 13, 15, 19].forEach((i, j) => { const x = a[0] + (b[0] - a[0]) * i / 22; out.push(`<path d="M${f(x)} ${f(a[1] - 1 * k)}h${f(.8 * k)}l${f(-.05 * k)} ${f(1.05 * k)}h${f(-.7 * k)}Z" fill="${C(['#f08ab4', '#f8e0c0', '#8a9ad0', '#d85a88'][j % 4], z)}"/>`); }); });
  for(let i = 0; i < 7; i++){ const z = 26 + i * 11, a = P(-11, 24 - i * 1.4, z), b = P(11, 21 + (i % 3) * 2, z); out.push(`<path d="M${f(a[0])} ${f(a[1])}Q${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2 + 2.4 * c.k(z))} ${f(b[0])} ${f(b[1])}" stroke="${C('#2a0c26', z)}" stroke-width="${f(Math.max(.6, .06 * c.k(z)))}" fill="none"/>`); }
  // すぐ近くの建物（窓の左右の端）
  out.push(bld(-1, 11.4, 13, 35, 7, '#b0808e', { lit:.34 }), bld(1, 11, 13, 32, 10, '#94708e', { lit:.4, balc:1 }));
  out.push(puff(W * .5, H * .95, 60, fog, (.3 + .2 * L).toFixed(2)), puff(W * .2, H * .86, 46, fog, (.25 + .15 * L).toFixed(2)));
  out.push(`<rect x="-10" y="-40" width="${W + 20}" height="${H + 60}" fill="#ff9fd0" opacity="${(.03 + .02 * L).toFixed(2)}"/>`);
  return v.done();
};


/* オルガロン：首都フォルネータの運河。両岸は作りのちがう美術館。正面にフォルネータ大劇場、左奥に監視塔を改修したバルベルクの塔 */
TD_VIEWS.orgaron = (W, H, L, ph, wx) => {
  const v = tdLS(W, H, L, ph, 'orgaron'), { r, N, out } = v, f = n => n.toFixed(1), rl = tdRand('org-l');
  const vx = W * .55, vy = H * .56;
  const D = (c, t) => v.depth(c, t), pt = a => a.map(p => `${f(p[0])} ${f(p[1])}`).join(' L'), warm = '#ffe0a0';
  out.push(v.cloud(W * .82, H * .13, 26, .75), v.cloud(W * .34, H * .1, 18, .6), v.plane(H * .06, .55, 1, 90));
  out.push(v.ridge(vy, 40, 7, '#9a8fb0', .12), v.mist(vy - 40, 60, .5));
  // 遠くの屋根のつらなり：塔、丸屋根、未来のガラスの塔
  for(let x = -10; x < W + 10;){ const w = 12 + r() * 16, h = 26 + r() * 46, k = r(); out.push(v.building(x, vy + 4, w, h, ['#f0dcc8', '#e8c8b8', '#d8d4e4', '#c8dce0'][Math.floor(r() * 4)], .36, { roof:k < .4 ? 'gable' : k < .55 ? 'dome' : null, roofColor:k < .4 ? '#c06a4a' : '#6fa8a0', spire:k > .9 ? 16 : 0 })); x += w; }
  v.N = N; v.L = L;
  [[W * .1, 150, '#cfe0ec'], [W * .87, 168, '#e8dcec'], [W * .74, 112, '#dcecec']].forEach(([x, h, c], i) => out.push(tdFutureTower(v, x, vy + 6, 24, h, k => .5 - .2 * k + .06 * Math.sin(k * 7 + i), { c:[D('#ffffff', .4), D(c, .4), D(tdMix(c, '#3a4a6a', .4), .4)], glass:D('#8aa8c0', .4), n:26, winOn:warm, cap:'spire', spire:24, ribs:4, ribO:.4, rl })));
  // ---- バルベルクの塔：石の監視塔に、ねじれた展示の床と色の帯を足したもの ----
  { const x = W * .285, b = vy + 26, h = H * .62, t = .56, st = D('#d8c8ae', t), sd = D('#9a8a74', t);
    out.push(v.glow(x, b - h * .6, 60, h * .7, '#ffb0d8', (N * .4).toFixed(2)));
    out.push(`<path d="M${f(x - 21)} ${f(b)} L${f(x - 13)} ${f(b - h * .82)} H${f(x + 13)} L${f(x + 21)} ${f(b)}Z" fill="${v.grad(st, sd, true)}"/>`);
    for(let i = 1; i < 18; i++){ const k = i / 18, y = b - h * .82 * k, w = 21 - 8 * k; out.push(`<path d="M${f(x - w)} ${f(y)} h${f(w * 2)}" stroke="${sd}" stroke-width=".8" opacity=".6"/>`); if(i % 3 === 1) out.push(`<path d="M${f(x - 2)} ${f(y - 2)} v-7 q2 -3 4 0 v7Z" fill="${N > .2 ? warm : D('#4a4250', t)}"/>`); }
    // 色の帯がらせんに巻きあがる
    ['#e3462e', '#e3a82e', '#3a9a7a', '#2e7de3', '#9b4ad6', '#ff7ab0'].forEach((c, i) => { const k = .1 + i * .118, y = b - h * .82 * k, w = 24 - 8 * k; out.push(`<path d="M${f(x - w)} ${f(y)} C${f(x - w * .2)} ${f(y + 9)} ${f(x + w * .4)} ${f(y - 6)} ${f(x + w)} ${f(y - 15)} v6 C${f(x + w * .4)} ${f(y + 1)} ${f(x - w * .2)} ${f(y + 16)} ${f(x - w)} ${f(y + 7)}Z" fill="${tdMix(D(c, t + .2), c, .4 + .5 * N)}"/>`); });
    // 見張り台は展望の間に。石の持ち送りと、ガラスの丸屋根、探照灯は光の演出に転用
    const y = b - h * .82; out.push(`<path d="M${f(x - 14)} ${f(y + 2)} L${f(x - 25)} ${f(y - 12)} H${f(x + 25)} L${f(x + 14)} ${f(y + 2)}Z" fill="${sd}"/><rect x="${f(x - 25)}" y="${f(y - 30)}" width="50" height="19" fill="${N > .2 ? '#ffe8b8' : D('#8ab0c4', t)}"/>${[-25, -15, -5, 5, 15, 24].map(q => `<rect x="${f(x + q - .8)}" y="${f(y - 30)}" width="1.8" height="19" fill="${st}"/>`).join('')}<rect x="${f(x - 27)}" y="${f(y - 34)}" width="54" height="5" fill="${st}"/><path d="M${f(x - 19)} ${f(y - 34)} C${f(x - 18)} ${f(y - 58)} ${f(x + 18)} ${f(y - 58)} ${f(x + 19)} ${f(y - 34)}Z" fill="${v.grad(D('#a8d4d0', t), D('#5a9a98', t), true)}"/><path d="M${f(x)} ${f(y - 52)} v-20" stroke="${st}" stroke-width="1.6"/><path d="M${f(x)} ${f(y - 72)} l13 4 l-13 5Z" fill="#e3462e"/>`);
    if(N > .2) ['#ff9ad0', '#9fd8ff', '#ffe08a'].forEach((c, i) => out.push(`<path d="M${f(x)} ${f(y - 24)} L${f(x - 150 + i * 170)} -30 h46Z" fill="${c}" opacity="${(N * .15).toFixed(2)}"/>`)); }
  // ---- 正面：フォルネータ大劇場 ----
  { const x = vx, b = vy + 30, t = .66, c = D('#f8eedd', t), cd = D('#c8b494', t), g = tdMix(D('#d8ac4a', t), '#ffd060', N * .3);
    if(N > .15) out.push(v.glow(x, b - 40, 140, 80, '#ffd38a', (N * .6).toFixed(2)));
    // 舞台の大屋根（奥の高い箱）と丸屋根
    out.push(`<path d="M${f(x - 46)} ${f(b - 60)} V${f(b - 100)} L${f(x)} ${f(b - 118)} L${f(x + 46)} ${f(b - 100)} V${f(b - 60)}Z" fill="${v.grad(D('#a8c4bc', t), D('#6f948c', t))}"/><path d="M${f(x - 50)} ${f(b - 99)} L${f(x)} ${f(b - 119)} L${f(x + 50)} ${f(b - 99)}" stroke="${g}" stroke-width="3" fill="none"/><path d="M${f(x)} ${f(b - 118)} v-9" stroke="${g}" stroke-width="2.4"/><path d="M${f(x - 7)} ${f(b - 127)} q7 -10 14 0 q-7 5 -14 0Z" fill="${g}"/>`);
    out.push(`<path d="M${f(x - 60)} ${f(b - 68)} C${f(x - 58)} ${f(b - 104)} ${f(x + 58)} ${f(b - 104)} ${f(x + 60)} ${f(b - 68)}Z" fill="${v.grad(D('#8fc0b4', t), D('#4f8a80', t), true)}"/>`);
    for(let i = -4; i <= 4; i++) out.push(`<path d="M${f(x + i * 14.6)} ${f(b - 68)} Q${f(x + i * 12)} ${f(b - 88)} ${f(x + i * 3)} ${f(b - 95)}" stroke="${D('#dcefe6', t)}" stroke-width="1" fill="none" opacity=".7"/>`);
    // 正面：下は円いアーチの入口、上は対の柱と大きな窓
    out.push(`<rect x="${f(x - 78)}" y="${f(b - 68)}" width="156" height="70" fill="${v.grad(c, cd)}"/><rect x="${f(x - 82)}" y="${f(b - 72)}" width="164" height="6" fill="${c}"/><rect x="${f(x - 82)}" y="${f(b - 67)}" width="164" height="2" fill="${g}"/><rect x="${f(x - 80)}" y="${f(b - 32)}" width="160" height="4" fill="${c}"/>`);
    for(let i = 0; i < 7; i++){ const q = x - 66 + i * 22; out.push(`<path d="M${f(q - 6.4)} ${f(b + 2)} V${f(b - 18)} A6.4 6.4 0 0 1 ${f(q + 6.4)} ${f(b - 18)} V${f(b + 2)}Z" fill="${N > .2 ? '#ffd890' : D('#5a4a4e', t)}"/><rect x="${f(q - 5.4)}" y="${f(b - 61)}" width="10.8" height="25" fill="${N > .2 ? '#ffe6b4' : D('#6f8a9c', t)}"/><path d="M${f(q - 5.4)} ${f(b - 48)} h10.8 M${f(q)} ${f(b - 61)} v25" stroke="${c}" stroke-width=".9"/>`); if(i < 7) out.push(`<path d="M${f(q + 9.4)} ${f(b - 64)} v30 M${f(q + 12.6)} ${f(b - 64)} v30" stroke="${D('#ffffff', t)}" stroke-width="2"/>`); }
    out.push(`<path d="M${f(x - 75)} ${f(b - 60)} h14 v34 l-7 5 l-7 -5Z" fill="${tdMix(D('#e3462e', .8), '#e3462e', .4)}"/><path d="M${f(x + 61)} ${f(b - 60)} h14 v34 l-7 5 l-7 -5Z" fill="${tdMix(D('#2e5fa8', .8), '#2e7de3', .3)}"/>`);
    out.push([[-84, 1], [84, -1]].map(([dx, s]) => `<path d="M${f(x + dx - 5)} ${f(b - 72)} l2 -9 q3 -7 6 0 l2 9Z" fill="${g}"/><path d="M${f(x + dx)} ${f(b - 80)} q${s * 8} -8 ${s * 12} -2 q${-s * 6} 0 ${-s * 11} 6" fill="${g}"/>`).join(''));
    [0, 1, 2].forEach(i => out.push(`<rect x="${f(x - 88 - i * 5)}" y="${f(b + 1 + i * 2.6)}" width="${176 + i * 10}" height="3" fill="${D(i % 2 ? '#d8c8ae' : '#f0e4d0', t)}"/>`)); }
  // ---- 運河（実寸）。目の高さ8m＝2階の窓。水面の幅26m、岸の石だたみ3m ----
  const c = tdCam(vx, vy, 430, 8), cp = c.P, sun = s => s < 0 ? 0 : .16;
  const Dz = (col, z) => D(col, Math.max(.4, Math.min(1, 1.16 - z / 190)));
  out.push(c.flat(-13, 13, -.6, 18, 152, v.grad(D('#a4d0d4', .45), D('#1f5a72', .95))));
  const refl = [], WAT = -.6;
  const facade = (s, X, z0, z1, fl, FH, o) => {
    const hh = fl * FH, zm = (z0 + z1) / 2, sh = sun(s), col = z => Dz(tdMix(o.c, '#3a3550', sh), z), li = z => Dz(tdMix(tdMix(o.c, '#ffffff', .5), '#3a3550', sh * .8), z), dk = z => Dz(tdMix(tdMix(o.c, '#3a2c44', .42), '#2a2840', sh), z), st = z => Dz(tdMix('#f4eada', '#5a5570', sh), z), stD = z => Dz(tdMix('#b8a890', '#3a3550', sh), z), dep = 13; let q = '';
    const n = Math.max(2, Math.round((z1 - z0) / (o.pitch || 3.5))), dz = (z1 - z0) / n, R4 = z => [stD(z), st(z), st(z), stD(z)];
    // こちらを向いた側面：窓と、となりとの段差が見える
    const ex = (y0, y1, a, b, fill, e2) => s < 0 ? c.face(-X - b, -X - a, y0, y1, z0, fill, e2) : c.face(X + a, X + b, y0, y1, z0, fill, e2);
    q += ex(0, hh, 0, dep, v.grad(dk(z0), Dz(tdMix(o.c, '#2a2840', .5), z0))); for(let j = 1; j < fl; j++) for(let i = 0; i < 3; i++) q += ex(j * FH + FH * .26, j * FH + FH * .72, 1.8 + i * 3.8, 3.2 + i * 3.8, N > .2 && rl() < .5 ? warm : Dz('#3e4a62', z0));
    // 通りの壁
    if(o.wave){
      // 波うつ現代美術館：短い面をつないで曲げ、向きで明るさを変える
      const m = 26, Xz = k => X - 1.5 * Math.sin(k * 9.4 + z0) - .6 * Math.sin(k * 21); for(let i = 0; i < m; i++){ const a = z0 + (z1 - z0) * i / m, b = z0 + (z1 - z0) * (i + 1) / m, xa = Xz(i / m), xb = Xz((i + 1) / m), tilt = Math.max(-1, Math.min(1, (xb - xa) * 1.5)); q += c.S([cp(s * xa, 0, a), cp(s * xb, 0, b), cp(s * xb, hh * (1 + .05 * Math.sin((i + 1) * .7)), b), cp(s * xa, hh * (1 + .05 * Math.sin(i * .7)), a)], tdMix(col(a), tilt < 0 ? '#ffffff' : '#4a4a6a', Math.abs(tilt) * (tilt < 0 ? .55 : .42)), ` stroke="${dk(a)}" stroke-width=".5" stroke-opacity=".35"`); if(i % 3 === 1) for(let j = 0; j < 4; j++){ const y0 = 2.6 + j * hh * .22 + (i % 2) * 1.2, on = N > .2 && rl() < .7; q += c.S([cp(s * xa, y0, a), cp(s * xb, y0 + .5, b), cp(s * xb, y0 + 2.6, b), cp(s * xa, y0 + 2.1, a)], on ? warm : Dz('#3e5a74', a), ` stroke="${li(a)}" stroke-width="${f(.16 * c.k(a))}"`); } }
      for(let j = 1; j < 5; j++){ const pts = []; for(let i = 0; i <= m; i++) pts.push(cp(s * Xz(i / m), hh * j / 5 + .5 * Math.sin(i * .5 + j), z0 + (z1 - z0) * i / m)); q += `<path d="M${pt(pts)}" stroke="${dk(zm)}" stroke-width=".8" fill="none" opacity=".45"/>`; }
    } else {
      q += c.wall(s * X, 0, hh, z0, z1, v.grad(s < 0 ? col(z0) : col(z1), s < 0 ? col(z1) : col(z0), true));
      for(let j = 0; j < fl; j++){
        const y0 = j * FH;
        for(let i = 0; i < n; i++){
          const a = z0 + dz * i, b = a + dz, zc = (a + b) / 2, on = N > .2 && rl() < .86, gl = on ? ['#ffe0a0', '#ffd08a', '#fff0cc'][(i + j) % 3] : Dz(['#46607a', '#3c546e', '#557088'][(i * 2 + j) % 3], zc);
          const op = { jamb:st(zc), sill:st(zc), glass:gl, mull:st(zc), arch:o.win === 'sq' ? 0 : FH * .2, point:o.win === 'ogee' };
          if(j === 0) q += o.loggia ? c.win(s, X, .1, FH * .84, a + dz * .1, b - dz * .1, 3.2, { jamb:stD(zc), sill:st(zc), glass:on ? '#e8b878' : Dz('#4a3e4c', zc), arch:FH * .26 }) : c.win(s, X, i % 3 === 1 ? .1 : 1.3, FH * .78, a + dz * .22, b - dz * .22, .7, Object.assign({}, op, i % 3 === 1 ? { glass:Dz('#5a342c', zc) } : {}));
          else if(o.loggia && j === 1) q += c.win(s, X, y0 + .2, y0 + FH * .9, a + dz * .08, b - dz * .08, 2.4, { jamb:stD(zc), sill:st(zc), glass:on ? '#f0c484' : Dz('#5a4a58', zc), arch:FH * .28, point:o.win === 'ogee' });
          else { // 窓のまわりの石の枠が、壁から少し出ている
            q += c.rel(s, X, .14, y0 + FH * .16, y0 + FH * .22, a + dz * .14, b - dz * .14, R4(zc)) + c.win(s, X, y0 + FH * .22, y0 + FH * .86, a + dz * .22, b - dz * .22, .65, op) + (o.win === 'sq' ? c.rel(s, X, .3, y0 + FH * .88, y0 + FH * .93, a + dz * .12, b - dz * .12, R4(zc)) : '');
            if(o.balc && (i + j) % 2 === 0) q += c.rel(s, X, 1, y0 + FH * .1, y0 + FH * .15, a + dz * .1, b - dz * .1, R4(zc)) + c.wall(s * (X - 1), y0 + FH * .15, y0 + FH * .34, a + dz * .1, b - dz * .1, st(zc), ' opacity=".55"') + c.rel(s, X, 1.02, y0 + FH * .33, y0 + FH * .36, a + dz * .1, b - dz * .1, R4(zc));
            else if(o.shut) [a + dz * .06, b - dz * .21].forEach(z => { q += c.rel(s, X, .1, y0 + FH * .22, y0 + FH * .7, z, z + dz * .15, [Dz('#2f5a54', zc), Dz(o.shut, zc), Dz(o.shut, zc)]); }); }
        }
        // 階の境の帯
        if(j) q += c.rel(s, X, .35, y0 - .12, y0 + .22, z0, z1, R4(z0));
      }
      // 付け柱（奥から手前へ重ねる）
      if(o.pil) for(let i = n; i >= 0; i--) q += c.rel(s, X, .24, 0, hh, z0 + dz * i - .28, z0 + dz * i + .28, [stD(z0 + dz * i), st(z0 + dz * i), st(z0 + dz * i)]);
      // 二階から張り出した出窓
      if(o.bay) o.bay.forEach(k => { const a = z0 + (z1 - z0) * k, b = a + 3.6, y0 = FH * 1.02, y1 = FH * (fl - .15); q += c.rel(s, X, 1.6, y0, y1, a, b, [dk(a), li(a), li(a), dk(a)]); for(let j = 1; j < fl; j++) { q += c.wall(s * (X - 1.6), j * FH + .9, j * FH + FH * .8, a + .4, b - .4, N > .2 ? warm : Dz('#5a7890', a)) + (s < 0 ? c.face(-X + .3, -X + 1.3, j * FH + .9, j * FH + FH * .8, a, N > .2 ? '#e8b868' : Dz('#3e5468', a)) : c.face(X - 1.3, X - .3, j * FH + .9, j * FH + FH * .8, a, N > .2 ? '#e8b868' : Dz('#3e5468', a))) + c.wall(s * (X - 1.62), j * FH + FH * .82, j * FH + FH * .9, a, b, st(a)); } q += c.rel(s, X, 1.8, y1, y1 + .3, a - .2, b + .2, R4(a)); });
      // 壁画：窓のない壁いっぱい
      if(o.mural){ const m = o.mural, a0 = z0 + (z1 - z0) * .03, a1 = z0 + (z1 - z0) * .5, y0 = FH * 1.05, y1 = hh * .96, pp = (k, h) => cp(s * (X - .02), y0 + (y1 - y0) * h, a0 + (a1 - a0) * k), id = `om-${Math.round(z0)}`, bz = A => { const p = A.map(e => pp(...e)); return `M${pt([p[0]])}C${pt([p[1]])} ${pt([p[2]])} ${pt([p[3]])}`; }, kk = c.k(a0) ; q += `<clipPath id="${id}"><path d="M${pt([pp(0, 0), pp(1, 0), pp(1, 1), pp(0, 1)])}Z"/></clipPath>` + c.wall(s * (X - .02), y0, y1, a0, a1, Dz(m[0], a0)) + `<g clip-path="url(#${id})"><path d="${bz([[-.1, .1], [.3, 1.1], [.5, -.1], [1.1, .8]])}" stroke="${Dz(m[1], a0)}" stroke-width="${f(2 * kk)}" fill="none"/><path d="${bz([[-.1, .6], [.4, 0], [.6, 1.1], [1.1, .3]])}" stroke="${Dz(m[2], a0)}" stroke-width="${f(1 * kk)}" fill="none"/><path d="${bz([[-.1, .85], [.2, .6], [.5, 1], [1.1, .7]])}" stroke="${Dz(m[3], a0)}" stroke-width="${f(1.2 * kk)}" fill="none"/></g>`; }
      // 深い軒と、その下の影。腕木がならぶ
      q += c.wall(s * X, hh - 1.1, hh - .1, z0, z1, '#1a1830', ' opacity=".28"'); for(let i = n * 2; i >= 0; i--){ const z = z0 + dz * i / 2; q += c.rel(s, X, .7, hh - .55, hh - .05, z, z + .3, R4(z)); } q += c.rel(s, X, 1.05, hh - .05, hh + .45, z0 - .3, z1 + .3, R4(z0)); q += s < 0 ? c.face(-X - dep, -X + 1.05, hh - .05, hh + .45, z0 - .3, stD(z0)) : c.face(X - 1.05, X + dep, hh - .05, hh + .45, z0 - .3, stD(z0));
      // 屋根：かわら（すじ）と屋根窓・煙突、または手すりと像
      if(o.roof){ const Y = hh + .45, y2 = hh + 3.4, xi = X - .7, xo = X + 5, rc = z => Dz(tdMix(o.roof, '#3a2a3a', sh), z); q += c.S([cp(s * xi, Y, z0), cp(s * (X + dep), Y, z0), cp(s * (X + 6.5), hh + 4.2, z0)], dk(z0)) + c.S([cp(s * xi, Y, z0), cp(s * xi, Y, z1), cp(s * xo, y2, z1), cp(s * xo, y2, z0)], v.grad(rc(z0), rc(z1), true)); let tl = ''; for(let z = z0; z < z1; z += .9){ const a = cp(s * xi, Y, z), b = cp(s * xo, y2, z); tl += `M${pt([a, b])}`; } q += `<path d="${tl}" stroke="${Dz(tdMix(o.roof, '#2a1420', .4), zm)}" stroke-width=".8" opacity=".5"/>`; [.3, .72].forEach(k => { const z = z0 + (z1 - z0) * k; q += c.rel(s, X + 1.6, .1, hh + 2, hh + 5.2, z, z + 1.1, [dk(z), col(z), li(z)]) + c.rel(s, X + 1.6, .3, hh + 5.2, hh + 5.6, z - .15, z + 1.25, R4(z)); }); }
      else { q += c.wall(s * (X - .6), hh + .45, hh + 1.5, z0, z1, st(zm), ' opacity=".5"') + c.rel(s, X, .75, hh + 1.45, hh + 1.7, z0, z1, R4(z0)); for(let i = n; i >= 0; i--){ const z = z0 + dz * i, k = c.k(z), p = cp(s * (X - .5), hh + 1.7, z); q += c.rel(s, X, .8, hh + .45, hh + 1.8, z - .25, z + .25, R4(z)); if(i % 2 === 0) q += `<path d="M${f(p[0] - .3 * k)} ${f(p[1])}Q${f(p[0] - .35 * k)} ${f(p[1] - 1.3 * k)} ${f(p[0])} ${f(p[1] - 1.4 * k)}Q${f(p[0] + .35 * k)} ${f(p[1] - 1.3 * k)} ${f(p[0] + .3 * k)} ${f(p[1])}Z" fill="${st(z)}"/><circle cx="${f(p[0])}" cy="${f(p[1] - 1.62 * k)}" r="${f(.2 * k)}" fill="${st(z)}"/>`; } }
    }
    if(o.ban) o.ban.forEach(([k, bc, y0, y1]) => { const z = z0 + (z1 - z0) * k, xa = s < 0 ? -X + .4 : X - 1.8; q += c.face(xa, xa + 1.4, y0, y1, z, tdMix(Dz(bc, z), bc, .35)) + c.box(s < 0 ? -X : X - 2, s < 0 ? -X + 2 : X, y1, y1 + .12, z, z + .12, R4(z)); const p = cp(xa + .7, (y0 + y1) / 2, z); q += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(.4 * c.k(z))}" fill="#ffffff" opacity=".85"/>`; });
    // 岸の石だたみと、水ぎわの石がき
    const E = 13; q += (s < 0 ? c.flat(-X, -E, .02, z0, z1, st(zm)) : c.flat(E, X, .02, z0, z1, st(zm))) + c.wall(s * E, WAT, .02, z0, z1, stD(zm)) + c.wall(s * E, WAT, WAT + .22, z0, z1, Dz('#4a6a5a', zm), ' opacity=".6"');
    { const a = cp(s * E, WAT, z0), b = cp(s * E, WAT, z1), a2 = cp(s * E * .5, WAT, z0), b2 = cp(s * E * .62, WAT, z1); refl.push(`<path d="M${pt([a, b, b2, a2])}Z" fill="${v.grad(s < 0 ? col(zm) : 'rgba(255,255,255,0)', s < 0 ? 'rgba(255,255,255,0)' : col(zm), true)}" opacity=".4"/>`); if(N > .2) for(let i = 0; i < 12; i++){ const z = z0 + (z1 - z0) * r(), p = cp(s * E * (.5 + r() * .45), WAT, z), w = (.8 + r() * 1.8) * c.k(z); refl.push(`<path d="M${f(p[0] - w / 2)} ${f(p[1])}q${f(w / 4)} -1.4 ${f(w / 2)} 0t${f(w / 2)} 0" stroke="${warm}" stroke-width="${f(.12 * c.k(z) + .4)}" fill="none" opacity="${(N * (.3 + r() * .4)).toFixed(2)}" stroke-linecap="round"/>`); } }
    return q;
  };
  // 奥から手前へ。壁の線を前後にずらして、側面が見えるようにする
  const row = [facade(-1, 14.6, 114, 146, 4, 4.2, { c:'#e8bca4', win:'arch', roof:'#b85a40' }), facade(1, 15, 112, 146, 4, 4.4, { c:'#cdd8ec', win:'sq', pil:1 }),
    facade(-1, 16.4, 86, 112, 3, 5, { c:'#dcd2ea', wave:1 }), facade(1, 16.6, 84, 110, 3, 4.8, { c:'#f2d292', loggia:1, win:'arch', roof:'#b04e3a', ban:[[.3, '#3a9a7a', 6, 12]] }),
    facade(-1, 14.4, 59, 84, 4, 4.5, { c:'#f2e4cc', loggia:1, win:'ogee', balc:1, ban:[[.04, '#9b4ad6', 7, 14]] }), facade(1, 14.8, 57, 82, 4, 4.6, { c:'#e4907a', win:'arch', bay:[.62], roof:'#8a4a48', mural:['#24506a', '#f0b23a', '#f4ead8', '#e3462e'] }),
    facade(-1, 16.2, 40, 57.5, 3, 4.6, { c:'#f0c8b0', win:'sq', shut:'#4f8a80', roof:'#b0583c' }), facade(1, 16.4, 37, 55, 4, 4.6, { c:'#e2e6ee', wave:1 }),
    facade(-1, 15, 15, 38, 3, 5.2, { c:'#a4ccc0', win:'arch', pil:1, balc:1, roof:'#a84a38', ban:[[.62, '#e3462e', 6.4, 11.6]] }), facade(1, 15.4, 14, 35, 3, 5, { c:'#f0dcc4', loggia:1, win:'ogee', bay:[.5], balc:1 })];
  out.push(refl.join(''));
  for(let i = 0; i < 60; i++){ const z = 23 + Math.pow(r(), 1.3) * 110, p = cp((r() * 2 - 1) * 12, WAT, z), w = (1.4 + r() * 2) * c.k(z); out.push(`<path d="M${f(p[0])} ${f(p[1])}q${f(w * .25)} ${f(-.12 * c.k(z))} ${f(w * .5)} 0t${f(w * .5)} 0" stroke="${N > .3 && i % 4 === 0 ? ['#ffd38a', '#ff9ad0', '#9fd8ff'][i % 3] : '#ffffff'}" stroke-width="${f(.05 * c.k(z) + .3)}" fill="none" opacity="${(.22 + .25 * r()).toFixed(2)}" stroke-linecap="round"/>`); }
  row.slice(0, 4).forEach(q => out.push(q));
  // 橋：幅5m。上の面、アーチの厚み、手すり
  { const zA = 84, zB = 79, st = Dz('#f4eada', zB), sd = Dz('#a8987e', zB), un = Dz('#4a4a5e', zB), Yb = u => .1 + 3 * (1 - u * u), pts = (z, o) => { const a = []; for(let i = 0; i <= 16; i++){ const u = -1 + i / 8; a.push(cp(u * 14, Yb(u) + (o || 0), z)); } return a; }, un2 = z => { const a = []; for(let i = 0; i <= 16; i++){ const u = -1 + i / 8; a.push(cp(u * 12.4, WAT + 3 * Math.sqrt(Math.max(0, 1 - u * u)) * .98, z)); } return a; };
    out.push(`<path d="M${pt([...pts(zA), ...pts(zB).reverse()])}Z" fill="${st}"/><path d="M${pt([...pts(zB), ...un2(zB).reverse()])}Z" fill="${v.grad(st, sd)}"/><path d="M${pt([...un2(zB), ...un2(zA).reverse()])}Z" fill="${un}" opacity=".7"/>`);
    [[-5, '#c8584a'], [-3.8, '#4a6a9a'], [1.6, '#e0b04a'], [5.4, '#6a4a7a'], [6.2, '#4a8a6a']].forEach(([x, cc], i) => out.push(c.man(x, Yb(x / 14), 81.5, Dz(cc, 80), Dz('#3a3a4a', 80), Dz('#d8a888', 80), Dz(i % 2 ? '#3a2a22' : '#8a6a3a', 80))));
    let bl = ''; for(let i = 0; i <= 40; i++){ const u = -1 + i / 20, p = cp(u * 14, Yb(u), zB); bl += `M${f(p[0])} ${f(p[1])}v${f(-1 * c.k(zB))}`; } out.push(`<path d="${bl}" stroke="${st}" stroke-width=".9"/><path d="M${pt(pts(zB, 1.05))}" stroke="${st}" stroke-width="2" fill="none"/>`); }
  row.slice(4).forEach(q => out.push(q));
  // 岸の人・街灯・しまの杭（杭は水から2.6m）
  [[-13.8, 46, '#c84a3a'], [-14.2, 47, '#3a5a8a'], [14.1, 52, '#e0b04a'], [13.9, 66, '#5a8a6a'], [-13.7, 72, '#8a5a9a'], [14, 41, '#d87a9a']].forEach(([x, z, cc]) => out.push(c.man(x, .02, z, Dz(cc, z), Dz('#3a3a4a', z), Dz('#d8a888', z), Dz('#4a3222', z))));
  [[-13.4, 54], [13.4, 48], [-13.4, 78], [13.4, 74]].forEach(([x, z]) => { const k = c.k(z), p = cp(x, 0, z); out.push(`<path d="M${f(p[0])} ${f(p[1])}v${f(-3.6 * k)}" stroke="${Dz('#3a3438', z)}" stroke-width="${f(.13 * k)}"/><circle cx="${f(p[0])}" cy="${f(p[1] - 3.8 * k)}" r="${f(.24 * k)}" fill="${N > .2 ? '#fff0c4' : Dz('#f4f0e4', z)}"/>`); if(N > .2) out.push(v.glow(p[0], p[1] - 3.8 * k, 2.6 * k, 2.6 * k, '#ffe0a0', (N * .6).toFixed(2))); });
  [[-11.6, 33], [-11.2, 35], [-11.5, 52], [11.4, 31], [11, 33], [11.5, 47]].forEach(([x, z], i) => { const p = cp(x, WAT, z), k = c.k(z), h = 2.7 * k, w = .24 * k, cc = i % 2 ? '#2e5fa8' : '#c8402e'; out.push(`<rect x="${f(p[0] - w / 2)}" y="${f(p[1] - h)}" width="${f(w)}" height="${f(h)}" fill="${Dz('#f6f0e4', z)}"/>`); for(let q = 0; q < 6; q++) out.push(`<path d="M${f(p[0] - w / 2)} ${f(p[1] - h + (q + .5) / 6 * h)}l${f(w)} ${f(-h * .07)}v${f(h * .08)}l${f(-w)} ${f(h * .07)}Z" fill="${Dz(cc, z)}"/>`); out.push(`<circle cx="${f(p[0])}" cy="${f(p[1] - h)}" r="${f(w * .7)}" fill="${Dz('#d8ac4a', z)}"/>`); });
  // 舟（長さ10.5m）。楽師と漕ぎ手は人の実寸
  const boat = (X, z, d) => { const k = c.k(z), [x, y] = cp(X, WAT, z), b = D('#1e2028', .95), q = n => f(n * k * d), Q = n => f(n * k); out.push(`<g class="rm-float"><g transform="translate(${f(x)} ${f(y)})"><path d="M${q(-5.2)} ${Q(-1.5)}C${q(-4.4)} ${Q(-.1)} ${q(-2.8)} ${Q(.12)} 0 ${Q(.12)}C${q(2.8)} ${Q(.12)} ${q(4.3)} ${Q(-.1)} ${q(5.1)} ${Q(-1.8)}L${q(4.8)} ${Q(-1.85)}C${q(3.9)} ${Q(-.7)} ${q(2.4)} ${Q(-.55)} 0 ${Q(-.55)}C${q(-2.6)} ${Q(-.55)} ${q(-4)} ${Q(-.7)} ${q(-4.9)} ${Q(-1.55)}Z" fill="${b}"/><path d="M${q(-3.6)} ${Q(-.5)}Q0 ${Q(-.2)} ${q(3.6)} ${Q(-.52)}" stroke="${D('#d8ac4a', .95)}" stroke-width="${Q(.1)}" fill="none"/><path d="M${q(-1.1)} ${Q(-.5)}v${Q(-.6)}q${q(.25)} ${Q(-.3)} ${q(.5)} 0v${Q(.6)}Z" fill="${D('#a83a3a', .95)}"/><circle cx="${q(-.85)}" cy="${Q(-1.38)}" r="${Q(.14)}" fill="${D('#d8a888', .95)}"/><path d="M${q(-.7)} ${Q(-1.05)}l${q(.6)} ${Q(-.25)}" stroke="${D('#a86a3a', .95)}" stroke-width="${Q(.16)}" stroke-linecap="round"/><path d="M${q(.6)} ${Q(-.5)}v${Q(-.6)}q${q(.25)} ${Q(-.3)} ${q(.5)} 0v${Q(.6)}Z" fill="${D('#3a5a8a', .95)}"/><circle cx="${q(.85)}" cy="${Q(-1.38)}" r="${Q(.14)}" fill="${D('#e0b498', .95)}"/><path d="M${q(3.3)} ${Q(-.6)}v${Q(-1.35)}q${q(.2)} ${Q(-.2)} ${q(.4)} 0v${Q(1.35)}Z" fill="${D('#f0ece0', .95)}"/><circle cx="${q(3.5)}" cy="${Q(-2.18)}" r="${Q(.14)}" fill="${D('#d8a888', .95)}"/><path d="M${q(3.3)} ${Q(-2.3)}h${q(.42)}" stroke="${D('#d8b878', .95)}" stroke-width="${Q(.1)}"/><path d="M${q(3.8)} ${Q(-1.7)}L${q(4.9)} ${Q(.3)}" stroke="${D('#a8804a', .95)}" stroke-width="${Q(.07)}"/></g></g>`); };
  boat(-3, 62, 1); boat(4.4, 44, -1); boat(-5.6, 32, 1);
  out.push(v.birds(H * .2, 5, 3.4, .7));
  return v.done();
};

/* キューマ：首都エータル。砂漠の台地、空中都市遺構と天翼紋の門、円形討議場、蒸気鉄道、発掘現場 */
/* kyuma：下の「8c」にある */

/* サンルド：首都ラルウォット。左に黄金のヴォルグレン、右に白金のクレディア、中央に中央均衡銀行 */
/* ベルネア：セントラルドームの中から。頭上の骨組み、人工森林、遠くに並ぶ5つのドーム */
// 測地線ドームの骨。正二十面体を細かく割って球にのせる（実物のドームと同じ作り方）。少し見下ろした角度で投影する
const TD_GEO = {};
function tdGeoEdges(n){
  if(TD_GEO[n]) return TD_GEO[n];
  const g = (1 + Math.sqrt(5)) / 2, V = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]];
  const F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  const un = p => { const l = Math.hypot(...p); return p.map(q => q / l); }, seen = {}, E = [];
  F.forEach(([a, b, c]) => { const P = (i, j) => un([0, 1, 2].map(k => V[a][k] * (n - i - j) + V[b][k] * i + V[c][k] * j)), add = (p, q) => { const key = [p, q].map(z => z.map(m => (m + 0).toFixed(3)).join()).sort().join('|'); if(!seen[key]){ seen[key] = 1; E.push([p, q]); } };
    for(let i = 0; i < n; i++) for(let j = 0; i + j < n; j++){ add(P(i, j), P(i + 1, j)); add(P(i, j), P(i, j + 1)); add(P(i + 1, j), P(i, j + 1)); } });
  return TD_GEO[n] = E;
}
function tdGeoDome(cx, by, R, tilt, rot, back, n){
  const c = Math.cos(tilt), s = Math.sin(tilt), cr = Math.cos(rot), sr = Math.sin(rot); let d = '';
  const pr = ([x, y, z]) => { const X = x * cr + z * sr, Z = -x * sr + z * cr; return [cx + R * X, by - R * (y * c - Z * s), Z * c + y * s]; };
  tdGeoEdges(n || 4).forEach(([p, q]) => { if(p[1] < -.02 || q[1] < -.02) return; const a = pr(p), b = pr(q); if((a[2] + b[2] > 0) === !!back) return; d += `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`; });
  return d;
}
/* ベルネア：セントラルドームの中の住まいから。ドームの骨ごしに、気候のちがう5つの環境ドームと、龍刀の水が生んだオアシスを見る */
TD_VIEWS.belnea = (W, H, L, ph, wx) => {
  const v = tdLS(W, H, L, ph, 'belnea'), { r, N, out } = v; v.N = N; v.L = L;
  const rl = tdRand('bel-light'), f = n => n.toFixed(1), D = (c, t) => v.depth(c, t), hy = H * .46;
  out.push(v.cloud(W * .2, H * .16, 24, .6), v.cloud(W * .76, H * .1, 18, .5));
  // もとは乾いた土地：遠い岩山と砂丘
  out.push(v.ridge(hy + 2, 34, 8, '#b98e62', .12), v.ridge(hy + 8, 18, 6, '#d6b07c', .24));
  out.push(`<rect x="-20" y="${f(hy + 4)}" width="${W + 40}" height="${f(H - hy)}" fill="${v.grad(D('#e0c08c', .32), D('#a9a566', .7))}"/>`, v.mist(hy - 16, 40, .5));
  // オアシスの水面（地下水脈がわき出した湖）
  const water = v.grad(D('#9ad4dc', .4), D('#2f8a98', .8));
  out.push(`<path d="M-20 ${f(hy + 40)} C${W * .16} ${f(hy + 22)} ${W * .3} ${f(hy + 30)} ${W * .44} ${f(hy + 24)} C${W * .6} ${f(hy + 18)} ${W * .8} ${f(hy + 34)} ${W + 20} ${f(hy + 28)} V${f(H * .9)} H-20Z" fill="${D('#6f9a52', .5)}"/><path d="M-20 ${f(hy + 62)} C${W * .14} ${f(hy + 40)} ${W * .3} ${f(hy + 52)} ${W * .46} ${f(hy + 40)} C${W * .64} ${f(hy + 30)} ${W * .82} ${f(hy + 58)} ${W + 20} ${f(hy + 46)} V${f(H * .9)} H-20Z" fill="${water}"/>`);
  for(let i = 0; i < 22; i++){ const y = hy + 54 + r() * 70; out.push(`<path d="M${f(r() * W)} ${f(y)} h${f(14 + r() * 40)}" stroke="#ffffff" stroke-width="1" opacity="${(.2 + .25 * r()).toFixed(2)}" stroke-linecap="round"/>`); }
  const palm = (x, y, h, t) => { let g = `<path d="M${f(x)} ${f(y)} Q${f(x + h * .1)} ${f(y - h * .5)} ${f(x + h * .04)} ${f(y - h)}" stroke="${D('#5a4a30', t)}" stroke-width="${f(h * .06)}" fill="none"/>`; for(let i = 0; i < 7; i++){ const a = -Math.PI * (.02 + i / 6 * .96), l = h * .52, tx = x + h * .04, ty = y - h; g += `<path d="M${f(tx)} ${f(ty)} Q${f(tx + Math.cos(a) * l * .6)} ${f(ty + Math.sin(a) * l * .62)} ${f(tx + Math.cos(a) * l)} ${f(ty + Math.sin(a) * l * .3 + l * .3)} Q${f(tx + Math.cos(a) * l * .5)} ${f(ty + Math.sin(a) * l * .38)} ${f(tx)} ${f(ty)}Z" fill="${D(i % 2 ? '#8abf5e' : '#5f9f4c', t)}"/>`; } return g; };
  // ドーム：地面（だ円）、中の環境、奥の骨、膜、手前の骨、縁の環
  let dn = 0;
  const dome = (x, y, R, t, kind) => {
    const id = `bd-${dn++}`, tl = .2, ry = R * Math.sin(tl), hgt = R * Math.cos(tl), shell = `M${f(x - R)} ${f(y)} A${R} ${f(R)} 0 0 1 ${f(x + R)} ${f(y)} A${R} ${f(ry)} 0 0 1 ${f(x - R)} ${f(y)}Z`;
    const sky = { ocean:['#7ac4e4', '#0f4a86'], tropical:['#cfe6c0', '#5f9a5c'], arctic:['#eaf6fc', '#a9cfe6'], desert:['#fbe6b8', '#e2a860'], temperate:['#e4f0d0', '#a8c878'] }[kind], tk = .25 + .75 * t;
    let g = `<ellipse cx="${f(x + R * .06)}" cy="${f(y + ry * .5)}" rx="${f(R * 1.12)}" ry="${f(ry * 1.2)}" fill="#0c2a30" opacity=".2"/><clipPath id="${id}"><path d="${shell}"/></clipPath><path d="${shell}" fill="${v.grad(D(sky[0], tk), D(sky[1], tk))}" opacity=".96"/>`;
    g += `<path d="${tdGeoDome(x, y, R, tl, kind.length * .37, true, R > 100 ? 11 : 9)}" stroke="${D('#ffffff', tk)}" stroke-width=".6" fill="none" opacity=".35"/><g clip-path="url(#${id})">`;
    const gx = () => x + (r() * 2 - 1) * R * .86, el = (yy, c) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${R}" ry="${f(ry)}" fill="${D(c, tk)}"/>`;
    // 中の物は、ドームの半径を150mとして実寸で置く（木は10〜25m、くじらは20〜28m）
    const m = R / 150, line = (n, y0, fn) => { for(let i = 0; i < n; i++) g += fn(x + ((i + r()) / n * 2 - 1) * R * .98, y0); };
    if(kind === 'ocean'){
      // 水中ドーム：上は浅く明るく、下は深い。くじらの親子、光って見える魚の群れ、海の森、さんごの丘、観測の小屋
      for(let i = 0; i < 9; i++) g += `<path d="M${f(x - R * .8 + i * R * .19)} ${f(y - hgt)}l${f(R * .05)} 0l${f(R * .12)} ${f(hgt * .8)}h${f(-R * .1)}Z" fill="#ffffff" opacity="${(.09 * L + .02).toFixed(2)}"/>`;
      [[.3, '#2a6a94', .2], [.18, '#1f5078', .5], [.07, '#163c5c', .8]].forEach(([k, c, q]) => { const p = []; for(let i = 0; i <= 14; i++) p.push([x - R + R * 2 * i / 14, y - R * k * (.6 + r() * .7)]); g += `<path d="${v.smooth(p)}L${f(x + R)} ${f(y + ry)}H${f(x - R)}Z" fill="${D(c, tk)}"/>`; });
      const whale = (wx2, wy, k, d) => { const q = n => f(wx2 + n * k * d); g += `<g class="rm-swim"><path d="M${q(-44)} ${f(wy + 2 * k)}C${q(-30)} ${f(wy - 15 * k)} ${q(6)} ${f(wy - 17 * k)} ${q(30)} ${f(wy - 4 * k)}C${q(38)} ${f(wy - 2 * k)} ${q(44)} ${f(wy - 8 * k)} ${q(54)} ${f(wy - 14 * k)}Q${q(52)} ${f(wy - 4 * k)} ${q(46)} ${f(wy)}Q${q(54)} ${f(wy + 4 * k)} ${q(55)} ${f(wy + 11 * k)}C${q(44)} ${f(wy + 8 * k)} ${q(38)} ${f(wy + 4 * k)} ${q(30)} ${f(wy + 4 * k)}C${q(6)} ${f(wy + 13 * k)} ${q(-34)} ${f(wy + 14 * k)} ${q(-44)} ${f(wy + 2 * k)}Z" fill="${D('#143250', tk)}"/><path d="M${q(-16)} ${f(wy + 8 * k)}l${f(10 * k * d)} ${f(14 * k)}l${f(5 * k * d)} ${f(-14 * k)}Z" fill="${D('#143250', tk)}"/></g>`; };
      whale(x - R * .34, y - R * .6, m * .36, 1); whale(x - R * .16, y - R * .52, m * .19, 1); whale(x + R * .2, y - R * .34, m * .32, -1);
      [[-.05, .72, 60], [.42, .62, 44], [-.6, .34, 50], [.12, .3, 40]].forEach(([a, h, n]) => { let d = ''; for(let i = 0; i < n; i++){ const q = r() * 6.283, l = Math.sqrt(r()); d += `M${f(x + R * a + Math.cos(q) * l * R * .13)} ${f(y - R * h + Math.sin(q) * l * R * .05)}h1.5`; } g += `<path d="${d}" stroke="${D('#e4f4fa', tk)}" stroke-width=".9" opacity=".85"/>`; });
      line(70, 0, a => { const h = R * (.03 + r() * .09), b = y + (r() - .5) * ry * 1.2; return `<path d="M${f(a)} ${f(b)}q${f(-1 - r())} ${f(-h * .5)} 0 ${f(-h)}" stroke="${D(r() < .7 ? '#2f7a5e' : '#c86a72', tk)}" stroke-width="1" fill="none"/>`; });
      [[-.5, .02], [.24, .06]].forEach(([a, h]) => { const q = x + R * a, b = y - R * h; g += `<path d="M${f(q - 5)} ${f(b)}a5 4.4 0 0 1 10 0Z" fill="${D('#e8eef0', tk)}"/><path d="M${f(q - 3)} ${f(b - 1.4)}h6" stroke="#ffe8a8" stroke-width="1.1"/>`; });
      if(N > .15) for(let i = 0; i < 70; i++) g += `<circle cx="${f(gx())}" cy="${f(y - r() * R * .85)}" r="${f(.4 + r() * .8)}" fill="${r() < .6 ? '#7ff4ff' : '#b8a0ff'}" opacity="${(N * (.5 + r() * .5)).toFixed(2)}"/>`;
    }
    if(kind === 'tropical'){
      // 密林：こんもりした小さな樹冠が何段も重なる。飛び出した高木、岩山から落ちる滝、低くただよう霧
      g += el(0, '#2a5230');
      g += `<path d="M${f(x + R * .02)} ${f(y)}L${f(x + R * .1)} ${f(y - R * .5)}Q${f(x + R * .2)} ${f(y - R * .6)} ${f(x + R * .34)} ${f(y - R * .54)}L${f(x + R * .5)} ${f(y - R * .4)}L${f(x + R * .62)} ${f(y)}Z" fill="${D('#6f8a6a', tk)}"/>`;
      const fall = `<path d="M${f(x + R * .25)} ${f(y - R * .56)}L${f(x + R * .24)} ${f(y - R * .14)}h${f(R * .035)}L${f(x + R * .272)} ${f(y - R * .56)}Z" fill="${D('#f4fcfe', tk)}"/>`;
      [[.42, '#7aa86a', .024], [.34, '#659a58', .028], [.26, '#548c4c', .031], [.18, '#437c42', .034], [.1, '#346c3a', .038], [.02, '#285c34', .043]].forEach(([k, c, q], j) => { if(j === 2) g += fall; const lift = a => R * k * (.82 + .3 * Math.sin(a * .07 + j * 2)); let d0 = '', d1 = '', d2 = ''; for(let a = -R; a < R; a += R * q * 1.05){ if(j < 2 && a > R * .12 && a < R * .46) continue; const rr = R * q * (.8 + r() * .6), b = y - lift(a) + (r() - .5) * R * .03, X = x + a, cir = (cx, cy, e) => `M${f(cx - e)} ${f(cy)}a${f(e)} ${f(e)} 0 1 0 ${f(e * 2)} 0a${f(e)} ${f(e)} 0 1 0 ${f(-e * 2)} 0`; d0 += cir(X, b + rr * .3, rr); d1 += cir(X, b, rr * .9); d2 += cir(X - rr * .3, b - rr * .3, rr * .4); } g += (j < 2 ? '' : `<path d="M${f(x - R)} ${f(y - R * k * .7)}H${f(x + R)}V${f(y + ry)}H${f(x - R)}Z" fill="${D(tdMix(c, '#12301c', .3), tk)}"/>`) + `<path d="${d0}" fill="${D(tdMix(c, '#12301c', .34), tk)}"/><path d="${d1}" fill="${D(c, tk)}"/><path d="${d2}" fill="${D(tdMix(c, '#e8f4a8', .3), tk)}"/>`; if(j % 2) for(let i = 0; i < 7; i++){ // 林冠から飛び出した高木：まっすぐな白い幹と、傘のように開いた枝葉
        const a = gx(), b = y - R * k * .8, h = R * (.1 + r() * .05), w = h * .55; if(j < 2 && a > x + R * .1 && a < x + R * .48) continue; g += `<path d="M${f(a)} ${f(b)}V${f(b - h * .8)}" stroke="${D('#b8b498', tk)}" stroke-width="1.1"/><path d="M${f(a - w)} ${f(b - h * .72)}Q${f(a - w * .8)} ${f(b - h * 1.1)} ${f(a)} ${f(b - h * 1.12)}Q${f(a + w * .8)} ${f(b - h * 1.1)} ${f(a + w)} ${f(b - h * .72)}Q${f(a)} ${f(b - h * .86)} ${f(a - w)} ${f(b - h * .72)}Z" fill="${D(i % 2 ? '#5f9a4c' : '#87b85c', tk)}"/>`; } if(j === 1 || j === 3) g += `<ellipse cx="${f(x + (j - 2) * R * .3)}" cy="${f(y - R * k * .86)}" rx="${f(R * .6)}" ry="${f(R * .035)}" fill="#ffffff" opacity=".2"/>`; });
    }
    if(kind === 'arctic'){
      g += `<path d="M${f(x - R)} ${f(y)}L${f(x - R * .7)} ${f(y - R * .26)}L${f(x - R * .5)} ${f(y - R * .18)}L${f(x - R * .22)} ${f(y - R * .5)}L${f(x - R * .02)} ${f(y - R * .3)}L${f(x + R * .2)} ${f(y - R * .56)}L${f(x + R * .44)} ${f(y - R * .24)}L${f(x + R * .6)} ${f(y - R * .32)}L${f(x + R)} ${f(y)}Z" fill="${D('#ffffff', tk)}"/><path d="M${f(x - R * .22)} ${f(y - R * .5)}L${f(x - R * .02)} ${f(y - R * .3)}L${f(x - R * .08)} ${f(y)}L${f(x - R * .18)} ${f(y - R * .26)}ZM${f(x + R * .2)} ${f(y - R * .56)}L${f(x + R * .44)} ${f(y - R * .24)}L${f(x + R * .4)} ${f(y)}L${f(x + R * .26)} ${f(y - R * .28)}Z" fill="${D('#9cc4de', tk)}"/>` + el(0, '#eef6fb');
      [-.4, -.3, .35].forEach(a => { g += `<path d="M${f(x + R * a - 2)} ${f(y + 1)}a2 1.8 0 0 1 4 0Z" fill="${D('#d8a060', tk)}"/>`; }); for(let i = 0; i < 40; i++) g += `<circle cx="${f(gx())}" cy="${f(y - r() * R * .9)}" r=".5" fill="#ffffff" opacity=".9"/>`;
    }
    if(kind === 'desert'){
      g += `<path d="M${f(x + R * .1)} ${f(y)}L${f(x + R * .15)} ${f(y - R * .3)}L${f(x + R * .36)} ${f(y - R * .32)}L${f(x + R * .44)} ${f(y)}ZM${f(x - R * .55)} ${f(y)}L${f(x - R * .5)} ${f(y - R * .2)}L${f(x - R * .4)} ${f(y - R * .21)}L${f(x - R * .34)} ${f(y)}Z" fill="${D('#b4703e', tk)}"/>`;
      [[.2, '#ecc07c'], [.12, '#e0ac62'], [.04, '#d09850']].forEach(([k, c], j) => { const p = []; for(let i = 0; i <= 10; i++) p.push([x - R + R * 2 * i / 10, y - R * k * (i % 2 ? 1.2 : .5) * (.7 + r() * .5)]); g += `<path d="${v.smooth(p)}L${f(x + R)} ${f(y + ry)}H${f(x - R)}Z" fill="${D(c, tk)}"/>`; }); line(16, 0, a => `<rect x="${f(a)}" y="${f(y - r() * R * .08)}" width="1" height="${f(1.5 + r() * 2)}" fill="${D('#5a7a48', tk)}"/>`);
    }
    if(kind === 'temperate'){
      g += el(0, '#8fb45c'); [['#c8d08a', .24], ['#a8c070', .15], ['#8fb45c', .07]].forEach(([c, k]) => { const p = []; for(let i = 0; i <= 8; i++) p.push([x - R + R * 2 * i / 8, y - R * k * (.7 + r() * .6)]); g += `<path d="${v.smooth(p)}L${f(x + R)} ${f(y + ry)}H${f(x - R)}Z" fill="${D(c, tk)}"/>`; for(let i = 0; i < 30; i++){ const a = gx(), h = R * (.045 + r() * .04), b = y - R * k * .62 + r() * R * .06; g += `<path d="M${f(a)} ${f(b)}v${f(-h * .5)}" stroke="${D('#7a5a40', tk)}" stroke-width=".7"/><ellipse cx="${f(a)}" cy="${f(b - h * .7)}" rx="${f(h * .36)}" ry="${f(h * .42)}" fill="${D(['#6f9a48', '#d8923a', '#c8653a', '#86a850', '#e0b04a'][Math.floor(r() * 5)], tk)}"/>`; } });
    }
    g += `</g>`;
    if(N > .15) g += `<path d="${shell}" fill="${{ ocean:'#5ad4ff', tropical:'#a8e08a', arctic:'#dff2ff', desert:'#ffcf8a', temperate:'#ffeab0' }[kind]}" opacity="${(N * .2).toFixed(2)}"/>`;
    g += `<path d="${tdGeoDome(x, y, R, tl, kind.length * .37, false, R > 100 ? 11 : 9)}" stroke="${tdMix(D('#ffffff', tk), '#a8c4dc', N * .6)}" stroke-width="${f(.4 + R / 330)}" fill="none" opacity="${(.42 + .1 * N).toFixed(2)}"/><path d="${shell}" fill="none" stroke="${D('#ffffff', tk)}" stroke-width="1.6"/><path d="M${f(x - R)} ${f(y)} A${R} ${f(ry)} 0 0 0 ${f(x + R)} ${f(y)} V${f(y + R * .06)} A${R} ${f(ry)} 0 0 1 ${f(x - R)} ${f(y + R * .06)}Z" fill="${v.grad(D('#f4f7f6', tk), D('#8fa5a4', tk))}"/><path d="M${f(x - R)} ${f(y + R * .03)} A${R} ${f(ry)} 0 0 0 ${f(x + R)} ${f(y + R * .03)}" stroke="${N > .2 ? '#fff0c0' : D('#4f8a8a', tk)}" stroke-width="1.1" fill="none" stroke-dasharray="3 3"/>`;
    // 縁に並ぶ研究棟（3階建て）と、出入口。ドームの大きさの目安になる
    { const u = R / 150; for(let i = 0; i < 34; i++){ const a = Math.PI * (.06 + .88 * (i + r() * .5) / 34), q = x + Math.cos(a) * R * 1.02, b = y + Math.sin(a) * ry * 1.04 + R * .05, w = (8 + r() * 14) * u, h = (7 + r() * 9) * u; g += `<rect x="${f(q - w / 2)}" y="${f(b - h)}" width="${f(w)}" height="${f(h)}" fill="${D(i % 4 ? '#f4f8f6' : '#a8d0c8', tk)}"/><path d="M${f(q - w / 2 + .6)} ${f(b - h * .55)}h${f(w - 1.2)}" stroke="${N > .2 ? '#ffe6a4' : D('#5f8f90', tk)}" stroke-width="${f(Math.max(.6, 1.6 * u))}"/>`; } }
    g += `<path d="M${f(x - R * .78)} ${f(y - R * .36)} A${f(R * .9)} ${f(R * .9)} 0 0 1 ${f(x - R * .3)} ${f(y - R * .84)}" stroke="#ffffff" stroke-width="${f(R * .05)}" fill="none" opacity="${(.12 + .22 * L).toFixed(2)}" stroke-linecap="round"/>`;
    return g;
  };
  // ドームをつなぐ、透きとおった通路（柱で水の上を渡る）
  const tube = (x0, y0, x1, y1, w, t) => { let g = ''; for(let i = 1; i < 6; i++){ const k = i / 6, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k; g += `<rect x="${f(x - 1)}" y="${f(y)}" width="2" height="${f(w * 2)}" fill="${D('#8fa5a4', t)}"/>`; } return g + `<path d="M${f(x0)} ${f(y0)} L${f(x1)} ${f(y1)}" stroke="${D('#f4faf9', t)}" stroke-width="${w}"/><path d="M${f(x0)} ${f(y0)} L${f(x1)} ${f(y1)}" stroke="${N > .2 ? '#ffeab0' : D('#7fb8b8', t)}" stroke-width="${f(w * .55)}" stroke-dasharray="5 1.4"/>`; };
  out.push(tube(W * .3, hy + 22, W * .5, hy + 16, 4, .4), tube(W * .5, hy + 16, W * .68, hy + 26, 4, .4));
  out.push(dome(W * .325, hy + 24, 48, .34, 'desert'), dome(W * .5, hy + 14, 46, .28, 'arctic'));
  for(let i = 0; i < 9; i++) out.push(palm(W * (.4 + r() * .22), hy + 34 + r() * 8, 13 + r() * 8, .42));
  out.push(dome(W * .655, hy + 40, 62, .46, 'temperate'));
  out.push(tube(W * .3, hy + 70, W * .475, hy + 88, 7, .66), tube(W * .525, hy + 88, W * .67, hy + 80, 7, .66));
  // 湖をゆく渡し舟（長さ12m）と航跡
  [[.4, 62, 1], [.62, 74, -1], [.47, 104, 1]].forEach(([k, dy, d]) => { const x = W * k, y = hy + dy, u = .35 + dy / 160; out.push(`<path d="M${f(x - d * 5 * u)} ${f(y)}l${f(-d * 26 * u)} ${f(-2 * u)}m${f(d * 26 * u)} ${f(2 * u)}l${f(-d * 24 * u)} ${f(3 * u)}" stroke="#ffffff" stroke-width=".8" opacity=".5"/><path d="M${f(x - 6 * u)} ${f(y - 2 * u)}h${f(12 * u)}l${f(d > 0 ? 1.5 * u : -1 * u)} ${f(-.4)}l${f(d > 0 ? -3 * u : -.5 * u)} ${f(3 * u)}h${f(-9 * u)}Z" fill="${D('#f8fafa', .7)}"/><rect x="${f(x - 3 * u)}" y="${f(y - 5 * u)}" width="${f(6 * u)}" height="${f(3 * u)}" fill="${D('#4f8a90', .7)}"/>`); });
  out.push(dome(W * .1, hy + 74, 138, .72, 'tropical'), dome(W * .905, hy + 80, 144, .76, 'ocean'));
  // 手前はセントラルドームの中：人工の森、水路、生態循環施設の塔
  const nk = .24 + .76 * L, nv = tdHex('#0a1022'), m = nk * .92, of = i => (((1 - nk) * nv[i]) / 255).toFixed(3);
  out.push(`<defs><filter id="bel-near" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${m} 0 0 0 ${of(0)} 0 ${m} 0 0 ${of(1)} 0 0 ${m} 0 ${of(2)} 0 0 0 1 0"/></filter></defs>`);
  out.push(`<path d="M-20 ${f(H * .8)} Q${W * .3} ${f(H * .74)} ${W * .5} ${f(H * .77)} T${W + 20} ${f(H * .79)} V${H + 10} H-20Z" fill="${v.grad(D('#7fae62', .8), D('#3f7a48', .9))}"/>`);
  out.push(tdFutureTower(v, W * .5, H * .86, 54, H * .42, k => .5 - .2 * k + .04 * Math.cos(k * 9), { c:[D('#ffffff', .85), D('#d6e4e0', .85), D('#8fa8a4', .85)], glass:D('#5f9a98', .85), n:30, winOn:'#ffeab0', cap:'dome', capC:D('#7fc4bc', .85), terr:[[.1, 40, D('#4f9a4a', .85)], [.32, 26, D('#5aa856', .85)], [.56, 20, D('#4f9a4a', .85)], [.78, 13, D('#5aa856', .85)]], disc:D('#f4faf7', .85), discD:D('#9ab4ae', .85), rl }));
  // 水路と段々の池
  out.push(`<path d="M${W * .44} ${H * .855} C${W * .36} ${H * .88} ${W * .4} ${H * .93} ${W * .26} ${H + 10} H${W * .6} C${W * .5} ${H * .94} ${W * .6} ${H * .88} ${W * .55} ${H * .855}Z" fill="${v.grad(D('#8fd4d8', .85), D('#2f8a94', .95))}"/><path d="M${W * .42} ${H * .9} q30 5 74 0 M${W * .36} ${H * .95} q50 6 110 0" stroke="#ffffff" stroke-width="1.3" fill="none" opacity=".5"/>`);
  const near = []; for(let i = 0; i < 26; i++){ const side = i % 2 ? 1 : -1, d = .1 + r() * .44, x = W * (.5 + side * d), h = 44 + r() * 40 + d * 70; near.push([H * (.86 + d * .32 + r() * .06), x, h, ['broad1', 'broad2', 'broad3', 'broad4', 'broad5', 'conifer2'][Math.floor(r() * 6)]]); }
  near.sort((a, b) => a[0] - b[0]).forEach(([y, x, h, n]) => out.push(tdPlant(n, x, y, h, 'filter="url(#bel-near)"')));
  // 観察用の木の歩道と、記録をとる人
  const wd = c => D(c, .95);
  out.push(`<path d="M-10 ${H * .955} C${W * .2} ${H * .9} ${W * .34} ${H * .92} ${W * .47} ${H * .93} T${W + 10} ${H * .95} v9 C${W * .8} ${H * .96} ${W * .6} ${H * .955} ${W * .47} ${H * .954} S${W * .2} ${H * .925} -10 ${H * .98}Z" fill="${wd('#b08a5c')}"/>`);
  for(let i = 0; i <= 26; i++){ const k = i / 26, x = -10 + (W + 20) * k, y = H * (.955 - .035 * Math.sin(Math.PI * Math.min(1, k * 1.5)) - .012 * Math.sin(Math.PI * k)); out.push(`<path d="M${f(x)} ${f(y + 3)} v-13" stroke="${wd('#8a6840')}" stroke-width="1.6"/>`); }
  [[.39, '#3f7a78', 1], [.42, '#e8efe8', .92], [.63, '#c87848', 1]].forEach(([k, c, q]) => { const x = W * k, y = H * .935; out.push(`<path d="M${f(x - 3 * q)} ${f(y)} v${f(-9 * q)} h${f(6 * q)} v${f(9 * q)}Z" fill="${wd('#3a4048')}"/><path d="M${f(x - 4 * q)} ${f(y - 8 * q)} q0 ${f(-10 * q)} ${f(4 * q)} ${f(-10 * q)} t${f(4 * q)} ${f(10 * q)}Z" fill="${wd(c)}"/><circle cx="${f(x)}" cy="${f(y - 20.5 * q)}" r="${f(3 * q)}" fill="${wd('#d8a888')}"/><path d="M${f(x - 3 * q)} ${f(y - 21 * q)} q3 -5 6 0Z" fill="${wd('#3a2a20')}"/><rect x="${f(x + 3 * q)}" y="${f(y - 15 * q)}" width="${f(5 * q)}" height="${f(3.4 * q)}" fill="${wd('#f4efe0')}"/>`); });
  // 頭の上から覆うセントラルドームの骨（太い管と、膜のかすかな光）
  const big = tdGeoDome(W / 2, H * 1.02, W * .86, .06, .2, true);
  out.push(`<path d="${big}" stroke="${tdMix('#9fb8bc', '#5a7488', N)}" stroke-width="2.4" fill="none" opacity=".25" transform="translate(0 1.4)"/><path d="${big}" stroke="${tdMix('#ffffff', '#a8c0d4', N)}" stroke-width="1.7" fill="none" opacity="${(.3 + .12 * L).toFixed(2)}"/>`);
  out.push(v.birds(H * .22, 5, 3.6, .7), v.birds(H * .36, 3, 2.6, .5));
  return v.done();
};

/* ヲンヘード：首都イーテスタ。山と湖の手前に巨大市場、百層屋台街、湯気 */
/* チリルド・アイルツア：首都ホクナルツア。氷河、氷の建物、数百年分の氷彫刻。雪は止んでいる */
TD_VIEWS['chiriludo-ailtsua'] = (W, H, L, ph, wx) => {
  // 首都ホクナルツアの広場。雪は止んでいる（現在の異変）ので、降る雪は描かない。
  // 実物にならう：氷の建物は、白く濁った雪氷（スナイス）の壁と、澄んだ青い氷の塊の組み合わせ。アーチで支える。
  // 古い氷像は壊さず残すので、角が丸くなって雪をかぶったものと、切り口の鋭い新しいものが並ぶ
  const v = tdLS(W, H, L, ph, 'chiriludo'), { r, N, out } = v;
  const defs = []; let gid = 0;
  // 氷は内側から光るので、夜もあまり暗くしない
  const ice = (c, t) => tdMix(v.hz, tdMix(c, '#24407a', N * .42), .3 + .7 * t);
  const snow = t => tdMix(v.hz, tdMix('#fbfdff', '#5f78b4', N * .62), .3 + .7 * t);
  const snowS = t => tdMix(v.hz, tdMix('#c9dcec', '#33497f', N * .7), .3 + .7 * t);
  const f1 = n => n.toFixed(1);
  const horizon = H * .6;

  // ---- 遠くの雪山（稜線は尖り、片側に青い影）----
  const range = (base, amp, n, t) => {
    const pts = []; for(let i = 0; i <= n; i++) pts.push([-30 + (W + 60) * i / n, base - amp * (i % 2 ? .55 + r() * .45 : .1 + r() * .35)]);
    out.push(`<path d="M${pts.map(p => p.map(f1).join(' ')).join(' L')} L${W + 30} ${base + 50} L-30 ${base + 50}Z" fill="${tdMix(snow(t), ph.bottom, .3)}"/>`);
    for(let i = 1; i < n; i += 2){ const p = pts[i], q = pts[i + 1]; out.push(`<path d="M${p.map(f1).join(' ')} L${q.map(f1).join(' ')} L${f1(p[0] + (q[0] - p[0]) * .35)} ${f1(base + 6)} L${f1(p[0] - 5)} ${f1(p[1] + (base - p[1]) * .55)} L${f1(p[0] + 5)} ${f1(p[1] + (base - p[1]) * .3)}Z" fill="${tdMix(snowS(t), ph.bottom, .2)}" opacity=".8"/>`); }
  };
  range(horizon, 120, 10, .25); range(horizon + 4, 66, 14, .42);
  out.push(v.mist(horizon - 50, 70, .5));

  // ---- 氷の塔 ----
  // prof: [高さの割合, 半幅の割合, 棚(1なら雪が積もる)]
  const tower = (x, base, w, h, t, prof, o) => {
    o = o || {}; const id = `ci-${gid++}`;
    const j = () => 1 + (r() - .5) * (o.rough || .08);
    const Lp = prof.map(([k, ww]) => [x - w / 2 * ww * j(), base - h * k]), Rp = prof.map(([k, ww]) => [x + w / 2 * ww * j(), base - h * k]).reverse();
    const line = p => o.sharp ? 'L' + p.map(q => q.map(f1).join(' ')).join(' L') : v.smooth(p).replace(/^M/, 'L');
    const d = `M${Lp[0].map(f1).join(' ')} ${line(Lp)} ${line(Rp)}Z`;
    defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath><linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="${ice('#e4f5fd', t)}"/><stop offset=".22" stop-color="${ice('#9ccfea', t)}"/><stop offset=".48" stop-color="${ice('#c9ecfa', t)}"/><stop offset=".72" stop-color="${ice('#5fa6d0', t)}"/><stop offset="1" stop-color="${ice('#a9d6ec', t)}"/></linearGradient>`);
    let g = `<path d="${d}" fill="url(#${id}g)"/><g clip-path="url(#${id})">`;
    // 内側の光（氷の中の明かりが透ける）
    g += v.glow(x - w * .08, base - h * .42, w * .42, h * .5, '#d8f8ff', (.35 + .5 * N) * (.4 + .6 * t));
    // 縦の溝と、澄んだ氷の深い青の帯
    for(let k = 0; k < Math.max(4, w / 7); k++){ const fx = x - w * .55 + r() * w * 1.1, len = h * (.25 + r() * .6), y0 = base - r() * h * .5; g += `<path d="M${f1(fx)} ${f1(y0)} q${f1((r() - .5) * 6)} ${f1(-len / 2)} ${f1((x - fx) * .16)} ${f1(-len)}" stroke="${r() < .45 ? ice('#3d86b8', t) : '#ffffff'}" stroke-width="${f1(.7 + r() * w * .05)}" fill="none" opacity="${(.18 + r() * .28).toFixed(2)}" stroke-linecap="round"/>`; }
    // 積んだ氷の塊の継ぎ目
    if(o.seams) for(let y = base - o.seams, i = 0; y > base - h; y -= o.seams, i++){ g += `<path d="M${f1(x - w)} ${f1(y)} L${f1(x + w)} ${f1(y - 1.5)}" stroke="#ffffff" stroke-width=".8" opacity=".38"/>`; for(let q = 0; q < 3; q++) g += `<path d="M${f1(x - w * .5 + (q + (i % 2) * .5) * w * .36)} ${f1(y)} v${f1(o.seams)}" stroke="#ffffff" stroke-width=".6" opacity=".3"/>`; }
    // 割れ面のひかり
    if(o.sharp) for(let k = 0; k < 7; k++){ const fx = x - w * .4 + r() * w * .7, fy = base - h * (.1 + r() * .8), s1 = w * (.16 + r() * .2); g += `<path d="M${f1(fx)} ${f1(fy)} l${f1(s1)} ${f1(-s1 * (.6 + r()))} l${f1(s1 * .5)} ${f1(s1 * 1.4)} l${f1(-s1 * .8)} ${f1(s1 * .9)}Z" fill="${r() < .5 ? '#ffffff' : ice('#3f8fc4', t)}" opacity="${(.06 + r() * .12).toFixed(2)}"/>`; }
    g += `<rect x="${f1(x + w * .2)}" y="${f1(base - h)}" width="${f1(w)}" height="${f1(h)}" fill="${ice('#1f5488', t)}" opacity=".2"/></g>`;
    // 棚に積もった雪と、下がるつらら
    prof.forEach(([k, ww, ledge]) => { if(!ledge) return; const y = base - h * k, hw = w / 2 * ww * 1.04, th = Math.max(1.6, w * .06);
      let ic = ''; for(let q = -hw + 2; q < hw - 1; q += Math.max(2.4, w * .07)) if(r() < .7) ic += `M${f1(x + q)} ${f1(y + 1)} l${f1(th * .45)} 0 l${f1(-th * .2)} ${f1(th * (1 + r() * 2))}Z `;
      g += `<path d="${ic}" fill="${ice('#d8f1fc', t)}" opacity=".9"/><path d="M${f1(x - hw)} ${f1(y + 1)} Q${f1(x - hw * .8)} ${f1(y - th * 1.5)} ${f1(x - hw * .2)} ${f1(y - th)} Q${f1(x + hw * .5)} ${f1(y - th * 1.9)} ${f1(x + hw)} ${f1(y + 1)} Q${f1(x)} ${f1(y + th * .9)} ${f1(x - hw)} ${f1(y + 1)}Z" fill="${snow(t)}"/>`; });
    // 縁のひかり
    g += `<path d="M${Lp[0].map(f1).join(' ')} ${line(Lp)}" stroke="#ffffff" stroke-width="${f1(.6 + t)}" fill="none" opacity=".65"/>`;
    if(N > .3 && o.win !== 0) for(let k = 0; k < (o.win || 8); k++){ const yy = base - h * (.04 + r() * .5); g += `<rect x="${f1(x - w * .28 + r() * w * .5)}" y="${f1(yy)}" width="${f1(1 + t * 1.4)}" height="${f1(1.6 + t * 2)}" rx=".8" fill="#fff0cf" opacity="${(.5 + .4 * r()).toFixed(2)}"/>`; }
    return g;
  };
  const SPIRE = [[0, 1.1], [.2, .95], [.22, 1.25, 1], [.26, .82], [.46, .7], [.48, .95, 1], [.52, .52], [.68, .42], [.7, .56, 1], [.73, .26], [.86, .15], [1, .02]];
  const CANDLE = [[0, 1.25], [.1, 1.08], [.24, .92], [.4, .84], [.52, .66], [.62, .6], [.72, .4], [.8, .22], [.9, .1], [1, .01]];
  const SLAB = [[0, 1.1], [.3, 1], [.55, .97], [.8, .9], [.9, .86], [.96, .62], [1, .2]];
  const DOME = [[0, 1.1], [.45, 1], [.48, 1.18, 1], [.55, .95], [.75, .78], [.9, .42], [1, .05]];

  // 遠景の塔
  for(let i = 0; i < 9; i++){ const x = W * (.04 + i * .118 + (r() - .5) * .05); out.push(tower(x, horizon + 6, 13 + r() * 9, 50 + r() * 70, .3, i % 3 ? CANDLE : SPIRE, { win:3 })); }
  out.push(v.mist(horizon - 40, 56, .45));
  // 中景
  out.push(tower(W * .47, horizon + 20, 50, H * .52, .62, SPIRE, { win:12 }));
  out.push(tower(W * .7, horizon + 18, 54, H * .5, .62, CANDLE, { rough:.2, win:12 }));
  out.push(tower(W * .885, horizon + 22, 44, H * .58, .7, SPIRE, { win:10 }));
  out.push(tower(W * .59, horizon + 20, 58, 46, .66, DOME, { win:8 }), tower(W * .8, horizon + 22, 46, 38, .68, DOME, { win:6 }));

  // ---- 天界氷廊：広場の奥を横切るアーチの回廊 ----
  const gy = H * .755, gh = 52, aw = 46, top = gy - gh;
  let arch = `M-10 ${f1(top)} L${W + 10} ${f1(top)} L${W + 10} ${f1(gy)} `;
  for(let x = W + 10 - 7; x > -10 - aw; x -= aw) arch += `L${f1(x)} ${f1(gy)} L${f1(x)} ${f1(gy - 20)} Q${f1(x)} ${f1(gy - 41)} ${f1(x - (aw - 10) / 2)} ${f1(gy - 41)} Q${f1(x - aw + 10)} ${f1(gy - 41)} ${f1(x - aw + 10)} ${f1(gy - 20)} L${f1(x - aw + 10)} ${f1(gy)} `;
  arch += 'Z';
  out.push(`<rect x="-10" y="${f1(top + 6)}" width="${W + 20}" height="${gh - 6}" fill="${ice('#3f7fae', .6)}" opacity=".5"/>`);
  if(N > .2) for(let x = W - 14; x > -20; x -= aw) out.push(v.glow(x - aw / 2 + 4, gy - 14, 17, 22, '#ffe6b8', (N * .6).toFixed(2)));
  out.push(`<path d="${arch}" fill="${v.grad(ice('#e9f7fe', .8), ice('#8fc6e4', .8))}" fill-rule="evenodd"/>`);
  let sm = ''; for(let x = -10; x < W; x += 23) sm += `M${x} ${f1(top + 2)} v9 `; sm += `M-10 ${f1(top + 11)} H${W + 10}`;
  out.push(`<path d="${sm}" stroke="#ffffff" stroke-width=".8" opacity=".5"/>`);
  const cap = []; for(let i = 0; i <= 18; i++) cap.push([-10 + (W + 20) * i / 18, top - 2 - r() * 4]);
  out.push(`<path d="${v.smooth(cap)} L${W + 10} ${f1(top + 2.5)} L-10 ${f1(top + 2.5)}Z" fill="${snow(.85)}"/>`);

  // ---- 広場の雪 ----
  out.push(`<rect x="-10" y="${f1(gy - .5)}" width="${W + 20}" height="${f1(Math.max(0, H - gy + 12))}" fill="${v.grad(snowS(.85), snow(1))}"/>`);
  for(let i = 0; i < 16; i++){ const y = gy + 4 + Math.pow(r(), .8) * (H - gy), k = (y - gy) / (H - gy); out.push(`<ellipse cx="${f1(r() * W)}" cy="${f1(y)}" rx="${f1(30 + k * 90)}" ry="${f1(1.2 + k * 4)}" fill="${r() < .5 ? snow(1) : snowS(1)}" opacity=".5"/>`); }

  // 左手前：巨大な氷の塔（上は窓の外まで続く）。澄んだ青い氷の塊を積んでいる
  out.push(`<ellipse cx="${f1(W * .2)}" cy="${f1(H * .85)}" rx="100" ry="9" fill="${ice('#3a6fa0', 1)}" opacity=".3"/>`);
  out.push(tower(W * .19, H * .85, 104, H * 1.02, .95, SLAB, { sharp:true, seams:30, rough:.1, win:0 }));
  const bank = (x, y, w, h) => `<path d="M${f1(x - w)} ${f1(y)} Q${f1(x - w * .6)} ${f1(y - h)} ${f1(x)} ${f1(y - h * .8)} Q${f1(x + w * .55)} ${f1(y - h * 1.1)} ${f1(x + w)} ${f1(y)} Q${f1(x)} ${f1(y + h * .5)} ${f1(x - w)} ${f1(y)}Z" fill="${v.grad(snow(1), snowS(1))}"/>`;
  out.push(bank(W * .19, H * .855, 78, 13));

  // 古い氷像：角が丸くなり、頭と背に雪をかぶった大きな犬（座り姿）
  { const x = W * .865, y = H * .93, k = 1.05, P = (a, b) => `${f1(x + a * k)} ${f1(y + b * k)}`;
    out.push(`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="46" ry="6" fill="${ice('#3a6fa0', 1)}" opacity=".3"/><path d="M${P(-34, 0)} L${P(-32, -14)} L${P(32, -14)} L${P(34, 0)}Z" fill="${v.grad(ice('#cfeaf7', 1), ice('#7fb8da', 1))}"/>`);
    const dog = `M${P(20, -14)} C${P(28, -30)} ${P(24, -50)} ${P(8, -58)} C${P(4, -62)} ${P(2, -68)} ${P(3, -76)} L${P(-1, -84)} L${P(-6, -78)} C${P(-14, -78)} ${P(-18, -73)} ${P(-20, -68)} L${P(-30, -64)} C${P(-31, -60)} ${P(-27, -58)} ${P(-19, -58)} C${P(-17, -50)} ${P(-17, -40)} ${P(-15, -28)} L${P(-18, -14)}Z`;
    out.push(`<path d="${dog}" fill="${v.grad(ice('#e8f6fd', 1), ice('#7fbfe2', 1), true)}"/><path d="M${P(20, -15)} C${P(30, -12)} ${P(36, -20)} ${P(30, -28)}" stroke="${ice('#a9d8ee', 1)}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M${P(-4, -16)} C${P(-6, -30)} ${P(-4, -40)} ${P(2, -46)} M${P(8, -16)} C${P(4, -26)} ${P(10, -36)} ${P(18, -34)}" stroke="#ffffff" stroke-width="1.6" fill="none" opacity=".55"/>`);
    out.push(`<path d="M${P(24, -42)} C${P(18, -56)} ${P(8, -60)} ${P(3, -64)} C${P(8, -52)} ${P(14, -46)} ${P(24, -42)}Z M${P(3, -77)} L${P(-1, -86)} L${P(-7, -79)} C${P(-14, -80)} ${P(-18, -75)} ${P(-19, -71)} C${P(-10, -75)} ${P(-4, -75)} ${P(3, -77)}Z" fill="${snow(1)}"/>`);
    out.push(bank(x, y + 2, 44, 7)); }

  // 人と犬ぞり（遠くに小さく。急がない国なので数は少ない）
  const man = (x, y, s, c) => `<path d="M${f1(x - s * .2)} ${f1(y)} L${f1(x - s * .24)} ${f1(y - s * .7)} Q${f1(x)} ${f1(y - s * .92)} ${f1(x + s * .24)} ${f1(y - s * .7)} L${f1(x + s * .2)} ${f1(y)} L${f1(x + s * .05)} ${f1(y)} L${f1(x)} ${f1(y - s * .3)} L${f1(x - s * .05)} ${f1(y)}Z" fill="${v.night(c)}"/><circle cx="${f1(x)}" cy="${f1(y - s * .92)}" r="${f1(s * .15)}" fill="${v.night(tdMix(c, '#ffffff', .25))}"/><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(s * .4)}" ry="${f1(s * .06)}" fill="${ice('#3a6fa0', 1)}" opacity=".35"/>`;
  [[.42, .81, 15, '#7a5a4a'], [.445, .812, 15, '#4a6a8a'], [.635, .795, 12, '#8a4a4a'], [.73, .83, 17, '#5a5a6a'], [.755, .832, 11, '#c08a4a']].forEach(([a, b, s, c]) => out.push(man(W * a, H * b, s, c)));
  const hd = (x, y, s) => `<path d="M${f1(x - s)} ${f1(y - s * .55)} q${f1(-s * .3)} ${f1(-s * .5)} ${f1(s * .1)} ${f1(-s * .6)} q0 ${f1(s * .3)} ${f1(s * .2)} ${f1(s * .3)} L${f1(x + s * .5)} ${f1(y - s * .85)} l${f1(s * .15)} ${f1(-s * .35)} l${f1(s * .2)} ${f1(s * .2)} l${f1(s * .4)} ${f1(s * .25)} l${f1(-s * .4)} ${f1(s * .15)} L${f1(x + s * .6)} ${f1(y - s * .4)} L${f1(x + s * .75)} ${f1(y)} h${f1(-s * .16)} L${f1(x + s * .35)} ${f1(y - s * .35)} L${f1(x - s * .55)} ${f1(y - s * .35)} L${f1(x - s * .5)} ${f1(y)} h${f1(-s * .16)}Z" fill="${tdMix(v.night('#8a7660'), '#ffffff', .05)}"/>`;
  { const y = H * .9, x = W * .33; out.push(`<path d="M${f1(x - 6)} ${f1(y - 8)} L${f1(x + 64)} ${f1(y - 7)}" stroke="${v.night('#5a4636')}" stroke-width=".9"/>`, hd(x + 24, y, 9), hd(x + 43, y - 1, 9), hd(x + 62, y, 9));
    out.push(`<path d="M${f1(x - 44)} ${f1(y)} H${f1(x - 6)} q6 0 6 -7" stroke="${v.night('#7a5636')}" stroke-width="2" fill="none"/><path d="M${f1(x - 40)} ${f1(y - 6)} H${f1(x - 6)} M${f1(x - 38)} ${f1(y)} V${f1(y - 17)} M${f1(x - 26)} ${f1(y)} v-6 M${f1(x - 12)} ${f1(y)} v-6" stroke="${v.night('#7a5636')}" stroke-width="1.6"/><rect x="${f1(x - 32)}" y="${f1(y - 14)}" width="22" height="8" rx="2" fill="${v.night('#a8584a')}"/>`, man(x - 41, y - 1, 21, '#4a5a78')); }
  // 雪に埋めた氷の灯り
  [[.33, .8], [.55, .79], [.68, .87], [.47, .84]].forEach(([a, b]) => { const x = W * a, y = H * b, s = 3 + (b - .78) * 24; if(N > .15) out.push(v.glow(x, y - s, s * 5, s * 2.6, '#fff0cc', (.25 + N * .55).toFixed(2))); out.push(`<path d="M${f1(x - s)} ${f1(y)} L${f1(x - s * .7)} ${f1(y - s * 1.7)} L${f1(x + s * .7)} ${f1(y - s * 1.7)} L${f1(x + s)} ${f1(y)}Z" fill="${N > .15 ? '#fff4d8' : ice('#cfeefb', 1)}" opacity=".92"/><path d="M${f1(x - s)} ${f1(y - s * 1.7)} q${f1(s)} ${f1(-s * .8)} ${f1(s * 2)} 0Z" fill="${snow(1)}"/>`); });
  // 右端の手前の雪だまり
  out.push(bank(W * .02, H * 1.02, 120, 20), bank(W * .99, H * 1.02, 90, 14));
  out.push(v.birds(H * .16, 4, 3.2, .5));
  out.unshift(`<defs>${defs.join('')}</defs>`);
  return v.done();
};

/* タスメニオ：ルハータの高床の家から、礁湖の向こうのタハルン（隕石島）を見る
   実物にならう：浅い礁湖は白い砂に光が返ってターコイズ、深い所は濃い青。礁の縁は白く波が砕ける。
   礁湖の明るい水色は、低い雲の底にうっすら映る。高床の家は杭の上に建ち、板の通路でつながる */
/* tasumenio：下の「8c」にある */

/* フーモラ・スカイピル：成層圏の空中都市。足元の雲海、頭上の黄色い円環、中央の層状都市フレモア */
TD_VIEWS['fumora-skypill'] = (W, H, L, ph, wx) => {
  // 成層圏の円環都市。向かいに回転軸の首都フレモア（層状の巨大垂直都市）、まわりに円環でつながる都市群、足もとは雲海。
  // 巨大な空気ドームの骨がうっすら見える。移動はすべて自動（空路のポッドと輸送機）
  const v = tdLS(W, H, L, ph, 'fumora'), { r, N, out } = v; v.N = N; v.L = L;
  const rl = tdRand('fm-light'), f = n => n.toFixed(1);
  const D = (c, t) => tdMix(v.hz, tdMix(c, '#101c3c', N * .62), .16 + .84 * t);
  const gold = t => tdMix(D('#eec52a', t), '#ffd94a', N * .3), goldD = t => D('#9a7412', t), goldL = t => tdMix(D('#ffe98a', t), '#fff0a0', N * .3);
  const cx = W * .47, seaY = H * .8;
  // 成層圏：上ほど濃い空
  out.push(`<rect x="-10" y="-10" width="${W + 20}" height="${H * .5}" fill="${v.grad(tdMix(ph.top, '#0a1c4a', .55), 'rgba(20,50,120,0)')}" opacity=".12"/>`);
  // 空気ドームの骨
  [.0, .16, .34].forEach((k, i) => out.push(`<path d="M${f(-W * (.25 - k))} ${H} C${f(-W * (.1 - k))} ${f(-H * .28)} ${f(W * (1.1 - k))} ${f(-H * .28)} ${f(W * (1.25 - k))} ${H}" stroke="#ffffff" stroke-width="${1.3 - i * .3}" fill="none" opacity="${(.2 + .1 * N).toFixed(2)}"/>`));
  out.push(`<path d="M-20 ${f(H * .3)} Q${W / 2} ${f(H * .13)} ${W + 20} ${f(H * .3)}" stroke="#ffffff" stroke-width=".8" fill="none" opacity=".22"/>`);
  // 雲海（奥）
  const sea = (y, amp, t, op) => { const pts = []; for(let i = 0; i <= 12; i++) pts.push([-20 + (W + 40) * i / 12, y - amp * r()]); const c = tdMix(v.hz, tdMix('#ffffff', '#31457e', N * .85), .35 + .65 * t); return `<path d="${v.smooth(pts)} L${W + 20} ${H + 10} L-20 ${H + 10}Z" fill="${v.grad(c, tdMix(c, ph.top, .35))}" opacity="${op}"/>`; };
  out.push(sea(H * .7, 10, .2, .9));

  // ---- 円環でつながる都市群（奥の弧の上に並ぶ）----
  const ringY = x => H * .52 - Math.sin(Math.PI * (x + 60) / (W + 120)) * H * .1;
  const rp = []; for(let i = 0; i <= 16; i++){ const x = -20 + (W + 40) * i / 16; rp.push([x, ringY(x)]); }
  const needle = k => .5 * (1 - k * .75), slab = k => .5 * (k > .9 ? 1 - (k - .9) * 5 : 1), bulb = k => .3 + .2 * Math.sin(Math.PI * Math.min(1, k * 1.15 + .05));
  for(let i = 0; i < 26; i++){
    const x = W * (i + .5) / 26 + (r() - .5) * 12, y = ringY(x) + 2, near = Math.abs(x - cx) < 60; if(near) continue;
    const h = 26 + Math.pow(r(), 1.4) * 96, w = 9 + r() * 9, kind = r(), t = .32;
    out.push(tdFutureTower(v, x, y, w, h, kind < .45 ? needle : (kind < .8 ? slab : bulb), { c:[D('#f4f8fc', t), D('#c4d2e2', t), D('#8aa0ba', t)], glass:D('#6f8fb2', t), n:Math.round(h / 7), winOn:'#fff0c0', cap:kind < .6 ? 'spire' : 'dome', capC:D(kind < .3 ? '#eec52a' : '#e8eef6', t), rl }));
  }
  out.push(`<path d="${v.smooth(rp)}" stroke="${goldD(.42)}" stroke-width="13" fill="none" transform="translate(0 6)"/><path d="${v.smooth(rp)}" stroke="${gold(.42)}" stroke-width="8" fill="none" transform="translate(0 3)"/><path d="${v.smooth(rp)}" stroke="#fff6d0" stroke-width="1.1" fill="none" transform="translate(0 4)" stroke-dasharray="7 5" class="rm-flow" opacity="${(.5 + .5 * N).toFixed(2)}"/>`);
  // 円環の下に吊られた区画
  for(let x = 14; x < W; x += 34 + r() * 16){ if(Math.abs(x - cx) < 60) continue; const y = ringY(x) + 12, h = 9 + r() * 20, w = 12 + r() * 9; out.push(`<path d="M${f(x - w / 2)} ${f(y)} H${f(x + w / 2)} L${f(x + w * .22)} ${f(y + h)} H${f(x - w * .22)}Z" fill="${v.grad(D('#c8d4e2', .4), D('#6f86a4', .4))}"/><rect x="${f(x - w * .34)}" y="${f(y + h * .3)}" width="${f(w * .68)}" height="1.4" fill="${N > .2 ? '#fff0c0' : D('#5f7fa4', .4)}" opacity=".85"/>`); }
  out.push(v.mist(H * .5, 60, .3));

  // ---- 乗り物（自動） ----
  const fly = (y, kind, d, dur, delay, t, sc) => {
    const c = D('#fbfcfe', t), c2 = D('#b4c2d4', t), acc = gold(t), win = N > .2 ? '#fff0c0' : D('#4f7fa8', t);
    let g = `<g class="${d > 0 ? 'rm-fly' : 'rm-fly-rev'}" style="animation-duration:${dur}s;animation-delay:-${delay}s"><g transform="translate(0 ${f(y)}) scale(${d * sc} ${sc})">`;
    if(kind === 'pod') g += `<path d="M-8 0 Q-8 -4.4 -1 -4.4 Q7 -4.4 9 0 Q6 3.4 -2 3.4 Q-8 3.4 -8 0Z" fill="${c}"/><path d="M-1 -3.4 Q5 -3.2 7 -.4 L-1 -.4Z" fill="${win}"/><rect x="-7" y="1.2" width="13" height="1" fill="${acc}"/>`;
    if(kind === 'bus') g += `<path d="M-34 -5 H26 Q36 -5 38 1 Q36 6 26 6 H-34 Q-38 6 -38 0 Q-38 -5 -34 -5Z" fill="${c}"/><path d="M-34 6 H26 Q33 6 36 3 H-38 Q-37 6 -34 6Z" fill="${c2}"/>${[-30, -20, -10, 0, 10, 20].map(q => `<rect x="${q}" y="-2.6" width="7.4" height="3.6" rx="1.4" fill="${win}"/>`).join('')}<rect x="-38" y="2.6" width="74" height="1.3" fill="${acc}"/>`;
    if(N > .2) g += `<circle cx="${kind === 'bus' ? 38 : 9}" cy="0" r="1.6" fill="#ffffff" class="rm-blink"/>`;
    return g + '</g></g>';
  };
  [.27, .35, .43].forEach((k, i) => { out.push(`<path d="M-20 ${f(H * k)} Q${W / 2} ${f(H * k - 16)} ${W + 20} ${f(H * k + 4)}" stroke="#ffffff" stroke-width=".9" fill="none" opacity="${(.22 + .25 * N).toFixed(2)}" stroke-dasharray="26 12" class="rm-flow"/>`); });
  for(let i = 0; i < 7; i++) out.push(fly(H * (.26 + (i % 3) * .08), 'pod', i % 2 ? -1 : 1, 26 + (i % 4) * 7, i * 6, .45, .8));

  // ---- 軸の都市フレモアの足もとに広がる、段々の街（円い大地。外側へ行くほど低く、内側ほど高層） ----
  out.push(sea(H * .74, 8, .45, .95));
  const by = H * .8, RX = 430, RY = 74, dp = q => .5 + .42 * q;                 // q：0=奥 1=手前
  const inCity = [];                                                            // [y, svg] を奥から順に重ねる
  // 大地の縁と、下に見える構造
  out.push(`<path d="M${f(cx - RX)} ${f(by)} A${RX} ${RY} 0 0 0 ${f(cx + RX)} ${f(by)} L${f(cx + RX * .9)} ${f(by + 34)} A${RX * .9} ${RY} 0 0 1 ${f(cx - RX * .9)} ${f(by + 34)}Z" fill="${v.grad(D('#8296b0', .8), D('#3c4e6c', .8))}"/><ellipse cx="${f(cx)}" cy="${f(by)}" rx="${RX}" ry="${RY}" fill="${v.grad(D('#a9bacd', .45), D('#74879f', .85))}"/>`);
  // 緑地と、金色の環状道路・放射道路
  for(let i = 0; i < 26; i++){ const a = r() * 6.283, q = .4 + r() * .54, x = cx + Math.cos(a) * RX * q, y = by + Math.sin(a) * RY * q; out.push(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(12 + r() * 24)}" ry="${f(2.4 + r() * 3.4)}" fill="${D(r() < .85 ? '#5f9a62' : '#5ab0d4', .7)}" opacity=".85"/>`); }
  const loop = (q, w, lift) => `<ellipse cx="${f(cx)}" cy="${f(by - lift + 2)}" rx="${f(RX * q)}" ry="${f(RY * q)}" fill="none" stroke="${goldD(.75)}" stroke-width="${f(w)}"/><ellipse cx="${f(cx)}" cy="${f(by - lift)}" rx="${f(RX * q)}" ry="${f(RY * q)}" fill="none" stroke="${gold(.75)}" stroke-width="${f(w * .72)}"/><ellipse cx="${f(cx)}" cy="${f(by - lift)}" rx="${f(RX * q)}" ry="${f(RY * q)}" fill="none" stroke="#fffbe0" stroke-width="1" stroke-dasharray="5 7" class="rm-flow" opacity="${(.45 + .5 * N).toFixed(2)}"/>`;
  for(let i = 0; i < 12; i++){ const a = i / 12 * 6.283 + .2; out.push(`<path d="M${f(cx + Math.cos(a) * RX * .2)} ${f(by + Math.sin(a) * RY * .2)} L${f(cx + Math.cos(a) * RX)} ${f(by + Math.sin(a) * RY)}" stroke="${D('#d8e2ec', .7)}" stroke-width="${f(1.4 + .9 * Math.max(0, Math.sin(a)))}" opacity=".8"/>`); }
  out.push(loop(.97, 4, 0), loop(.76, 4.6, 1), loop(.55, 5, 2));
  // 箱形の建物：明るい正面と暗い側面、屋上、窓の列
  const blk = (x, y, w, h, t, tone) => {
    const [cl, cd, cg] = tone, a = D(cl, t), b = D(cd, t), sd = x > cx ? -1 : 1, sw = w * .3, x0 = x - w / 2;
    let g = `<rect x="${f(x0)}" y="${f(y - h)}" width="${f(w)}" height="${f(h)}" fill="${a}"/><rect x="${f(sd > 0 ? x0 + w - sw : x0)}" y="${f(y - h)}" width="${f(sw)}" height="${f(h)}" fill="${b}"/><path d="M${f(x0)} ${f(y - h)} l${f(w * .12)} ${f(-w * .1)} h${f(w * .76)} l${f(w * .12)} ${f(w * .1)}Z" fill="${D(tdMix(cl, '#ffffff', .4), t)}"/>`;
    const fx = sd > 0 ? x0 : x0 + sw, fw = w - sw; let dark = '', lite = '';
    for(let yy = y - h + 3; yy < y - 2; yy += 3.6){ if(N > .15 && rl() < .75) lite += `M${f(fx + fw * .1)} ${f(yy)} h${f(fw * (.3 + rl() * .5))} `; else dark += `M${f(fx + fw * .1)} ${f(yy)} h${f(fw * .8)} `; }
    g += `<path d="${dark}" stroke="${D(cg, t)}" stroke-width="1.5" opacity=".8"/>`; if(lite) g += `<path d="${lite}" stroke="#ffeab0" stroke-width="1.5" stroke-dasharray="2.4 1" opacity="${(.4 + .55 * N).toFixed(2)}"/>`;
    return g;
  };
  const tones = [['#f1f4f8', '#a9b8ca', '#7f98b4'], ['#d5dfea', '#8498b2', '#5f7c9e'], ['#8ea2bd', '#4e6484', '#34496a'], ['#f3e9cf', '#b9a67c', '#9a8a68'], ['#5f7694', '#33476a', '#22344f']];
  for(let i = 0; i < 330; i++){
    const a = r() * 6.283, q = .2 + Math.pow(r(), .62) * .75; if([.55, .76, .97].some(k => Math.abs(q - k) < .022)) continue;
    const x = cx + Math.cos(a) * RX * q, s = Math.sin(a), y = by + s * RY * q; if(x < -16 || x > W + 16) continue;
    const near = .5 + .5 * s * q, k = 1 - q, front = s > .05 && Math.abs(x - cx) < 120;
    const h = (6 + r() * 13 + Math.pow(k, 1.1) * 92 * Math.pow(r(), .9)) * (.62 + .6 * near) * (front ? .4 : 1), w = (6.5 + r() * 8) * (.65 + .65 * near);
    inCity.push([y, () => blk(x, y, w, h, dp(near), tones[Math.floor(r() * r() * 5)])]);
  }
  // 内側に集まる高層の塔（青い硝子、白、砂色。段のある物、先の細い物）
  const step = k => k < .5 ? .5 : (k < .78 ? .39 : .24), taper = k => .5 - .26 * k * k, waist = k => .42 + .09 * Math.cos(k * 6.283);
  [[-268, -.28, 150, 30, 0, step], [-206, .02, 178, 34, 1, taper], [-150, -.62, 150, 26, 2, waist], [-104, -.78, 118, 22, 0, taper], [108, -.76, 134, 24, 2, step], [156, -.5, 206, 38, 1, step], [214, -.1, 156, 30, 2, taper], [262, -.42, 184, 30, 0, waist], [318, .1, 130, 30, 1, step]].forEach(([dx, s, h, w, tn, pf], i) => {
    const y = by + s * RY, t = dp(.5 + .5 * s) - .06, c = [['#f6f8fb', '#cfdae6', '#8397b1', '#6d8bab'], ['#8fb4d6', '#4f79a6', '#274566', '#2c4c70'], ['#f2e8d0', '#cdbd98', '#8e7f60', '#8c8068']][tn];
    inCity.push([y, () => tdFutureTower(v, cx + dx, y, w, h, pf, { c:[D(c[0], t), D(c[1], t), D(c[2], t)], glass:D(c[3], t), n:Math.round(h / 5.4), win:.8, winOn:'#ffeab0', ribs:i % 2 ? 5 : 0, ribC:D(tn === 1 ? '#bfe0f4' : '#ffffff', t), ribO:.55, bow:.13, cap:i % 3 === 1 ? 'dome' : 'spire', spire:18 + (i % 4) * 9, capC:i % 3 === 0 ? gold(t) : D(c[0], t),
      terr:i % 2 ? [[.3, 13, D('#4f9a5a', t)], [.62, 10, D('#5aa866', t)]] : [[.44, 11, D('#4f9a5a', t)]], disc:i % 3 ? D('#ffffff', t) : goldL(t), discD:i % 3 ? D('#93a6bf', t) : goldD(t), rim:'#fff6c8', rl })]);
  });
  inCity.sort((a, b) => a[0] - b[0]);
  const half = by + 2;
  inCity.filter(e => e[0] < half).forEach(e => out.push(e[1]()));
  out.push(v.mist(H * .66, 50, .22));

  // ---- 回転軸の首都フレモア ----
  // 塔どうしを結ぶ白い空中回廊（高さを変えて何本も）
  const link = (x0, y0, x1, y1, w, t) => { const mx = (x0 + x1) / 2, d = `M${f(x0)} ${f(y0)} Q${f(mx)} ${f((y0 + y1) / 2 + 9)} ${f(x1)} ${f(y1)}`; out.push(`<path d="${d}" stroke="${D('#7f93ad', t)}" stroke-width="${w}" fill="none" transform="translate(0 1.4)"/><path d="${d}" stroke="${D('#ffffff', t)}" stroke-width="${f(w * .7)}" fill="none"/><path d="${d}" stroke="${N > .2 ? '#ffeab0' : D('#6f94ba', t)}" stroke-width="${f(w * .25)}" stroke-dasharray="3 2" fill="none"/>`); };
  [[-268, .47], [-206, .36], [-206, .44], [156, .3], [156, .41], [262, .36], [214, .5], [318, .52]].forEach(([dx, k], i) => link(cx + (dx > 0 ? 30 : -30), H * (k + .02), cx + dx, H * k, 3.4 + (i % 2), .62));
  link(cx - 268, H * .47, -20, H * .5, 3.6, .6); link(cx + 318, H * .52, W + 20, H * .5, 3.6, .6);
  // 円い基壇を三段
  [[.3, 9, '#c4d0de'], [.235, 20, '#dfe7ef'], [.17, 31, '#c4d0de']].forEach(([q, up, c]) => { const rx = RX * q, ry = RY * q, y = by - up; out.push(`<path d="M${f(cx - rx)} ${f(y)} V${f(y + 12)} A${f(rx)} ${f(ry)} 0 0 0 ${f(cx + rx)} ${f(y + 12)} V${f(y)}Z" fill="${v.grad(D(c, .82), D('#6a7f9c', .82), true)}"/><path d="M${f(cx - rx * .98)} ${f(y + 6)} A${f(rx * .98)} ${f(ry)} 0 0 0 ${f(cx + rx * .98)} ${f(y + 6)}" stroke="${N > .2 ? '#ffeab0' : D('#4f6d92', .85)}" stroke-width="3" stroke-dasharray="4 2" fill="none"/><ellipse cx="${f(cx)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${D('#6fa468', .8)}"/><ellipse cx="${f(cx)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="none" stroke="${gold(.85)}" stroke-width="2.6"/>`); });
  const ay = by - 30, axis = k => .5 - .08 * k + .03 * Math.sin(k * 26);
  out.push(v.glow(cx, H * .4, 110, H * .5, '#fff0b0', (.1 + .3 * N).toFixed(2)));
  // 胴から横へ張り出した区画（塔より先に描いて、塔に刺さって見せる）
  const pod2 = (dx, y, w, h, green) => { const x = cx + dx, c = D('#50688c', .85), e = D('#2a3c5e', .85); out.push(`<path d="M${f(x - w / 2)} ${f(y)} H${f(x + w / 2)} L${f(x + w * .4)} ${f(y + h)} H${f(x - w * .4)}Z" fill="${v.grad(c, e)}"/><rect x="${f(x - w / 2 - 2)}" y="${f(y - 3)}" width="${f(w + 4)}" height="4.4" rx="2" fill="${gold(.88)}"/><rect x="${f(x - w * .42)}" y="${f(y + h * .36)}" width="${f(w * .84)}" height="2" fill="${N > .2 ? '#ffeab0' : D('#a8c6e2', .85)}" opacity=".9"/><rect x="${f(x - w * .4)}" y="${f(y + h * .68)}" width="${f(w * .8)}" height="1.6" fill="${N > .2 ? '#ffeab0' : D('#a8c6e2', .85)}" opacity=".7"/>`); if(green) for(let q = -w / 2 + 3; q < w / 2; q += 4.5) out.push(`<circle cx="${f(x + q)}" cy="${f(y - 5 - rl() * 1.6)}" r="${f(2 + rl() * 1.8)}" fill="${D(rl() < .5 ? '#4f9a5a' : '#6fb870', .85)}"/>`); };
  pod2(-52, H * .2, 44, 22, false); pod2(50, H * .27, 40, 18, true); pod2(-56, H * .37, 52, 20, true); pod2(56, H * .455, 48, 24, false); pod2(-50, H * .52, 38, 16, true); pod2(48, H * .1, 34, 16, false);
  out.push(tdFutureTower(v, cx, ay, 80, H * .98, axis, { c:[D('#6f86a8', .88), D('#3f5478', .88), D('#1e2c4c', .88)], glass:D('#1c2c46', .88), n:58, win:.9, winOn:'#ffeab0', bow:.12,
    terr:[[.06, 42, D('#4f9a5a', .88)], [.16, 30, D('#5aa866', .88)], [.235, 40, D('#4f9a5a', .88)], [.31, 20], [.4, 37, D('#5aa866', .88)], [.475, 23, D('#4f9a5a', .88)], [.56, 34], [.65, 21, D('#4f9a5a', .88)], [.74, 32, D('#5aa866', .88)], [.83, 18], [.92, 28]], disc:goldL(.88), discD:goldD(.88), rim:'#fff6c8', rl }));
  // 金色の昇降路：幅も長さもちがう縦の柱が、床を貫いて走る
  [[-27, .02, .34, 7], [-15, .2, .62, 4.4], [-31, .44, .72, 5], [9, -.02, .3, 5], [24, .26, .56, 6.4], [17, .5, .73, 4], [-4, .4, .68, 3]].forEach(([dx, a, b, w]) => { const x = cx + dx; out.push(`<rect x="${f(x - w / 2)}" y="${f(H * a)}" width="${f(w)}" height="${f(H * (b - a))}" fill="${v.grad(goldL(.9), goldD(.9), true)}"/><rect x="${f(x - w / 2)}" y="${f(H * a - 3)}" width="${f(w)}" height="4" fill="${goldL(.92)}"/><path d="M${f(x)} ${f(H * a + 5)} V${f(H * b - 4)}" stroke="${N > .2 ? '#fffbe0' : goldD(.9)}" stroke-width="1" stroke-dasharray="5 4" class="rm-flow"/>`); });
  // 全天候監視施設の白い丸屋根と、空路の管制の針
  [[-58, .195, 6.5], [58, .452, 6], [44, .098, 5]].forEach(([dx, k, q]) => { const x = cx + dx, y = H * k - 2; out.push(`<rect x="${f(x - q * .7)}" y="${f(y - 3)}" width="${f(q * 1.4)}" height="4" fill="${D('#b4c2d4', .88)}"/><circle cx="${f(x)}" cy="${f(y - q)}" r="${q}" fill="${D('#ffffff', .9)}"/><path d="M${f(x - q)} ${f(y - q)} h${q * 2} M${f(x)} ${f(y - q * 2)} v${q * 2}" stroke="${D('#a9b8ca', .9)}" stroke-width=".8"/>`); });
  // 手前側の街は、塔の根元に重ねる
  inCity.filter(e => e[0] >= half).forEach(e => out.push(e[1]()));
  // 頭上の巨大な円環（下から見上げる。二本の筋交いで軸につながる）
  const big = (d, w, t) => `<path d="${d}" stroke="${goldD(t)}" stroke-width="${w}" fill="none"/><path d="${d}" stroke="${gold(t)}" stroke-width="${f(w * .74)}" fill="none" transform="translate(0 ${f(-w * .1)})"/><path d="${d}" stroke="${goldL(t)}" stroke-width="${f(w * .1)}" fill="none" transform="translate(0 ${f(-w * .4)})"/><path d="${d}" stroke="${goldD(t)}" stroke-width="${f(w * .62)}" fill="none" stroke-dasharray="1.6 ${f(w * .9)}" transform="translate(0 ${f(-w * .1)})" opacity=".7"/><path d="${d}" stroke="#fffbe0" stroke-width="1.4" fill="none" stroke-dasharray="12 9" class="rm-flow" transform="translate(0 ${f(w * .2)})" opacity="${(.55 + .45 * N).toFixed(2)}"/>`;
  out.push(big(`M-40 ${f(H * .24)} C${f(W * .12)} ${f(H * .06)} ${f(W * .3)} ${f(-H * .02)} ${f(cx)} ${f(-H * .05)}`, 24, .95), big(`M${f(cx)} ${f(-H * .05)} C${f(W * .7)} ${f(-H * .02)} ${f(W * .9)} ${f(H * .1)} ${f(W + 40)} ${f(H * .31)}`, 27, 1));
  // 手前の都市（スカイラリスの塔の先と空中庭園）
  out.push(tdFutureTower(v, W * .95, H + 20, 74, H * .74, k => .5 - .12 * k, { c:[D('#ffffff', 1), D('#d4deea', 1), D('#93a6bf', 1)], glass:D('#5f86ac', 1), n:30, winOn:'#fff0c0', cap:'dome', capC:gold(1), terr:[[.42, 26, D('#4f9a5a', 1)], [.74, 18, D('#5aa866', 1)]], disc:D('#ffffff', 1), discD:D('#a8b8cc', 1), rl }));
  out.push(tdFutureTower(v, W * .045, H + 20, 52, H * .52, k => .5 - .16 * k, { c:[D('#ffffff', 1), D('#d4deea', 1), D('#93a6bf', 1)], glass:D('#5f86ac', 1), n:22, winOn:'#fff0c0', cap:'spire', spire:46, capC:gold(1), terr:[[.6, 22, D('#4f9a5a', 1)]], disc:D('#ffffff', 1), discD:D('#a8b8cc', 1), rl }));
  out.push(sea(H * .97, 14, .9, .96));
  out.push(fly(H * .6, 'bus', -1, 62, 20, .85, 1), fly(H * .69, 'bus', 1, 74, 40, .9, 1.15));
  for(let i = 0; i < 4; i++) out.push(fly(H * (.55 + (i % 2) * .12), 'pod', i % 2 ? 1 : -1, 22 + i * 6, i * 7, .9, 1.2));
  return v.done();
};

// ニポラン（東京の高層階から見下ろす街）
// 建物を箱として3Dで置き、目の高さ190mのカメラから見た形で描く（正面・側面・屋上）。
// 遠いほど空気の色に溶け、日の当たる側の面は明るく、反対側は陰になる。夜は窓の明かりと航空障害灯。
// 未来世界らしさは設定にあるものだけで出す：
//   ・建物ごとのアナザニウム蓄電設備（青白く光る＝充電済み。屋上の縁に帯として見える）
//   ・合成木材とドゥルスニウムを組み合わせた建物（木の外壁と縦格子、各階の庇）
//   ・ドゥルスニウムの骨組みの超高層（現代にはない高さ）
//   ・煙突と煙はない（火の禁忌）。重力制御の乗り物もない（設定上ほぼ存在しない）
/* niporan：下の「8c」にある */


/* hubert：下の「8c」にある */

/* yuretsuea：下の「8c」にある */

TD_VIEWS.sanrudo = (W, H, L, ph, wx) => {
  // 首都ラルウォットの、ふつうの通りに面した5階の部屋から。銀行も塔も、となりの建物の屋根ごしに一部だけ見える。
  // 左の奥が黄金区域ヴォルグレン（熱狂・夜は非常に明るい）、右の奥が白金区域クレディア（静寂・白い高層）。
  // 境目に石造りの中央均衡銀行と天秤。人工黄金は一般に流通していて、建築にも使われる
  const v = tdLS(W, H, L, ph, 'sanrudo'), { r, N, out } = v; v.N = N; v.L = L;
  const rl = tdRand('sr-light'), f = n => n.toFixed(1);
  const D = (c, t) => tdMix(v.hz, tdMix(c, '#141a36', N * .55), .14 + .86 * t);
  const G = t => [tdMix(D('#ffe9a0', t), '#ffd874', N * .3), D('#d2a232', t), D('#7a5614', t)], P = t => [D('#ffffff', t), D('#d4dde6', t), D('#8c9cae', t)], S = t => [D('#f0e2c2', t), D('#cdb88e', t), D('#8a7450', t)];
  out.push(v.cloud(W * .55, H * .12, 20, .5), v.plane(H * .1, .8, 1, 80));
  const hz = H * .55;
  // ---- 奥の塔群 ----
  out.push(v.glow(W * .2, hz - 40, W * .36, 130, '#ffc94a', (.14 + N * .5).toFixed(2)), v.glow(W * .84, hz - 60, W * .3, 130, '#eaf2ff', (.1 + N * .4).toFixed(2)));
  const flame = k => .5 * Math.pow(1 - k, .55) + .03, fold = k => .36 + .1 * Math.sin(k * 4.4 + .6) - .12 * k, slab = k => .5 * (k > .92 ? 1 - (k - .92) * 6 : 1), blade = k => .44 * (1 - k * k * .86), hour = k => .3 + .18 * Math.pow(Math.abs(k - .52) * 2, 1.6);
  const T = (x, y, w, h, p, c, t, o) => out.push(tdFutureTower(v, x, y, w, h, p, Object.assign({ c, glass:D('#5a4a2a', t), n:Math.round(h / (7 + t * 4)), win:.95, winOn:'#ffd870', rl }, o)));
  for(let i = 0; i < 15; i++){ const x = W * .5 * (i + .5) / 15 + (r() - .5) * 10; T(x, hz + 4, 13 + r() * 10, 40 + r() * 100, [flame, blade, fold, slab][i % 4], G(.34), .34, { cap:i % 3 ? 'spire' : 'dome' }); }
  for(let i = 0; i < 12; i++){ const x = W * (.55 + .47 * (i + .5) / 12) + (r() - .5) * 8; T(x, hz + 4, 11 + r() * 8, 60 + r() * 110, i % 3 ? blade : slab, P(.36), .36, { glass:D('#8aa0b8', .36), winOn:'#ffffff', cap:'spire' }); }
  out.push(v.mist(hz - 60, 90, .4));
  // 黄金区域の主役：大劇場の塔（炎のような形）と、くびれた塔、仮面の広告塔
  if(N > .25) [W * .12, W * .3].forEach((x, i) => out.push(`<path d="M${x} ${hz - 70} L${x - 34} -40 L${x + 8} -40Z" fill="#ffe08a" opacity="${(N * .2).toFixed(2)}" class="rm-sweep" style="transform-origin:${x}px ${hz - 70}px;animation-delay:-${i * 3}s"/>`));
  T(W * .235, hz + 16, 66, H * .5, flame, G(.7), .7, { ribs:5, ribC:G(.7)[0], n:26, terr:[[.1, 14]], disc:G(.7)[0], discD:G(.7)[2], cap:'spire', spire:26 });
  T(W * .1, hz + 18, 52, H * .38, fold, G(.72), .72, { n:20, cap:'dome', capC:G(.72)[0], terr:[[.55, 10], [.12, 14]], disc:G(.72)[0], discD:G(.72)[2] });
  T(W * .355, hz + 16, 42, H * .31, hour, G(.66), .66, { n:16, cap:'dome', capC:D('#3f7a88', .66), terr:[[.96, 5]], disc:G(.66)[0], discD:G(.66)[2] });
  // 白金区域の主役：対の白い塔
  T(W * .83, hz + 16, 44, H * .54, blade, P(.72), .72, { glass:D('#7f96b0', .72), winOn:'#ffffff', ribs:4, ribC:'#ffffff', n:30, cap:'spire', spire:30 });
  T(W * .93, hz + 18, 50, H * .43, blade, P(.75), .75, { glass:D('#7f96b0', .75), winOn:'#ffffff', ribs:4, ribC:'#ffffff', n:24, cap:'spire', spire:22 });
  const cam = tdCam(W * .4, hz, 430, 15.5), { P:cp } = cam, Dz = (c, z) => D(c, Math.max(.45, Math.min(1, 1.12 - z / 260)));
  out.push(`<rect x="-10" y="${f(hz + 2)}" width="${W + 20}" height="${H}" fill="${v.grad(D('#c8b488', .4), D('#8a7850', .7))}"/>`);
  if(N > .2) out.push(v.glow(W * .3, hz + 10, W * .5, 50, '#ffc860', (N * .5).toFixed(2)));
  // 塔の足もとの街：低い屋根がびっしり重なる
  [[hz + 6, 11, 17, .42], [hz + 13, 14, 19, .5], [hz + 22, 18, 20, .58]].forEach(([y, w0, h0, t]) => { for(let x = -12; x < W + 12;){ const w = w0 * (.7 + r() * .8), h = h0 * (.55 + r() * .9), cs = r() < .8 ? S(t) : (x < W / 2 ? G(t) : P(t)), q = r(); out.push(`<rect x="${f(x)}" y="${f(y - h)}" width="${f(w + .4)}" height="${f(h + 30)}" fill="${v.grad(cs[0], cs[1])}"/><rect x="${f(x + w * .74)}" y="${f(y - h)}" width="${f(w * .26)}" height="${f(h + 30)}" fill="${cs[2]}" opacity=".4"/>`); if(q < .55) out.push(`<path d="M${f(x - .6)} ${f(y - h)}l${f(w * .16)} ${f(-w * .3)}h${f(w * .68)}l${f(w * .16 + 1)} ${f(w * .3)}Z" fill="${D('#56686c', t)}"/>`); else if(q < .68) out.push(`<path d="M${f(x + w * .1)} ${f(y - h)}Q${f(x + w / 2)} ${f(y - h - w * .8)} ${f(x + w * .9)} ${f(y - h)}Z" fill="${G(t)[1]}"/>`); for(let b = y - h + 3; b < y; b += 4.6) for(let a = x + 1.6; a < x + w * .7; a += 3.4) if(N > .15 ? rl() < .7 : rl() < .8) out.push(`<rect x="${f(a)}" y="${f(b)}" width="1.6" height="2.4" fill="${N > .15 ? '#ffdf9a' : D('#7a6a50', t)}"/>`); x += w; } });
  { const inner = out.length;
  // ---- 中央均衡銀行（石の神殿・人工黄金の丸屋根・天秤） ----
  { const x = 0, y = 0, c = S(.95), ink = D('#26262c', 1), au = G(.95);
    if(N > .15) out.push(v.glow(x, y - 50, 170, 80, '#ffe8b0', (N * .5).toFixed(2)));
    // 翼と本体、基壇の階段
    out.push(`<rect x="${x - 128}" y="${y - 46}" width="256" height="46" fill="${v.grad(c[0], c[1])}"/><rect x="${x - 132}" y="${y - 50}" width="264" height="5" fill="${c[0]}"/><rect x="${x - 132}" y="${y - 45}" width="264" height="1.6" fill="#000" opacity=".2"/>`);
    for(let i = 0; i < 20; i++){ const wx2 = x - 121 + i * 12.6; if(Math.abs(wx2 + 3 - x) < 62) continue; out.push(`<path d="M${f(wx2)} ${y - 10} V${y - 30} Q${f(wx2 + 3.4)} ${y - 37} ${f(wx2 + 6.8)} ${y - 30} V${y - 10}Z" fill="${N > .15 ? '#ffdf9a' : D('#6a5a44', .95)}"/>`); }
    out.push(`<path d="M${x - 40} ${y - 74} A40 34 0 0 1 ${x + 40} ${y - 74} V${y - 60} H${x - 40}Z" fill="${v.grad(au[0], au[2], true)}"/><path d="M${x - 24} ${y - 74} Q${x - 20} ${y - 98} ${x} ${y - 107} M${x} ${y - 74} V${y - 108} M${x + 24} ${y - 74} Q${x + 20} ${y - 98} ${x} ${y - 107}" stroke="${au[2]}" stroke-width="1.2" fill="none" opacity=".6"/><path d="M${x - 31} ${y - 80} Q${x - 26} ${y - 97} ${x - 11} ${y - 103}" stroke="#fff6d0" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/><rect x="${x - 45}" y="${y - 76}" width="90" height="6" fill="${c[0]}"/><rect x="${x - 42}" y="${y - 70}" width="84" height="14" fill="${c[1]}"/>`);
    for(let i = 0; i < 10; i++) out.push(`<rect x="${f(x - 39 + i * 8.6)}" y="${y - 70}" width="2.6" height="14" fill="${c[0]}"/>`);
    out.push(`<path d="M${x - 66} ${y - 52} L${x} ${y - 76} L${x + 66} ${y - 52}Z" fill="${c[0]}"/><path d="M${x - 52} ${y - 54} L${x} ${y - 72} L${x + 52} ${y - 54}Z" fill="${c[1]}"/><circle cx="${x}" cy="${y - 60}" r="4.6" fill="${au[1]}"/><rect x="${x - 66}" y="${y - 52}" width="132" height="6" fill="${c[0]}"/><rect x="${x - 60}" y="${y - 46}" width="120" height="44" fill="${N > .15 ? '#e8b868' : D('#8a744e', .95)}"/>`);
    for(let i = 0; i < 8; i++){ const px = x - 59 + i * 15.6; out.push(`<rect x="${f(px)}" y="${y - 46}" width="8.6" height="46" fill="${v.grad(c[0], c[2], true)}"/><rect x="${f(px - 1.6)}" y="${y - 47}" width="11.8" height="3.4" fill="${c[0]}"/><rect x="${f(px - 1.6)}" y="${y - 4}" width="11.8" height="4" fill="${c[0]}"/>`); }
    [0, 1, 2, 3].forEach(i => out.push(`<rect x="${x - 76 - i * 7}" y="${y + i * 3.6}" width="${152 + i * 14}" height="3.6" fill="${tdMix(c[0], c[2], i % 2 ? .25 : .05)}"/>`));
    // 天秤：竿がゆっくり揺れる
    out.push(`<rect x="${x - 1.4}" y="${y - 142}" width="2.8" height="36" fill="${ink}"/><circle cx="${x}" cy="${y - 143}" r="3" fill="${ink}"/><g class="rm-breathe"><path d="M${x - 33} ${y - 135} Q${x} ${y - 141} ${x + 33} ${y - 135}" stroke="${ink}" stroke-width="2.6" fill="none"/><path d="M${x - 33} ${y - 135} l-9 17 M${x - 33} ${y - 135} l9 17 M${x + 33} ${y - 135} l-9 17 M${x + 33} ${y - 135} l9 17" stroke="${ink}" stroke-width=".8"/><path d="M${x - 44} ${y - 118} Q${x - 33} ${y - 108} ${x - 22} ${y - 118}Z" fill="${au[1]}"/><path d="M${x + 22} ${y - 118} Q${x + 33} ${y - 108} ${x + 44} ${y - 118}Z" fill="${P(1)[1]}"/></g>`); }

    // 200m先の広場に建つ。通りの家並みに半分かくれる
    const g = out.splice(inner).join(''); out.push(`<g transform="translate(${f(cam.vx + 46)} ${f(cam.P(0, 0, 215)[1])}) scale(.82)">${g}</g>`); }
  // ---- 通り（実寸）。幅18m、目の高さ15.5m ----
  const cS = cam;
  out.push(cS.flat(-9, 9, 0, 28, 190, v.grad(Dz('#cbbd9c', 170), Dz('#a39573', 40))), cS.flat(-6.2, 6.2, .01, 28, 190, v.grad(Dz('#b0a68c', 170), Dz('#7f7866', 40))), cS.flat(-40, 60, .01, 186, 214, Dz('#dccca4', 180)));
  // 石だたみの目地、路面の軌道、横断歩道
  for(let z = 30; z < 185; z *= 1.05) out.push(cS.flat(-6.2, 6.2, .02, z, z + .12, '#4a4030', ' opacity=".18"'));
  [-2.9, -1.4].forEach(x => out.push(cS.flat(x - .06, x + .06, .03, 28, 190, Dz('#55504a', 60)))); for(let x = -5.6; x < 5.6; x += 1.3) out.push(cS.flat(x, x + .7, .03, 66, 69.4, Dz('#f4ecd8', 66), ' opacity=".85"'));
  const house = (s, X, z0, z1, fl, o) => {
    const FH = 3.7, hh = fl * FH + .6, n = Math.max(2, Math.round((z1 - z0) / 3.3)), dz = (z1 - z0) / n, sh = s < 0 ? 0 : .13, dep = 14, m = (c, k) => z => Dz(tdMix(tdMix(c, k > 0 ? '#ffffff' : '#3a2c20', Math.abs(k)), '#3c3a52', sh), z), co = m(o.c, 0), li = m(o.c, .45), dk = m(o.c, -.42), au = z => tdMix(Dz(o.pt ? '#dfe4ea' : '#d8ac44', z), o.pt ? '#ffffff' : '#ffd060', .2), R4 = z => [dk(z), li(z), li(z), dk(z)]; let q = '';
    const ex = (y0, y1, a, b, fill) => s < 0 ? cS.face(-X - b, -X - a, y0, y1, z0, fill) : cS.face(X + a, X + b, y0, y1, z0, fill);
    q += ex(0, hh, 0, dep, v.grad(dk(z0), m(o.c, -.55)(z0))); for(let j = 1; j < fl; j++) for(let i = 0; i < 3; i++) if((i + j) % 4) q += ex(j * FH + 1.3, j * FH + 2.9, 2 + i * 4, 3.1 + i * 4, N > .15 && rl() < .5 ? '#ffd890' : Dz('#4a4438', z0));
    q += cS.wall(s * X, 0, hh, z0, z1, v.grad(s < 0 ? co(z0) : co(z1), s < 0 ? co(z1) : co(z0), true));
    for(let j = 0; j < fl; j++) for(let i = 0; i < n; i++){ const a = z0 + dz * i, b = a + dz, zc = (a + b) / 2, y0 = .6 + j * FH, on = N > .15 && rl() < (j ? .66 : .95), gl = on ? ['#ffdf9a', '#ffd07a', '#fff0c8'][(i + j) % 3] : Dz(['#5a6470', '#4c5660', '#6a7680'][(i + j * 2) % 3], zc);
      if(j === 0){ q += cS.win(s, X, .2, 3.1, a + .3, b - .3, .5, { jamb:Dz(['#2f3a3a', '#4a2430', '#2a2a30'][i % 3], zc), sill:dk(zc), glass:on ? '#ffe2a0' : Dz('#6a7478', zc) }); if(i % 2 === 0) q += cS.S([cp(s * X, 3.5, a + .2), cp(s * X, 3.5, b - .2), cp(s * (X - 1.5), 2.7, b - .2), cp(s * (X - 1.5), 2.7, a + .2)], Dz(['#8a2434', '#c29a3a', '#2f4a4e'][(i / 2) % 3 | 0], zc)); continue; }
      q += cS.win(s, X, y0 + .5, y0 + 2.75, a + dz * .28, b - dz * .28, .4, { jamb:li(zc), sill:li(zc), glass:gl, mull:li(zc), arch:o.arch && j === fl - 1 ? .7 : 0 }) + cS.rel(s, X, .28, y0 + 2.85, y0 + 3.05, a + dz * .18, b - dz * .18, R4(zc));
      if(j === 2 || (o.balc && j > 1 && (i + j) % 2)) { q += cS.rel(s, X, .8, y0 + .1, y0 + .28, a + dz * .1, b - dz * .1, R4(zc)); let rail = ''; for(let k = 0; k <= 7; k++){ const z = a + dz * (.1 + .8 * k / 7), p = cp(s * (X - .8), y0 + .28, z), p2 = cp(s * (X - .8), y0 + 1.15, z); rail += `M${f(p[0])} ${f(p[1])}L${f(p2[0])} ${f(p2[1])}`; } const e1 = cp(s * (X - .8), y0 + 1.15, a + dz * .1), e2 = cp(s * (X - .8), y0 + 1.15, b - dz * .1), e0 = cp(s * X, y0 + 1.15, a + dz * .1); q += `<path d="${rail}M${f(e0[0])} ${f(e0[1])}L${f(e1[0])} ${f(e1[1])}L${f(e2[0])} ${f(e2[1])}" stroke="${o.gold ? au(zc) : Dz('#2a2826', zc)}" stroke-width="${f(Math.max(.6, .05 * cS.k(zc)))}" fill="none"/>`; } }
    [1, fl - 1].forEach(j => { q += cS.rel(s, X, .3, .45 + j * FH, .75 + j * FH, z0, z1, R4(z0)); });
    // 軒、二段の屋根（マンサード）、屋根窓、煙突
    q += cS.rel(s, X, .75, hh - .1, hh + .4, z0 - .2, z1 + .2, o.gold ? [Dz('#8a6420', z0), au(z0), au(z0), Dz('#8a6420', z0)] : R4(z0)) + (s < 0 ? cS.face(-X - dep, -X + .75, hh - .1, hh + .4, z0 - .2, dk(z0)) : cS.face(X - .75, X + dep, hh - .1, hh + .4, z0 - .2, dk(z0)));
    if(o.flat){ // 屋上が見える低い建物：植木、机と椅子、水のタンク
      q += (s < 0 ? cS.flat(-X - dep, -X, hh + .4, z0, z1, Dz('#c8b894', z0)) : cS.flat(X, X + dep, hh + .4, z0, z1, Dz('#c8b894', z0)));
      const bx = (a, b, h, z, d, cs) => cS.box(s < 0 ? -X - b : X + a, s < 0 ? -X - a : X + b, hh + .4, hh + .4 + h, z, z + d, cs.map(k => Dz(k, z)));
      q += bx(8, 11, 2.3, z1 - 6, 4, ['#a89468', '#c8b488', '#d8c8a0']) + bx(2, 5.4, .5, z1 - 5, 1, ['#8a5a3a', '#a8744c', '#5a8a4a']); for(let i = 0; i < 9; i++){ const p = cp(s * (X + 2.3 + i * .36), hh + .9, z1 - 5), k = cS.k(z1 - 5); q += `<circle cx="${f(p[0])}" cy="${f(p[1] - .3 * k)}" r="${f((.3 + r() * .2) * k)}" fill="${Dz(i % 2 ? '#4f8a48' : '#6aa458', z1)}"/>`; }
      q += bx(5, 6.2, .75, z0 + 5, 1.2, ['#e8dcc0', '#d8c8a4', '#fbf4e0']) + bx(3.8, 4.4, .5, z0 + 5.2, .6, ['#8a2434', '#a83a48', '#b84a58']) + bx(6.8, 7.4, .5, z0 + 5.2, .6, ['#8a2434', '#a83a48', '#b84a58']);
      q += cS.wall(s * X, hh + .4, hh + 1.4, z0, z1, li(z0), ' opacity=".6"');
    } else {
      const Y = hh + .4, y2 = hh + 3.6, xo = X + 1.5, rf = z => Dz(tdMix(o.roof || '#56686c', '#2a2a40', sh), z);
      q += cS.S([cp(s * (X - .1), Y, z0), cp(s * (X + dep), Y, z0), cp(s * (X + dep - 1.5), y2, z0), cp(s * xo, y2, z0)], Dz(tdMix(o.roof || '#56686c', '#1a1a28', .35), z0)) + cS.S([cp(s * (X - .1), Y, z0), cp(s * (X - .1), Y, z1), cp(s * xo, y2, z1), cp(s * xo, y2, z0)], v.grad(rf(z0), rf(z1), true));
      for(let i = n - 1; i >= 0; i--) if(i % 2 === 0){ const a = z0 + dz * (i + .25), b = a + 1.5, on = N > .15 && rl() < .6; q += cS.rel(s, xo, 1.3, Y + .5, Y + 2.3, a, b, [dk(a), li(a), li(a), dk(a)]) + cS.wall(s * (xo - 1.3), Y + .75, Y + 2.05, a + .25, b - .25, on ? '#ffd890' : Dz('#4a5460', a)) + cS.S([cp(s * (xo - 1.45), Y + 2.3, a - .1), cp(s * (xo - 1.45), Y + 2.3, b + .1), cp(s * (xo - 1.45), Y + 3, (a + b) / 2)], rf(a)); }
      q += cS.rel(s, xo, .1, y2 - .05, y2 + .2, z0, z1, R4(z0)); [.2, .8].forEach(k => { const z = z0 + (z1 - z0) * k; q += cS.rel(s, X + 5, 1.6, y2, y2 + 1.9, z, z + .9, [Dz('#8a5a44', z), Dz('#b07a5c', z), Dz('#c89474', z)]); [0, 1, 2].forEach(i => { const p = cp(s * (X + 3.7 + i * .5), y2 + 1.9, z), kk = cS.k(z); q += `<path d="M${f(p[0] - .14 * kk)} ${f(p[1])}l${f(.04 * kk)} ${f(-.6 * kk)}h${f(.2 * kk)}l${f(.04 * kk)} ${f(.6 * kk)}Z" fill="${Dz('#c06a48', z)}"/>`; }); }); }
    if(o.sign) { const z = z0 + 2, xa = s < 0 ? -X + .3 : X - 1.5, p = cp(xa + .6, 5.4, z), k = cS.k(z); q += `<path d="M${f(cp(s * X, 6.4, z)[0])} ${f(cp(s * X, 6.4, z)[1])}H${f(s < 0 ? p[0] + .6 * k : p[0] - .6 * k)}" stroke="${Dz('#2a2826', z)}" stroke-width="${f(.08 * k)}"/><ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(.6 * k)}" ry="${f(.8 * k)}" fill="${au(z)}"/><path d="M${f(p[0] - .38 * k)} ${f(p[1] - .12 * k)}q${f(.15 * k)} ${f(-.16 * k)} ${f(.3 * k)} 0q${f(-.15 * k)} ${f(.14 * k)} ${f(-.3 * k)} 0ZM${f(p[0] + .08 * k)} ${f(p[1] - .12 * k)}q${f(.15 * k)} ${f(-.16 * k)} ${f(.3 * k)} 0q${f(-.15 * k)} ${f(.14 * k)} ${f(-.3 * k)} 0Z" fill="#1a1612"/><path d="M${f(p[0] - .2 * k)} ${f(p[1] + .32 * k)}q${f(.2 * k)} ${f(.12 * k)} ${f(.4 * k)} 0" stroke="#1a1612" stroke-width="${f(.05 * k)}" fill="none"/>`; }
    return q;
  };
  const lampPost = (x, z) => { const k = cS.k(z), p = cp(x, 0, z); return `<path d="M${f(p[0])} ${f(p[1])}v${f(-4.2 * k)}M${f(p[0] - .6 * k)} ${f(p[1] - 3.7 * k)}q0 ${f(-.5 * k)} ${f(.6 * k)} ${f(-.4 * k)}q${f(.6 * k)} ${f(-.1 * k)} ${f(.6 * k)} ${f(.4 * k)}" stroke="${Dz('#2a2826', z)}" stroke-width="${f(Math.max(.7, .1 * k))}" fill="none"/>${[-.6, .6].map(d => `<circle cx="${f(p[0] + d * k)}" cy="${f(p[1] - 3.55 * k)}" r="${f(.24 * k)}" fill="${N > .2 ? '#fff0c4' : Dz('#f8f2e0', z)}"/>`).join('')}` + (N > .2 ? v.glow(p[0], p[1] - 3.5 * k, 3 * k, 3 * k, '#ffdc90', (N * .6).toFixed(2)) : ''); };
  const tree = (x, z, h) => { const k = cS.k(z), p = cp(x, 0, z); let q = `<path d="M${f(p[0])} ${f(p[1])}v${f(-h * .5 * k)}" stroke="${Dz('#5a4430', z)}" stroke-width="${f(.2 * k)}"/>`; for(let i = 0; i < 12; i++) q += `<circle cx="${f(p[0] + (r() - .5) * h * .5 * k)}" cy="${f(p[1] - (h * .45 + r() * h * .5) * k)}" r="${f((.5 + r() * .4) * k * h / 6)}" fill="${Dz(['#5f8a4a', '#4a7440', '#7aa45a'][i % 3], z)}"/>`; return q; };
  out.push(house(-1, 9, 152, 184, 5, { c:'#e8dcc0' }), house(1, 9, 150, 184, 5, { c:'#e4e4e0', pt:1 }), house(-1, 9.6, 120, 150, 4, { c:'#d8c49a', gold:1 }), house(1, 8.6, 118, 148, 6, { c:'#f0e6d0' }));
  [170, 140, 112].forEach(z => out.push(tree(-7.4, z, 6), tree(7.4, z - 8, 6)));
  out.push(cam.car(4.6, 128, Dz('#3a4a5a', 128), Dz('#8a9aa4', 128)), cam.car(4.7, 104, Dz('#e8e4dc', 104), Dz('#4a5a64', 104)));
  out.push(house(-1, 8.8, 92, 118, 5, { c:'#ecdfc4', arch:1 }), house(1, 9.4, 90, 116, 4, { c:'#dcd8d0', pt:1, gold:1, roof:'#6a7884' }));
  // 路面電車（長さ18m・高さ3.4m）
  { const z = 84, cs = ['#f2ead6', '#e6dabc', '#b8a878'].map(k => Dz(k, z)), gl = N > .15 ? '#ffe2a0' : Dz('#4a5a66', z), k = cS.k(z); out.push(cam.flat(-3.7, -.7, .02, z, z + 18, '#000', ' opacity=".25"') + cam.box(-3.5, -.8, .35, 3.4, z, z + 18, cs) + cam.wall(-.79, 1.4, 2.6, z + .6, z + 17.4, gl) + cam.wall(-.78, .9, 1.15, z, z + 18, Dz('#c8982e', z)) + cam.face(-3.2, -1.1, 1.4, 2.7, z - .01, gl) + cam.face(-3.5, -.8, .9, 1.15, z - .01, Dz('#c8982e', z))); const p = cp(-2.15, 3.4, z + 6); out.push(`<path d="M${f(p[0])} ${f(p[1])}l${f(.9 * k)} ${f(-.9 * k)}l${f(-.9 * k)} ${f(-.8 * k)}" stroke="${Dz('#2a2826', z)}" stroke-width="1" fill="none"/>`); }
  // 通りの上の架線
  [150, 110, 78, 56].forEach(z => { const a = cp(-9, 8, z), b = cp(9, 8, z), m = cp(-2.15, 6.6, z); out.push(`<path d="M${f(a[0])} ${f(a[1])}L${f(m[0])} ${f(m[1])}L${f(b[0])} ${f(b[1])}" stroke="${Dz('#3a3632', z)}" stroke-width=".7" fill="none"/>`); }); { const a = cp(-2.15, 6.6, 28), b = cp(-2.15, 6.6, 190); out.push(`<path d="M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}" stroke="${Dz('#3a3632', 60)}" stroke-width=".8"/>`); }
  [[-7.6, 96, '#2f3a4a'], [7.4, 88, '#8a2434'], [7.8, 84, '#d8c49a'], [-1, 67.6, '#3a3a40'], [1.4, 68, '#c89a3a'], [3, 67.2, '#e8e4dc'], [-7.4, 72, '#5a3a5a'], [-7.9, 62, '#3a5a5a'], [7.5, 58, '#2a2a30'], [8, 57.4, '#a83a48'], [-7.3, 50, '#c8a050'], [7.6, 48, '#4a5a7a']].forEach(([x, z, c], i) => out.push(cam.man(x, 0, z, Dz(c, z), Dz('#2a2a30', z), i % 3 ? Dz('#dcae90', z) : (i % 2 ? '#e8ecf0' : '#e8c25a'), Dz(i % 2 ? '#2a201a' : '#6a4a2a', z))));
  out.push(lampPost(-6.8, 100), lampPost(6.8, 94), lampPost(-6.8, 70), lampPost(6.8, 64));
  out.push(house(-1, 9.4, 64, 90, 6, { c:'#e0cfa6', gold:1, balc:1, sign:1 }), house(1, 8.8, 60, 88, 5, { c:'#f2ead8', arch:1, balc:1 }));
  out.push(tree(-7.4, 58, 6.5), tree(7.3, 54, 6.5), cam.car(4.6, 74, Dz('#8a2a34', 74), Dz('#6a7a84', 74)), cam.car(-5.1, 52, Dz('#2f3338', 52), Dz('#7a8a94', 52)), cam.car(4.8, 46, Dz('#d8b24a', 46), Dz('#4a5a64', 46)));
  out.push(house(-1, 8.8, 38, 62, 4, { c:'#eee2c8', flat:1 }), house(1, 9.4, 34, 58, 5, { c:'#dcd4c4', pt:1, gold:1, sign:1, roof:'#66747e' }), lampPost(-6.8, 44), lampPost(6.8, 42));
  // すぐ向かいと、となりの建物（窓の両端を大きくさえぎる）
  out.push(house(-1, 9.6, 12, 36, 5, { c:'#d8c294', gold:1, balc:1 }), house(1, 9, 12, 32, 6, { c:'#eae2d0', balc:1, arch:1 }));
  out.push(v.birds(H * .26, 6, 3.6, .6));
  return v.done();
};

/* wonhead：下の「8c」にある */

// 自分で空（月）を描く景色
/* ===== 8c. 実寸で描き直した9か国の景色 ===== */
/* ---------- 実寸の建物の部品（9か国の街で共用） ---------- */
// c: tdCam のカメラ、C(色, Z): その国の空気に溶かした色。すべてメートル。
// front＝こちらを向いた建物、row＝通りに沿った建物。窓は壁へくぼみ、窓台・軒・階の帯・店の日よけが手前へ出る
function tdKit(v, c, C, o){
  const f = n => n.toFixed(1), { N } = v, P = c.P, k = c.k, rl = o.rl, warm = o.warm || ['#ffdf9a', '#ffd07a', '#fff0c8'], ink = o.ink || '#2a2230', K = {};
  const li = q => tdMix(q, '#ffffff', .34), dk = (q, t) => tdMix(q, ink, t || .42), litK = o.litK == null ? N : o.litK;
  const glassAt = (Z, p, gc) => litK > .12 && rl() < p ? warm[Math.floor(rl() * warm.length)] : (rl(), C(gc ? tdMix(gc, '#ffffff', rl() * .18) : (o.glass || ['#5a6a78', '#4a5866', '#74889a'])[Math.floor(rl() * 3)], Z));
  // 正面の窓ひとつ（左下が X,Y）
  K.fwin = (X, Y, w, h, Z, q) => {
    const kk = k(Z), [x, yb] = P(X, Y, Z), pw = w * kk, ph = h * kk, y = yb - ph, g = q.glass || glassAt(Z, q.lit == null ? .6 : q.lit, q.gc), a = q.arch ? Math.min(ph * .45, pw * .5) : 0;
    const sh = (x, y, w, h, a) => a ? `M${f(x)} ${f(y + h)}V${f(y + a)}Q${f(x)} ${f(y)} ${f(x + w / 2)} ${f(y - (q.point ? a * .3 : 0))}Q${f(x + w)} ${f(y)} ${f(x + w)} ${f(y + a)}V${f(y + h)}Z` : `M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}Z`;
    if(pw < 2.6) return `<path d="${sh(x, y, pw, ph, 0)}" fill="${g}"/>`;
    const t = Math.max(.5, .1 * kk), d = Math.max(.6, .2 * kk);
    let s = `<path d="${sh(x - t, y - t, pw + t * 2, ph + t * 2, a)}" fill="${C(q.trim || li(q.c), Z)}"/><path d="${sh(x, y, pw, ph, a)}" fill="${C(dk(q.c, .7), Z)}"/><path d="${sh(x + d * .6, y + d, pw - d * .6, ph - d, a * .9)}" fill="${g}"/>`;
    if(pw > 5) s += `<path d="M${f(x + pw * .5 + d * .3)} ${f(y + d)}V${f(yb)}${ph > pw * 1.1 ? `M${f(x + d * .6)} ${f(y + ph * .4)}H${f(x + pw)}` : ''}" stroke="${C(q.trim || li(q.c), Z)}" stroke-width="${f(Math.max(.5, .07 * kk))}"/>`;
    if(pw > 9 && v.L > .3 && !q.noref) s += `<path d="M${f(x + pw * .16)} ${f(y + ph * .8)}L${f(x + pw * .4)} ${f(y + ph * .3)}h${f(pw * .1)}L${f(x + pw * .26)} ${f(y + ph * .8)}Z" fill="#ffffff" opacity=".16"/>`;
    return s + `<rect x="${f(x - t * 1.8)}" y="${f(yb)}" width="${f(pw + t * 3.6)}" height="${f(Math.max(.6, .13 * kk))}" fill="${C(li(q.c), Z)}"/><rect x="${f(x - t * 1.4)}" y="${f(yb + Math.max(.6, .13 * kk))}" width="${f(pw + t * 2.8)}" height="${f(Math.max(.5, .1 * kk))}" fill="#000" opacity=".16"/>`;
  };
  const strip = (X0, X1, y0, y1, Z, col, sh) => c.face(X0, X1, y0, y1, Z, C(col, Z)) + (sh === 0 ? '' : c.face(X0, X1, y0 - (sh || .22), y0, Z, '#000', ' opacity=".16"'));
  // 雪：上の面に積もった厚み（縁は丸くたれる）
  K.snow = (X0, X1, Y, Z, t) => { const kk = k(Z), a = P(X0, Y, Z), b = P(X1, Y, Z), h = (t || .4) * kk, n = Math.max(2, Math.round((b[0] - a[0]) / Math.max(5, kk))), w = (b[0] - a[0]) / n; let d = `M${f(a[0])} ${f(a[1] + h * .3)}V${f(a[1] - h)}H${f(b[0])}V${f(a[1] + h * .3)}`; for(let i = n; i > 0; i--) d += `q${f(-w / 2)} ${f(h * (.3 + ((i * 7) % 5) * .16))} ${f(-w)} 0`; return `<path d="${d}Z" fill="${C(o.snowC || '#eef2f8', Z)}"/>`; };
  K.front = (X0, X1, Z, q) => {
    const fh = q.fh || 3.4, gh = q.gh || 3.8, y0 = q.y0 || 0, H = y0 + gh + fh * (q.fl - 1) + (q.par || .4), w = X1 - X0, n = q.bays || Math.max(1, Math.round(w / (q.bw || 3))), bw = w / n, dep = q.dep || 12, col = q.c, wn = q.win || {}, ww = (wn.w || .44) * bw, wh = wn.h || 1.9, s0 = [];
    const side = X0 > 0 ? 1 : X1 < 0 ? -1 : 0, XS = side > 0 ? X0 : -X1, rf = q.roofC || '#5a6068', roof = q.roof || 'flat', rh = q.rh || Math.min(6, w * .42);
    // 見えている側面
    if(side){ s0.push(c.wall(side * XS, y0, H, Z, Z + dep, C(dk(col, .36), Z))); const m = Math.max(1, Math.round(dep / 3.6)); if(k(Z) * dep * XS / (Z + dep) > 3) for(let j = 0; j < q.fl; j++) for(let i = 0; i < m; i++){ const a = Z + dep * (i + .3) / m, y = y0 + (j ? gh + fh * (j - 1) : 0) + .9; s0.push(c.win(side, XS, y, y + wh, a, a + dep * .42 / m, .3, { jamb:C(li(col), Z), sill:C(li(col), Z), glass:glassAt(Z, .5) })); } }
    // 屋上・奥の屋根
    if(roof === 'flat'){ if(H < c.eye) s0.push(c.flat(X0, X1, H, Z, Z + dep, C(q.topC || tdMix(col, '#8a8a90', .4), Z)), c.flat(X0 + .4, X1 - .4, H - .01, Z + .5, Z + dep - .5, '#000', ' opacity=".12"')); }
    if(roof === 'gable'){ const m = (X0 + X1) / 2, e = .5; if(side) s0.push(c.S([P(side > 0 ? X0 - e : X1 + e, H - .2, Z - .4), P(m, H + rh, Z - .4), P(m, H + rh, Z + dep), P(side > 0 ? X0 - e : X1 + e, H - .2, Z + dep)], C(rf, Z))); }
    if(roof === 'hip' || roof === 'mans'){ const i = roof === 'mans' ? .9 : w * .24; if(side) s0.push(c.S([P(side * (XS - .3), H, Z - .3), P(side * (XS - .3), H, Z + dep), P(side * (XS + i), H + rh, Z + dep - i), P(side * (XS + i), H + rh, Z + i)], C(dk(rf, .3), Z))); }
    // 正面の壁
    s0.push(c.face(X0, X1, y0, H, Z, v.grad(C(li(col), Z), C(tdMix(col, ink, .12), Z))));
    if(q.tex){ const t = []; for(let j = 0; j < (H - y0) * (q.tex === 'brick' ? 1.4 : .9); j++) for(let i = 0; i < n; i++) if(rl() < .3){ const p = P(X0 + rl() * (w - 1), y0 + rl() * (H - y0), Z), kk = k(Z); t.push(`M${f(p[0])} ${f(p[1])}h${f((q.tex === 'brick' ? .5 : .9) * kk)}`); } s0.push(`<path d="${t.join('')}" stroke="${C(dk(col, .5), Z)}" stroke-width="${f(Math.max(.4, (q.tex === 'brick' ? .1 : .07) * k(Z)))}" opacity=".3"/>`); }
    if(q.wood){ let t = ''; const st = Math.max(.35, 2.2 / k(Z)); for(let x = X0 + st; x < X1; x += st){ const a = P(x, y0, Z), b = P(x, H, Z); t += `M${f(a[0])} ${f(a[1])}V${f(b[1])}`; } s0.push(`<path d="${t}" stroke="${C(dk(col, .5), Z)}" stroke-width=".6" opacity=".5"/>`); }
    if(q.pil) for(let i = 0; i <= n; i++){ const x = X0 + bw * i; s0.push(c.face(Math.max(X0, x - .22), Math.min(X1, x + .22), y0, H, Z, C(li(col), Z)), c.face(Math.min(X1, x + .22), Math.min(X1, x + .36), y0, H, Z, '#000', ' opacity=".14"')); }
    for(let j = 0; j < q.fl; j++) for(let i = 0; i < n; i++){
      const cx = X0 + bw * (i + .5), y = y0 + (j ? gh + fh * (j - 1) : 0);
      if(!j && q.shop){ const on = N > .12; s0.push(c.face(cx - bw * .43, cx + bw * .43, y0, y0 + gh * .74, Z, on ? warm[(i + 1) % warm.length] : C('#46505a', Z)), c.face(cx - bw * .43, cx + bw * .43, y0 + gh * .62, y0 + gh * .74, Z, '#000', ' opacity=".25"')); const kk = k(Z); if(kk > 5) for(let u = 0; u < 4; u++) s0.push(c.face(cx - bw * .4 + u * bw * .2, cx - bw * .4 + u * bw * .2 + bw * (.08 + rl() * .1), y0 + .1, y0 + .5 + rl() * 1.2, Z, C(['#a8543a', '#e0b050', '#4a7a6a', '#ece0c8'][(u + i) % 4], Z), ' opacity=".85"')); s0.push(c.face(cx - .05, cx + .05, y0, y0 + gh * .74, Z, C(dk(col, .6), Z))); continue; }
      if(!j && q.door && i === (q.door === true ? Math.floor(n / 2) : q.door - 1)){ s0.push(K.fwin(cx - .75, y0, 1.5, Math.min(gh - .8, 2.7), Z, { c:col, arch:wn.arch, glass:C(q.doorC || '#4a3428', Z), noref:1, trim:q.trim })); continue; }
      const y1 = y + (j ? .85 : 1), hh = wn.h ? wh : Math.min(wh, fh - 1.2);
      if(wn.band){ if(!i) s0.push(c.face(X0 + .3, X1 - .3, y + .8, y + fh - .5, Z, C(dk(col, .6), Z))); s0.push(c.face(cx - bw * .47, cx + bw * .47, y + .8, y + fh - .65, Z, glassAt(Z, q.lit == null ? .6 : q.lit, q.gc))); continue; }
      s0.push(K.fwin(cx - ww / 2, y1, ww, hh, Z, { c:col, arch:wn.arch, point:wn.point, trim:q.trim, lit:q.lit, gc:q.gc }));
      if(wn.shut && k(Z) * ww > 3) [-1, 1].forEach(e => s0.push(c.face(cx + e * (ww / 2 + .1), cx + e * (ww / 2 + .1 + ww * .46), y1, y1 + hh, Z, C(wn.shut, Z))));
      if(wn.box && rl() < .6 && k(Z) > 4){ s0.push(c.face(cx - ww / 2 - .1, cx + ww / 2 + .1, y1 - .38, y1 - .08, Z, C('#8a5a3a', Z))); for(let u = 0; u < 5; u++){ const p = P(cx - ww / 2 + ww * (u + .5) / 5, y1 + .04, Z); s0.push(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(.2 * k(Z))}" fill="${C(['#5f8a4a', '#d86a5a', '#7aa45a', '#e8c25a'][Math.floor(rl() * 4)], Z)}"/>`); } }
      if(q.balc && j && (q.balc === true || (i + j) % q.balc === 0)){ const b = q.balcC || li(col); s0.push(c.box(cx - bw * .46, cx + bw * .46, y - .12, y + .06, Z - 1.1, Z, [C(b, Z), C(dk(b), Z), C(li(b), Z), C(dk(b, .6), Z)])); const kk = k(Z - 1.1), a = P(cx - bw * .46, y + 1, Z - 1.1), e = P(cx + bw * .46, y + .06, Z - 1.1); if(q.rail === 'solid') s0.push(c.face(cx - bw * .46, cx + bw * .46, y + .06, y + 1, Z - 1.1, C(q.railC || b, Z), ' opacity=".92"')); else { let t = `M${f(a[0])} ${f(a[1])}H${f(e[0])}`; const m = Math.max(3, Math.min(12, Math.round((e[0] - a[0]) / 2.6))); for(let u = 0; u <= m; u++) t += `M${f(a[0] + (e[0] - a[0]) * u / m)} ${f(a[1])}V${f(e[1])}`; s0.push(`<path d="${t}" stroke="${C(q.railC || '#2a2a30', Z)}" stroke-width="${f(Math.max(.5, .05 * kk))}" fill="none"/>`); } }
    }
    // 階の帯と軒
    if(q.bandC !== 0) for(let j = 1; j < q.fl; j++) if(q.every ? j % q.every === 0 : j === 1){ const y = y0 + gh + fh * (j - 1); s0.push(strip(X0 - .15, X1 + .15, y - .05, y + .28, Z, q.bandC || li(col))); }
    if(q.awn){ for(let i = 0; i < n; i++){ const a = X0 + bw * i + .15, b = a + bw - .3, ac = q.awn[(i + Math.floor(X0 + 99)) % q.awn.length], m = 6; for(let u = 0; u < m; u++) s0.push(c.S([P(a + (b - a) * u / m, y0 + gh * .86, Z), P(a + (b - a) * (u + 1) / m, y0 + gh * .86, Z), P(a + (b - a) * (u + 1) / m, y0 + gh * .64, Z - 1.4), P(a + (b - a) * u / m, y0 + gh * .64, Z - 1.4)], C(u % 2 ? tdMix(ac, '#ffffff', .72) : ac, Z))); } }
    if(roof === 'flat') s0.push(strip(X0 - .3, X1 + .3, H - .35, H + .15, Z - .2, q.trim || li(col), .4));
    if(roof === 'gable'){ const m = (X0 + X1) / 2; s0.push(c.S([P(X0, H, Z), P(m, H + rh, Z), P(X1, H, Z)], C(li(col), Z))); if(q.step){ const ns = 5; for(let i = 0; i < ns; i++) s0.push(c.face(X0 + w / 2 * i / ns, X1 - w / 2 * i / ns, H + rh * i / ns - .1, H + rh * (i + 1) / ns + .25, Z - .02, C(i % 2 ? col : li(col), Z)), c.face(X0 + w / 2 * i / ns - .15, X1 - w / 2 * i / ns + .15, H + rh * (i + 1) / ns + .1, H + rh * (i + 1) / ns + .35, Z - .05, C(li(li(col)), Z))); s0.push(K.fwin(m - .5, H + rh * .28, 1, 1.4, Z - .1, { c:col, arch:1, lit:.7 })); }
      else { s0.push(K.fwin(m - .5, H + rh * .22, 1, Math.min(1.3, rh * .34), Z, { c:col, arch:wn.arch, lit:.6 })); const kk = k(Z), t = Math.max(1, .34 * kk), a = P(X0 - .6, H - .3, Z - .5), b = P(m, H + rh + .1, Z - .5), e = P(X1 + .6, H - .3, Z - .5); s0.push(`<path d="M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}L${f(e[0])} ${f(e[1])}" stroke="${C(rf, Z)}" stroke-width="${f(t)}" fill="none"/><path d="M${f(a[0])} ${f(a[1] - t * .45)}L${f(b[0])} ${f(b[1] - t * .5)}L${f(e[0])} ${f(e[1] - t * .45)}" stroke="${C(q.snow ? (o.snowC || '#eef2f8') : li(rf), Z)}" stroke-width="${f(q.snow ? t * .9 : t * .3)}" fill="none"/>`); } }
    if(roof === 'hip' || roof === 'mans'){ const i = roof === 'mans' ? .9 : w * .24; s0.push(c.S([P(X0 - .4, H, Z - .4), P(X1 + .4, H, Z - .4), P(X1 - i, H + rh, Z + i), P(X0 + i, H + rh, Z + i)], v.grad(C(li(rf), Z), C(rf, Z)))); const m = Math.max(2, Math.round(rh / .7)); let t = ''; for(let u = 1; u < m; u++){ const e = u / m, a = P(X0 - .4 + (i + .4) * e, H + rh * e, Z), b = P(X1 + .4 - (i + .4) * e, H + rh * e, Z); t += `M${f(a[0])} ${f(a[1])}H${f(b[0])}`; } s0.push(`<path d="${t}" stroke="${C(dk(rf), Z)}" stroke-width=".7" opacity=".45"/>`, strip(X0 - .5, X1 + .5, H - .3, H + .12, Z - .5, li(col), .35)); if(roof === 'mans') for(let u = 0; u < n; u++) if(n < 3 || u % 2 === 0){ const x = X0 + bw * (u + .5); s0.push(c.face(x - .8, x + .8, H + .4, H + 2.3, Z - .1, C(li(col), Z)), K.fwin(x - .45, H + .55, .9, 1.45, Z - .12, { c:col, lit:.55 }), c.S([P(x - 1, H + 2.25, Z - .2), P(x, H + 3, Z - .2), P(x + 1, H + 2.25, Z - .2)], C(rf, Z))); } if(q.snow) s0.push(K.snow(X0 + i, X1 - i, H + rh, Z + i, .3)); }
    if(roof === 'saw'){ const m = Math.max(2, Math.round(w / (q.saw || 7))), u = w / m; for(let i = 0; i < m; i++){ const a = X0 + u * i; s0.push(c.S([P(a, H, Z), P(a, H + rh, Z), P(a + u, H, Z)], C(li(col), Z)), c.S([P(a, H + rh, Z), P(a + u, H, Z), P(a + u, H, Z + dep), P(a, H + rh, Z + dep)], C(rf, Z)), c.face(a - .1, a + .3, H, H + rh, Z - .1, C(dk(col), Z))); if(q.snow){ const p = P(a, H + rh, Z), e = P(a + u, H, Z), t = Math.max(1, .4 * k(Z)); s0.push(`<path d="M${f(p[0])} ${f(p[1] - t * .4)}L${f(e[0])} ${f(e[1] - t * .3)}" stroke="${C(o.snowC || '#eef2f8', Z)}" stroke-width="${f(t)}" stroke-linecap="round"/>`); } } }
    if(roof === 'flat' && q.snow) s0.push(K.snow(X0 - .3, X1 + .3, H + .15, Z - .2, .45));
    if(q.chim) (q.chim === true ? [.2, .78] : q.chim).forEach(e => { const x = X0 + w * e, y = H + (roof === 'flat' ? 0 : rh * .6); s0.push(c.box(x - .5, x + .5, y, H + (roof === 'flat' ? 1.8 : rh + 1.4), Z + 2, Z + 3, [C('#9a6a50', Z), C('#6a4434', Z), C('#b88a6a', Z)]), c.face(x - .65, x + .65, H + (roof === 'flat' ? 1.8 : rh + 1.4), H + (roof === 'flat' ? 2 : rh + 1.65), Z + 1.9, C('#b88a6a', Z))); if(q.snow) s0.push(K.snow(x - .65, x + .65, H + (roof === 'flat' ? 2 : rh + 1.65), Z + 1.9, .25)); });
    K.top = H; return s0.join('');
  };
  // 通りに沿った建物
  K.row = (s, X, z0, z1, q) => {
    const fh = q.fh || 3.4, gh = q.gh || 3.8, H = gh + fh * (q.fl - 1) + .5, n = Math.max(1, Math.round((z1 - z0) / (q.bw || 3.4))), dz = (z1 - z0) / n, dep = q.dep || 13, col = q.c, sh = s === (o.shade || 1) ? .16 : 0, B = tdMix(col, ink, sh), wn = q.win || {}, wh = wn.h || 1.9, rf = q.roofC || '#5a6068', roof = q.roof || 'flat', r4 = (b, z) => [C(dk(b), z), C(li(b), z), C(li(li(b)), z), C(dk(b, .6), z)], g = [];
    const ex = (y0, y1, a, b, z, fill, x) => s < 0 ? c.face(-X - b, -X - a, y0, y1, z, fill, x) : c.face(X + a, X + b, y0, y1, z, fill, x);
    // 手前の端の面
    g.push(ex(0, H, 0, dep, z0, v.grad(C(dk(B, .3), z0), C(dk(B, .46), z0)))); if(wn.band) for(let j = 1; j < q.fl; j++){ const y = gh + fh * (j - 1) + .8, m = 4; g.push(ex(y, y + fh - 1.3, .6, dep - .4, z0, C(dk(B, .7), z0))); for(let i = 0; i < m; i++) g.push(ex(y + .12, y + fh - 1.3, .6 + (dep - 1) * i / m + .1, .6 + (dep - 1) * (i + 1) / m - .1, z0, glassAt(z0, .5, q.gc))); }
    else for(let j = 1; j < q.fl; j++) for(let i = 0; i < 3; i++) if((i * 2 + j) % 3) { const a = 1.6 + i * dep / 3, x = s < 0 ? -X - a - 1.3 : X + a; g.push(K.fwin(x, gh + fh * (j - 1) + .9, 1.3, wh, z0, { c:dk(B, .3), lit:.5, arch:wn.arch, gc:q.gc })); }
    g.push(c.wall(s * X, 0, H, z0, z1, v.grad(C(s < 0 ? B : tdMix(B, '#ffffff', .06), s < 0 ? z0 : z1), C(B, s < 0 ? z1 : z0), true)));
    if(q.wood && k(z0) > 6){ let t = ''; for(let z = z0 + .5; z < z1; z += Math.max(.5, z / 60)){ const a = P(s * X, gh, z), b = P(s * X, H, z); t += `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`; } g.push(`<path d="${t}" stroke="${C(dk(B, .6), z0)}" stroke-width=".7" opacity=".4"/>`); }
    for(let i = n - 1; i >= 0; i--) for(let j = 0; j < q.fl; j++){
      const a = z0 + dz * i, b = a + dz, zc = (a + b) / 2, y = j ? gh + fh * (j - 1) : 0;
      if(!j){ const on = N > .12 && rl() < .9; g.push(c.win(s, X, q.shop ? .1 : 1, gh * (q.shop ? .72 : .8), a + dz * (q.shop ? .08 : .27), b - dz * (q.shop ? .08 : .27), .5, { jamb:C(dk(B, .55), zc), sill:C(dk(B, .3), zc), glass:on ? warm[i % warm.length] : C('#4a545e', zc), mull:C(dk(B, .7), zc), arch:q.arcade ? .8 : 0 })); if(q.shop && !on === false && k(zc) > 5) [.25, .5, .72].forEach((e, u) => g.push(c.wall(s * (X + .1), .2, .8 + rl() * .8, a + dz * e, a + dz * (e + .12), C(['#a8543a', '#e0b050', '#4a7a6a', '#d8c8b0'][(i + u) % 4], zc), ' opacity=".8"'))); continue; }
      if(wn.band) g.push(c.win(s, X, y + .8, y + fh - .5, a + .08, b - .08, .22, { jamb:C(li(B), zc), sill:C(li(B), zc), glass:glassAt(zc, q.lit == null ? .6 : q.lit, q.gc) }));
      else g.push(c.win(s, X, y + .85, y + .85 + wh, a + dz * (.5 - (wn.w || .44) / 2), a + dz * (.5 + (wn.w || .44) / 2), .34, { jamb:C(q.trim || li(B), zc), sill:C(li(B), zc), glass:glassAt(zc, q.lit == null ? .6 : q.lit, q.gc), mull:C(q.trim || li(B), zc), arch:wn.arch ? .6 : 0, point:wn.point }));
      if(wn.hood) g.push(c.rel(s, X, .3, y + .95 + wh, y + 1.15 + wh, a + dz * .22, b - dz * .22, r4(B, zc)));
      if(wn.shut) [[.5 - (wn.w || .44) / 2 - .2, .5 - (wn.w || .44) / 2 - .02], [.5 + (wn.w || .44) / 2 + .02, .5 + (wn.w || .44) / 2 + .2]].forEach(e => g.push(c.wall(s * (X - .06), y + .8, y + .85 + wh, a + dz * e[0], a + dz * e[1], C(wn.shut, zc))));
      if(q.balc && (q.balc === true || (i + j) % q.balc === 0)){ const bc = q.balcC || li(B); g.push(c.rel(s, X, 1.2, y - .14, y + .06, a + .1, b - .1, r4(bc, zc))); if(q.rail === 'solid') g.push(c.rel(s, X, 1.2, y + .06, y + 1, a + .1, a + .18, r4(q.railC || bc, zc)), c.wall(s * (X - 1.2), y + .06, y + 1, a + .1, b - .1, C(q.railC || bc, zc), ' opacity=".94"')); else { let t = ''; for(let u = 0; u <= 7; u++){ const z = a + .1 + (dz - .2) * u / 7, p = P(s * (X - 1.2), y + .06, z), e = P(s * (X - 1.2), y + 1.05, z); t += `M${f(p[0])} ${f(p[1])}L${f(e[0])} ${f(e[1])}`; } const e0 = P(s * X, y + 1.05, a + .1), e1 = P(s * (X - 1.2), y + 1.05, a + .1), e2 = P(s * (X - 1.2), y + 1.05, b - .1); g.push(`<path d="${t}M${f(e0[0])} ${f(e0[1])}L${f(e1[0])} ${f(e1[1])}L${f(e2[0])} ${f(e2[1])}" stroke="${C(q.railC || '#2a2a30', zc)}" stroke-width="${f(Math.max(.5, .05 * k(zc)))}" fill="none"/>`); }
        if(q.wash && rl() < .4){ const y9 = y + 2.2; [.2, .42, .64].forEach((e, u) => g.push(c.wall(s * (X - 1), y9 - .9 - rl() * .4, y9, a + dz * e, a + dz * (e + .16), C(q.wash[Math.floor(rl() * q.wash.length)], zc)))); } }
    }
    for(let j = 1; j < q.fl; j++) if(q.every ? j % q.every === 0 : j === 1) g.push(c.rel(s, X, .28, gh + fh * (j - 1) - .3, gh + fh * (j - 1), z0, z1, r4(q.bandC || B, (z0 + z1) / 2)));
    if(q.pil) for(let i = 0; i <= n; i++){ const z = Math.min(z1 - .4, z0 + dz * i); g.push(c.rel(s, X, .2, 0, H, z, z + .4, r4(B, z))); }
    if(q.awn) for(let i = n - 1; i >= 0; i--){ const a = z0 + dz * i + .1, b = a + dz - .2, ac = q.awn[(i + Math.floor(z0)) % q.awn.length], m = 5; for(let u = m - 1; u >= 0; u--){ const e = a + (b - a) * u / m, e2 = a + (b - a) * (u + 1) / m; g.push(c.S([P(s * X, gh * .92, e), P(s * X, gh * .92, e2), P(s * (X - 1.7), gh * .68, e2), P(s * (X - 1.7), gh * .68, e)], C(q.plain ? ac : (u % 2 ? tdMix(ac, '#ffffff', .72) : ac), a))); } g.push(c.wall(s * (X - 1.7), gh * .6, gh * .68, a, b, C(dk(ac, .25), a))); }
    // 屋根
    const cap = r4(q.trim || B, z0), ed = (y0, y1, d) => c.rel(s, X, d, y0, y1, z0 - .2, z1, cap) + (s < 0 ? c.face(-X - dep, -X + d, y0, y1, z0 - .2, cap[0]) : c.face(X - d, X + dep, y0, y1, z0 - .2, cap[0]));
    if(roof === 'flat'){ if(H < c.eye) g.push(s < 0 ? c.flat(-X - dep, -X, H, z0, z1, C(q.topC || tdMix(B, '#8a8a90', .4), z0)) : c.flat(X, X + dep, H, z0, z1, C(q.topC || tdMix(B, '#8a8a90', .4), z0))); g.push(ed(H - .3, H + .3, .35)); if(q.snow && H >= c.eye - 3){ g.push(c.rel(s, X, .4, H + .3, H + .7, z0 - .2, z1, [C(tdMix(o.snowC || '#eef2f8', '#6a7a9a', .3), z0), C(o.snowC || '#eef2f8', z0), C(o.snowC || '#eef2f8', z0)])); } }
    else { const Y = H + .3, y2 = Y + (q.rh || 3), xo = roof === 'mans' ? X + 1.3 : X + 5, sn = q.snow ? (o.snowC || '#eef2f8') : rf, R = z => C(tdMix(sn, ink, sh), z); g.push(ed(H - .3, H + .3, .7)); g.push(c.S([P(s * (X - .7), Y, z0 - .2), P(s * (X + dep), Y, z0 - .2), P(s * (X + dep - (xo - X)), y2, z0 - .2), P(s * xo, y2, z0 - .2)], C(roof === 'mans' ? dk(rf, .4) : dk(B, .36), z0)), c.S([P(s * (X - .7), Y, z0 - .3), P(s * (X - .7), Y, z1), P(s * xo, y2, z1), P(s * xo, y2, z0 - .3)], v.grad(R(s < 0 ? z0 : z1), R(s < 0 ? z1 : z0), true)));
      let t = ''; const m = 5; for(let u = 1; u < m; u++){ const e = u / m, a = P(s * (X - .7 + (xo - X + .7) * e), Y + (y2 - Y) * e, z0), b = P(s * (X - .7 + (xo - X + .7) * e), Y + (y2 - Y) * e, z1); t += `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`; } g.push(`<path d="${t}" stroke="${C(dk(rf, .5), z0)}" stroke-width=".7" opacity="${q.snow ? .16 : .5}"/>`);
      if(roof === 'mans') for(let i = n - 1; i >= 0; i--) if(i % 2 === 0){ const a = z0 + dz * (i + .28), b = a + 1.5; g.push(c.rel(s, xo, 1.2, Y + .4, Y + 2.2, a, b, r4(B, a)), c.wall(s * (xo - 1.2), Y + .65, Y + 1.95, a + .25, b - .25, glassAt(a, .5)), c.S([P(s * (xo - 1.35), Y + 2.2, a - .1), P(s * (xo - 1.35), Y + 2.2, b + .1), P(s * (xo - 1.35), Y + 2.9, (a + b) / 2)], C(rf, a))); }
      if(q.chim) [.25, .75].forEach(e => { const z = z0 + (z1 - z0) * e; g.push(c.rel(s, xo + 1.4, 1.2, y2 - 1.4, y2 + 1.4, z, z + .9, [C('#8a5a44', z), C('#b07a5c', z), C('#c89474', z)])); }); }
    K.top = H; return g.join('');
  };
  // 看板（壁から直角に出る縦の板。字つき）
  K.sign = (s, X, z, y0, y1, bg, fg, txt, w0) => { const w = w0 || 1.1, xa = s < 0 ? -X + .35 : X - .35 - w, a = P(xa, y1, z), b = P(xa + w, y0, z), pw = b[0] - a[0], ph = b[1] - a[1], fs = Math.min(pw * .8, ph / txt.length * .86), on = N > .2 && !o.noNeon; let q = on ? `<rect x="${f(a[0] - 3)}" y="${f(a[1] - 3)}" width="${f(pw + 6)}" height="${f(ph + 6)}" fill="${bg}" opacity="${(N * .5).toFixed(2)}" filter="url(#rm-blur3)"/>` : ''; const col = on ? tdMix(bg, '#ffffff', .12) : C(bg, z); q += c.box(xa, xa + w, y0, y1, z, z + .3, [col, C(dk(bg), z), C(li(bg), z), C(dk(bg, .6), z)]); if(fs > 3) txt.split('').forEach((t, i) => { q += `<text x="${f(a[0] + pw / 2)}" y="${f(a[1] + ph * (i + .5) / txt.length + fs * .36)}" text-anchor="middle" font-size="${f(fs)}" font-weight="700" fill="${on ? '#fff' : C(fg, z)}" font-family="'Noto Sans JP','Noto Sans CJK JP',sans-serif">${t}</text>`; }); return q; };
  K.lamp = (x, z, h, o2) => { const kk = k(z), p = P(x, 0, z), y = p[1] - h * kk, q = o2 || {}, col = q.on || '#ffe6a8'; return `<path d="M${f(p[0])} ${f(p[1])}V${f(y)}M${f(p[0] - .18 * kk)} ${f(p[1])}h${f(.36 * kk)}" stroke="${C(q.c || '#2a2826', z)}" stroke-width="${f(Math.max(.7, .11 * kk))}"/><path d="M${f(p[0] - .24 * kk)} ${f(y)}l${f(-.06 * kk)} ${f(-.6 * kk)}h${f(.6 * kk)}l${f(-.06 * kk)} ${f(.6 * kk)}Z" fill="${N > .2 ? col : C('#f4ecd8', z)}"/><path d="M${f(p[0] - .36 * kk)} ${f(y - .6 * kk)}l${f(.36 * kk)} ${f(-.36 * kk)}l${f(.36 * kk)} ${f(.36 * kk)}Z" fill="${C(q.c || '#2a2826', z)}"/>` + (N > .2 ? v.glow(p[0], y - .3 * kk, 3 * kk, 3 * kk, col, (N * .6).toFixed(2)) : ''); };
  K.tree = (x, z, h, cols, y0, bare) => { const kk = k(z), p = P(x, y0 || 0, z), r = o.r; let q = `<path d="M${f(p[0] - .16 * kk)} ${f(p[1])}L${f(p[0] - .07 * kk)} ${f(p[1] - h * .6 * kk)}h${f(.14 * kk)}L${f(p[0] + .16 * kk)} ${f(p[1])}Z" fill="${C('#5a4434', z)}"/>`; const n = 20; for(let i = 0; i < n; i++){ const e = i / n, a = r() * 6.28, d = Math.sqrt(r()) * h * .27, x2 = p[0] + Math.cos(a) * d * kk, y2 = p[1] - (h * .66 + Math.sin(a) * d * .85) * kk; q += `<circle cx="${f(x2)}" cy="${f(y2)}" r="${f(h * (.07 + r() * .06) * kk)}" fill="${C(tdMix(cols[i % cols.length], e < .4 ? '#1a2a2a' : '#fffbe0', e < .4 ? .28 : (Math.cos(a) * -.5 + Math.sin(a) * .5 + .7) * .14), z)}"/>`; } return q; };
  K.li = li; K.dk = dk; K.glassAt = glassAt;
  return K;
}

/* ニポラン：東京の通りに面したマンションの8階から。合成木材と蓄電設備の中層、瓦の家と社の森、奥に格子の塔と未来の塔 */
TD_VIEWS.niporan = (W, H, L, ph, wx) => {
  const v = tdLS(W, H, L, ph, 'niporan6'), { r, N, out } = v, f = n => n.toFixed(1), rl = tdRand('np6-l'); v.N = N; v.L = L;
  const vx = W * .43, vy = H * .43, c = tdCam(vx, vy, 430, 25), { P } = c;
  const C = (q, z) => tdMix(tdMix(tdMix('#0c1230', q, .34 + .66 * L), '#ff8ad0', N * .05), v.hz, Math.min(.86, 1 - Math.exp(-Math.max(0, z - 20) / (330 + 60 * N))));
  const K = tdKit(v, c, C, { rl, r, ink:'#2a2a40' }), pink = '#ff5cc0', S = (...a) => out.push(...a);
  S(v.cloud(W * .74, H * .1, 26, .7), v.cloud(W * .47, H * .17, 15, .5), v.plane(H * .07, .7, 1, 75), v.ridge(vy + 2, 26, 9, '#6c7a9a', .1));
  if(N > .2) S(v.glow(vx, vy + 10, W * .8, 70, '#ff9ad0', (N * .4).toFixed(2)));
  const D = (q, t) => tdMix(v.hz, tdMix(q, '#141a3a', N * .6), .12 + .88 * t);
  // 遠くの未来の塔（木の骨組みと硝子の塔。電波塔より低く見える）
  const tp = k => .5 - .2 * k, bl = k => .42 + .08 * Math.sin(k * 5), st = k => k < .55 ? .5 : (k < .8 ? .38 : .26);
  [[.03, 86, 26, tp, 0], [.09, 118, 22, bl, 1], [.37, 96, 24, st, 0], [.45, 84, 30, bl, 1], [.53, 122, 26, tp, 1], [.6, 138, 34, st, 0], [.67, 112, 26, bl, 1], [.74, 134, 32, tp, 0]].forEach(([x, h, w, p, g], i) => { const t = .3 + .12 * (i % 3), a = g ? ['#b8d2e4', '#7f9fba', '#4c6884'] : ['#ecdcc0', '#c4a67e', '#84684a']; S(tdFutureTower(v, W * x, vy + 22, w, h, p, { c:a.map(q => D(q, t)), glass:D(g ? '#4a6a88' : '#5a5a60', t), n:Math.round(h / 5.5), win:.8, winOn:i % 3 ? '#ffe2b0' : '#ffb0e0', ribs:5, ribC:D(g ? '#e4f2fa' : '#8a6844', t), ribO:.6, cap:i % 2 ? 'spire' : 'dome', spire:16, capC:D('#dfe6ec', t), terr:[[.3 + (i % 3) * .1, 7, D('#5f8a5a', t)], [.7, 5]], disc:D('#f0e6d2', t), discD:D('#8a7458', t), rl })); });
  // 格子の電波塔（街の目印。夜は紫がかった桃色）
  { const z = 620, x = -150, h = 250, [bx, by] = P(x, 0, z), k = c.k(z), hw = y => (30 * Math.pow(1 - y / h, 1.7) + 1.4) * k, a = N > .2 ? tdMix('#d86ad8', '#ffb0ec', .4) : C('#f2ecf0', 300), b = N > .2 ? '#ff7ad8' : C('#d8583c', 300);
    S(v.glow(bx, by - h * k * .5, 60, h * k * .7, pink, (N * .5).toFixed(2)));
    let l = '', m = ''; const lv = [0, 26, 48, 68, 86, 102, 118, 132, 146, 159, 171, 182, 192, 202, 212]; lv.forEach((y, i) => { const y2 = lv[i + 1]; if(y2 == null) return; const q = `M${f(bx - hw(y))} ${f(by - y * k)}L${f(bx + hw(y2))} ${f(by - y2 * k)}M${f(bx + hw(y))} ${f(by - y * k)}L${f(bx - hw(y2))} ${f(by - y2 * k)}M${f(bx - hw(y2))} ${f(by - y2 * k)}H${f(bx + hw(y2))}M${f(bx - hw(y))} ${f(by - y * k)}L${f(bx - hw(y2))} ${f(by - y2 * k)}M${f(bx + hw(y))} ${f(by - y * k)}L${f(bx + hw(y2))} ${f(by - y2 * k)}`; if(i % 4 < 2) l += q; else m += q; });
    S(`<path d="M${f(bx - hw(0))} ${f(by)}L${f(bx - hw(102))} ${f(by - 102 * k)}L${f(bx - 1)} ${f(by - 212 * k)}h2L${f(bx + hw(102))} ${f(by - 102 * k)}L${f(bx + hw(0))} ${f(by)}Z" fill="${a}" opacity=".3"/><path d="${l}" stroke="${b}" stroke-width="1.3" fill="none"/><path d="${m}" stroke="${a}" stroke-width="1.3" fill="none"/>`);
    [[118, 7.5, 12], [182, 4.6, 8]].forEach(([y, w, q]) => S(`<rect x="${f(bx - w)}" y="${f(by - y * k - q * k)}" width="${w * 2}" height="${f(q * k + 1)}" rx="1.4" fill="${N > .2 ? '#fff0fa' : C('#ffffff', 300)}"/><rect x="${f(bx - w)}" y="${f(by - y * k - q * k * .6)}" width="${w * 2}" height="2" fill="${N > .2 ? pink : C('#5a7a94', 300)}"/>`));
    S(`<path d="M${f(bx)} ${f(by - 212 * k)}V${f(by - h * k - 8)}" stroke="${b}" stroke-width="1.8"/><circle cx="${f(bx)}" cy="${f(by - h * k - 9)}" r="1.8" fill="#ff4a4a" class="rm-blink"/>`); }
  // 奥の街：こちらを向いた建物を遠くから重ねる
  S(`<rect x="-10" y="${f(vy + 8)}" width="${W + 20}" height="${H}" fill="${v.grad(C('#8a909a', 420), C('#6a6e78', 60))}"/>`);
  const pal = ['#d8d0c2', '#b9c4cc', '#c2a27a', '#a7b4bf', '#b08a60', '#e4ddd0', '#94a6b4'];
  const bk = []; for(let i = 0; i < 100; i++){ const z = 150 + Math.pow(r(), .8) * 470, x = (r() * 2 - 1) * (30 + z * .75), w = 12 + r() * 16; if(Math.abs(x + w / 2) < 13 + w / 2) continue; bk.push([z, x, w]); } bk.sort((a, b) => b[0] - a[0]);
  bk.forEach(([z, x, w], i) => { const col = pal[Math.floor(r() * 7)], left = x < 0, big = r() < .2, fl = big ? (left ? 6 : 9) + Math.floor(r() * 3) : 3 + Math.floor(r() * 4); S(K.front(x, x + w, z, { c:col, fl, bw:2.8 + r() * 1.6, win:r() < .4 ? { band:1 } : { w:.5 }, lit:.6, dep:14, roof:fl < 5 && r() < .4 ? 'hip' : 'flat', roofC:'#4e5a66', rh:3 })); if(r() < .3) S(c.box(x + w * .3, x + w * .5, K.top, K.top + 2.4, z + 4, z + 8, [C('#8a9098', z), C('#6a7078', z), C('#aab0b8', z)])); });
  if(N > .2) S(v.glow(vx, vy + 24, W * .7, 40, '#ffc0e0', (N * .3).toFixed(2)));
  // 通り：車道、歩道、横断歩道、中央線
  S(c.flat(-13, 13, 0, 40, 420, v.grad(C('#a9a7a4', 300), C('#8c8a8a', 50))), c.flat(-8.6, 8.6, .01, 40, 420, v.grad(C('#74767e', 300), C('#50535c', 50))));
  for(let z = 44; z < 260; z *= 1.09) S(c.flat(-.1, .1, .02, z, z + 3, C('#f0eee4', z)), c.flat(-4.4, -4.28, .02, z, z + 2, C('#e4e4e0', z), ' opacity=".7"'), c.flat(4.28, 4.4, .02, z, z + 2, C('#e4e4e0', z), ' opacity=".7"'));
  for(let x = -8.2; x < 8; x += 1.05) S(c.flat(x, x + .52, .03, 70, 74.5, C('#f4f2ea', 70)), c.flat(x, x + .52, .03, 116, 120, C('#f4f2ea', 116)));
  // 通りの両側（奥から）
  const wood = '#c09a6c', wood2 = '#a67c50', wash = ['#f4f0e8', '#7a9ac0', '#e8b0a0', '#d8d8dc'], awn = ['#8a3a3a', '#3a5a6a', '#c89a4a', '#4a6a52'];
  S(K.row(-1, 13, 200, 240, { c:'#cfc8bc', fl:6 }), K.row(1, 13, 176, 230, { c:'#a8b8c4', fl:9, win:{ band:1 } }), K.row(-1, 13, 150, 196, { c:'#c2a27a', fl:4, roof:'eave', rh:2.6, roofC:'#4e5a66' }), K.row(1, 13, 138, 172, { c:'#dcd4c6', fl:6, balc:true, rail:'solid' }));
  // 高架を走る列車（通りをまたぐ）
  { const z = 132, y = 10.5; for(let x = -140; x < 170; x += 22) S(c.box(x - .9, x + .9, 0, y, z, z + 2, [C('#b4b8bc', z), C('#8a8e94', z), C('#c8ccd0', z)]), c.S([P(x - .9, y - 2.4, z), P(x - 4, y, z), P(x + 4, y, z), P(x + .9, y - 2.4, z)], C('#a4a8ae', z))); S(c.box(-150, 190, y, y + 1.6, z, z + 9, [C('#d2d4d4', z), C('#8a8e94', z), C('#8e9296', z)]), c.face(-150, 190, y + 1.5, y + 2.3, z, C('#e4e6e4', z)), c.face(-150, 190, y + .2, y + .5, z, N > .2 ? '#a8e4ff' : C('#8fb4c8', z), ` opacity="${f(.5 + .4 * N)}"`));
    let t = '<g class="rm-train" style="animation-delay:-11s">'; for(let i = 0; i < 5; i++){ const x = -62 + i * 20.4; t += c.box(x, x + 19.8, y + 1.9, y + 5.4, z + 2, z + 4.6, [C('#f2f4f4', z), C('#c0c6ca', z), C('#dfe4e6', z)]) + c.face(x + .3, x + 19.5, y + 3.3, y + 4.6, z + 2, N > .15 ? '#fff0c4' : C('#3c5264', z)) + c.face(x, x + 19.8, y + 2.6, y + 2.95, z + 2, C('#c23a4c', z)); for(let u = 1; u < 5; u++) t += c.face(x + u * 4 - .3, x + u * 4 + .3, y + 2, y + 5.1, z + 2, C('#dfe4e6', z)); } S(t + '</g>'); }
  S(K.row(1, 13, 100, 129, { c:wood, fl:9, wood:1, balc:2, balcC:'#e0c8a0', win:{ w:.6 }, shop:1, bandC:'#6a4e34' }), K.sign(1, 13, 104, 9, 19, '#c8385a', '#fff', '歯科医院'));
  // 左：社の森と鳥居、瓦の家（低いので奥の塔が見える）
  S(K.row(-1, 13, 104, 129, { c:'#e4dccb', fl:3, roof:'eave', roofC:'#48545e', rh:3, wood:0, shop:1, awn:awn, plain:1 }));
  const gr = ['#3f6a48', '#557f4e', '#2f5540', '#6a8a52'];
  S(c.flat(-60, -13, .1, 62, 103, C('#a89a80', 80)));
  [[-40, 100, 13], [-29, 99, 12], [-22, 98, 14], [-46, 88, 14], [-34, 90, 12], [-18, 94, 10]].forEach(([x, z, h]) => S(K.tree(x, z, h, gr)));
  { const z = 84, X = -27; S(c.box(X - 7, X + 7, 0, 1.1, z, z + 9, [C('#9a9488', z), C('#7a7468', z), C('#c0b8a8', z)]), c.face(X - 5.4, X + 5.4, 1.1, 5, z + 1, C('#8a5a3c', z)));
    for(let i = 0; i < 6; i++) S(c.face(X - 5.4 + i * 2.1, X - 5.1 + i * 2.1, 1.1, 5, z + .9, C('#5a3826', z))); S(c.face(X - 3.1, X + 3.1, 1.3, 4.2, z + .92, N > .15 ? '#ffe0a0' : C('#e8dcc0', z)));
    const a = P(X - 8.4, 4.9, z - 1), b = P(X + 8.4, 4.9, z - 1), t1 = P(X - 4.6, 10.4, z + 4), t2 = P(X + 4.6, 10.4, z + 4), m = (a[0] + b[0]) / 2; S(`<path d="M${f(a[0])} ${f(a[1] - 3)}Q${f(a[0] + 12)} ${f(a[1] - 6)} ${f(t1[0])} ${f(t1[1])}H${f(t2[0])}Q${f(b[0] - 12)} ${f(b[1] - 6)} ${f(b[0])} ${f(b[1] - 3)}Q${f(m)} ${f(a[1] + 3)} ${f(a[0])} ${f(a[1] - 3)}Z" fill="${v.grad(C('#5a8478', z), C('#3a5a54', z))}"/><path d="M${f(t1[0] - 3)} ${f(t1[1])}h${f(t2[0] - t1[0] + 6)}" stroke="${C('#2f4642', z)}" stroke-width="3.4"/><path d="M${f(t1[0] + 3)} ${f(t1[1] + 1)}l-3 -8 M${f(t1[0] - 1)} ${f(t1[1] + 1)}l5 -8 M${f(t2[0] - 3)} ${f(t1[1] + 1)}l3 -8 M${f(t2[0] + 1)} ${f(t1[1] + 1)}l-5 -8" stroke="${C('#3a2a20', z)}" stroke-width="1.3"/>`); }
  { const z = 66, X = -21, kk = c.k(z), red = C('#c8432e', z), p = (x, y) => { const q = P(X + x, y, z); return `${f(q[0])} ${f(q[1])}`; }; S(`<path d="M${p(-3, 0)}L${p(-2.6, 6.2)}M${p(3, 0)}L${p(2.6, 6.2)}" stroke="${red}" stroke-width="${f(.6 * kk)}"/><path d="M${p(-3.6, 4.7)}L${p(3.6, 4.7)}" stroke="${red}" stroke-width="${f(.42 * kk)}"/><path d="M${p(-4.6, 6.9)}Q${p(0, 6.1)} ${p(4.6, 6.9)}" stroke="${red}" stroke-width="${f(.6 * kk)}" fill="none"/><path d="M${p(-4.8, 7.3)}Q${p(0, 6.5)} ${p(4.8, 7.3)}" stroke="${C('#2a2a30', z)}" stroke-width="${f(.3 * kk)}" fill="none"/><path d="M${p(0, 4.7)}L${p(0, 6.2)}" stroke="${red}" stroke-width="${f(.6 * kk)}"/>`); }
  [[-15.4, 72, 9], [-31, 70, 10], [-38, 66, 11]].forEach(([x, z, h]) => S(K.tree(x, z, h, gr)));
  S(c.wall(-13.05, .1, 1.5, 62, 103, C('#b0a894', 80)));
  // 右の中ほど
  S(K.row(1, 13, 72, 99, { c:'#e6dfd2', fl:5, balc:true, rail:'solid', railC:'#c8b08a', win:{ w:.6 }, shop:1, awn, wash, bandC:'#8a7a64' }), K.sign(1, 13, 76, 6, 15, '#2f6a8a', '#fff', 'くすり'), K.sign(1, 13, 88, 6, 12, '#d8a23a', '#3a2a1a', '書店'));
  for(let i = 0; i < 7; i++){ const x = 15 + i * 1.7, z = 80, y = 18; S(c.box(x, x + 1.3, y, y + 1.5, z, z + 1.2, [C('#dfe6ea', z), C('#a8b2ba', z), C('#f4f8fa', z)]), c.face(x + .3, x + 1, y + .4, y + 1.1, z, '#bfeaff', ` opacity="${f(.65 + .35 * N)}"`)); }   // 屋上の蓄電設備（青白い灯り）
  // 街路樹、車、人、自転車
  const ti = ['#c8963c', '#d8ae52', '#a87a34', '#e0be6a'];   // 銀杏
  const car = (x, z, q) => S(c.car(x, z, C(q, z), C('#33424e', z), N > .2 ? (x > 0 ? '#ff5a4a' : '#fff4d0') : null));
  const man = (x, z, a, h) => S(c.man(x, .1, z, C(a, z), C('#2e3040', z), C('#e4bc9c', z), C(h || '#2a2220', z)));
  [122, 98].forEach(z => S(K.tree(10.2, z, 7, ti), K.tree(-10.2, z + 6, 7, ti)));
  car(-2.3, 128, '#e8e8e8'); car(6.4, 104, '#3a5a8a'); car(-6.6, 94, '#e8e4da'); car(2.3, 84, '#c84a3a');
  [[-3, 72, '#4a5a80'], [-1.8, 71.4, '#d8b070'], [1.6, 72.6, '#a83a50'], [3.4, 71.6, '#e8e4dc'], [5.2, 73, '#3a6a5a'], [-10.8, 84, '#8a5a7a'], [-11.6, 78, '#3a3a48'], [11, 90, '#c88a5a'], [11.8, 81, '#dfe4ea'], [10.6, 68, '#5a7a9a'], [-10.6, 63, '#b84a4a'], [-11.6, 62.4, '#e0d0a8']].forEach(([x, z, a], i) => man(x, z, a, ['#2a2220', '#5a3a28', '#1c1a1e'][i % 3]));
  S(K.tree(-10.2, 76, 7.5, ti), K.tree(10.2, 74, 7.5, ti));
  car(6.4, 62, '#d8dce0'); car(-2.4, 60, '#2f3a4a'); man(11.4, 58, '#d8703a'); man(10.8, 57, '#3a4a6a');
  [118, 92, 64].forEach(z => S(K.lamp(-9.2, z, 5.4, { on:'#ffe2c0' }), K.lamp(9.2, z + 5, 5.4, { on:'#ffe2c0' })));
  if(N > .2) S(v.glow(vx, P(0, 0, 80)[1], 190, 60, '#ffc8d8', (N * .4).toFixed(2)));
  // 信号
  { const z = 68, p = P(9.4, 0, z), k = c.k(z); S(`<path d="M${f(p[0])} ${f(p[1])}v${f(-6.6 * k)}h${f(-5 * k)}" stroke="${C('#c8ccd0', z)}" stroke-width="1.6" fill="none"/><rect x="${f(p[0] - 5 * k)}" y="${f(p[1] - 7 * k)}" width="${f(1.9 * k)}" height="${f(.75 * k)}" rx="2" fill="${C('#4a525a', z)}"/><circle cx="${f(p[0] - 4.5 * k)}" cy="${f(p[1] - 6.62 * k)}" r="1.9" fill="#5fe0b0"/>`); }
  // すぐ近く：左は合成木材の集合住宅、右は店の入った建物
  S(K.row(-1, 13.5, 14, 36, { c:wood, fl:9, wood:1, balc:true, balcC:'#d8bc90', railC:'#5a4632', win:{ w:.62 }, bw:4.2, wash, bandC:'#6a4e34', lit:.55 }));
  S(K.row(1, 13, 38, 70, { c:'#8ea4b4', fl:7, win:{ band:1 }, bw:5, shop:1, awn, plain:1, bandC:'#dfe6ea', every:1, trim:'#e4eaee' }), K.sign(1, 13, 48, 7, 21, '#d83a8a', '#fff', '喫茶ふじ', 1.5), K.sign(1, 13, 62, 6, 13, '#3a7a5a', '#fff', 'そば', 1.3));
  S(K.row(1, 14, 13, 31, { c:'#e8e2d6', fl:12, balc:true, rail:'solid', railC:'#b89468', win:{ w:.64 }, bw:4.4, wash, lit:.6, bandC:'#8a7a64' }));
  S(v.birds(H * .22, 5, 3.4, .6));
  return v.done();
};

/* ガルヒューラ：首都ガロラン。煤煙の赤い空の下、雪をかぶった工場群と黒い鉄の塔。貨物の線路、またぐ配管、灼けた炉 */
TD_VIEWS.garhyura = (W, H, L, ph, wx) => {
  const v = tdLS(W, H, L, ph, 'garhyura6'), { r, N, out } = v, f = n => n.toFixed(1), rl = tdRand('gh6-l'), S = (...a) => out.push(...a); v.N = N; v.L = L;
  const vx = W * .52, vy = H * .4, c = tdCam(vx, vy, 430, 30), { P } = c, smog = tdMix('#3c1418', '#8a4a44', .25 + .75 * L), red = '#ff3a24';
  const C = (q, z) => tdMix(tdMix(tdMix('#0c0608', q, .42 + .5 * L), '#ff3a20', .05), smog, Math.min(.9, 1 - Math.exp(-Math.max(0, z - 25) / 330)));
  const K = tdKit(v, c, C, { rl, r, ink:'#120a0c', warm:['#ff4a2a', '#ff6a34', '#e02a1c'], snowC:'#d9cdd0', glass:['#2c1a1e', '#3a2428', '#20141a'], litK:.7 + .3 * N, noNeon:1 });
  S(`<rect x="0" y="-40" width="${W}" height="${H + 40}" fill="url(#rm-redsky)"/><rect x="0" y="-40" width="${W}" height="${f(vy + 60)}" fill="${v.grad('rgba(20,4,8,.55)', 'rgba(190,60,44,.32)')}"/>`);
  const puff = (x, y, s, col, op, n) => { let q = ''; for(let i = 0; i < (n || 9); i++){ const e = i / (n || 9); q += `<ellipse cx="${f(x + e * s * 4.6 + (r() - .5) * s)}" cy="${f(y - e * s * 1.9 + (r() - .5) * s * .6)}" rx="${f(s * (.5 + e * 1.1))}" ry="${f(s * (.36 + e * .6))}" fill="${tdMix(col, smog, e * .5)}"/>`; } return `<g opacity="${op}" filter="url(#rm-blur3)">${q}</g>`; };
  for(let i = 0; i < 4; i++) S(`<g filter="url(#rm-blur8)" opacity=".5"><ellipse cx="${f(W * (.1 + i * .28))}" cy="${f(H * (.06 + (i % 2) * .09))}" rx="150" ry="20" fill="#1c080c"/></g>`);
  // 煙突：上ほど細い円筒、帯、はしご、頂の灯
  const stack = (x, z, h, w, sm, y0) => { const k = c.k(z), p = P(x, y0 || 0, z), y = p[1] - h * k, a = w * k / 2, b = a * .66; if(sm) S(puff(p[0], y - 3, sm, '#1e0c10', .82, 11), `<ellipse class="rm-smoke" cx="${f(p[0] + 4)}" cy="${f(y - 6)}" rx="${f(sm * .7)}" ry="${f(sm * .5)}" fill="#2a1418" opacity=".6"/>`); S(`<path d="M${f(p[0] - a)} ${f(p[1])}L${f(p[0] - b)} ${f(y)}H${f(p[0] + b)}L${f(p[0] + a)} ${f(p[1])}Z" fill="${v.grad(C('#7a5a58', z), C('#231518', z), true)}"/><rect x="${f(p[0] - b * 1.25)}" y="${f(y - 1)}" width="${f(b * 2.5)}" height="${f(Math.max(2, 1.6 * k))}" fill="${C('#4a3234', z)}"/><rect x="${f(p[0] - b * 1.25)}" y="${f(y - 2)}" width="${f(b * 2.5)}" height="${f(Math.max(1, .5 * k))}" fill="${C('#d9cdd0', z)}"/>`); for(let e = .12; e < .95; e += .12){ const q = a + (b - a) * e; S(`<path d="M${f(p[0] - q)} ${f(p[1] - h * k * e)}h${f(q * 2)}" stroke="${C('#120a0c', z)}" stroke-width="${f(Math.max(.6, .5 * k))}" opacity=".6"/>`); } S(`<path d="M${f(p[0] + b * .3)} ${f(y + 3)}L${f(p[0] + a * .35)} ${f(p[1])}" stroke="${C('#0c0608', z)}" stroke-width=".8" stroke-dasharray="1.6 1.2"/><circle cx="${f(p[0])}" cy="${f(y + 3)}" r="${f(Math.max(1, .5 * k))}" fill="${red}" class="rm-blink"/>`); };
  // 王城（遠くの左、岩の台地の上）
  { const x = W * .3, y = vy + 5, q = C('#2a1518', 420), e = C('#d9cdd0', 520); S(`<path d="M${x - 62} ${y}L${x - 46} ${y - 24}L${x - 30} ${y - 30}H${x + 34}L${x + 48} ${y - 22}L${x + 66} ${y}Z" fill="${C('#3a2226', 460)}"/>`); [[-34, 34, 9], [-20, 54, 8], [-4, 82, 11], [12, 58, 8], [26, 38, 9]].forEach(([d, h, w]) => { const a = x + d, b = y - 28; S(`<path d="M${a - w / 2} ${b}V${b - h * .66}h-1.4v-3h1.4L${a} ${b - h}L${a + w / 2} ${b - h * .66 - 3}h1.4v3h-1.4V${b}Z" fill="${q}"/><path d="M${a - w / 2 + .6} ${b - h * .68 - 2.6}L${a} ${b - h}" stroke="${e}" stroke-width="1" opacity=".55"/>`); for(let u = b - h * .6; u < b - 4; u += 6) S(`<rect x="${a - 1}" y="${f(u)}" width="2" height="2.8" fill="${red}" opacity="${f(.6 + .4 * rl())}"/>`); }); S(`<rect x="${x - 36}" y="${y - 38}" width="66" height="11" fill="${q}"/>`); }
  // 遠くの工場の影
  for(let i = 0; i < 9; i++) stack(-430 + i * 118 + r() * 40, 620 + r() * 120, 90 + r() * 60, 12, i % 2 ? 9 : 0);
  for(let i = 0; i < 26; i++){ const z = 560 - i * 9, w = 34 + r() * 44, x = (r() * 2 - 1) * z * .72, sw = r(); S(K.front(x, x + w, z, { c:'#4a3034', fl:2 + Math.floor(r() * 4), fh:5, bw:7, dep:26, roof:sw < .5 ? 'saw' : 'flat', saw:11, rh:5, roofC:'#33222a', snow:1, lit:.35, win:{ w:.3, h:2 } })); }
  S(v.mist(vy - 6, 40, .25));
  // 凍った地面：雪、踏まれた道、線路
  S(`<rect x="-10" y="${f(vy + 24)}" width="${W + 20}" height="${H}" fill="${v.grad(C('#b8a4aa', 300), C('#d0c2c8', 60))}"/>`);
  if(N > .1) S(v.glow(W * .66, H * .56, 210, 80, red, (.2 + .25 * N).toFixed(2)));
  // 炉（高炉）：太い胴、上の巻き上げ機、足もとが灼けている
  { const z = 210, X = 44, k = c.k(z), [x, y] = P(X, 0, z); stack(X + 34, z + 20, 78, 8, 15); stack(X + 48, z + 24, 66, 7, 11);
    S(v.glow(x, y - 12 * k, 40 * k, 24 * k, '#ff6a2a', .55), `<path d="M${f(x - 11 * k)} ${f(y)}V${f(y - 14 * k)}L${f(x - 8 * k)} ${f(y - 36 * k)}L${f(x - 5 * k)} ${f(y - 44 * k)}V${f(y - 50 * k)}H${f(x + 5 * k)}V${f(y - 44 * k)}L${f(x + 8 * k)} ${f(y - 36 * k)}L${f(x + 11 * k)} ${f(y - 14 * k)}V${f(y)}Z" fill="${v.grad(C('#8a6664', z), C('#24141a', z), true)}"/>`);
    [6, 14, 21, 28, 36, 44].forEach(h => { const q = h < 14 ? 11.6 : h < 36 ? 11.4 - (h - 14) * .14 : 6; S(`<rect x="${f(x - q * k)}" y="${f(y - h * k)}" width="${f(q * 2 * k)}" height="${f(1.1 * k)}" fill="${C('#1a0e12', z)}"/><rect x="${f(x - q * k)}" y="${f(y - (h + .5) * k)}" width="${f(q * 2 * k)}" height="${f(.5 * k)}" fill="${C('#d9cdd0', z)}"/>`); });
    for(let i = 0; i < 5; i++) S(`<path d="M${f(x + (-9 + i * 4) * k)} ${f(y)}v${f(-4 * k)}q${f(1.2 * k)} ${f(-1.8 * k)} ${f(2.4 * k)} 0v${f(4 * k)}Z" fill="${i % 2 ? '#ff8a3a' : '#ffb45a'}" class="rm-breathe"/>`);
    S(`<path d="M${f(x - 46 * k)} ${f(y - 2 * k)}L${f(x - 4 * k)} ${f(y - 48 * k)}l${f(3 * k)} ${f(3 * k)}L${f(x - 40 * k)} ${f(y - 1 * k)}Z" fill="${C('#3a2428', z)}"/><path d="M${f(x - 46 * k)} ${f(y - 3 * k)}L${f(x - 4 * k)} ${f(y - 49 * k)}" stroke="${C('#d9cdd0', z)}" stroke-width="1.4"/>`); for(let i = 1; i < 6; i++){ const e = i / 6; S(`<path d="M${f(x + (-43 + 40 * e) * k)} ${f(y - (1 + 46 * e) * k)}V${f(y)}" stroke="${C('#2a181c', z)}" stroke-width="1.2"/>`); } }
  // ガスのタンク（骨組みつき）
  [[-64, 230, 17, 24], [-104, 250, 19, 28]].forEach(([X, z, R, h]) => { const k = c.k(z), [x, y] = P(X, 0, z), a = R * k, b = a * .2; S(`<path d="M${f(x - a)} ${f(y)}V${f(y - h * k)}A${f(a)} ${f(b)} 0 0 1 ${f(x + a)} ${f(y - h * k)}V${f(y)}Z" fill="${v.grad(C('#8a6c6c', z), C('#2c1a20', z), true)}"/><path d="M${f(x - a)} ${f(y - h * k)}A${f(a)} ${f(b)} 0 0 1 ${f(x + a)} ${f(y - h * k)}A${f(a)} ${f(b)} 0 0 1 ${f(x - a)} ${f(y - h * k)}Z" fill="${C('#d9cdd0', z)}"/>`); for(let i = 0; i <= 8; i++){ const q = x + Math.cos(Math.PI * i / 8) * (a + 2); S(`<path d="M${f(q)} ${f(y)}V${f(y - (h + 7) * k)}" stroke="${C('#1c1014', z)}" stroke-width="1"/>`); } [.33, .66, 1.22].forEach(e => S(`<path d="M${f(x - a - 2)} ${f(y - h * k * e)}h${f(a * 2 + 4)}" stroke="${C('#1c1014', z)}" stroke-width="1"/>`)); });
  // 工場の長い棟：のこぎり屋根、背の高い窓の奥が赤い
  const brick = ['#5c3a38', '#4e3438', '#6a4440'];
  S(K.front(-150, -34, 172, { c:brick[1], fl:2, gh:8, fh:7, bw:8, dep:40, roof:'saw', saw:14, rh:6, roofC:'#33242a', snow:1, tex:'brick', win:{ w:.56, h:5, arch:1 }, lit:.75, pil:1 }));
  stack(-120, 168, 62, 7, 14); stack(-74, 168, 70, 7, 17);
  S(K.front(26, 150, 150, { c:brick[0], fl:2, gh:8, fh:7, bw:7.6, dep:40, roof:'saw', saw:13, rh:5.6, roofC:'#33242a', snow:1, tex:'brick', win:{ w:.56, h:5, arch:1 }, lit:.75, pil:1 }));
  stack(66, 146, 74, 7.6, 19);
  // 線路と貨物列車（奥へ）
  [-9, 5].forEach((x0, t) => { for(let z = 52; z < 330; z *= 1.028) S(c.flat(x0 - 1.7, x0 + 1.7, .05, z, z + .7, C('#3a282a', z))); [-.8, .8].forEach(e => S(c.flat(x0 + e - .1, x0 + e + .1, .1, 48, 340, v.grad(C('#6a5458', 280), C('#8a6e70', 60))))); });
  for(let i = 8; i >= 0; i--){ const z = 88 + i * 14.4, x = 5; S(c.flat(x - 1.9, x + 1.9, .1, z, z + 13, '#000', ' opacity=".35"'), c.box(x - 1.6, x + 1.6, 1.1, 3.5, z, z + 13, [C('#3c2a2e', z), C('#5a3e40', z), C('#1a1012', z)]), c.box(x - 1.3, x + 1.3, 3.5, 4.1, z + .8, z + 12, [C(i % 3 ? '#1a1214' : '#ff6a2a', z), C(i % 3 ? '#2a1c20' : '#c83a1c', z), C(i % 3 ? '#c8bcc0' : '#ff9a4a', z)])); for(let u = 0; u < 5; u++) S(c.wall(3.4, 1.1, 3.5, z + 1 + u * 2.6, z + 1.3 + u * 2.6, C('#241618', z))); if(!i) S(c.face(x - 1.2, x - .8, 1.2, 1.7, z - .05, red), c.face(x + .8, x + 1.2, 1.2, 1.7, z - .05, red)); }
  // 線路をまたぐ配管の橋：雪、霜の垂れ、弁の赤い灯
  const trestle = (z, y, n) => { [-46, -23, -1.6, 21, 44, 68].forEach(x => { S(c.box(x - .7, x + .7, 0, y, z, z + 1.2, [C('#4a3236', z), C('#2a1a1e', z), C('#6a4a4e', z)])); const a = P(x - 4, y, z), b = P(x, y - 5, z), e = P(x + 4, y, z); S(`<path d="M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}L${f(e[0])} ${f(e[1])}" stroke="${C('#3a262a', z)}" stroke-width="1.6" fill="none"/>`); }); for(let i = 0; i < n; i++){ const yy = y + .8 + i * 1.7, k = c.k(z), a = P(-90, yy, z), b = P(110, yy, z), t = 1.35 * k; S(`<rect x="${f(a[0])}" y="${f(a[1] - t / 2)}" width="${f(b[0] - a[0])}" height="${f(t)}" fill="${v.grad(C(i % 2 ? '#8a5a4c' : '#76686c', z), C('#1e1216', z))}"/>`); for(let x = -84; x < 106; x += 9) S(c.face(x, x + .9, yy - .85, yy + .85, z - .1, C('#2c1c20', z))); if(i === n - 1) S(K.snow(-90, 110, yy + .6, z, .45)); } for(let x = -80; x < 100; x += 3.1){ const p = P(x, y, z), h = (1 + ((x * 7) % 5 + 5) % 5 * .5) * c.k(z); S(`<path d="M${f(p[0] - 1.2)} ${f(p[1])}l1.2 ${f(h)}l1.2 ${f(-h)}Z" fill="#f2e8ec" opacity=".5"/>`); } [-30, 12, 36].forEach(x => { const p = P(x, y + 1.6, z - .3); S(v.glow(p[0], p[1], 12, 12, red, .6), `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="1.8" fill="#ff7a5a" class="rm-blink"/>`); }); };
  trestle(128, 15, 3);
  // 監視の灯り（通りを照らす投光器）と、働く人の列
  const man = (x, z, a) => S(c.man(x, 0, z, C(a, z), C('#1c1418', z), C('#c89a88', z), C('#2a1c1e', z)));
  for(let i = 0; i < 16; i++) man(-20 + (i % 2) * 1.4 - i * .5, 74 + i * 4.2, ['#5a4448', '#3a2e34', '#6a4a40'][i % 3]);
  [[14, 80], [15.4, 83], [-3, 96], [12, 110]].forEach(([x, z]) => man(x, z, '#5a3a3a'));
  [[-15, 118], [15, 104], [-14.6, 80], [14, 70]].forEach(([x, z]) => { const p = P(x, 11, z), g = P(x + (x < 0 ? 5 : -5), 0, z), k = c.k(z); S(`<path d="M${f(P(x, 0, z)[0])} ${f(P(x, 0, z)[1])}V${f(p[1])}h${f((x < 0 ? 1 : -1) * 1.8 * k)}" stroke="${C('#1c1014', z)}" stroke-width="2" fill="none"/>`, `<path d="M${f(p[0] + (x < 0 ? 1.8 : -1.8) * k)} ${f(p[1])}L${f(g[0] - 5 * k)} ${f(g[1])}h${f(10 * k)}Z" fill="#ffb08a" opacity="${f(.1 + .1 * N)}"/><ellipse cx="${f(g[0])}" cy="${f(g[1])}" rx="${f(5.4 * k)}" ry="${f(1.2 * k)}" fill="#ffb08a" opacity="${f(.2 + .12 * N)}"/><circle cx="${f(p[0] + (x < 0 ? 1.8 : -1.8) * k)}" cy="${f(p[1] + 1)}" r="2.6" fill="#ffe0c8"/>`); });
  // 黒い鉄の塔（近い左右）：継ぎ目が赤く光る、段のある胴、雪の棚
  const iron = (s, X, z0, z1, fl, q) => { S(K.row(s, X, z0, z1, Object.assign({ c:'#54444a', fl, fh:4.2, gh:6, bw:4.4, pil:1, every:2, bandC:'#3a2c32', win:{ w:.3, h:1.7 }, lit:.55, snow:1, dep:16 }, q))); let t = ''; for(let y = 6; y < K.top; y += 8.4) for(let z = z0 + 2; z < z1 - 3; z += 6.5) if(rl() < .6){ const a = P(s * (X - .22), y, z), b = P(s * (X - .22), y + 5, z), e = P(s * (X - .22), y + 5, z + 3); t += `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}L${f(e[0])} ${f(e[1])}`; } S(`<path d="${t}" stroke="${red}" stroke-width="3" fill="none" opacity=".28" filter="url(#rm-blur3)"/><path d="${t}" stroke="#ff6a44" stroke-width="1" fill="none" opacity=".9"/>`); for(let j = 2; j < fl; j += 2) S(c.wall(s * (X - .3), 6 + 4.2 * (j - 1), 6.35 + 4.2 * (j - 1), z0, z1, C('#d9cdd0', z0))); };
  iron(-1, 33, 66, 88, 6); stack(-38, 64, 58, 5.4, 20); iron(1, 34, 58, 82, 8);
  trestle(52, 41, 2);
  iron(-1, 23, 16, 42, 13, { bw:5 }); iron(1, 22, 15, 38, 10, { bw:5 });
  for(let i = 0; i < 70; i++) S(`<circle class="rm-snow" cx="${f(r() * W)}" cy="${f(r() * H)}" r="${f(.6 + r() * 1.3)}" fill="#f6ecee" opacity=".8" style="animation-delay:-${f(r() * 6)}s;animation-duration:${f(6 + r() * 5)}s"/>`);
  return v.done();
};

/* ヒューバート：ハーネンス中央都市。白い曲線の研究塔と、庭のあるテラスが重なる住まい。高架路と空中の庭を猫が歩く */
TD_VIEWS.hubert = (W, H, L, ph, wx) => {
  const v = tdLS(W, H, L, ph, 'hubert6'), { r, N, out } = v, f = n => n.toFixed(1), rl = tdRand('hb6-l'), S = (...a) => out.push(...a); v.N = N; v.L = L;
  const D = (c, t) => tdMix(v.hz, tdMix(c, '#12244a', N * .62), .1 + .9 * t), blue = '#7fd4ff', win = N > .2 ? '#d8f2ff' : null, warm = '#ffe8bc', gk = .35 + .65 * N;
  S(v.cloud(W * .62, H * .1, 30, .8), v.cloud(W * .3, H * .16, 20, .6));
  // 薄い板を少しずつ回して積んだ塔（ねじれた研究塔）。板の縁に青い光、すき間に窓
  const twist = (x, base, w, h, n, t, o) => { o = o || {}; const A = D('#ffffff', t), B = D('#c2d2e2', t), E = D('#7d95b0', t), G = D('#3f6488', t), th = h / n; let g = '';
    for(let i = 0; i < n; i++){ const k = i / n, a = (o.a0 || 0) + k * (o.turn || 2.4), pf = o.prof ? o.prof(k) : 1 - .35 * k, hw = w / 2 * pf * (.8 + .2 * Math.abs(Math.cos(a))), y = base - th * i, sh = Math.sin(a) * w * .07 * pf, cx = x + sh, ry = hw * .13;
      g += `<path d="M${f(cx - hw * .9)} ${f(y)}V${f(y - th * .66)}H${f(cx + hw * .9)}V${f(y)}Q${f(cx)} ${f(y + ry * 1.7)} ${f(cx - hw * .9)} ${f(y)}Z" fill="${G}"/>`;
      let d = ''; for(let u = -.8; u < .82; u += Math.max(.1, 3.2 / hw)){ if(N > .2 && rl() < .62) d += `M${f(cx + u * hw)} ${f(y - th * .5 + ry * (1 - u * u))}v${f(th * .42)}`; } if(d) g += `<path d="${d}" stroke="${rl() < .3 ? warm : '#cdeeff'}" stroke-width="${f(Math.max(1, Math.min(2.4, hw * .06)))}" opacity="${f(.55 + .4 * N)}"/>`;
      else if(!d && L > .3) g += `<path d="M${f(cx - hw * .8)} ${f(y - th * .3)}h${f(hw * (.4 + .5 * Math.abs(Math.sin(a))))}" stroke="#d8f0ff" stroke-width="${f(th * .3)}" opacity=".3"/>`;
      g += `<path d="M${f(cx - hw)} ${f(y - th * .66)}A${f(hw)} ${f(ry)} 0 0 0 ${f(cx + hw)} ${f(y - th * .66)}V${f(y - th * .98)}A${f(hw)} ${f(ry)} 0 0 1 ${f(cx - hw)} ${f(y - th * .98)}Z" fill="${v.grad(A, i % 2 ? B : E, true)}"/><path d="M${f(cx - hw)} ${f(y - th * .62)}A${f(hw)} ${f(ry)} 0 0 0 ${f(cx + hw)} ${f(y - th * .62)}" stroke="${blue}" stroke-width="${f(Math.max(.5, th * .09))}" fill="none" opacity="${f(gk * t)}"/>`; if(i === n - 1) g += `<ellipse cx="${f(cx)}" cy="${f(y - th * .98)}" rx="${f(hw)}" ry="${f(ry)}" fill="${A}"/>`; }
    return g; };
  const hz = H * .6, slim = k => .5 * (1 - .55 * k * k), leaf = k => .3 + .2 * Math.sin(Math.PI * Math.min(1, .2 + k * .85)), col = k => .5 - .06 * k;
  const tower = (x, y, w, h, p, t, o) => S(tdFutureTower(v, x, y, w, h, p, Object.assign({ c:[D('#ffffff', t), D('#cfdcea', t), D('#8ba3bd', t)], glass:D('#5f86aa', t), n:Math.round(h / (4.5 + t * 4)), win:.8, winOn:'#cdeeff', ribs:5, ribC:D('#ffffff', t), ribO:.6, cap:'dome', capC:D('#e8f2fa', t), disc:D('#ffffff', t), discD:D('#8ba3bd', t), rim:blue, rl }, o)));
  // 遠くの白い塔の林
  for(let i = 0; i < 26; i++){ const x = W * (i + .5) / 26 + (r() - .5) * 12; tower(x, hz + 6, 12 + r() * 12, 60 + r() * 120, [slim, leaf, col][i % 3], .16 + r() * .1, { cap:i % 3 ? 'spire' : 'dome', ribs:0 }); }
  S(v.mist(hz - 90, 120, .5));
  for(let i = 0; i < 13; i++){ const x = W * (i + .5) / 13 + (r() - .5) * 24, t = .36; tower(x, hz + 16, 20 + r() * 14, 70 + r() * 90, [leaf, slim, col][i % 3], t, { terr:[[.3 + r() * .3, 8, D('#6fa87a', t)]], cap:i % 2 ? 'dome' : 'spire' }); }
  // 街の上に浮かぶ、淡い光の球（情報の表示）
  { const x = W * .6, y = H * .15, q = 19; S(v.glow(x, y, q * 3.4, q * 3.4, blue, (.25 + .45 * N).toFixed(2)), `<defs><radialGradient id="hb6o" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".55" stop-color="#bfe8ff" stop-opacity=".5"/><stop offset="1" stop-color="${blue}" stop-opacity=".12"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${q}" fill="url(#hb6o)" stroke="#e8f8ff" stroke-opacity=".8"/><ellipse cx="${x}" cy="${y}" rx="${q * 1.7}" ry="${q * .3}" fill="none" stroke="${blue}" stroke-width="1.2" opacity="${f(.5 + .4 * N)}" transform="rotate(-12 ${x} ${y})"/><path d="M${x} ${y + q}V${hz - 60}" stroke="${blue}" stroke-width="1" opacity="${f(.2 + .4 * N)}"/>`); }
  // 街の床：円い広場と緑、白い低い棟
  S(`<rect x="-10" y="${f(hz + 12)}" width="${W + 20}" height="${H}" fill="${v.grad(D('#a9bccd', .5), D('#8298ae', .9))}"/>`);
  const by = H * .8;
  [[.66, 9], [.44, 7], [.24, 5]].forEach(([q, w]) => S(`<ellipse cx="${f(W * .4)}" cy="${f(by)}" rx="${f(W * q)}" ry="${f(H * q * .3)}" fill="none" stroke="${D('#f4f8fc', .8)}" stroke-width="${w}"/><ellipse cx="${f(W * .4)}" cy="${f(by)}" rx="${f(W * q)}" ry="${f(H * q * .3)}" fill="none" stroke="${blue}" stroke-width="1.2" stroke-dasharray="6 7" class="rm-flow" opacity="${f(gk)}"/>`));
  const low = []; for(let i = 0; i < 90; i++){ const a = r() * 6.283, q = [.16, .33, .54, .76][i % 4] + (r() - .5) * .07, x = W * .4 + Math.cos(a) * W * q, y = by + Math.sin(a) * H * q * .3; if(x < -30 || x > W + 30) continue; low.push([y, x, q]); }
  low.sort((a, b) => a[0] - b[0]).forEach(([y, x], i) => { const k = (y - H * .58) / (H * .4), t = Math.min(.96, .5 + .46 * k), w = (18 + r() * 16) * (.6 + .7 * k); if(i % 3 === 0){ for(let u = 0; u < 4; u++){ const s = (3 + r() * 4) * (.7 + k); S(`<circle cx="${f(x + (r() - .5) * w)}" cy="${f(y - s * .7)}" r="${f(s)}" fill="${D(['#5f9a6a', '#7ab482', '#4f8a62'][u % 3], t)}"/>`); } return; } const n = 2 + Math.floor(r() * 4), th = (4.6 + r() * 2) * (.7 + .5 * k); S(`<ellipse cx="${f(x + 3)}" cy="${f(y + 1)}" rx="${f(w * .62)}" ry="${f(w * .16)}" fill="#12304a" opacity=".16"/>`, twist(x, y, w, th * n, n, t, { turn:.9, a0:r() * 3, prof:k2 => 1 - .22 * k2 }), `<ellipse cx="${f(x)}" cy="${f(y - th * n)}" rx="${f(w * .27)}" ry="${f(w * .05)}" fill="${D('#7ab482', t)}"/>`); });
  S(v.mist(hz - 6, 44, .28));
  // 中央の研究塔（ねじれて立つ、街でいちばん高い塔）と、対の医療塔
  S(v.glow(W * .33, H * .4, 110, H * .5, blue, (.12 + .35 * N).toFixed(2)));
  S(twist(W * .5, by - 6, 52, H * .4, 19, .7, { turn:-2, a0:1, prof:k => 1 - .3 * k }));
  S(twist(W * .335, by + 8, 92, H * .76, 34, .86, { turn:3.6, a0:.3, prof:k => 1.02 - .5 * k + .05 * Math.sin(k * 9) }));
  { const x = W * .335, y = by + 8 - H * .76; S(`<path d="M${x - 1.6} ${f(y)}L${x} ${f(y - 34)}L${x + 1.6} ${f(y)}Z" fill="${D('#ffffff', .9)}"/><circle cx="${x}" cy="${f(y - 34)}" r="1.6" fill="${blue}" class="rm-blink"/>`); }
  // 塔のあいだを流れる高架路（自動の車が走る）
  const road = (pts, w, t, n, rev) => { const d = v.smooth(pts); S(`<path d="${d}" stroke="#0f2a44" stroke-width="${w}" fill="none" opacity=".14" transform="translate(0 ${w * 1.3})"/><path d="${d}" stroke="${D('#7d95b0', t)}" stroke-width="${w}" fill="none" transform="translate(0 ${f(w * .34)})"/><path d="${d}" stroke="${D('#f8fbfe', t)}" stroke-width="${f(w * .86)}" fill="none"/><path d="${d}" stroke="${D('#a8bccf', t)}" stroke-width="${f(w * .5)}" fill="none"/><path d="${d}" stroke="${blue}" stroke-width="${f(w * .1)}" stroke-dasharray="${f(w)} ${f(w * .8)}" fill="none" class="rm-flow" opacity="${f(gk)}"/>`); for(let i = 0; i < n; i++){ const p = pts[1 + i % (pts.length - 2)], q = w * .42; S(`<g transform="translate(${f(p[0] + (r() - .5) * 26)} ${f(p[1] - q * .2)})"><path d="M${f(-q * 1.7)} 0Q${f(-q * 1.5)} ${f(-q)} 0 ${f(-q)}Q${f(q * 1.4)} ${f(-q)} ${f(q * 1.8)} 0Z" fill="${D(i % 2 ? '#ffffff' : '#5fa8d8', t)}"/><path d="M${f(-q * .8)} ${f(-q * .2)}Q${f(-q * .6)} ${f(-q * .8)} 0 ${f(-q * .8)}Q${f(q * .9)} ${f(-q * .8)} ${f(q * 1.1)} ${f(-q * .2)}Z" fill="${D('#2f5474', t)}"/></g>`); } };
  road([[-30, H * .5], [W * .12, H * .54], [W * .42, H * .53], [W * .7, H * .47], [W + 30, H * .5]], 7, .72, 4);
  road([[W * .3, H + 20], [W * .4, H * .85], [W * .58, H * .72], [W * .8, H * .68], [W + 30, H * .6]], 11, .86, 3);
  // 住まいの塔（右の手前）：波うつ白いテラスが何段も重なり、庭と洗濯物、猫
  const cat = (x, y, s, c, d) => { const q = D(c, 1); return `<g transform="translate(${f(x)} ${f(y)}) scale(${d * s} ${s})"><path d="M-9 -7Q-15 -9 -15 -16" stroke="${q}" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M-9 0V-6Q-9 -9 -5 -9H5Q8 -9 8 -6V0H6.4L5.4 -4H-5.4L-7.2 0Z" fill="${q}"/><path d="M4.6 -8.4Q4.4 -13.4 8.4 -13.4Q12.6 -13.4 12.2 -9.4Q11.6 -6.6 8.2 -6.8Z" fill="${q}"/><path d="M5.2 -12L5.4 -15.6L7.8 -13.2ZM9.4 -13.2L11.6 -15.4L11.9 -11.6Z" fill="${q}"/></g>`; };
  const terrace = (x, side, w, y0, step, n, amp, t) => { // side 1=右の端から左へ張り出す
    const A = D('#ffffff', t), B = D('#d4e0ec', t), E = D('#8fa6bf', t), G = D('#4a6e90', t);
    for(let i = n; i >= 0; i--){ const y = y0 + step * i, q = w + Math.sin(i * 1.15) * amp, X = u => side > 0 ? x - u : x + u, pt = (u, y) => `${f(X(u))} ${f(y)}`;
      // 奥の硝子
      S(`<path d="M${pt(-20, y - step + 8)}L${pt(q * .8, y - step + 8)}Q${pt(q * .93, y - step * .5)} ${pt(q * .8, y + 2)}L${pt(-20, y + 2)}Z" fill="${v.grad(G, D('#7fa4c2', t))}"/>`);
      const m = Math.round(q / 16); for(let u = 0; u < m; u++){ const a = 4 + u * 16; if(a > q * .74) break; const on = N > .15 && rl() < .7; if(on) S(`<path d="M${pt(a, y - step + 12)}L${pt(a + 13, y - step + 12)}L${pt(a + 13, y)}L${pt(a, y)}Z" fill="${rl() < .6 ? warm : '#cdeeff'}" opacity=".9"/>`); else if(u % 2) S(`<path d="M${pt(a + 2, y - step + 12)}L${pt(a + 7, y - step + 12)}L${pt(a + 7, y)}L${pt(a + 2, y)}Z" fill="${D('#dfeaf2', t)}" opacity=".45"/>`); S(`<path d="M${pt(a - 1, y - step + 9)}L${pt(a - 1, y)}" stroke="${B}" stroke-width="1.6"/>`); }
      // 植え込み（白い縁のうしろ）
      for(let u = 0; u < q * .92; u += 5 + rl() * 3){ const rr = 2.6 + rl() * 4.2; if(Math.sin(u * .06 + i * 2) > -.2) S(`<circle cx="${f(X(u))}" cy="${f(y - 2 - rl() * 4 + (u / q) ** 3 * 3)}" r="${f(rr)}" fill="${D(['#5f9a6a', '#7ab482', '#4a8660', '#9ac48a'][Math.floor(rl() * 4)], t)}"/>`); }
      // 波うつ床の縁
      const e = `M${pt(-20, y + 3)}L${pt(q * .62, y + 1)}Q${pt(q * 1.04, y)} ${pt(q, y - 5)}`; S(`<path d="M${pt(-20, y - 1)}L${pt(q * .62, y - 2)}Q${pt(q * 1.02, y - 3)} ${pt(q, y - 7)}Q${pt(q * 1.13, y + 7)} ${pt(q * .7, y + 9)}L${pt(-20, y + 12)}Z" fill="${v.grad(A, E)}"/><path d="M${pt(-20, y + 8)}L${pt(q * .68, y + 6.4)}Q${pt(q * .98, y + 4)} ${pt(q * 1.01, y - 1)}" stroke="${blue}" stroke-width="1.3" fill="none" opacity="${f(gk)}"/>`, `<path d="M${pt(-20, y + 12)}L${pt(q * .7, y + 9)}L${pt(q * .74, y + 14)}L${pt(-20, y + 20)}Z" fill="#0c2238" opacity=".22"/>`); }
  };
  terrace(W + 8, 1, 128, H * .12, 44, 8, 15, .97); 
  terrace(-8, -1, 74, H * .3, 48, 6, 12, 1);
  S(cat(W - 96, H * .12 + 44 * 3 - 4, .8, '#e08a3c', -1), cat(W - 52, H * .12 + 44 * 5 - 3, .9, '#3a3a44', 1), cat(38, H * .3 + 48 * 2 - 4, .9, '#f4ead8', 1));
  // いちばん手前：窓の下をよぎる空中の庭。白い歩道、手すり、木、人と猫
  { const y = x => H * .915 - Math.sin((x + 40) / (W + 80) * 3.1) * 22, p = []; for(let x = -30; x <= W + 30; x += 40) p.push([x, y(x)]); const d = v.smooth(p); S(`<path d="${d}L${W + 30} ${H + 20}L-30 ${H + 20}Z" fill="${v.grad(D('#f6fafd', 1), D('#a9bdd0', 1))}"/><path d="${d}" stroke="${D('#dfe9f2', 1)}" stroke-width="15" fill="none" transform="translate(0 4)"/>`);
    for(let i = 0; i < 46; i++){ const x = i * 13.4 - 6 + r() * 5; if((x > W * .3 && x < W * .5) || (x > W * .66 && x < W * .74)) continue; S(`<circle cx="${f(x)}" cy="${f(y(x) - 4 - r() * 5)}" r="${f(4.5 + r() * 5)}" fill="${D(['#5f9a6a', '#7ab482', '#4a8660', '#8fc08a'][i % 4], 1)}"/>`); if(i % 5 === 1) for(let u = 0; u < 4; u++) S(`<circle cx="${f(x + u * 3 - 5)}" cy="${f(y(x) - 8 - r() * 6)}" r="1.7" fill="${D(['#8fd0f4', '#ffffff', '#f0c0d4'][u % 3], 1)}"/>`); }
    const man = (x, a, h, b) => { const Y = y(x) + 3; S(`<ellipse cx="${x}" cy="${f(Y)}" rx="7" ry="1.8" fill="#0c2238" opacity=".2"/><path d="M${x - 3.4} ${f(Y)}L${x - 3} ${f(Y - 13)}h6L${x + 3.6} ${f(Y)}h-2.6L${x} ${f(Y - 9)}L${x - 1} ${f(Y)}Z" fill="${D('#3a4a60', 1)}"/><path d="M${x - 4.2} ${f(Y - 11)}Q${x - 4.8} ${f(Y - 24)} ${x} ${f(Y - 24.6)}Q${x + 4.8} ${f(Y - 24)} ${x + 4.2} ${f(Y - 11)}Z" fill="${D(a, 1)}"/><circle cx="${x}" cy="${f(Y - 27)}" r="2.5" fill="${D('#e8c0a0', 1)}"/><path d="M${x - 2.8} ${f(Y - 26.6)}Q${x - 3} ${f(Y - 30.4)} ${x} ${f(Y - 30.2)}Q${x + 3} ${f(Y - 30.4)} ${x + 2.8} ${f(Y - 26.6)}Q${x} ${f(Y - 28.6)} ${x - 2.8} ${f(Y - 26.6)}Z" fill="${D(h, 1)}"/>`); };
    man(W * .37, '#f4f8fc', '#3a2a22'); man(W * .4, '#6fb0d8', '#8a5a3a'); man(W * .7, '#f4f8fc', '#2a2a30');
    S(cat(W * .45, y(W * .45) + 3, 1.15, '#d8d4cc', 1), cat(W * .335, y(W * .335) + 3, .95, '#4a4a54', -1));
    let t = ''; for(let x = -10; x < W + 10; x += 13) t += `M${f(x)} ${f(y(x) + 10)}v-13`; const d2 = v.smooth(p.map(a => [a[0], a[1] - 3])); S(`<path d="${t}" stroke="${D('#ffffff', 1)}" stroke-width="1.1" opacity=".9"/><path d="${d2}" stroke="${D('#ffffff', 1)}" stroke-width="2.2" fill="none"/><path d="${d}" stroke="${blue}" stroke-width="1.4" fill="none" transform="translate(0 12)" opacity="${f(gk)}"/>`); }
  S(v.birds(H * .24, 5, 3.4, .55));
  return v.done();
};

/* セルトシティ：閉鎖型施設の中の大通り。黒と白の硝子の棟、空中通路、ホログラム。突きあたりのセルトタワーは天井を抜けて上へ */
TD_VIEWS.sertcity = (W, H, L, ph, wx) => {
  const v = tdLS(W, H, L, ph, 'sertcity6'), { r, N, out } = v, f = n => n.toFixed(1), rl = tdRand('sc6-l'), S = (...a) => out.push(...a); v.N = N; v.L = L;
  const vx = W * .5, vy = H * .5, c = tdCam(vx, vy, 430, 26), { P } = c, cy = '#4fe0f0', amb = tdMix('#6f8098', '#dbe5ee', .25 + .75 * L);
  const C = (q, z) => tdMix(tdMix('#0e1622', q, .5 + .48 * L), amb, Math.min(.8, 1 - Math.exp(-Math.max(0, z - 25) / 420)));
  const K = tdKit(v, c, C, { rl, r, ink:'#0c121c', warm:['#eaf6ff', '#cfeefc', '#fff6e4'], glass:['#8fa4b8', '#6d8298', '#a8bccc'], litK:.5 + .5 * N });
  const TOP = 92, Z1 = 460;
  S(`<rect x="-10" y="-40" width="${W + 20}" height="${H + 60}" fill="${amb}"/>`);
  // 天井：奥まで続く大梁と、空の色を演じる照明パネル
  const sky = tdMix(tdMix(ph.top, ph.bottom, .5), '#ffffff', .35 + .2 * L);
  S(c.flat(-130, 130, TOP, 60, Z1, v.grad(C('#8494a6', 100), C('#a4b2c0', 380))));
  for(let z = 60; z < Z1; z += 26) for(let x = -112; x < 112; x += 28) S(c.flat(x + 3, x + 25, TOP - .3, z + 3, z + 21, tdMix(sky, amb, Math.min(.6, z / 700)), ` opacity="${f(.55 + .4 * L)}"`));
  for(let z = Z1; z >= 60; z -= 26){ S(c.box(-130, 130, TOP - 5, TOP, z, z + 2.2, [C('#5c6a7c', z), C('#4a5868', z), C('#8494a6', z), C('#3a4656', z)]), c.face(-130, 130, TOP - 5, TOP - 4.5, z - .1, '#e8f8ff', ` opacity="${f(.7)}"`)); const k = c.k(z); let t = ''; for(let x = -126; x < 126; x += 9){ const a = P(x, TOP - .4, z), b = P(x + 4.5, TOP - 4.6, z), e = P(x + 9, TOP - .4, z); t += `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}L${f(e[0])} ${f(e[1])}`; } S(`<path d="${t}" stroke="${C('#aebccb', z)}" stroke-width="${f(Math.max(.5, .5 * k))}" fill="none"/>`); }
  // 奥の壁
  S(c.face(-140, 140, 0, TOP, Z1, C('#93a2b2', 430))); for(let y = 6; y < TOP; y += 9) S(c.face(-140, 140, y, y + .8, Z1, C('#d8e4ee', 420), ' opacity=".6"')); for(let x = -130; x < 135; x += 20) S(c.face(x, x + 2, 0, TOP, Z1, C('#7a8a9c', 420)));
  // 奥の棟
  const wh = '#e6edf3', bl = '#27313f', gr = '#8794a4';
  for(let i = 0; i < 26; i++){ const z = 440 - i * 6, x = (r() < .5 ? -1 : 1) * (26 + r() * 100), w = 14 + r() * 18, X = x < 0 ? x - w : x; if(Math.abs(X) < 20 || Math.abs(X + w) < 20) continue; S(K.front(X, X + w, z, { c:[wh, bl, gr][i % 3], fl:8 + Math.floor(r() * 12), bw:4, win:{ band:1 }, dep:16, lit:.7, gc:i % 3 === 1 ? '#52687e' : '#8aa2b8' })); }
  // ---- セルトタワー：黒と白の硝子の刃が背中合わせに立ち、すき間を光が昇る。天井の輪を抜けていく ----
  { const z = 330, k = c.k(z), [x, y] = P(0, 0, z), yt = P(0, TOP, z)[1], w = 21 * k, w2 = 13 * k;
    S(v.glow(x, (y + yt) / 2, 90, 130, cy, (.3 + .35 * N).toFixed(2)));
    S(`<path d="M${f(x - w)} ${f(y)}L${f(x - w2)} -40H${f(x - 3)}V${f(y)}Z" fill="${v.grad('#0d131c', '#33435a', true)}"/><path d="M${f(x + 3)} ${f(y)}V-40H${f(x + w2)}L${f(x + w)} ${f(y)}Z" fill="${v.grad(tdMix('#ffffff', '#b8c8dc', N * .4), tdMix('#a9b9ca', '#7a8ca4', N * .5), true)}"/>`);
    for(let i = 0; i < 44; i++){ const Y = y - i * (y + 40) / 44, e = (y - Y) / (y + 40), q = w + (w2 - w) * e; S(`<path d="M${f(x - q)} ${f(Y)}H${f(x - 3)}" stroke="#7f98b4" stroke-width=".7" opacity=".55"/><path d="M${f(x + 3)} ${f(Y)}H${f(x + q)}" stroke="#5a7088" stroke-width=".7" opacity=".5"/>`); if(rl() < .6) S(`<path d="M${f(x - q * (.4 + rl() * .5))} ${f(Y - 2)}h${f(2 + rl() * 7)}" stroke="${cy}" stroke-width="1.6" opacity=".9"/>`); if(rl() < .5) S(`<path d="M${f(x + 5 + rl() * q * .5)} ${f(Y - 2)}h${f(2 + rl() * 6)}" stroke="#2f5a78" stroke-width="1.4" opacity=".6"/>`); }
    S(`<rect x="${f(x - 3)}" y="-40" width="6" height="${f(y + 40)}" fill="#c8fbff" class="rm-beam"/><rect x="${f(x - 1)}" y="-40" width="2" height="${f(y + 40)}" fill="#ffffff"/>`);
    [.2, .45, .7].forEach((e, i) => { const Y = y + (yt - y) * e, q = (w + (w2 - w) * e * .6) * 1.5; S(`<path d="M${f(x - q)} ${f(Y)}A${f(q)} ${f(q * .17)} 0 0 0 ${f(x + q)} ${f(Y)}v4A${f(q)} ${f(q * .17)} 0 0 1 ${f(x - q)} ${f(Y + 4)}Z" fill="${C('#f4f8fb', 200)}"/><path d="M${f(x - q)} ${f(Y + 2)}A${f(q)} ${f(q * .17)} 0 0 0 ${f(x + q)} ${f(Y + 2)}" stroke="${cy}" stroke-width="1.3" fill="none"/>`); });
    { const q = w2 * 2.6; S(`<ellipse cx="${f(x)}" cy="${f(yt + 1)}" rx="${f(q)}" ry="${f(q * .2)}" fill="none" stroke="${C('#e8f0f6', 200)}" stroke-width="5"/><ellipse cx="${f(x)}" cy="${f(yt + 3)}" rx="${f(q)}" ry="${f(q * .2)}" fill="none" stroke="${cy}" stroke-width="1.6" class="rm-breathe"/>`); } }
  // 床：白い歩道、黒い車道、光の線。磨かれた床に棟が淡く映る
  S(c.flat(-20, 20, 0, 40, 330, v.grad(C('#c2ccd6', 280), C('#dde4ea', 50))), c.flat(-9, 9, .01, 40, 330, v.grad(C('#4a5666', 280), C('#2a3442', 50))));
  [-9.2, -3, 3, 9.2].forEach((x, i) => { const q = i % 3 ? .08 : .16; S(c.flat(x - q, x + q, .03, 42, 330, cy, ` opacity="${i % 3 ? .55 : .95}"`)); });
  for(let z = 46; z < 320; z *= 1.09){ S(c.flat(-20, -9.6, .03, z, z + .25, '#7a8a9a', ' opacity=".4"'), c.flat(9.6, 20, .03, z, z + .25, '#7a8a9a', ' opacity=".4"')); }
  // 広場の植え込みは無菌の硝子箱の中
  const pod = (x, z, q) => { const g = N > .1 ? '#e8faff' : C('#3a4c60', z); S(c.flat(x - 1.3, x + 1.3, .05, z, z + 4.6, '#0c1420', ' opacity=".35"'), c.box(x - 1.1, x + 1.1, .3, 1.7, z, z + 4.4, [C(q, z), C(tdMix(q, '#0c1420', .25), z), C(tdMix(q, '#ffffff', .4), z)]), c.face(x - .9, x + .9, .95, 1.5, z - .02, g), c.wall(x > 0 ? x - 1.12 : x + 1.12, .95, 1.5, z + .4, z + 4, g, ' opacity=".9"'), c.face(x - 1.1, x + 1.1, .45, .58, z - .02, x > 0 ? '#ff6a7a' : cy)); };
  const man = (x, z, a, h, t) => S(c.man(x, .02, z, C(a, z), C(t || '#2a323e', z), C('#e2bfa4', z), C(h || '#2a2624', z)));
  const droid = (x, z) => { const k = c.k(z), [px, y] = P(x, 0, z); S(`<ellipse cx="${f(px)}" cy="${f(y)}" rx="${f(.45 * k)}" ry="${f(.13 * k)}" fill="#0c1420" opacity=".3"/><path d="M${f(px - .22 * k)} ${f(y)}L${f(px - .16 * k)} ${f(y - .8 * k)}h${f(.32 * k)}L${f(px + .22 * k)} ${f(y)}h${f(-.14 * k)}L${f(px)} ${f(y - .6 * k)}L${f(px - .08 * k)} ${f(y)}Z" fill="${C('#aab8c6', z)}"/><path d="M${f(px - .28 * k)} ${f(y - 1.42 * k)}h${f(.56 * k)}l${f(-.1 * k)} ${f(.7 * k)}h${f(-.36 * k)}Z" fill="${C('#f4f8fb', z)}"/><circle cx="${f(px)}" cy="${f(y - 1.16 * k)}" r="${f(.07 * k)}" fill="${cy}"/><rect x="${f(px - .14 * k)}" y="${f(y - 1.8 * k)}" width="${f(.28 * k)}" height="${f(.32 * k)}" rx="${f(.1 * k)}" fill="${C('#f4f8fb', z)}"/><path d="M${f(px - .12 * k)} ${f(y - 1.65 * k)}h${f(.24 * k)}" stroke="#1c2836" stroke-width="${f(.09 * k)}"/>`); };
  // ホログラムの表示（空中に浮く、横線の入った薄い光）
  const holo = (X0, X1, y0, y1, z, kind) => { const a = P(X0, y1, z), b = P(X1, y0, z), w = b[0] - a[0], h = b[1] - a[1]; let g = `<g class="rm-breathe"><rect x="${f(a[0])}" y="${f(a[1])}" width="${f(w)}" height="${f(h)}" fill="${tdMix(cy, '#0c3a5a', .3)}" opacity="${f(.34 + .1 * N)}"/><rect x="${f(a[0])}" y="${f(a[1])}" width="${f(w)}" height="${f(h)}" fill="none" stroke="#d4fbff" stroke-width="1"/>`; if(kind === 1){ g += `<circle cx="${f(a[0] + w * .5)}" cy="${f(a[1] + h * .4)}" r="${f(w * .27)}" fill="none" stroke="#e8feff" stroke-width="1.3"/><ellipse cx="${f(a[0] + w * .5)}" cy="${f(a[1] + h * .4)}" rx="${f(w * .12)}" ry="${f(w * .27)}" fill="none" stroke="#e8feff"/><path d="M${f(a[0] + w * .23)} ${f(a[1] + h * .4)}h${f(w * .54)}" stroke="#e8feff"/>`; [.74, .82, .9].forEach((e, i) => { g += `<path d="M${f(a[0] + w * .16)} ${f(a[1] + h * e)}h${f(w * [.66, .5, .6][i])}" stroke="#e8feff" stroke-width="1.6" opacity=".9"/>`; }); } else { let d = `M${f(a[0] + w * .08)} ${f(a[1] + h * .7)}`; for(let i = 1; i < 9; i++) d += `L${f(a[0] + w * (.08 + i * .105))} ${f(a[1] + h * (.35 + .4 * Math.abs(Math.sin(i * 1.9))))}`; g += `<path d="${d}" stroke="#e8feff" stroke-width="1.4" fill="none"/><path d="M${f(a[0] + w * .08)} ${f(a[1] + h * .16)}h${f(w * .5)}" stroke="#e8feff" stroke-width="2.4"/>`; } return g + '</g>'; };
  // 空中通路：硝子の筒。床と骨、歩く人の影
  const tube = (z, y, X) => { const k = c.k(z), a = P(-X, y, z), b = P(X, y, z), h = 4 * k; let g = c.flat(-X, X, y, z, z + 5, C('#5c6a7a', z)) + `<rect x="${f(a[0])}" y="${f(a[1] - h)}" width="${f(b[0] - a[0])}" height="${f(h)}" fill="${N > .15 ? '#dff6ff' : C('#bcd2e2', z)}" opacity="${f(.5 + .25 * N)}"/>`; for(let i = 0; i < 5; i++){ const x = a[0] + (b[0] - a[0]) * (.1 + rl() * .8); g += `<path d="M${f(x - .22 * k)} ${f(a[1])}V${f(a[1] - 1.2 * k)}q${f(.22 * k)} ${f(-.4 * k)} ${f(.44 * k)} 0V${f(a[1])}Z" fill="${C('#2a3442', z)}" opacity=".7"/><circle cx="${f(x)}" cy="${f(a[1] - 1.6 * k)}" r="${f(.16 * k)}" fill="${C('#2a3442', z)}" opacity=".7"/>`; } g += c.face(-X, X, y - .7, y + .15, z, C('#f2f6f9', z)) + c.face(-X, X, y + 3.7, y + 4.3, z, C('#f2f6f9', z)) + c.face(-X, X, y - .3, y - .1, z - .1, cy); for(let x = -X; x <= X; x += 2.6) g += c.face(x - .08, x + .08, y, y + 4, z, C('#f2f6f9', z)); return g + `<rect x="${f(a[0])}" y="${f(a[1] - h * .92)}" width="${f(b[0] - a[0])}" height="${f(h * .2)}" fill="#ffffff" opacity=".35"/>`; };
  const B = (s, X, a, b, fl, q) => S(K.row(s, X, a, b, Object.assign({ fl, fh:3.8, gh:5.4, bw:4.6, win:{ band:1 }, every:4, dep:18, shop:1, lit:.62 }, q)));
  const W1 = { c:wh, gc:'#8ea6ba', bandC:'#ffffff', trim:'#ffffff' }, B1 = { c:bl, gc:'#4a6076', bandC:'#56677c', trim:'#6a7c92' }, line = (s, X, a, b, ys) => ys.forEach(y => S(c.wall(s * (X - .32), y, y + .35, a, b, cy, ` opacity="${f(.6 + .4 * N)}"`)));
  B(-1, 21, 250, 310, 14, W1); B(1, 21, 240, 300, 17, B1); S(tube(238, 34, 21));
  B(-1, 22, 186, 244, 17, B1); B(1, 20, 178, 232, 12, W1); line(-1, 22, 186, 244, [21, 36.5]);
  pod(-6, 170, wh); pod(5.6, 150, bl); S(tube(172, 18, 21));
  B(-1, 20, 132, 178, 11, W1); B(1, 22, 122, 170, 19, B1); line(1, 22, 122, 170, [21, 36.5, 51.6]);
  S(holo(-19, -10, 14, 27, 130, 1)); pod(-6, 122, gr); pod(2, 112, wh);
  for(let i = 0; i < 14; i++){ const x = (i % 2 ? 1 : -1) * (11 + r() * 7), z = 80 + r() * 90; i % 4 === 0 ? droid(x, z) : man(x, z, ['#f4f8fb', '#dfe8f0', '#3a4a5c', '#5a7a96'][i % 4]); }
  B(1, 20, 78, 116, 9, W1); B(-1, 22, 84, 126, 20, B1); line(-1, 22, 84, 126, [21, 36.5, 51.6]); S(holo(10, 19, 12, 20, 84, 2), tube(98, 38, 22));
  pod(6, 84, wh); pod(-6, 72, bl); man(-13, 74, '#f4f8fb'); man(-12, 73, '#4a6a86', '#5a3a28'); droid(14, 70); man(13, 62, '#f4f8fb', '#8a6a4a'); droid(-14.6, 60);
  B(-1, 20, 42, 78, 8, Object.assign({ topC:'#aab8c4' }, W1)); B(1, 22, 44, 74, 18, B1); line(1, 22, 44, 74, [21, 36.5, 51.6]);
  pod(-2, 56, wh); droid(15.4, 56);
  S(tube(48, 15, 21));
  B(-1, 22, 14, 38, 19, B1); B(1, 21, 14, 36, 20, W1); line(-1, 22, 14, 38, [21, 36.5]); line(1, 21, 14, 36, [21, 36.5]);
  return v.done();
};

/* キューマ：首都エータル、復元した蒸気機関街の広場。奥の台地に空中都市遺構と天翼紋 */
TD_VIEWS.kyuma = (W, H, L, ph, wx) => {
  // 首都エータル。奥の台地に空中都市遺構と天翼紋（天翼区）、手前は復元した蒸気機関街の赤銅の塔と石の街（体験区・学術区）。
  // 建設中に遺跡が出たら掘るのが当たり前なので、街の真ん中にも発掘の区画がある。夜は明るい
  const v = tdLS(W, H, L, ph, 'kyuma'), { r, N, out } = v; v.N = N; v.L = L;
  const rl = tdRand('ky-light'), f = n => n.toFixed(1), warm = '#ffcf8a';
  const D = (c, t) => tdMix(v.hz, tdMix(c, '#1c1a34', N * .58), .14 + .86 * t);
  out.push(v.cloud(W * .78, H * .12, 22, .6), v.cloud(W * .1, H * .2, 15, .45), v.plane(H * .06, .55, -1, 100));
  // ---- 台地と遺構 ----
  const mz = (d, t) => `<path d="${d}" fill="${v.grad(D('#cf9a68', t), D('#a4683e', t))}"/>`;
  out.push(mz(`M${W * .62} ${H * .56} L${W * .67} ${H * .43} L${W * .7} ${H * .42} L${W * .86} ${H * .42} L${W * .9} ${H * .45} L${W * .95} ${H * .56}Z`, .2));
  out.push(mz(`M-20 ${H * .56} L${W * .05} ${H * .53} L${W * .09} ${H * .37} L${W * .12} ${H * .355} L${W * .41} ${H * .355} L${W * .435} ${H * .39} L${W * .47} ${H * .54} L${W * .52} ${H * .56}Z`, .3));
  let st = ''; [.4, .44, .49].forEach(k => { st += `M${f(W * (.1 - (k - .36) * .25))} ${f(H * k)} Q${f(W * .26)} ${f(H * (k + .012))} ${f(W * (.43 + (k - .36) * .22))} ${f(H * k)} `; });
  out.push(`<path d="${st}" stroke="${D('#8a5230', .3)}" stroke-width="1.6" fill="none" opacity=".5"/>`);
  for(let i = 0; i < 11; i++){ const x = W * (.1 + r() * .33); out.push(`<path d="M${f(x)} ${f(H * .37)} l${f((r() - .5) * 8)} ${f(H * (.08 + r() * .08))}" stroke="${D('#8a5230', .3)}" stroke-width="${f(1 + r() * 2)}" opacity=".3"/>`); }
  const ru = D('#ecd6b2', .42), ruD = D('#b8946a', .42), top = H * .355;
  // 遺構：巨大な門（中に天翼紋）、折れた柱の列、浮かぶ破片
  const gx = W * .24;
  out.push(`<path d="M${gx - 40} ${top} V${top - 44} Q${gx - 38} ${top - 88} ${gx} ${top - 90} Q${gx + 38} ${top - 88} ${gx + 40} ${top - 44} V${top} H${gx + 27} V${top - 42} Q${gx + 25} ${top - 74} ${gx} ${top - 75} Q${gx - 25} ${top - 74} ${gx - 27} ${top - 42} V${top}Z" fill="${v.grad(ru, ruD, true)}"/><path d="M${gx + 40} ${top} V${top - 44} Q${gx + 38} ${top - 88} ${gx} ${top - 90}" stroke="#ffffff" stroke-width="1" fill="none" opacity=".35"/>`);
  [[.105, 26], [.13, 40], [.155, 33], [.325, 42], [.35, 24], [.375, 36], [.4, 15]].forEach(([k, h]) => { const x = W * k; out.push(`<path d="M${x - 3.6} ${top} V${top - h + 3} l3 -3 l2 3 l2.2 -2 V${top}Z" fill="${v.grad(ru, ruD, true)}"/><rect x="${x - 5}" y="${top - 3}" width="10" height="3" fill="${ruD}"/>`); });
  [[.17, .1, 1.1], [.33, .08, .8], [.39, .15, .6], [.1, .17, .6]].forEach(([a, b, s], i) => out.push(`<g class="rm-float" style="animation-delay:-${i * 1.3}s"><path d="M${W * a} ${H * b} l${22 * s} ${-6 * s} l${20 * s} ${5 * s} l${-6 * s} ${9 * s} l${-14 * s} ${9 * s} l${-15 * s} ${-7 * s}Z" fill="${ruD}"/><path d="M${W * a} ${H * b} l${22 * s} ${-6 * s} l${20 * s} ${5 * s} l${-19 * s} ${5 * s}Z" fill="${ru}"/></g>`));
  if(typeof tenyokuGroup === 'function'){ out.push(v.glow(gx, top - 44, 40, 40, '#ffe8a0', (.15 + .45 * N).toFixed(2))); out.push(tenyokuGroup(gx - 21, top - 62, 42, { stroke: tdMix(D('#c89a3a', .6), '#ffeaa8', N), sw: 2.8, attrs: `opacity="${(.85 + .15 * N).toFixed(2)}"` })); }
  out.push(v.mist(H * .44, 66, .42));

  // ---- 街 ----
  const cop = t => [D('#d99a6a', t), D('#a8623c', t), D('#5e3322', t)], brz = t => [D('#d8c48a', t), D('#a88a4c', t), D('#64502a', t)], sto = t => [D('#f2dcb4', t), D('#d2b284', t), D('#94744c', t)], ver = t => D('#6fa894', t);
  // 節のある円筒（貯水塔や煙突を思わせる）：途中にふくらんだ輪
  const seg = k => .4 + .09 * Math.pow(Math.max(0, Math.sin(k * Math.PI * 4.5)), 8) - .06 * k, urn = k => .34 + .16 * Math.sin(Math.PI * Math.min(1, .15 + k * .8)), col = k => .44 - .08 * k;
  const pick = [seg, urn, col];
  const city = (y, n, t, hMin, hMax, wMin, wMax, skip) => { for(let i = 0; i < n; i++){ const x = W * (i + .5 + (r() - .5) * .5) / n; const w = wMin + r() * (wMax - wMin), h = hMin + Math.pow(r(), 1.7) * (hMax - hMin), p = pick[Math.floor(r() * 3)], cs = [cop, cop, brz, sto, sto][Math.floor(r() * 5)](t), dome = r() < .7; if(skip && skip(x, w)) continue;
    out.push(tdFutureTower(v, x, y, w, h, p, { c:cs, glass:D('#5a4434', t), arch:true, gw:.46, n:Math.max(3, Math.round(h / (8 + t * 5))), win:.85, winOn:warm, cap:dome ? 'dome' : 'spire', capC:r() < .45 ? ver(t) : cs[0], terr:t > .5 && r() < .6 ? [[.45 + r() * .3, 5 + t * 6, r() < .6 ? D('#6a8a48', t) : null]] : [], disc:cs[0], discD:cs[2], rl })); } };
  city(H * .62, 24, .36, 18, 74, 12, 20);

  // ---- ここから実寸：復元した蒸気機関街の広場。3階の窓から（目の高さ15m） ----
  const S = (...a) => out.push(...a), c = tdCam(W * .5, H * .5, 430, 15), { P } = c;
  const C = (q, z) => tdMix(tdMix('#141230', q, .36 + .64 * L), v.hz, Math.min(.7, 1 - Math.exp(-Math.max(0, z - 20) / 260)));
  const K = tdKit(v, c, C, { rl, r, ink:'#2e1c1e', warm:['#ffcf8a', '#ffdca0', '#ffbe6a'] });
  city(H * .6, 13, .5, 34, 100, 17, 27, x => x > W * .1 && x < W * .38);
  if(N > .2) S(v.glow(W * .55, H * .6, W * .6, 60, warm, (N * .5).toFixed(2)));
  S(`<rect x="-10" y="${f(H * .57)}" width="${W + 20}" height="${H}" fill="${v.grad(C('#c8a070', 200), C('#b08a60', 60))}"/>`);
  for(let i = 0; i < 26; i++){ const z = 190 - i * 4, w = 9 + r() * 7, x = -90 + r() * 180 - w / 2; S(K.front(x, x + w, z, { c:['#e8cfa4', '#d8b482', '#b8704c', '#eadcbc'][i % 4], fl:2 + Math.floor(r() * 3), win:{ w:.4, arch:1 }, bw:2.6, roof:['flat', 'hip', 'gable'][i % 3], roofC:i % 2 ? '#6fa894' : '#a8573a', rh:3, bandC:0, lit:.75 })); }
  // 石のアーチの高架橋。上を蒸気機関車が走る
  { const z = 74, y = 8.6, k = c.k(z), X0 = -54, st = '#d8b482'; S(c.face(X0, 60, 0, y, z + 5, C('#4a3226', z)));
    let d = ''; const a = P(X0, y, z), b = P(60, 0, z); d = `M${f(a[0])} ${f(a[1])}H${f(b[0])}V${f(b[1])}H${f(a[0])}Z`; for(let x = X0 + 1.4; x < 60; x += 9){ const l = P(x, 0, z), t = P(x + 7, 7.4, z), m = (l[0] + t[0]) / 2, q = (t[0] - l[0]) / 2; d += `M${f(l[0])} ${f(l[1])}V${f(t[1] + q * .9)}A${f(q)} ${f(q * .9)} 0 0 1 ${f(t[0])} ${f(t[1] + q * .9)}V${f(l[1])}Z`; }
    for(let x = X0 + 1.4; x < 60; x += 9){ const l = P(x, 0, z), t = P(x + 7, 7.4, z), w = t[0] - l[0]; S(`<path d="M${f(l[0])} ${f(l[1])}V${f(t[1] + w * .45)}A${f(w / 2)} ${f(w * .45)} 0 0 1 ${f(l[0] + w * .5)} ${f(t[1])}L${f(l[0] + w * .2)} ${f(t[1] + w * .5)}V${f(l[1])}Z" fill="${C('#8a5e40', z)}"/>`); }
    S(`<path d="${d}" fill="${v.grad(C('#eac898', z), C('#b88a5c', z))}" fill-rule="evenodd"/>`);
    let vs = ''; for(let x = X0 + 1.4; x < 60; x += 9){ const m = P(x + 3.5, 0, z)[0], t = P(0, 7.4, z)[1], q = 3.5 * k; for(let u = 0; u <= 10; u++){ const g = Math.PI * u / 10; vs += `M${f(m + Math.cos(g) * q)} ${f(t + q * .9 - Math.sin(g) * q * .9)}L${f(m + Math.cos(g) * q * 1.18)} ${f(t + q * .9 - Math.sin(g) * q * 1.08)}`; } } S(`<path d="${vs}" stroke="${C('#8a6040', z)}" stroke-width="1"/>`);
    for(let i = 0; i < 90; i++){ const x = X0 + r() * 112, u = ((x - X0 - 1.4) % 9 + 9) % 9; if(u < 7) continue; const p = P(x, r() * 7, z); S(`<path d="M${f(p[0])} ${f(p[1])}h${f(3 + r() * 4)}" stroke="${C('#8a6040', z)}" stroke-width=".8" opacity=".5"/>`); }
    S(c.face(X0, 60, y - .3, y + .5, z - .5, C('#f2dcb4', z)), c.face(X0, 60, y - .7, y - .3, z - .3, '#000', ' opacity=".2"'));
    const ry = P(0, y + .5, z)[1]; const bk = D('#2c2c34', 1), bk2 = D('#4a4a56', 1), br = D('#d0a04a', 1), rd = D('#a8402e', 1), cr = D('#efe0bc', 1);
    const wheel = (x, q) => `<circle cx="${x}" cy="${-q}" r="${q}" fill="${bk}"/><circle cx="${x}" cy="${-q}" r="${f(q * .72)}" fill="none" stroke="${rd}" stroke-width="1.4"/><path d="M${x - q * .7} ${-q} h${q * 1.4} M${x} ${-q * 1.7} v${q * 1.4}" stroke="${rd}" stroke-width="1"/>`;
    let g = `<g class="rm-train" style="animation-delay:-13s"><g transform="translate(${f(W * .42)} ${f(ry)}) scale(.86)">`;
    [-84, -132].forEach(x => { g += `<rect x="${x}" y="-20" width="44" height="16" rx="1.5" fill="${rd}"/><path d="M${x - 1} -20 Q${x + 22} -26 ${x + 45} -20Z" fill="${cr}"/>${[4, 13, 22, 31].map(q => `<rect x="${x + q}" y="-17" width="7" height="6" rx="1" fill="${N > .15 ? warm : D('#7a98a8', 1)}"/>`).join('')}<rect x="${x}" y="-9" width="44" height="1.2" fill="${br}"/>${[8, 36].map(q => `<circle cx="${x + q}" cy="-3.4" r="3.4" fill="${bk}"/>`).join('')}<rect x="${x + 44}" y="-7" width="4" height="1.6" fill="${bk}"/>`; });
    g += `<rect x="-36" y="-17" width="24" height="12" rx="1" fill="${bk}"/><path d="M-34 -17 q4 -5 9 -3 q6 -4 11 3Z" fill="${D('#1a1a1e', 1)}"/><circle cx="-30" cy="-3.6" r="3.6" fill="${bk}"/><circle cx="-18" cy="-3.6" r="3.6" fill="${bk}"/>`;
    g += `<rect x="-10" y="-26" width="15" height="21" rx="1" fill="${bk}"/><path d="M-13 -26 Q-3 -31 8 -26Z" fill="${bk2}"/><rect x="-6" y="-22" width="7" height="6" rx="1" fill="${N > .15 ? warm : D('#8aa4b0', 1)}"/><rect x="5" y="-20" width="36" height="11" rx="2" fill="${bk}"/><path d="M6 -18.4 H40" stroke="#ffffff" stroke-width="1.2" opacity=".3"/>${[13, 21, 29].map(q => `<rect x="${q}" y="-20" width="1.4" height="11" fill="${br}"/>`).join('')}<rect x="38" y="-21" width="8" height="13" rx="2" fill="${bk2}"/><path d="M38.6 -21 L37.6 -31 H45.4 L44.4 -21Z" fill="${bk}"/><rect x="36.8" y="-32.4" width="9.4" height="2.2" rx="1" fill="${br}"/><path d="M22 -20 Q22 -26 26 -26 Q30 -26 30 -20Z" fill="${br}"/><path d="M44 -5 L53 0 H44Z" fill="${rd}"/><circle cx="46.4" cy="-17" r="2" fill="${N > .15 ? '#fff6d8' : cr}"/>`;
    g += wheel(1, 6) + wheel(14, 6) + wheel(27, 6) + `<circle cx="40" cy="-3.2" r="3.2" fill="${bk}"/><rect x="0" y="-5.4" width="28" height="1.8" rx=".9" fill="${D('#c8ccd2', 1)}"/>`;
    for(let k = 0; k < 4; k++) g += `<ellipse class="rm-steam2" style="animation-delay:-${(k * .8).toFixed(1)}s" cx="${40 - k * 9}" cy="${-40 - k * 4}" rx="${9 + k * 3}" ry="${7 + k}" fill="${tdMix('#ffffff', '#8a86a4', N * .6)}" opacity="${(.75 - k * .13).toFixed(2)}"/>`;
    if(N > .15) g += v.glow(66, -14, 34, 9, '#fff2c8', .6);
    S(g + '</g></g>');
    S(c.face(X0, 60, y + .5, y + 1.3, z - .6, C('#e0be8e', z)), c.face(X0, 60, y + 1.25, y + 1.5, z - .7, C('#f6e4c0', z))); }
  // 広場の石だたみ
  S(c.flat(-60, 60, 0, 34, 73.5, v.grad(C('#d8bc92', 74), C('#c8a478', 40)))); for(let z = 35; z < 73; z *= 1.045) S(c.flat(-60, 60, .01, z, z + .1, '#5a3a24', ' opacity=".16"')); for(let x = -40; x <= 40; x += 2.6) S(c.flat(x, x + .07, .01, 34, 73, '#5a3a24', ' opacity=".12"'));
  // 発掘の区画：工事で遺跡が出たので、升目に区切って掘っている
  { S(c.flat(-19, -2, .02, 46, 62, C('#b07a48', 52))); for(let i = 0; i < 4; i++) for(let j = 0; j < 3; j++){ const x = -18.4 + i * 4.1, z = 46.6 + (2 - j) * 5.1; S(c.flat(x, x + 3.5, .03, z, z + 4.3, C('#5a3620', z)), c.flat(x + .3, x + 3.5, .04, z, z + 3.6, C('#8a5630', z))); if((i + j) % 2) { const p = P(x + 1.5, .1, z + 1.6), k = c.k(z); S(`<path d="M${f(p[0] - 1 * k)} ${f(p[1])}v${f(-.9 * k)}h${f(.7 * k)}v${f(.9 * k)}M${f(p[0] + .2 * k)} ${f(p[1])}v${f(-.5 * k)}h${f(.9 * k)}v${f(.5 * k)}Z" fill="${C('#f0dcb6', z)}"/>`); } } let t = ''; [[-19, 46], [-2, 46], [-2, 62], [-19, 62], [-10.5, 46]].forEach(([x, z]) => { const a = P(x, 0, z), b = P(x, 1.1, z); t += `M${f(a[0])} ${f(a[1])}V${f(b[1])}`; }); const q = [[-19, 46], [-2, 46], [-2, 62], [-19, 62]].map(([x, z]) => P(x, 1, z)); S(`<path d="${t}M${q.map(p => f(p[0]) + ' ' + f(p[1])).join('L')}Z" stroke="${C('#f4ead4', 50)}" stroke-width="1.3" fill="none"/>`);
    const z = 58, e = [[-19, 3.6], [-12, 4.6], [-5, 3.6]]; S(`<path d="M${e.map(([x, y]) => P(x, y, z).map(f).join(' ')).join('L')}L${P(-6, 3, z - 5).map(f).join(' ')}L${P(-12, 4, z - 5).map(f).join(' ')}L${P(-18.4, 3, z - 5).map(f).join(' ')}Z" fill="${C('#f2e4c8', z)}"/><path d="M${P(-12, 4.6, z).map(f).join(' ')}L${P(-12, 4, z - 5).map(f).join(' ')}" stroke="${C('#c8a878', z)}"/>`); [-18.4, -6].forEach(x => { const a = P(x, 0, z - 5), b = P(x, 3, z - 5); S(`<path d="M${f(a[0])} ${f(a[1])}V${f(b[1])}" stroke="${C('#6a4630', z)}" stroke-width="1.6"/>`); }); }
  const man = (x, z, a, h, o) => { const k = c.k(z), [px, y] = P(x, 0, z); S(c.man(x, 0, z, C(a, z), C(o && o.leg || '#3a2a30', z), C('#e4b894', z), C(h || '#3a261c', z), { x:(o && o.hat ? `<path d="M${f(px - .3 * k)} ${f(y - 1.72 * k)}h${f(.6 * k)}M${f(px)} ${f(y - 1.74 * k)}v${f(-.3 * k)}" stroke="${C('#2a1c1c', z)}" stroke-width="${f(.08 * k)}"/><rect x="${f(px - .15 * k)}" y="${f(y - 2.05 * k)}" width="${f(.3 * k)}" height="${f(.34 * k)}" fill="${C('#2a1c1c', z)}"/>` : '') + (o && o.skirt ? `<path d="M${f(px - .2 * k)} ${f(y - .95 * k)}L${f(px - .42 * k)} ${f(y)}h${f(.84 * k)}L${f(px + .2 * k)} ${f(y - .95 * k)}Z" fill="${C(a, z)}"/>` : '') + (o && o.par ? `<path d="M${f(px + .3 * k)} ${f(y - 1.1 * k)}V${f(y - 2.3 * k)}" stroke="${C('#5a3a2a', z)}" stroke-width="1"/><path d="M${f(px - .5 * k)} ${f(y - 2.1 * k)}Q${f(px + .3 * k)} ${f(y - 3 * k)} ${f(px + 1.1 * k)} ${f(y - 2.1 * k)}Z" fill="${C(o.par, z)}"/>` : '') })); };
  man(-14, 60, '#c8a878', 0); man(-7, 55, '#e8dcc0', '#8a6a4a'); man(-10, 50, '#7a8a6a', 0); man(-4, 48, '#c8a878', '#d8c8a8');
  // 蒸気自動車（黒と真鍮、うしろに釜と煙突）
  { const x = 6, z = 56, k = c.k(z), [px, y] = P(x, 0, z), q = a => f(px + a * k), h = b => f(y - b * k), wh = (a, R) => `<circle cx="${q(a)}" cy="${h(R)}" r="${f(R * k)}" fill="none" stroke="${C('#3a2224', z)}" stroke-width="2"/><path d="M${q(a - R)} ${h(R)}H${q(a + R)}M${q(a)} ${h(0)}V${h(R * 2)}M${q(a - R * .7)} ${h(R * .3)}L${q(a + R * .7)} ${h(R * 1.7)}M${q(a - R * .7)} ${h(R * 1.7)}L${q(a + R * .7)} ${h(R * .3)}" stroke="${C('#a8402e', z)}" stroke-width="1"/>`; S(`<ellipse cx="${q(0)}" cy="${h(0)}" rx="${f(2.6 * k)}" ry="${f(.4 * k)}" fill="#000" opacity=".25"/><path d="M${q(-2.2)} ${h(.8)}H${q(2)}V${h(1.3)}H${q(1)}V${h(1.9)}H${q(-.4)}V${h(1.3)}H${q(-2.2)}Z" fill="${C('#7a2a2a', z)}"/><rect x="${q(-2.2)}" y="${h(2.3)}" width="${f(1.1 * k)}" height="${f(1.3 * k)}" rx="2" fill="${C('#c89a4a', z)}"/><rect x="${q(-1.85)}" y="${h(3.2)}" width="${f(.4 * k)}" height="${f(1 * k)}" fill="${C('#2c2c34', z)}"/><path d="M${q(-.9)} ${h(3)}H${q(1.8)}M${q(-.7)} ${h(3)}V${h(1.8)}M${q(1.5)} ${h(3)}V${h(1.2)}" stroke="${C('#2c2c34', z)}" stroke-width="1.6"/>` + wh(-1.5, .7) + wh(1.4, .6)); for(let i = 0; i < 3; i++) S(`<ellipse class="rm-steam2" style="animation-delay:-${i * .9}s" cx="${q(-1.7 - i * .4)}" cy="${h(3.8 + i * .6)}" rx="${f((.6 + i * .2) * k)}" ry="${f(.5 * k)}" fill="#fff" opacity="${f(.7 - i * .15)}"/>`); }
  [[14, 66, '#7a3a4a', 1, 0, '#f0dcc0'], [12.6, 65, '#3a4a5a', 0, 1], [10, 50, '#5a3a2a', 0, 1], [11.4, 49, '#c88a5a', 1, 0, '#c8503a'], [2, 64, '#4a5a4a', 0, 1], [-1, 44, '#a86a4a', 1], [1, 43.6, '#e0c8a0', 0, 1], [17, 58, '#6a5a7a', 1], [-22, 66, '#5a6a7a', 0, 1], [8, 70, '#c8a050', 0, 0]].forEach(([x, z, a, sk, hat, par]) => man(x, z, a, 0, { skirt:sk, hat, par }));
  [[-22, 64], [0, 66], [19, 62], [4, 44]].forEach(([x, z]) => S(K.lamp(x, z, 4.4, { c:'#4a3228', on:'#ffd890' })));
  // 広場をかこむ建物：煉瓦と石、赤銅の丸屋根、外を走る管
  const br = '#b0654a', sn = '#ead2a6', A = { win:{ w:.42, h:2.1, arch:1, hood:1 }, fh:3.8, gh:4.6, bw:3.4, shop:1, arcade:1, lit:.75, pil:1, chim:1, trim:'#f4e2bc' };
  const dome = (X, y, z, R, col) => { const k = c.k(z), [x, b] = P(X, y, z), q = R * k; S(`<rect x="${f(x - q)}" y="${f(b - q * .5)}" width="${f(q * 2)}" height="${f(q * .5 + 1)}" fill="${v.grad(C('#f4e2bc', z), C('#a87c54', z), true)}"/><path d="M${f(x - q * 1.08)} ${f(b - q * .5)}C${f(x - q * 1.1)} ${f(b - q * 1.7)} ${f(x - q * .3)} ${f(b - q * 1.9)} ${f(x)} ${f(b - q * 2.2)}C${f(x + q * .3)} ${f(b - q * 1.9)} ${f(x + q * 1.1)} ${f(b - q * 1.7)} ${f(x + q * 1.08)} ${f(b - q * .5)}Z" fill="${v.grad(C(tdMix(col, '#ffffff', .3), z), C(tdMix(col, '#2a1a20', .4), z), true)}"/><path d="M${f(x - q * .5)} ${f(b - q * .5)}Q${f(x - q * .5)} ${f(b - q * 1.6)} ${f(x)} ${f(b - q * 2.1)}M${f(x + q * .5)} ${f(b - q * .5)}Q${f(x + q * .5)} ${f(b - q * 1.6)} ${f(x)} ${f(b - q * 2.1)}" stroke="#2a1a20" stroke-width="1" opacity=".3" fill="none"/><path d="M${f(x)} ${f(b - q * 2.2)}v${f(-q * .7)}" stroke="${C('#c89a4a', z)}" stroke-width="2"/>`); };
  S(K.front(22, 34, 66, { c:sn, fl:3, gh:4.6, fh:3.8, win:{ w:.4, h:2.1, arch:1 }, bw:3, shop:1, awn:['#a8402e', '#4a7a6a'], pil:1, trim:'#f8eacc', lit:.8, tex:'stone' })); dome(28, 12.8, 68, 4.4, '#6fa894');
  S(K.front(-36, -24, 68, { c:br, fl:3, gh:4.6, fh:3.8, win:{ w:.4, h:2.1, arch:1 }, bw:3, door:true, roof:'mans', roofC:'#7a4a3a', rh:3.4, trim:'#f4e2bc', lit:.8, tex:'brick', chim:true }));
  S(K.row(-1, 24, 40, 62, Object.assign({ c:sn, fl:3, roof:'mans', roofC:'#a85a3c', rh:3.4, awn:['#a8402e', '#d8a24a'] }, A)), K.row(1, 23, 36, 58, Object.assign({ c:br, fl:3, roof:'mans', roofC:'#6fa894', rh:3.4, balc:2, railC:'#4a2c24' }, A)));
  S(K.sign(1, 23, 40, 5, 7.6, '#7a2a2a', '#f4dca0', '衣裳', 1.6));
  S(K.row(-1, 19, 13, 36, Object.assign({ c:br, fl:5, bandC:'#ead2a6', balc:3, railC:'#4a2c24' }, A)), K.row(1, 18.5, 12, 33, Object.assign({ c:sn, fl:6, bandC:'#b0654a' }, A)));
  // 壁を走る赤銅の管と、噴く蒸気
  [[-1, 18.6, 34, 1.5, 19.6], [-1, 18.6, 29, 1, 19.6], [1, 18.1, 31, 1.6, 23.2]].forEach(([s, X, z, w, yt]) => { const a = P(s * X, 0, z), b = P(s * X, yt, z), t = w * .34 * c.k(z); S(`<path d="M${f(a[0])} ${f(a[1])}V${f(b[1])}" stroke="${C('#5e3322', z)}" stroke-width="${f(t)}"/><path d="M${f(a[0] - t * .16)} ${f(a[1])}V${f(b[1])}" stroke="${C('#e0986a', z)}" stroke-width="${f(t * .36)}"/>`); for(let y = 3; y < yt - 1; y += 4) { const p = P(s * X, y, z); S(`<rect x="${f(p[0] - t * .75)}" y="${f(p[1])}" width="${f(t * 1.5)}" height="${f(t * .5)}" rx="1.5" fill="${C('#d8b05a', z)}"/>`); } });
  for(let i = 0; i < 3; i++){ const p = P(-18, 12 + i, 33); S(`<ellipse class="rm-steam2" style="animation-delay:-${(i * 1.1).toFixed(1)}s" cx="${f(p[0] + 8 + i * 8)}" cy="${f(p[1] - i * 3)}" rx="${10 + i * 3}" ry="${7 + i}" fill="#ffffff" opacity="${f(.5 - i * .1)}"/>`); }
  S(v.birds(H * .2, 5, 3.4, .55));
  return v.done();
};

/* タスメニオ：最大の生活都市の水路。高床の家と空中回廊、透き通った送水管、多国籍の舟の市 */
TD_VIEWS.tasumenio = (W, H, L, ph, wx, now) => {
  const v = tdLS(W, H, L, ph, 'tasumenio6'), { r, N, out } = v, f = n => n.toFixed(1), rl = tdRand('ta6-l'), S = (...a) => out.push(...a); v.N = N; v.L = L;
  const vx = W * .48, vy = H * .47, c = tdCam(vx, vy, 430, 9), { P } = c, warm = '#ffdca0';
  const C = (q, z) => tdMix(tdMix('#0c1636', q, .36 + .64 * L), v.hz, Math.min(.78, 1 - Math.exp(-Math.max(0, z - 25) / 300)));
  const K = tdKit(v, c, C, { rl, r, ink:'#4a3c48', warm:['#ffdca0', '#ffe8c0', '#ffcf8a'] }), D = (q, t) => tdMix(v.hz, tdMix(q, '#12204a', N * .6), .12 + .88 * t);
  S(v.cloud(W * .24, H * .14, 26, .8), v.cloud(W * .8, H * .1, 20, .65), v.cloud(W * .55, H * .26, 13, .5));
  // 遠くの隕石島と、立体都市の低い影
  S(`<path d="${v.smooth([[-20, vy], [W * .1, vy - 14], [W * .3, vy - 34], [W * .48, vy - 27], [W * .66, vy - 36], [W * .86, vy - 16], [W + 20, vy]])}V${vy + 6}H-20Z" fill="${v.grad(D('#5f9a7c', .3), D('#8ac0b0', .2))}"/>`);
  for(let i = 0; i < 19; i++){ const x = W * (.26 + .5 * i / 19) + r() * 8; S(tdFutureTower(v, x, vy - 6 + r() * 5, 8 + r() * 7, 24 + r() * 40, [k => .5 - .22 * k, k => .3 + .18 * Math.sin(Math.PI * k), k => .46][i % 3], { c:[D('#ffffff', .34), D('#cfe2e8', .34), D('#8fb0bc', .34)], glass:D('#5f98ae', .34), n:9, winOn:warm, cap:i % 2 ? 'dome' : 'spire', spire:7, rl })); }
  // 海：沖は群青、水路はエメラルド。底の砂と藻が透ける
  const sea = P(0, 0, 330)[1]; S(`<rect x="-10" y="${vy}" width="${W + 20}" height="${H}" fill="${v.grad(C('#2f7fb0', 260), C('#2a8ab0', 120))}"/><rect x="-10" y="${f(sea)}" width="${W + 20}" height="${H}" fill="${v.grad(C('#3fb4bc', 160), C('#2f9ea6', 25))}"/>`);
  S(`<path d="M-10 ${f(sea)}H${W + 10}" stroke="#ffffff" stroke-width="1.6" stroke-dasharray="26 9 12 7" opacity="${f(.5 + .3 * L)}"/>`);
  for(let i = 0; i < 24; i++){ const e = Math.pow(r(), 1.3), y = sea + 4 + e * (H - sea); S(`<ellipse cx="${f(r() * W)}" cy="${f(y)}" rx="${f(30 + e * 110 * r() + 20)}" ry="${f(2 + e * 14)}" fill="${C(['#8fe4d4', '#1f7f8e', '#5fd0c0', '#d8e8b8'][i % 4], 60)}" opacity="${f(.28 + .2 * L)}" filter="url(#rm-blur3)"/>`); }
  for(let i = 0; i < 200; i++){ const e = Math.pow(r(), 1.6), y = sea + 2 + e * (H - sea), w = (3 + r() * 16) * (.5 + e * 1.3), x = r() * W; S(`<path d="M${f(x)} ${f(y)}q${f(w * .25)} ${f(-1 - e * 2)} ${f(w * .5)} 0t${f(w * .5)} 0" stroke="${N > .2 ? (rl() < .22 ? '#7ff0e0' : C('#7fb8c8', 40)) : (r() < .6 ? '#f2fffa' : C('#1f7a8a', 40))}" stroke-width="${f(.7 + e)}" fill="none" opacity="${f(.25 + r() * .35)}"/>`); }
  // ---- 部品 ----
  const post = (x, z, y0, y1, w) => { const a = P(x, y0, z), b = P(x, y1, z), k = c.k(z) * (w || .32); return `<path d="M${f(a[0])} ${f(a[1])}V${f(b[1])}" stroke="${C('#6a5444', z)}" stroke-width="${f(Math.max(.9, k))}"/><path d="M${f(a[0] - k * .25)} ${f(a[1])}V${f(b[1])}" stroke="${C('#a88a6c', z)}" stroke-width="${f(Math.max(.4, k * .35))}"/><path d="M${f(a[0])} ${f(a[1])}V${f(a[1] - k * 2.4)}" stroke="${C('#2f4a48', z)}" stroke-width="${f(Math.max(.9, k))}" opacity=".7"/><ellipse cx="${f(a[0])}" cy="${f(a[1])}" rx="${f(k * 1.6 + 1)}" ry="${f(k * .4 + .5)}" fill="none" stroke="#e8fffa" stroke-width=".8" opacity=".5"/>`; };
  const refl = (X0, X1, z, h, q) => { const a = P(X0, 0, z), b = P(X1, 0, z), hh = h * c.k(z) * .5; let g = ''; for(let i = 0; i < 9; i++){ const e = i / 9, w = (b[0] - a[0]) * (1 - e * .3); g += `<path d="M${f(a[0] + (b[0] - a[0] - w) / 2 + Math.sin(i * 2.4) * 3)} ${f(a[1] + e * hh)}h${f(w)}" stroke="${C(q, z)}" stroke-width="${f(hh / 11)}" opacity="${f(.34 * (1 - e))}"/>`; } return g; };
  // 高床の家：杭、床、板壁、よろい戸、そり返った軒、ベランダの洗濯物と網
  const cols = [['#e8d8b8', '#4f8a92'], ['#8fc4c0', '#8a5a40'], ['#d88a6a', '#4a6a72'], ['#f2ead8', '#c8694a'], ['#6fa8b8', '#5a6a4a'], ['#e0b860', '#3f6a7a'], ['#c8a078', '#5f8a84']];
  const hut = (X0, w, z, dep, fl, ci, o) => { o = o || {}; const [col, rf] = cols[ci % 7], Y = 2.4, X1 = X0 + w, inn = X0 > 0 ? -1 : 1; let g = refl(X0, X1, z, 6 + fl * 3, col); const px = []; for(let x = X0 + .3; x <= X1; x += w / 3 - .1) px.push(x); px.forEach(x => { g += post(x, z + dep - .4, 0, Y); }); g += c.flat(X0, X1, Y - .25, z - 2.2, z + dep, C('#3a3a38', z)); px.forEach(x => { g += post(x, z - 1.9, 0, Y); });
    for(let i = 0; i < px.length - 1; i++){ const a = P(px[i], .4, z - 1.9), b = P(px[i + 1], Y - .3, z - 1.9); g += `<path d="M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}" stroke="${C('#7a6250', z)}" stroke-width="${f(Math.max(.7, .16 * c.k(z)))}"/>`; }
    g += K.front(X0 + .3, X1 - .3, z, { y0:Y, c:col, fl, gh:3.1, fh:2.9, bays:w > 9 ? 3 : 2, win:{ w:.36, h:1.5, shut:rf }, door:o.shop ? 0 : 1, doorC:rf, shop:o.shop, awn:o.shop ? ['#d8603f', '#f0c050', '#3f8a92'] : 0, roof:'hip', roofC:rf, rh:3.2, wood:1, lit:.8, dep, trim:'#fbf4e4', bandC:'#7a5a44', balc:fl > 1 ? 2 : 0, balcC:'#b8926a', railC:'#7a5a44' });
    // ベランダの床と手すり
    g += c.box(X0 - .3, X1 + .3, Y - .28, Y, z - 2.2, z, ['#a88460', '#7a5c44', '#d0ac80', '#4a3a30'].map(q => C(q, z))); const zr = z - 2.1, kk = c.k(zr); let t = ''; for(let x = X0; x <= X1; x += 1.1){ const a = P(x, Y, zr), b = P(x, Y + .95, zr); t += `M${f(a[0])} ${f(a[1])}V${f(b[1])}`; } const a = P(X0 - .2, Y + .95, zr), b = P(X1 + .2, Y + .95, zr), e = P(X0, Y + .5, zr); t += `M${f(a[0])} ${f(a[1])}H${f(b[0])}M${f(a[0])} ${f(e[1])}H${f(b[0])}`; if(!o.shop) g += `<path d="${t}" stroke="${C('#8a6a50', z)}" stroke-width="${f(Math.max(.6, .1 * kk))}" fill="none"/>`;
    if(kk > 5){ // 洗濯物・浮き玉・植木
      const y = Y + 2.5, p = P(X0 + .4, y, zr), q = P(X0 + w * .55, y, zr); if(!o.shop){ g += `<path d="M${f(p[0])} ${f(p[1])}Q${f((p[0] + q[0]) / 2)} ${f(p[1] + kk * .3)} ${f(q[0])} ${f(q[1])}" stroke="${C('#e8e0d0', z)}" stroke-width=".7" fill="none"/>`; for(let i = 0; i < 5; i++){ const x = p[0] + (q[0] - p[0]) * (.08 + i * .18), hh = (.7 + rl() * .5) * kk; g += `<path d="M${f(x)} ${f(p[1] + kk * .14)}h${f(.62 * kk)}l${f(-.05 * kk)} ${f(hh)}h${f(-.52 * kk)}Z" fill="${C(['#ffffff', '#e8785a', '#5fa8c0', '#f4d070'][Math.floor(rl() * 4)], z)}"/>`; } }
      for(let i = 0; i < 3; i++){ const m = P(X1 - .5 - i * .7, Y + .45, zr - .1); g += `<circle cx="${f(m[0])}" cy="${f(m[1])}" r="${f(.3 * kk)}" fill="${C(['#5fb8a0', '#e88a4a', '#5a90c0'][i], z)}"/><circle cx="${f(m[0] - .1 * kk)}" cy="${f(m[1] - .1 * kk)}" r="${f(.08 * kk)}" fill="#fff" opacity=".7"/>`; } }
    // 水へ下りるはしご
    { const x = inn > 0 ? X1 - 1 : X0 + 1, zz = z - 2.3, m = P(x, 0, zz), n = P(x, Y, zz), d = .4 * c.k(zz); let q = `M${f(m[0] - d)} ${f(m[1])}V${f(n[1])}M${f(m[0] + d)} ${f(m[1])}V${f(n[1])}`; for(let i = 1; i < 6; i++) q += `M${f(m[0] - d)} ${f(m[1] + (n[1] - m[1]) * i / 6)}h${f(d * 2)}`; g += `<path d="${q}" stroke="${C('#c8a478', z)}" stroke-width="${f(Math.max(.6, .1 * c.k(zz)))}"/>`; }
    return g; };
  const man = (x, y, z, a, h) => { const g = tdCam(vx, vy, 430, 9 - y); return g.man(x, 0, z, C(a, z), C('#38424e', z), C(['#d8a880', '#8a5a40', '#e8c4a0', '#b07c58'][Math.floor(rl() * 4)], z), C(h || '#2a201c', z)); };
  // 舟：細長い木の胴、日よけ、荷（果物・魚・布）
  const boat = (x, z, s, col, load, can) => { const k = c.k(z) * s, [px, y] = P(x, 0, z), a = u => f(px + u * k), b = u => f(y - u * k); let g = `<ellipse cx="${a(0)}" cy="${b(-.12)}" rx="${f(4.4 * k)}" ry="${f(.5 * k)}" fill="#0c3444" opacity=".28"/><path d="M${a(-4.6)} ${b(1.5)}Q${a(-3.6)} ${b(.1)} ${a(-2.4)} ${b(0)}H${a(2.6)}Q${a(3.8)} ${b(.1)} ${a(4.8)} ${b(1.7)}Q${a(0)} ${b(.35)} ${a(-4.6)} ${b(1.5)}Z" fill="${v.grad(C(tdMix(col, '#ffffff', .15), z), C(tdMix(col, '#141420', .4), z))}"/>`; if(load){ for(let i = 0; i < 15; i++){ const u = -2.6 + i * .36; g += `<circle cx="${a(u)}" cy="${b(.95 + (i % 3) * .16)}" r="${f(.25 * k)}" fill="${C(load[i % load.length], z)}"/>`; } } g += `<path d="M${a(-4.6)} ${b(1.5)}Q${a(0)} ${b(.35)} ${a(4.8)} ${b(1.7)}Q${a(0)} ${b(.7)} ${a(-4.6)} ${b(1.5)}Z" fill="${C(tdMix(col, '#ffffff', .4), z)}"/>`; if(can) g += `<path d="M${a(-1.6)} ${b(.8)}V${b(2.6)}M${a(1.6)} ${b(.8)}V${b(2.6)}" stroke="${C('#8a6a50', z)}" stroke-width="1.2"/><path d="M${a(-2.1)} ${b(2.5)}Q${a(0)} ${b(3.5)} ${a(2.1)} ${b(2.5)}Q${a(0)} ${b(2.75)} ${a(-2.1)} ${b(2.5)}Z" fill="${C(can, z)}"/>`; g += man(x + 3.1 * s, .55 * s, z, load ? '#f0e4c8' : '#d86a4a', '#c8a868') + `<path d="M${a(3)} ${b(2.1)}L${a(4.4)} ${b(-.4)}" stroke="${C('#c8a478', z)}" stroke-width="1.4"/>`; return g; };
  // 空中回廊：木と硝子の橋。提灯と、行き来する人
  const walk = (z, y, X0, X1) => { const k = c.k(z), sag = 0; let g = c.flat(X0, X1, y - .3, z, z + 2.6, C('#5a4a40', z)) + c.face(X0, X1, y - .35, y, z, C('#d8b486', z)); for(let i = 0; i < 6; i++) g += man(X0 + (X1 - X0) * (.08 + i * .155 + r() * .06), y, z + 1.2, ['#e8785a', '#f4ead8', '#3f7a92', '#e0b050', '#7a5a8a', '#5a9a7a'][i]); g += c.face(X0, X1, y + .02, y + 1, z, C('#cfeef0', z), ' opacity=".38"') + c.face(X0, X1, y + .98, y + 1.12, z, C('#8a6a4c', z)); for(let x = X0; x <= X1; x += 2.6) g += c.face(x - .06, x + .06, y, y + 3.1, z, C('#8a6a4c', z)); const a = P(X0 - .4, y + 3.1, z - .3), b = P(X1 + .4, y + 3.1, z - .3); g += `<path d="M${f(a[0])} ${f(a[1])}L${f(a[0] + 4)} ${f(a[1] - .8 * k)}H${f(b[0] - 4)}L${f(b[0])} ${f(b[1])}Z" fill="${v.grad(C('#5f9ca0', z), C('#3f747c', z))}"/>`; for(let x = X0 + 1.3; x < X1; x += 5.2){ const p = P(x, y + 2.6, z - .1); g += (N > .2 ? v.glow(p[0], p[1], 2.4 * k, 2.4 * k, warm, .7) : '') + `<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(.26 * k)}" ry="${f(.34 * k)}" fill="${N > .2 ? '#fff0c8' : C('#f0a050', z)}"/>`; } return g; };
  // 透き通った送水管：中を水が流れ、泡がのぼる
  const pipe = (z, y, X0, X1, R) => { const k = c.k(z), a = P(X0, y, z), b = P(X1, y, z), t = R * 2 * k; let g = `<rect x="${f(a[0])}" y="${f(a[1] - t / 2)}" width="${f(b[0] - a[0])}" height="${f(t)}" fill="${tdMix('#7fe0ec', ph.top, .2)}" opacity="${f(.5 + .2 * N)}"/><rect x="${f(a[0])}" y="${f(a[1] - t * .1)}" width="${f(b[0] - a[0])}" height="${f(t * .5)}" fill="${N > .2 ? '#3fc8e0' : '#4fb8d4'}" opacity=".55"/><path d="M${f(a[0])} ${f(a[1] - t * .28)}H${f(b[0])}" stroke="#ffffff" stroke-width="${f(t * .14)}" opacity=".75"/><path d="M${f(a[0])} ${f(a[1] + t * .16)}H${f(b[0])}" stroke="#e8ffff" stroke-width="1.2" stroke-dasharray="3 11 7 9" class="rm-flow" opacity=".9"/>`; for(let x = X0 + 1; x < X1; x += 5.5) g += c.face(x, x + .5, y - R * 1.25, y + R * 1.25, z - .1, C('#e8eef0', z)) + c.face(x + .3, x + .5, y - R * 1.25, y + R * 1.25, z - .12, C('#7a98a4', z)); return g; };
  // ---- 奥から手前へ ----
  [[-52, 13, 210, 1], [-34, 11, 196, 2], [22, 12, 204, 3], [38, 12, 190, 0], [-66, 12, 176, 4], [54, 12, 180, 5]].forEach(([x, w, z, i]) => S(hut(x, w, z, 9, 1 + i % 2, i)));
  S(boat(-4, 180, 1.3, '#8a5a40', 0, '#f0e4c8'), boat(8, 150, 1.2, '#4a7a80', 0, '#e8785a'));
  S(hut(-31, 12, 146, 9, 2, 0), hut(19, 11, 140, 9, 1, 1), walk(128, 12, -24, 24));
  S(hut(-44, 12, 118, 10, 2, 5), hut(32, 12, 116, 10, 2, 3), hut(-28, 11, 110, 9, 1, 3), hut(17, 11, 104, 9, 2, 6));
  S(boat(3, 106, 1.1, '#a86a44', ['#e8a03a', '#d8553a', '#f0d060'], '#5fa8b0'));
  for(let x = -34; x < 40; x += 12) if(Math.abs(x) > 9) S(post(x, 88, 0, 16.5, .4)); S(pipe(88, 17, -70, 70, 1.1));
  S(hut(-40, 13, 84, 10, 2, 2), hut(28, 12, 82, 10, 1, 4), hut(-25.5, 10.5, 78, 9, 2, 4), hut(16, 10.5, 74, 9, 2, 2, { shop:1 }));
  // 手前の回廊と、舟の市
  S(walk(60, 12.6, -26, 26));
  S(boat(5.5, 66, 1, '#5a8a80', ['#6fae5a', '#e8d060', '#d8553a'], '#e8785a'), boat(-6, 60, 1.05, '#8a4f3a', ['#f0a040', '#e86a4a'], '#f4ead8'));
  S(hut(-29, 12.5, 52, 10, 2, 1), hut(15.5, 12, 49, 10, 2, 0, { shop:1 }));
  S(boat(1.5, 49, 1, '#3f6a7a', ['#c8d8e0', '#9ab8c8', '#e8f0f0'], 0));
  S(hut(-26, 12, 33, 9, 2, 3, { shop:1 }), hut(14.4, 12, 31, 9, 2, 5));
  S(boat(-3.4, 35.5, .8, '#a8683c', ['#e8b03a', '#d8553a', '#7ab050', '#f0e080'], '#4f9aa0'));
  // 夜の海の微光
  if(N > .2) for(let i = 0; i < 60; i++){ const e = r(); S(`<circle cx="${f(r() * W)}" cy="${f(sea + 8 + e * (H - sea))}" r="${f(.7 + e * .8)}" fill="#8ffff0" opacity="${f(N * (.3 + .5 * r()))}"${i % 4 ? '' : ' class="rm-twinkle"'}/>`); }
  S(v.birds(H * .22, 7, 4, .6));
  return v.done();
};

/* ヲンヘード：首都イーテスタの屋台通り。積み重なった色とりどりの家、湯気の屋台、長机。奥に百層屋台街、その向こうに雪の山 */
TD_VIEWS.wonhead = (W, H, L, ph, wx) => {
  const v = tdLS(W, H, L, ph, 'wonhead6'), { r, N, out } = v, f = n => n.toFixed(1), rl = tdRand('wo6-l'), S = (...a) => out.push(...a); v.N = N; v.L = L;
  const vx = W * .4, vy = H * .5, c = tdCam(vx, vy, 430, 13), { P } = c, warm = '#ffcf8a';
  const C = (q, z) => tdMix(tdMix(tdMix('#16102a', q, .4 + .6 * L), '#ff9a4a', N * .07), v.hz, Math.min(.72, 1 - Math.exp(-Math.max(0, z - 25) / 330)));
  const K = tdKit(v, c, C, { rl, r, ink:'#3a2028', warm:['#ffcf8a', '#ffe0a8', '#ffb86a'] });
  const mount = () => { const D = (q, t) => tdMix(v.hz, tdMix(q, '#1a2048', N * .62), .1 + .9 * t), pk = [[-.02, 60], [.1, 104], [.2, 66], [.33, 128], [.43, 78], [.54, 112], [.66, 62], [.79, 96], [.93, 118], [1.05, 60]], b = vy + 4; let g = ''; const line = []; for(let i = 0; i < pk.length - 1; i++){ const [a, h] = pk[i], [e, h2] = pk[i + 1]; for(let u = 0; u < 5; u++) line.push([W * (a + (e - a) * u / 5), b - (h + (h2 - h) * u / 5) + (u ? (r() - .5) * 9 : 0)]); } const d = line.map(p => f(p[0]) + ' ' + f(p[1])).join('L'); g += `<path d="M${d}L${W + 20} ${b}L-20 ${b}Z" fill="${v.grad(D('#f6faff', .62), D('#a9bdd4', .34))}"/>`; pk.forEach(([x, h], i) => { if(h < 90) return; const X = W * x, y = b - h; g += `<path d="M${f(X)} ${f(y)}l9 24l-5 9l10 22l-3 12l12 ${f(h - 70)}h${f(h * .34)}L${f(X + h * .32)} ${f(y + h * .5)}l-9 -14l-6 -16Z" fill="${D('#7f95b4', .5)}" opacity=".6"/><path d="M${f(X - 8)} ${f(y + 24)}l-9 26l5 6l-12 26M${f(X - 24)} ${f(y + 44)}l-9 22" stroke="${D('#8ea4c0', .5)}" stroke-width="1.6" fill="none" opacity=".55"/>`; }); return g; };
  S(v.cloud(W * .2, H * .12, 24, .65), v.cloud(W * .5, H * .2, 15, .5), mount(), v.ridge(vy + 4, 30, 12, '#5f7a7a', .24));
  if(N > .2) S(v.glow(W * .6, vy, W * .7, 110, '#ffb86a', (N * .6).toFixed(2)));
  const aw = ['#d8502f', '#f0a83c', '#3a8a72', '#f4ead4', '#c23a4a', '#4a7ab0', '#e8c84a'], wall = ['#f0dcb8', '#e8b88a', '#d88a62', '#f4e8d0', '#c8d0b0', '#e0a870'];
  for(let i = 0; i < 44; i++){ const z = 300 - i * 3.4, w = 9 + r() * 7, x = (r() * 2 - 1) * z * .78 - w / 2; if(Math.abs(x + w / 2) < 14) continue; S(K.front(x, x + w, z, { c:wall[i % 6], fl:2 + Math.floor(r() * 3), bw:2.8, win:{ w:.44 }, roof:i % 3 ? 'gable' : 'hip', roofC:['#a43a2a', '#8a3a2a', '#b85a3a'][i % 3], rh:3.6, lit:.8, bandC:0 })); }
  // ---- 百層屋台街：1階3m×100階。階ごとに屋台、日よけ、すだれ、張り出した食堂 ----
  { const z = 270, k = c.k(z), [x, y] = P(124, 0, z), n = 96, th = 3 * k;
    if(N > .15) S(v.glow(x, H * .3, 150, 260, '#ffb05a', (N * .55).toFixed(2)));
    for(let i = 0; i < n; i++){ const Y = y - th * i; if(Y < -34) break; const w = (23 - i * .055 + ((i * 7) % 5) * .7 + (i % 9 === 4 ? 4.6 : 0)) * k, sh = Math.sin(i * .55) * 1.1 * k, x0 = x - w + sh, x1 = x + w + sh, big = i % 9 === 4;
      S(`<rect x="${f(x0)}" y="${f(Y - th)}" width="${f(x1 - x0)}" height="${f(th + .5)}" fill="${C(i % 2 ? '#6a4434' : '#7e5440', z - 90)}"/>`);
      const m = 15 + i % 3, bw = (x1 - x0) / m; let on = '', cl = '';
      for(let u = 0; u < m; u++){ const a = x0 + bw * u; if(N > .15 ? rl() < .88 : false) S(`<rect x="${f(a + .5)}" y="${f(Y - th * .62)}" width="${f(bw - 1)}" height="${f(th * .54)}" fill="${['#ffd890', '#ffc06a', '#fff0c4'][Math.floor(rl() * 3)]}"/>`); else if(u % 3) S(`<rect x="${f(a + .5)}" y="${f(Y - th * .62)}" width="${f(bw - 1)}" height="${f(th * .5)}" fill="${C(u % 2 ? '#3a2824' : '#c89a6a', z - 90)}"/>`); const q = aw[(i * 5 + u * 3) % 7]; S(`<path d="M${f(a)} ${f(Y - th * .98)}h${f(bw)}l${f(bw * .08)} ${f(th * .4)}h${f(-bw * 1.16)}Z" fill="${C(q, z - 130)}"/>`); if(u % 4 === i % 4) S(`<ellipse cx="${f(a + bw * .5)}" cy="${f(Y - th * .42)}" rx="1.3" ry="1.7" fill="${N > .15 ? '#ff7a4a' : C('#c8402a', z - 130)}"/>`); }
      S(`<rect x="${f(x0 - 2)}" y="${f(Y - 1)}" width="${f(x1 - x0 + 4)}" height="1.7" fill="${C('#e0b888', z - 120)}"/>`);
      if(big){ S(`<rect x="${f(x0 - 5)}" y="${f(Y - .5)}" width="${f(x1 - x0 + 10)}" height="2.6" fill="${C('#4a2e26', z - 120)}"/><path d="M${f(x0 - 5)} ${f(Y - 3.6)}H${f(x1 + 5)}" stroke="${C('#e8c898', z - 120)}" stroke-width=".9"/>`); for(let a = x0 - 3; a < x1 + 4; a += 4.6) S(`<path d="M${f(a)} ${f(Y)}v-3.4" stroke="${C('#e8c898', z - 120)}" stroke-width=".8"/><circle cx="${f(a + 2)}" cy="${f(Y - 3.8)}" r="1.1" fill="${C(aw[Math.floor(rl() * 7)], z - 130)}"/>`); } }
    // 昇降機の筒と、縦の大看板
    [-9, 13].forEach((u, j) => { const a = x + u * k; S(`<rect x="${f(a)}" y="-40" width="${f(2.6 * k)}" height="${f(y + 40)}" fill="${N > .15 ? '#ffe8b8' : C('#cfe0e4', z - 60)}" opacity=".8"/><path d="M${f(a)} -40V${f(y)}M${f(a + 2.6 * k)} -40V${f(y)}" stroke="${C('#8a5a40', z - 120)}" stroke-width="1"/>`); [.2, .48, .74].forEach(e => S(`<rect x="${f(a + .4)}" y="${f(y * e + j * 20)}" width="${f(2.6 * k - .8)}" height="5" rx="1" fill="${C('#c8402a', z - 150)}"/>`)); });
    const sg = (X, Y, w, h, q, t) => { S((N > .15 ? `<rect x="${X - 4}" y="${Y - 4}" width="${w + 8}" height="${h + 8}" fill="${q}" opacity="${f(.5 * N)}" filter="url(#rm-blur3)"/>` : '') + `<rect x="${X}" y="${Y}" width="${w}" height="${h}" rx="1.5" fill="${N > .15 ? q : C(q, z - 170)}" stroke="${C('#f4e0b0', z - 170)}"/>`); t.split('').forEach((ch, i) => S(`<text x="${X + w / 2}" y="${f(Y + h * (i + .5) / t.length + w * .28)}" font-size="${f(w * .74)}" font-weight="700" text-anchor="middle" fill="#fff6e0" font-family="'Noto Sans JP','Noto Sans CJK JP',sans-serif">${ch}</text>`)); };
    sg(Math.round(x - 37), 34, 17, 86, '#d8432a', '百層屋台街'); sg(Math.round(x + 14), 108, 13, 40, '#e09a2a', '麺百番'); }
  // 通り：石だたみ
  S(`<rect x="-10" y="${f(P(0, 0, 230)[1])}" width="${W + 20}" height="${H}" fill="${v.grad(C('#c8a480', 200), C('#b08c6a', 40))}"/>`); S(c.flat(-10, 10, .01, 24, 230, v.grad(C('#d8bc98', 200), C('#c0a07e', 40)))); for(let z = 26; z < 220; z *= 1.05) S(c.flat(-10, 10, .02, z, z + .12, '#5a3424', ' opacity=".18"')); [-6, -2, 2, 6].forEach(x => S(c.flat(x, x + .08, .02, 24, 200, '#5a3424', ' opacity=".12"')));
  // 積み重なる家：下は石の古い家、上へ木と色板の階を継ぎ足している
  const stack = (s, X, z0, z1, base, q, tops) => { S(K.row(s, X, z0, z1, Object.assign({ c:base, shop:1, gh:4, fh:3.1, bw:3.6, win:{ w:.44, h:1.6, shut:'#8a4a34' }, lit:.8, roof:'flat', trim:'#f6e6c4', dep:12 }, q))); let y = K.top + .3; tops.forEach(([q2, d, za, zb], i) => { const a = z0 + (z1 - z0) * za, b = z0 + (z1 - z0) * zb, h = 3.1, li = K.li(q2), dk = K.dk(q2, .3); S(c.rel(s, X + 6, 6 + d, y - .3, y, a, b, ['#6a4430', '#8a5a3c', '#a87850', '#3a2420'].map(t => C(t, a))), c.rel(s, X + 5, 5 + d - .4, y, y + h, a + .2, b - .2, [C(dk, a), C(q2, a), C(li, a), C(K.dk(q2, .6), a)])); const m = Math.max(1, Math.round((b - a) / 3.4)), dz = (b - a - .4) / m, xx = X - d + .4; for(let u = m - 1; u >= 0; u--){ const e = a + .2 + dz * u; S(c.win(s, xx, y + .8, y + 2.4, e + dz * .22, e + dz * .78, .25, { jamb:C(li, e), sill:C('#f6e6c4', e), glass:K.glassAt(e, .8), mull:C(li, e) })); if(u % 2 === 0) S(c.S([P(s * xx, y + 2.9, e), P(s * xx, y + 2.9, e + dz), P(s * (xx - 1), y + 2.3, e + dz), P(s * (xx - 1), y + 2.3, e)], C(aw[(u + i * 2 + Math.floor(z0)) % 7], e))); } if(i === tops.length - 1) S(c.rel(s, X + 5, 5.4 + d, y + h, y + h + .4, a - .2, b, ['#8a3a2a', '#b85238', '#c86a48', '#4a2420'].map(t => C(t, a)))); y += h + .3; }); };
  // 屋台：骨組み、布の日よけ、湯気の立つ鍋と蒸籠、丸椅子、提灯、料理人
  const man = (x, z, a, h, y) => S(c.man(x, y || 0, z, C(a, z), C('#3a2f38', z), C('#e8b890', z), C(h || '#2e1f1a', z)));
  const steam = (x, y, z, q) => { const k = c.k(z), p = P(x, y, z); for(let i = 0; i < 3; i++) S(`<ellipse class="rm-steam-v2" style="animation-delay:-${(rl() * 4).toFixed(1)}s" cx="${f(p[0] + (i - 1) * .3 * k)}" cy="${f(p[1] - (.4 + i * .5) * k * q)}" rx="${f((.35 + i * .16) * k * q)}" ry="${f((.45 + i * .14) * k * q)}" fill="#ffffff" opacity="${f(.55 - i * .12)}"/>`); };
  const stall = (s, z, q, i) => { const a = 6.1, b = 9.4, L0 = 4.4, X = u => s * u, k = c.k(z), bx = (u0, u1, y0, y1, za, zb, cs) => S(c.box(Math.min(X(u0), X(u1)), Math.max(X(u0), X(u1)), y0, y1, za, zb, cs.map(t => C(t, z)))); bx(a + .1, b, 0, 0.02, z, z + L0, ['#000', '#5a3424', '#5a3424']); [[b, z + L0], [a, z + L0]].forEach(([u, zz]) => { const p = P(X(u), 0, zz), t = P(X(u), 2.7, zz); S(`<path d="M${f(p[0])} ${f(p[1])}V${f(t[1])}" stroke="${C('#7a5038', z)}" stroke-width="${f(Math.max(.8, .12 * k))}"/>`); });
    man(X(8.4), z + 2.4, '#f8f2e4', '#f8f2e4'); bx(a + .2, a + 1.1, 0, 1, z + .2, z + L0 - .2, ['#a8683e', '#c07c4a', '#e0b07c']); for(let u = 0; u < 3; u++){ const zz = z + .8 + u * 1.3, p = P(X(a + .65), 1, zz), kk = c.k(zz); if((u + i) % 2){ S(`<rect x="${f(p[0] - .42 * kk)}" y="${f(p[1] - .62 * kk)}" width="${f(.84 * kk)}" height="${f(.6 * kk)}" rx="${f(.1 * kk)}" fill="${C('#d8a868', z)}"/><path d="M${f(p[0] - .42 * kk)} ${f(p[1] - .32 * kk)}h${f(.84 * kk)}" stroke="${C('#8a5a34', z)}" stroke-width="1"/><ellipse cx="${f(p[0])}" cy="${f(p[1] - .62 * kk)}" rx="${f(.42 * kk)}" ry="${f(.12 * kk)}" fill="${C('#f0cc90', z)}"/>`); } else S(`<path d="M${f(p[0] - .44 * kk)} ${f(p[1] - .5 * kk)}h${f(.88 * kk)}l${f(-.08 * kk)} ${f(.5 * kk)}h${f(-.72 * kk)}Z" fill="${C('#5a5a64', z)}"/><ellipse cx="${f(p[0])}" cy="${f(p[1] - .5 * kk)}" rx="${f(.44 * kk)}" ry="${f(.13 * kk)}" fill="${C(['#e8a040', '#d85a34', '#f0dca0'][(u + i) % 3], z)}"/>`); steam(X(a + .65), 1.7, zz, .9); }
    [[b, z], [a, z]].forEach(([u, zz]) => { const p = P(X(u), 0, zz), t = P(X(u), 2.7, zz); S(`<path d="M${f(p[0])} ${f(p[1])}V${f(t[1])}" stroke="${C('#9a6a48', z)}" stroke-width="${f(Math.max(.8, .13 * k))}"/>`); });
    // 日よけ（しま）と、下がった縁
    const m = 6; for(let u = m - 1; u >= 0; u--){ const e = z - .3 + (L0 + .6) * u / m, e2 = z - .3 + (L0 + .6) * (u + 1) / m, col = u % 2 ? tdMix(q, '#ffffff', .75) : q; S(c.S([P(X(b + .2), 3.5, e), P(X(b + .2), 3.5, e2), P(X(a - .7), 2.7, e2), P(X(a - .7), 2.7, e)], C(col, z)), c.S([P(X(a - .7), 2.7, e), P(X(a - .7), 2.7, e2), P(X(a - .7), 2.35, e2), P(X(a - .7), 2.35, e)], C(K.dk(col, .16), z))); }
    { const p = P(X(a - .3), 2.1, z), kk = c.k(z); if(N > .2) S(v.glow(p[0], p[1], 3 * kk, 3 * kk, '#ffb05a', .75)); S(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(.3 * kk)}" ry="${f(.42 * kk)}" fill="${N > .2 ? '#ff8a4a' : C('#d8402a', z)}"/><path d="M${f(p[0] - .16 * kk)} ${f(p[1] - .42 * kk)}h${f(.32 * kk)}M${f(p[0] - .16 * kk)} ${f(p[1] + .42 * kk)}h${f(.32 * kk)}" stroke="${C('#2e1f1a', z)}" stroke-width="${f(Math.max(.7, .1 * kk))}"/>`); } };
  // 長机：料理と、向かい合ってすわる人
  const table = (x, z, len) => { [-.9, .9].forEach(e => { if(e < 0) seat(x + e * 1.5, z, len); }); S(c.flat(x - 2, x + 2, .02, z, z + len, '#3a1c14', ' opacity=".2"'), c.box(x - .8, x + .8, .66, .8, z, z + len, ['#a86a40', '#8a5434', '#e0b482', '#5a3424'].map(q => C(q, z)))); [[-.7, .1], [.7, .1]].forEach(([e]) => { const a = P(x + e, 0, z), b = P(x + e, .7, z); S(`<path d="M${f(a[0])} ${f(a[1])}V${f(b[1])}" stroke="${C('#6a4028', z)}" stroke-width="${f(Math.max(.8, .1 * c.k(z)))}"/>`); }); for(let u = .5; u < len; u += .75){ const p = P(x + Math.sin(u * 5) * .45, .82, z + u), k = c.k(z + u); S(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(.24 * k)}" ry="${f(.1 * k)}" fill="${C('#fbf6ea', z)}"/><ellipse cx="${f(p[0])}" cy="${f(p[1] - .05 * k)}" rx="${f(.16 * k)}" ry="${f(.07 * k)}" fill="${C(['#e8a040', '#d8553a', '#6fa850', '#f0dca0'][Math.floor(u * 7) % 4], z)}"/>`); } seat(x + 1.35, z, len); };
  const seat = (x, z, len) => { S(c.box(x - .2, x + .2, .36, .46, z, z + len, ['#8a5434', '#7a4a2e', '#c89464', '#5a3424'].map(q => C(q, z)))); for(let u = len - .7; u > 0; u -= .95){ const zz = z + u, k = c.k(zz), [px, y] = P(x, .46, zz), q = ['#c23a4a', '#3a6a8a', '#f0e0c0', '#4a8a6a', '#e0963a', '#7a4a7a'][Math.floor(rl() * 6)]; S(`<path d="M${f(px - .26 * k)} ${f(y)}Q${f(px - .28 * k)} ${f(y - .7 * k)} ${f(px)} ${f(y - .72 * k)}Q${f(px + .28 * k)} ${f(y - .7 * k)} ${f(px + .26 * k)} ${f(y)}Z" fill="${C(q, zz)}"/><circle cx="${f(px)}" cy="${f(y - .88 * k)}" r="${f(.15 * k)}" fill="${C('#e8b890', zz)}"/><path d="M${f(px - .16 * k)} ${f(y - .86 * k)}Q${f(px)} ${f(y - 1.2 * k)} ${f(px + .16 * k)} ${f(y - .86 * k)}Z" fill="${C(['#2e1f1a', '#6a4028', '#c8c0b8'][Math.floor(rl() * 3)], zz)}"/>`); } };
  // 奥から手前へ
  S(K.row(-1, 10, 150, 215, { c:'#e8c898', fl:3, shop:1, roof:'eave', roofC:'#a43a2a', awn:aw, plain:1, lit:.8 }), K.row(1, 10, 140, 215, { c:'#e0b080', fl:2, shop:1, roof:'eave', roofC:'#8a3a2a', awn:aw, plain:1, lit:.8 }));
  stack(-1, 10, 108, 148, '#f0dcb8', { fl:3 }, [['#3a8a8a', .6, 0, .8], ['#e0943a', 1.2, .1, .7]]); S(K.row(1, 10, 100, 138, { c:'#f0dcb8', fl:2, shop:1, roof:'eave', roofC:'#b2483a', awn:aw, plain:1, lit:.8 }));
  const crowd = (z0, z1, n) => { for(let i = 0; i < n; i++){ const z = z1 - (z1 - z0) * (i + .5) / n; man((rl() * 2 - 1) * 5.4, z, ['#c23a4a', '#2f5a7a', '#f0d8a8', '#4a7a5a', '#e0963a', '#7a4a6a', '#f4ead8', '#5a8a9a'][Math.floor(rl() * 8)], ['#2e1f1a', '#6a4028', '#d8d0c8'][Math.floor(rl() * 3)]); } };
  const str = z => { const y = 7.4, a = P(-10, y, z), b = P(10, y, z), k = c.k(z), sg = 1.4 * k; S(`<path d="M${f(a[0])} ${f(a[1])}Q${f((a[0] + b[0]) / 2)} ${f(a[1] + sg * 2)} ${f(b[0])} ${f(b[1])}" stroke="${C('#4a2c24', z)}" stroke-width="${f(Math.max(.6, .06 * k))}" fill="none"/>`); for(let i = 1; i < 10; i++){ const t = i / 10, x = a[0] + (b[0] - a[0]) * t, yy = a[1] + sg * 4 * t * (1 - t), big = i % 2; if(N > .2 && big) S(v.glow(x, yy + .4 * k, 1.8 * k, 1.8 * k, '#ffb05a', .5)); S(big ? `<ellipse cx="${f(x)}" cy="${f(yy + .5 * k)}" rx="${f(.36 * k)}" ry="${f(.46 * k)}" fill="${N > .2 ? '#ff9a54' : C(['#d8402a', '#f0a83c', '#f4ead4'][i % 3], z)}"/>` : `<circle cx="${f(x)}" cy="${f(yy + .16 * k)}" r="${f(Math.max(.9, .15 * k))}" fill="${N > .2 ? '#fff2c8' : C('#fbf4dc', z)}"/>`); } };
  crowd(118, 200, 40); str(150); str(118);
  [112, 104, 96].forEach((z, i) => { stall(-1, z, aw[i + 1], i); stall(1, z - 3, aw[i + 3], i + 1); }); crowd(92, 118, 18);
  stack(-1, 10.4, 72, 106, '#e8b88a', { fl:2 }, [['#c8553a', .8, 0, .9], ['#f0d8a0', 1.3, .15, .8], ['#4a7ab0', .7, .2, .7]]); S(K.row(1, 10, 66, 98, { c:'#e8c090', fl:2, shop:1, roof:'eave', roofC:'#a43a2a', awn:aw, plain:1, lit:.85, win:{ w:.44, shut:'#5a7a5a' } }));
  str(90); [88, 81, 74].forEach((z, i) => { stall(-1, z, aw[(i + 4) % 7], i); stall(1, z - 2, aw[i], i); }); table(-1.6, 78, 6); crowd(64, 86, 14);
  // すぐ前
  stack(-1, 10, 42, 70, '#f4e8d0', { fl:2, balc:2, railC:'#8a4a34' }, [['#e0943a', .9, 0, .85], ['#3a8a72', 1.4, .05, .7]]); S(K.row(1, 10.4, 40, 64, { c:'#d88a62', fl:2, shop:1, roof:'eave', roofC:'#8a3a2a', awn:aw, lit:.85, win:{ w:.46, box:1 }, trim:'#f6e6c4' }));
  str(62); [64, 57, 50, 43].forEach((z, i) => { stall(-1, z, aw[(i + 2) % 7], i); stall(1, z - 2, aw[(i + 5) % 7], i + 1); }); table(1.8, 60, 5); table(-2.4, 50, 5.5); crowd(42, 60, 11); table(2.2, 42, 5);
  S(K.sign(-1, 10, 44, 5, 9.4, '#c8402a', '#fff4d8', '蒸し物', 1.4), K.sign(1, 10.4, 44, 4.6, 7.6, '#e09a2a', '#3a1c14', '甘味', 1.4));
  str(42); stack(-1, 10.6, 13, 36, '#e8b88a', { fl:3, balc:true, railC:'#7a4a34' }, [['#4a7ab0', .8, 0, .9], ['#f0d8a0', 1.2, 0, .8]]); stack(1, 11, 13, 30, '#f0dcb8', { fl:3, balc:2, railC:'#7a4a34' }, [['#c8553a', .8, 0, 1]]);
  if(N > .2) S(v.glow(vx, P(0, 0, 60)[1], 150, 80, '#ffb45a', (N * .5).toFixed(2)));
  S(v.birds(H * .2, 5, 3.4, .55));
  return v.done();
};

/* ユーレツェア：首都ミレタッツァ。川向かいの町家を真正面に、うしろに巨大時計塔ツェンタル・ネヘタ。石と金属が混ざった、手入れの行きとどいた古い街 */
TD_VIEWS.yuretsuea = (W, H, L, ph, wx, now) => {
  const v = tdLS(W, H, L, ph, 'yuretsuea6'), { r, N, out } = v, f = n => n.toFixed(1), rl = tdRand('yu6-l'), S = (...a) => out.push(...a); v.N = N; v.L = L;
  const vx = W * .46, vy = H * .53, c = tdCam(vx, vy, 430, 9.5), { P } = c;
  const C = (q, z) => tdMix(tdMix('#10142e', q, .36 + .64 * L), v.hz, Math.min(.8, 1 - Math.exp(-Math.max(0, z - 85) / 330)));
  const K = tdKit(v, c, C, { rl, r, ink:'#2c2632', warm:['#ffd9a0', '#ffe6b8', '#ffc880'] }), warm = '#ffd9a0', brass = z => C('#d8ac54', z), ver = '#5f9a8a';
  S(v.cloud(W * .82, H * .14, 26, .7), v.cloud(W * .12, H * .2, 18, .5), v.plane(H * .07, .6, 1, 90), v.ridge(vy, 30, 9, '#7a8a8a', .12));
  if(N > .2) S(v.glow(vx, vy, W * .75, 80, warm, (N * .5).toFixed(2)));
  // 奥の新しい街：金属と硝子の、時計のぜんまいのように巻いた大きな塔
  const D = (q, t) => tdMix(v.hz, tdMix(q, '#141a3a', N * .6), .12 + .88 * t), hive = k => (.5 - .27 * k + .05 * Math.sin(k * 5)) * (k > .92 ? 1 - (k - .92) * 5 : 1);
  [[.05, 150, 74], [.2, 104, 50], [.74, 122, 60], [.93, 168, 84], [.62, 88, 42]].forEach(([x, h, w], i) => S(tdFutureTower(v, W * x, vy + 8, w, h, hive, { c:[D('#f0f4f6', .34), D('#b4c0cc', .34), D('#7a8a9a', .34)], glass:D('#5f7488', .34), n:Math.round(h / 7), win:.85, winOn:warm, ribs:6, ribC:D('#d8c08a', .4), ribO:.5, cap:'spire', spire:14, rl })));
  // 屋根の波（川沿いの家並みのうしろ）
  for(let i = 0; i < 46; i++){ const z = 260 - i * 3.6, w = 8 + r() * 6, x = (r() * 2 - 1) * (z * .75) - w / 2; S(K.front(x, x + w, z, { c:['#d8c8a6', '#cbb894', '#e0d4ba', '#c8b8a8'][i % 4], fl:3 + Math.floor(r() * 2), bw:2.6, win:{ w:.4 }, roof:r() < .5 ? 'mans' : 'gable', roofC:[ver, '#56616c', '#7a5a46'][i % 3], rh:4, lit:.7, bandC:0 })); if(r() < .1) S(tdFutureTower(v, P(x, 0, z)[0], P(0, 12, z)[1], 9, 34, k => .5 - .1 * k, { c:[C('#e8dcc0', z), C('#c8b48c', z), C('#8a7858', z)], glass:C('#5a4a3a', z), n:5, arch:true, winOn:warm, cap:'dome', capC:C(ver, z), rl })); }
  // ---- 巨大時計塔 ----
  { const z = 180, k = c.k(z), [x, y] = P(-34, 0, z), w = 8.6 * k, h = 42 * k, st = C('#e6d6b2', z - 85), sd = C('#a8926a', z - 85), lt = C('#f8ecd0', z - 105), dk = C('#6a5840', z - 85), cu = C('#74b0a0', z - 85), cuD = C('#3f7468', z - 85), br = C('#dcb052', z - 105);
    S(v.glow(x, y - h, 80, 70, warm, (N * .55).toFixed(2)));
    S(`<path d="M${f(x - w * 1.12)} ${f(y)}L${f(x - w)} ${f(y - h * .8)}V${f(y - h)}H${f(x + w)}V${f(y - h * .8)}L${f(x + w * 1.12)} ${f(y)}Z" fill="${v.grad(st, sd, true)}"/><path d="M${f(x + w * .56)} ${f(y - h)}H${f(x + w)}V${f(y - h * .8)}L${f(x + w * 1.12)} ${f(y)}H${f(x + w * .64)}Z" fill="${dk}" opacity=".22"/>`);
    let t = ''; for(let i = 1; i < 34; i++){ const Y = y - h * i / 34; for(let u = 0; u < 5; u++) if(r() < .5) t += `M${f(x - w * .9 + u * w * .38 + r() * 4)} ${f(Y)}h${f(3 + r() * 5)}`; } S(`<path d="${t}" stroke="${dk}" stroke-width=".7" opacity=".35"/>`);
    [-.94, -.34, .3, .9].forEach(e => S(`<rect x="${f(x + e * w - 1.7)}" y="${f(y - h)}" width="3.4" height="${f(h)}" fill="${lt}" opacity=".85"/>`)); [.3, .52, .74].forEach(e => S(`<rect x="${f(x - w * 1.1)}" y="${f(y - h * e)}" width="${f(w * 2.2)}" height="2.6" fill="${lt}"/><rect x="${f(x - w * 1.08)}" y="${f(y - h * e + 2.6)}" width="${f(w * 2.16)}" height="1.4" fill="#000" opacity=".2"/>`));
    [.36, .58].forEach(e => [-.62, -.02, .6].forEach(u => S(`<path d="M${f(x + u * w - 3)} ${f(y - h * e)}v-13q3 -5 6 0v13Z" fill="${N > .2 ? warm : C('#4a4250', z)}"/>`)));
    // 胴の硝子ごしに見える大歯車
    { const gy = y - h * .83; [[-.42, 0, 9], [.2, -4, 7], [.52, 5, 5]].forEach(([u, b, q], i) => { let d = ''; for(let a = 0; a < 12; a++){ const g = a * Math.PI / 6; d += `M${f(Math.cos(g) * q * .8)} ${f(Math.sin(g) * q * .8)}L${f(Math.cos(g) * q * 1.12)} ${f(Math.sin(g) * q * 1.12)}`; } S(`<g transform="translate(${f(x + u * w)} ${f(gy + b)})"><circle r="${q}" fill="${C('#8a6a34', z - 85)}"/><path d="${d}" stroke="${br}" stroke-width="2"/><circle r="${f(q * .8)}" fill="none" stroke="${br}" stroke-width="1.6"/><path d="M${-q * .8} 0H${q * .8}M0 ${-q * .8}V${q * .8}" stroke="${br}" stroke-width="1.2"/><circle r="1.6" fill="${br}"/></g>`); }); }
    // 文字盤の階
    const R = w * 1.02, cyy = y - h - R * .92; S(`<path d="M${f(x - w * 1.22)} ${f(y - h)}V${f(y - h - R * 1.9)}H${f(x + w * 1.22)}V${f(y - h)}Z" fill="${v.grad(lt, st, true)}"/><rect x="${f(x - w * 1.34)}" y="${f(y - h - 3)}" width="${f(w * 2.68)}" height="5" fill="${lt}"/><rect x="${f(x - w * 1.34)}" y="${f(y - h + 2)}" width="${f(w * 2.68)}" height="1.6" fill="#000" opacity=".22"/><rect x="${f(x - w * 1.34)}" y="${f(y - h - R * 1.98)}" width="${f(w * 2.68)}" height="5" fill="${lt}"/>`);
    S(`<circle cx="${f(x)}" cy="${f(cyy)}" r="${f(R * .9)}" fill="${br}"/><circle cx="${f(x)}" cy="${f(cyy)}" r="${f(R * .8)}" fill="${N > .15 ? '#fff4d2' : '#fbf6e8'}"/><circle cx="${f(x)}" cy="${f(cyy)}" r="${f(R * .56)}" fill="none" stroke="#c8a45a" stroke-width=".8"/>`);
    for(let i = 0; i < 12; i++){ const a = i * Math.PI / 6; S(`<path d="M${f(x + Math.sin(a) * R * .6)} ${f(cyy - Math.cos(a) * R * .6)}L${f(x + Math.sin(a) * R * .75)} ${f(cyy - Math.cos(a) * R * .75)}" stroke="#2a2430" stroke-width="${i % 3 ? 1.2 : 2.2}"/>`); }
    const nw = now || new Date(), m = nw.getMinutes(), hh = (nw.getHours() % 12) + m / 60, hand = (a, q, w2) => `<path d="M${f(x - Math.sin(a) * R * .1)} ${f(cyy + Math.cos(a) * R * .1)}L${f(x + Math.sin(a) * R * q)} ${f(cyy - Math.cos(a) * R * q)}" stroke="#1a1622" stroke-width="${w2}" stroke-linecap="round"/>`; S(hand(hh * Math.PI / 6, .44, 2.8), hand(m * Math.PI / 30, .68, 1.8), `<circle cx="${f(x)}" cy="${f(cyy)}" r="2" fill="#1a1622"/>`);
    // 鐘の階、緑青の屋根、尖塔
    const y2 = y - h - R * 1.98, bh = 9 * k; S(`<rect x="${f(x - w * .92)}" y="${f(y2 - bh)}" width="${f(w * 1.84)}" height="${f(bh)}" fill="${C('#3a3038', z)}"/>`); [-.86, -.29, .28, .84].forEach(e => S(`<rect x="${f(x + e * w - 2.4)}" y="${f(y2 - bh)}" width="4.8" height="${f(bh)}" fill="${lt}"/>`)); [-.57, 0, .56].forEach(e => S(`<path d="M${f(x + e * w - 4)} ${f(y2 - 3)}q1 -9 4 -10q3 1 4 10Z" fill="${br}"/>`)); S(`<rect x="${f(x - w * 1.08)}" y="${f(y2 - bh - 3)}" width="${f(w * 2.16)}" height="4.4" fill="${lt}"/>`);
    const y3 = y2 - bh - 3; S(`<path d="M${f(x - w * 1.02)} ${f(y3)}C${f(x - w * .8)} ${f(y3 - w * .9)} ${f(x - w * .3)} ${f(y3 - w * .8)} ${f(x - w * .2)} ${f(y3 - w * 1.5)}L${f(x)} ${f(y3 - w * 3.1)}L${f(x + w * .2)} ${f(y3 - w * 1.5)}C${f(x + w * .3)} ${f(y3 - w * .8)} ${f(x + w * .8)} ${f(y3 - w * .9)} ${f(x + w * 1.02)} ${f(y3)}Z" fill="${v.grad(cu, cuD, true)}"/><circle cx="${f(x)}" cy="${f(y3 - w * 3.1)}" r="2.2" fill="${br}"/>`); }
  // ---- 川向かいの町家（真正面、62m先） ----
  const Z = 66, gq = 2.6;   // 岸壁の高さ
  const wall = ['#e4d3ac', '#c9ae86', '#dcc8a8', '#b9a48e', '#e8dcc2', '#cfa98a', '#d8ccb8'], rf = [ver, '#56616c', '#7a4e3c', ver, '#5c5664'];
  let x = -47, i = 0; while(x < 58){ const w = 7.2 + ((i * 37) % 5) * .8, metal = i % 5 === 3, st = i % 3 === 1, col = metal ? '#9aa6b0' : wall[i % 7], fl = 4 + (i * 2 + 1) % 3 - (Math.abs(x + w / 2 + 12) < 8 ? 2 : 0);
    S(K.front(x, x + w, Z, { y0:gq, c:col, fl:Math.max(2, fl), gh:4, fh:3.2, bays:metal ? 4 : 3, win:metal ? { band:1 } : { w:.42, h:1.9, arch:i % 4 === 0, shut:i % 4 === 2 ? '#5a7a72' : 0, box:1 }, gc:metal ? '#7a92a4' : 0, roof:metal ? 'flat' : (st ? 'gable' : (i % 2 ? 'mans' : 'gable')), step:st, roofC:rf[i % 5], rh:st ? 5.4 : 4.4, shop:1, awn:i % 2 ? ['#7a3a4a', '#4a6a72', '#c8964a'] : 0, trim:metal ? '#d8b05a' : '#f4e8cc', bandC:metal ? '#d8b05a' : 0, every:metal ? 1 : 0, pil:metal || i % 4 === 0, tex:metal ? 0 : 'stone', lit:.72, chim:!metal && !st, balc:i % 4 === 2 ? 2 : 0, dep:10 }));
    // 工房の吊り看板（時計・歯車・はさみ・鍵）
    { const p = P(x + w * .5, gq + 4.6, Z - 1.6), k = c.k(Z), q = .85 * k, kind = i % 4; let g = `<path d="M${f(p[0] - q * 1.2)} ${f(p[1] - q * 1.3)}h${f(q * 2.4)}M${f(p[0])} ${f(p[1] - q * 1.3)}v${f(q * .4)}" stroke="${C('#2a2632', Z)}" stroke-width="1.3"/>`; if(kind === 0) g += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(q)}" fill="${brass(Z)}"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(q * .76)}" fill="${N > .2 ? '#fff0c8' : '#f8f2e2'}"/><path d="M${f(p[0])} ${f(p[1])}v${f(-q * .6)}M${f(p[0])} ${f(p[1])}l${f(q * .4)} ${f(q * .2)}" stroke="#2a2632" stroke-width="1.2"/>`; else if(kind === 1){ let d = ''; for(let a = 0; a < 8; a++){ const e = a * Math.PI / 4; d += `M${f(p[0] + Math.cos(e) * q * .6)} ${f(p[1] + Math.sin(e) * q * .6)}L${f(p[0] + Math.cos(e) * q)} ${f(p[1] + Math.sin(e) * q)}`; } g += `<path d="${d}" stroke="${brass(Z)}" stroke-width="2"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(q * .62)}" fill="none" stroke="${brass(Z)}" stroke-width="2"/>`; } else if(kind === 2) g += `<circle cx="${f(p[0] - q * .5)}" cy="${f(p[1])}" r="${f(q * .36)}" fill="none" stroke="${brass(Z)}" stroke-width="1.8"/><path d="M${f(p[0] - q * .1)} ${f(p[1])}h${f(q)}M${f(p[0] + q * .5)} ${f(p[1])}v${f(q * .4)}M${f(p[0] + q * .85)} ${f(p[1])}v${f(q * .4)}" stroke="${brass(Z)}" stroke-width="1.8"/>`; else g += `<rect x="${f(p[0] - q)}" y="${f(p[1] - q * .6)}" width="${f(q * 2)}" height="${f(q * 1.2)}" rx="2" fill="${C('#6a2f3a', Z)}" stroke="${brass(Z)}"/>`; S(g); }
    x += w + (i % 6 === 5 ? 1.2 : 0); i++; }
  // 岸壁と歩道、街灯、人
  S(c.flat(-60, 70, gq, 58, Z, C('#c8b694', 60)), c.face(-60, 70, 0, gq, 58, v.grad(C('#b8a684', 60), C('#6a6458', 60)))); { let t = ''; for(let j = 0; j < 4; j++) for(let a = -52; a < 62; a += 2.4){ const p = P(a + (j % 2) * 1.2, .3 + j * .62, 57.9); t += `M${f(p[0])} ${f(p[1])}v-4h${f(2.4 * c.k(58))}`; } S(`<path d="${t}" stroke="${C('#5a5246', 58)}" stroke-width=".8" fill="none" opacity=".45"/>`, c.face(-60, 70, gq - .1, gq + .3, 57.8, C('#e8dcc0', 58))); }
  [[-30, '#6a4a5a'], [-28.8, '#d8b070'], [-20, '#3a5a5a'], [-9, '#a8503a'], [-3, '#4a4a6a'], [-1.8, '#e8dcc4'], [9, '#5a6a4a'], [16, '#c8884a'], [25, '#3a4a6a'], [33, '#b8a088'], [41, '#7a3a4a']].forEach(([a, q], j) => S(c.man(a, gq, 60.5, C(q, 60), C('#2c2a34', 60), C('#e4bc9c', 60), C(['#2a201c', '#6a4a30', '#c8b8a0'][j % 3], 60))));
  { const e = c.eye; [-39, -24, -12, 1, 14, 28, 40].forEach(a => { const g = tdCam(vx, vy, 430, e - gq), k2 = tdKit(v, g, C, { rl, r }); S(k2.lamp(a, 59, 4.2, { c:'#2c3a3a', on:warm })); }); }
  // 川面：家並みがゆらいで映る
  const wy = P(0, 0, 58)[1]; S(`<rect x="-10" y="${f(wy)}" width="${W + 20}" height="${H}" fill="${v.grad(C(tdMix('#8a9a94', ph.bottom, .3), 60), C(tdMix('#4a6a78', ph.top, .3), 30))}"/>`);
  for(let j = 0; j < 150; j++){ const e = Math.pow(r(), 1.4), Y = wy + 2 + e * (H - wy), X = r() * W, w = (5 + r() * 24) * (.5 + e); const col = e < .55 ? wall[Math.floor(r() * 7)] : (r() < .5 ? '#d8ecf0' : '#2f5464'); S(`<path d="M${f(X)} ${f(Y)}q${f(w / 2)} ${f(1 + e)} ${f(w)} 0" stroke="${N > .2 && rl() < .3 ? warm : C(col, 45)}" stroke-width="${f(.8 + e * 1.6)}" fill="none" opacity="${f(.3 + .25 * r())}"/>`); }
  // 川船：荷を積んだ木の船、小さな蒸気の外輪
  const boat = (X, z, s, col) => { const k = c.k(z) * s, [px, y] = P(X, 0, z), a = u => f(px + u * k), b = u => f(y - u * k); S(`<path d="M${a(-7)} ${b(-.3)}Q${a(0)} ${b(-1.1)} ${a(7)} ${b(-.3)}Z" fill="#14202c" opacity=".3"/><path d="M${a(-7.2)} ${b(1.5)}Q${a(-6)} ${b(0)} ${a(-5)} ${b(-.1)}H${a(5)}Q${a(7)} ${b(0)} ${a(7.6)} ${b(2)}Q${a(3)} ${b(1.1)} ${a(-7.2)} ${b(1.5)}Z" fill="${v.grad(C(tdMix(col, '#ffffff', .2), z), C(tdMix(col, '#1a1420', .4), z))}"/><path d="M${a(-7.1)} ${b(1.45)}Q${a(3)} ${b(1.05)} ${a(7.5)} ${b(1.95)}" stroke="${brass(z)}" stroke-width="1.6" fill="none"/><rect x="${a(-5.6)}" y="${b(3.4)}" width="${f(3.6 * k)}" height="${f(2.1 * k)}" fill="${C('#e0d0ac', z)}"/><rect x="${a(-5.9)}" y="${b(3.7)}" width="${f(4.2 * k)}" height="${f(.35 * k)}" fill="${C('#4a6a62', z)}"/>${[-5.2, -4, -2.9].map(u => `<rect x="${a(u)}" y="${b(3)}" width="${f(.7 * k)}" height="${f(.8 * k)}" fill="${N > .15 ? warm : C('#4a5a68', z)}"/>`).join('')}`); [[-1.2, 1.3, '#a87c50'], [.2, 1.5, '#8a6440'], [1.8, 1.1, '#b89060'], [3.1, 1.2, '#7a5a40'], [.5, 1.1, '#c8a070', 1.5]].forEach(([u, h, q, o]) => S(`<rect x="${a(u)}" y="${b(1.3 + (o || 0) + h)}" width="${f(1.3 * k)}" height="${f(h * k)}" fill="${C(q, z)}"/><path d="M${a(u)} ${b(1.3 + (o || 0) + h * .5)}h${f(1.3 * k)}" stroke="${C('#3a2a20', z)}" stroke-width=".8"/>`)); };
  boat(-20, 46, 1, '#7a4a34');
  // 石の橋（右手前から向こう岸へ）
  { const s = 1, X = 15, zs = [9, 23, 34.5, 46, 58], yt = 4.6; S(c.flat(X, X + 7, yt, 8, 62, C('#cdbd9a', 30)));
    S(c.wall(X, -1, yt, 7, 59, v.grad(C('#c8b48c', 60), C('#d8c8a4', 14), true)));
    for(let j = 3; j >= 0; j--){ const a = zs[j] + 1.5, b = zs[j + 1] - 1.5; S(c.win(s, X, -.6, 3.6, a, b, 4, { jamb:C('#8a7858', a), sill:C('#3a5464', a), glass:C(tdMix('#5a7a86', ph.bottom, .2), 50), arch:2.4 })); let t = ''; for(let u = 0; u <= 12; u++){ const g = Math.PI * u / 12, zc = (a + b) / 2, q = (b - a) / 2, p = P(X, 1.2 + Math.sin(g) * 2.45, zc + Math.cos(g) * q), e = P(X, 1.2 + Math.sin(g) * 3.1, zc + Math.cos(g) * q * 1.16); t += `M${f(p[0])} ${f(p[1])}L${f(e[0])} ${f(e[1])}`; } S(`<path d="${t}" stroke="${C('#7a6a4c', a)}" stroke-width="1.1" opacity=".7"/>`); }
    S(c.rel(1, X, .3, yt - .35, yt, 7, 59, ['#f0e4c8', '#e0d0ac', '#f8f0dc', '#8a7858'].map(q => C(q, 24))), c.wall(X, yt, yt + .95, 7, 59, C('#d8c8a4', 24)), c.rel(1, X, .15, yt + .95, yt + 1.2, 7, 59, ['#f0e4c8', '#f0e4c8', '#f8f0dc', '#8a7858'].map(q => C(q, 24)))); let t = ''; for(let z = 8; z < 58; z += .85){ const a = P(X, yt + .15, z), b = P(X, yt + .85, z); t += `M${f(a[0])} ${f(a[1])}V${f(b[1])}`; } S(`<path d="${t}" stroke="${C('#7a6a4c', 24)}" stroke-width="1.6" opacity=".5"/>`);
    zs.slice(1).forEach(z => { S(c.rel(1, X, .5, yt, yt + 2, z - .5, z + .5, ['#e8dcc0', '#d8c8a4', '#f8f0dc', '#8a7858'].map(q => C(q, z)))); const p = P(X - .2, yt + 2, z), k = c.k(z); S(`<path d="M${f(p[0])} ${f(p[1])}v${f(-1.6 * k)}" stroke="${C('#2c3a3a', z)}" stroke-width="${f(.12 * k)}"/><circle cx="${f(p[0])}" cy="${f(p[1] - 1.9 * k)}" r="${f(.36 * k)}" fill="${N > .2 ? '#fff0c8' : C('#f4ecd8', z)}"/>` + (N > .2 ? v.glow(p[0], p[1] - 1.9 * k, 2.6 * k, 2.6 * k, warm, .6) : '')); });
    [[16.6, 52, '#6a4a5a'], [17.4, 47, '#c8964a'], [17, 38, '#3a5a5a'], [18, 29, '#a8503a'], [18.8, 28, '#e0d0b0']].forEach(([a, z, q]) => { const [px, y] = P(a, yt + 1, z), k = c.k(z); S(`<path d="M${f(px - .24 * k)} ${f(y)}Q${f(px - .26 * k)} ${f(y - .5 * k)} ${f(px)} ${f(y - .52 * k)}Q${f(px + .26 * k)} ${f(y - .5 * k)} ${f(px + .24 * k)} ${f(y)}Z" fill="${C(q, z)}"/><circle cx="${f(px)}" cy="${f(y - .68 * k)}" r="${f(.14 * k)}" fill="${C('#e4bc9c', z)}"/><path d="M${f(px - .15 * k)} ${f(y - .68 * k)}q${f(.15 * k)} ${f(-.3 * k)} ${f(.3 * k)} 0Z" fill="${C('#2a201c', z)}"/>`); }); }
  boat(-3, 27, .8, '#3f5f5a');
  S(v.birds(H * .2, 6, 3.6, .55));
  return v.done();
};

/* ラリアフルス：首都リフラン。谷の月脈樹と、森に溶けこんだ草屋根の家々 */
TD_VIEWS.larliafrus = (W, H, L, ph, wx, now) => {
  const v = tdLS(W, H, L, ph, 'larliafrus'), { r, N, out } = v;
  const hz = H * .5, F = 560, CAM = 140, cx = W / 2;
  const air = Z => Math.exp(-Z / 2200);
  // 夜は月明かりの青紫に寄せる
  const nightTint = c => tdMix(c, '#5d66a8', N * .5);
  const col = (c, Z, k) => tdMix(v.hz, nightTint(v.night(k > 0 ? tdMix(c, '#ffffff', k) : tdMix(c, '#000000', -k || 0))), .1 + .9 * air(Z));
  const sunSide = (ph.h || 12) < 12 ? -1 : 1, dayK = Math.max(0, L - .25) / .75;
  const nw = now || new Date(), mp = tdMoonPhase(nw), tr = (12 + mp * 24) % 24, ft = ((nw.getHours() - tr + 36) % 24) - 12;
  const moonK = Math.abs(ft) < 6.2 ? (1 - Math.cos(mp * 2 * Math.PI)) / 2 : 0;
  const treeGlow = N * (.35 + .65 * moonK);
  const gyAt = Z => hz + F * CAM / Z;      // 谷底（標高0）が見える高さ

  out.push(v.cloud(W * .08, H * .1, 24, .55));   // 雲は月脈樹に重ならない左端に
  // いちばん奥の山並み（ほとんど空の色）
  out.push(v.ridge(hz - 10, 40, 8, '#7d8fb0', .06));
  out.push(v.ridge(hz - 2, 26, 10, '#6c80a2', .1));
  out.push(v.mist(hz - 14, 40, .8));
  // 谷底（奥ほど明るい）
  out.push(`<rect x="-20" y="${hz}" width="${W + 40}" height="${H - hz + 20}" fill="${v.grad(col('#4f6a66', 4000, 0), col('#2c4236', 400, 0))}"/>`);

  // 森の尾根：尾根線にそって、針葉樹の尖りと広葉樹の丸みが並ぶ。1本の path で描く
  const TX = 260, TZ = 2250;
  const tbx = cx + F * TX / TZ;
  const ridge = (Z, hBase, amp, seed, low) => {
    const rr2 = tdRand('ridge' + seed), k = F / Z, gy = gyAt(Z);
    const yR = x => gy - k * (hBase + amp * (.55 * Math.sin(x / W * 5.2 + seed) + .3 * Math.sin(x / W * 11.7 + seed * 2.1) + .15 * Math.sin(x / W * 23 + seed)))
      + (low ? Math.pow(Math.max(0, 1 - Math.abs(x - tbx) / (W * .36)), .7) * (k * (hBase + amp) + 22 * k + 18) : 0);  // 月脈樹の前は深く下げて、根元の谷を見通す
    const th = 22 * k;
    let d = `M-20 ${H + 30} L-20 ${yR(-20).toFixed(1)}`, x = -20;
    while(x < W + 20){
      const w = th * (.35 + rr2() * .3), y0 = yR(x);
      if(rr2() < .62){ const tip = y0 - th * (.9 + rr2() * .5); d += ` L${(x + w * .15).toFixed(1)} ${(y0 - th * .2).toFixed(1)} L${(x + w * .5).toFixed(1)} ${tip.toFixed(1)} L${(x + w * .85).toFixed(1)} ${(y0 - th * .2).toFixed(1)}`; }
      else d += ` Q${(x + w * .5).toFixed(1)} ${(y0 - th * 1.1).toFixed(1)} ${(x + w).toFixed(1)} ${(yR(x + w) - th * .2).toFixed(1)}`;
      x += w;
    }
    d += ` L${W + 20} ${H + 30}Z`;
    const top = col('#2e4a3a', Z, -.1), bot = col('#4c6a5e', Z * 1.8, .05);
    const id = 'lr' + seed;
    return `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${(gy - k * (hBase + amp)).toFixed(1)}" x2="0" y2="${(gy + 20).toFixed(1)}"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient></defs>
      <path d="${d}" fill="url(#${id})"/>` + v.mist(gy - 6, 18 + 14 * air(Z), .22 + .18 * air(Z));
  };
  // 奥の尾根（月脈樹の後ろ）
  out.push(ridge(4200, 120, 90, 1.1));
  out.push(ridge(3200, 90, 80, 2.3));
  // 谷のリフラン：月脈樹の根元に広がる街の灯り（夜は控えめな暖色）と、森のヒカリタケの青
  const city = [];
  const tby = gyAt(TZ);
  for(let i = 0; i < 260; i++){
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * W * .26;
    const x = tbx + Math.cos(a) * d, y = tby + 4 + Math.abs(Math.sin(a)) * d * .16 + (r() - .3) * 4;
    if(y < hz) continue;
    if(N > .25) city.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(.5 + r() * .7).toFixed(2)}" fill="${r() < .8 ? '#ffd59a' : '#9fdcff'}" opacity="${(N * (.45 + r() * .5)).toFixed(2)}"/>`);
    else if(r() < .5) city.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(1.2 + r() * 1.5).toFixed(1)}" height="1" fill="${col('#8a6a48', TZ, 0)}" opacity=".7"/>`);
  }
  out.push(v.glow(tbx, tby + 6, W * .3, 14, '#ffd59a', (N * .35).toFixed(2)));
  out.push(city.join(''));
  // 月脈樹
  // 月脈樹：記事と参考画像にそって描いた絵（assets/images/room/moon-vein-*.webp、作り方は moon-vein-tree-gen.py）。
  //   幹・枝（白銀色、月脈が通る）と、色のない透き通る葉を別々の画像にしてある。
  //   葉は透き通った繊維なので、昼はそのときの空の色を、夜は月の色を強く映す → ここで空・月の色に染める。
  //   画像（1200×733）の中の根元は (600, 667)、樹冠の幅は約1090px。窓の幅の6割ほどに置く
  {
    const sc = W * .62 / 1090, iw = 1200 * sc, ih = 733 * sc, ix = tbx - 600 * sc, iy = tby + 4 - 667 * sc;
    const sA = .55 + .45 * Math.exp(-TZ / 3000), nk2 = .3 + .7 * L, hz3 = tdHex(v.hz), nv = tdHex('#1a2040');
    const off = i => ((sA * (1 - nk2) * nv[i] + (1 - sA) * hz3[i]) / 255).toFixed(3), m = (sA * nk2).toFixed(3);
    // 葉に映る色：昼は空、夜は月（月が出ていなければ暗い夜空）
    const skyC = tdMix(tdMix(ph.top, ph.bottom, .5), '#ffffff', .42);
    const moonC = tdMix('#2a3060', '#eef0fa', .25 + .75 * moonK);
    const leafC = tdHex(tdMix(skyC, moonC, Math.min(1, N * 1.3)));
    const tintM = c => `${(c[0] / 255).toFixed(3)} 0 0 0 0 0 ${(c[1] / 255).toFixed(3)} 0 0 0 0 0 ${(c[2] / 255).toFixed(3)} 0 0 0 0 0 1.25 0`;   // 透明度を少し上げて、昼でも姿が見えるように
    out.push(`<defs>
      <filter id="mvt-air" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${m} 0 0 0 ${off(0)} 0 ${m} 0 0 ${off(1)} 0 0 ${m} 0 ${off(2)} 0 0 0 1 0"/></filter>
      <filter id="mvt-tint" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${tintM(leafC)}"/></filter>
      <radialGradient id="mvt-halo2"><stop offset="0" stop-color="#eef0fa" stop-opacity=".55"/><stop offset=".5" stop-color="#d6ddf5" stop-opacity=".18"/><stop offset="1" stop-color="#d6ddf5" stop-opacity="0"/></radialGradient></defs>`);
    const glowK = N * (.2 + .8 * moonK);
    out.push(`<ellipse cx="${tbx.toFixed(1)}" cy="${(iy + ih * .32).toFixed(1)}" rx="${(iw * .65).toFixed(1)}" ry="${(ih * .5).toFixed(1)}" fill="url(#mvt-halo2)" opacity="${(glowK * .9).toFixed(2)}"/>`);
    const img = (n, attrs) => `<image href="assets/images/room/${n}.webp" x="${ix.toFixed(1)}" y="${iy.toFixed(1)}" width="${iw.toFixed(1)}" height="${ih.toFixed(1)}" ${attrs}/>`;
    out.push(img('moon-vein-wood-day', 'filter="url(#mvt-air)"'));
    if(N > .05) out.push(img('moon-vein-wood-night', `opacity="${Math.min(1, N * (.4 + .6 * moonK) * 1.1).toFixed(2)}"`));
    if(glowK > .02) out.push(img('moon-vein-leaf-glow', `filter="url(#mvt-tint)" opacity="${Math.min(1, glowK * 1.2).toFixed(2)}"`));
    out.push(img('moon-vein-leaf', 'filter="url(#mvt-tint)"'));
  }
  // 根元の霧
  out.push(v.mist(tby - 4, 26, .35));
  // 手前へ重なる森の尾根
  out.push(ridge(1500, 70, 60, 3.7, true));
  out.push(ridge(900, 55, 50, 5.2, true));
  out.push(ridge(520, 40, 38, 6.9, true));
  // ---- 手前の斜面：森と半分ずつ溶けあったリフランの住まい（実寸。目の高さ28m） ----
  const S = (...a) => out.push(...a), f = n => n.toFixed(1), rl = tdRand('lf6-l'), c = tdCam(W * .52, H * .5, 430, 23), { P } = c, spore = '#a8ecff', warm = '#ffd59a';
  const C = (q, z) => tdMix(tdMix(tdMix('#0c1430', q, .34 + .66 * L), '#5d66a8', N * .18), v.hz, Math.min(.72, 1 - Math.exp(-Math.max(0, z - 25) / 260)));
  const K = tdKit(v, c, C, { rl, r, ink:'#2a2a26', warm:['#ffcf8a', '#ffdca4', '#f4b870'] }), gr = ['#4f7f4a', '#6a9a54', '#3f6a44', '#85ae5e'];
  const nk = .26 + .74 * L, navy = tdHex('#0a1022'), plant = (z, k) => { const id = 'lf6-' + Math.round(z); const a = Math.min(.5, 1 - Math.exp(-Math.max(0, z - 25) / 260)), h = tdHex(v.hz), m = nk * (1 - a) * (k || 1), o = q => (((1 - nk) * navy[q] * (1 - a) + a * h[q]) / 255).toFixed(3); S(`<defs><filter id="${id}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${m} 0 0 0 ${o(0)} 0 ${m} 0 0 ${o(1)} 0 0 ${m} 0 ${o(2)} 0 0 0 1 0"/></filter></defs>`); return `filter="url(#${id})"`; };
  const pl = (n, x, y, z, h, fl) => S(tdPlant(n, P(x, y, z)[0], P(x, y, z)[1] + 2, h * c.k(z), fl));
  // 地面：苔と草の段々
  const hill = (pts, z, q) => { const p = pts.map(([x, y]) => P(x, y, z)); S(`<path d="${v.smooth(p)}L${W + 30} ${H + 20}L-30 ${H + 20}Z" fill="${v.grad(C(tdMix(q, '#ffffff', .1), z), C(tdMix(q, '#1a2a20', .35), z * .6))}"/>`); for(let i = 0; i < 60; i++){ const u = r() * (p.length - 1), a = p[Math.floor(u)], b2 = p[Math.floor(u) + 1], e = u % 1, x = a[0] + (b2[0] - a[0]) * e, y = a[1] + (b2[1] - a[1]) * e, s = (.5 + r() * .9) * c.k(z); S(`<path d="M${f(x - s * .5)} ${f(y + 2)}Q${f(x - s * .4)} ${f(y - s * .5)} ${f(x - s * .7)} ${f(y - s)}M${f(x)} ${f(y + 2)}V${f(y - s * 1.1)}M${f(x + s * .4)} ${f(y + 2)}Q${f(x + s * .4)} ${f(y - s * .4)} ${f(x + s * .8)} ${f(y - s * .8)}" stroke="${C(gr[i % 4], z)}" stroke-width="1" fill="none"/>`); } };
  const shroom = (x, y, z, n, s0) => { const k = c.k(z), [px, py] = P(x, y, z); if(N > .1) S(v.glow(px, py - .3 * k * s0, 2.6 * k * s0, 2 * k * s0, spore, (N * .7).toFixed(2))); for(let i = 0; i < n; i++){ const s = (.28 + rl() * .3) * k * s0, a = px + (i - (n - 1) / 2) * .42 * k * s0, h = s * (1.4 + rl()); S(`<path d="M${f(a)} ${f(py)}q${f(s * .2)} ${f(-h * .5)} 0 ${f(-h)}" stroke="${N > .2 ? '#d4f4ff' : C('#f0ead8', z)}" stroke-width="${f(Math.max(.7, s * .3))}" fill="none"/><path d="M${f(a - s)} ${f(py - h)}Q${f(a - s * .8)} ${f(py - h - s * 1.3)} ${f(a)} ${f(py - h - s * 1.3)}Q${f(a + s * .8)} ${f(py - h - s * 1.3)} ${f(a + s)} ${f(py - h)}Q${f(a)} ${f(py - h + s * .4)} ${f(a - s)} ${f(py - h)}Z" fill="${N > .2 ? '#b8f0ff' : C('#cfe8ec', z)}"/>`); } };
  // 住まい：丸太の壁に、草と花の生えた厚い屋根。棟は奥へのびる
  const lodge = (X0, w, z, dep, y0, fl, o) => { o = o || {}; const X1 = X0 + w, m = X0 + w / 2, h = 3.1 * fl, Y = y0 + h, rh = w * .5, e = .9, q = o.c || '#a87c50', k = c.k(z), za = z - .8, zb = z + dep;
    [X0 + .3, m, X1 - .3].forEach(x => { const a = P(x, y0 - 5, z), b = P(x, y0, z); S(`<path d="M${f(a[0])} ${f(a[1])}V${f(b[1])}" stroke="${C('#5a4230', z)}" stroke-width="${f(.4 * k)}"/>`); });
    if(X0 > 0) S(c.wall(X0, y0, Y, z, zb, C(tdMix(q, '#241c18', .45), z))); if(X1 < 0) S(c.wall(X1, y0, Y, z, zb, C(tdMix(q, '#241c18', .45), z)));
    const slope = (xe, sg) => { const A = P(xe, Y - .4, za), B = P(m, Y + rh, za), D = P(m, Y + rh, zb), E = P(xe, Y - .4, zb), cr = (B[0] - A[0]) * (E[1] - A[1]) - (B[1] - A[1]) * (E[0] - A[0]); if(cr * sg < 0) return; S(c.S([A, B, D, E], v.grad(C(sg < 0 ? '#7aa45a' : '#5f8a4c', z), C('#4a7444', z)))); for(let i = 0; i < 46; i++){ const u = r(), t = r(), x = A[0] + (B[0] - A[0]) * u + (E[0] - A[0]) * t * (1 - u) + (D[0] - B[0]) * t * u, y = A[1] + (B[1] - A[1]) * u + (E[1] - A[1]) * t * (1 - u) + (D[1] - B[1]) * t * u, s = (.3 + r() * .5) * k * (1 - t * .5); S(i % 7 === 0 ? `<circle cx="${f(x)}" cy="${f(y)}" r="${f(Math.max(.8, s * .4))}" fill="${C(['#f4e8a0', '#ffffff', '#e8a0b8'][i % 3], z)}"/>` : `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(s)}" ry="${f(s * .6)}" fill="${C(gr[i % 4], z)}" opacity=".8"/>`); } };
    slope(X0 - e, -1); slope(X1 + e, 1);
    // 正面：丸太の横の積み目、三角の破風
    const L1 = P(X0, y0, z), R1 = P(X1, Y, z), T = P(m, Y + rh - .4, z); S(`<path d="M${f(L1[0])} ${f(L1[1])}V${f(R1[1])}L${f(T[0])} ${f(T[1])}L${f(R1[0])} ${f(R1[1])}V${f(L1[1])}Z" fill="${v.grad(C(tdMix(q, '#ffffff', .2), z), C(tdMix(q, '#2a1e18', .18), z))}"/>`); let t = ''; for(let y = y0 + .5; y < Y + rh - 1; y += .55){ const over = Math.max(0, y - Y) / rh * w / 2, a = P(X0 + over, y, z), b = P(X1 - over, y, z); t += `M${f(a[0])} ${f(a[1])}H${f(b[0])}`; } S(`<path d="${t}" stroke="${C('#5a3e2a', z)}" stroke-width="${f(Math.max(.5, .07 * k))}" opacity=".5"/>`);
    // 丸い破風窓、扉、窓
    const G = p => N > .12 && rl() < p ? ['#ffd59a', '#ffe0b0'][Math.floor(rl() * 2)] : C('#4a5a58', z), T2 = P(m, Y + rh * .32, z), R0 = .85 * k; S(`<circle cx="${f(T2[0])}" cy="${f(T2[1])}" r="${f(R0 * 1.2)}" fill="${C('#e0c090', z)}"/><circle cx="${f(T2[0])}" cy="${f(T2[1])}" r="${f(R0)}" fill="${G(.95)}"/><path d="M${f(T2[0] - R0)} ${f(T2[1])}h${f(R0 * 2)}M${f(T2[0])} ${f(T2[1] - R0)}v${f(R0 * 2)}" stroke="${C('#8a6440', z)}" stroke-width="${f(Math.max(.7, .1 * k))}"/>`);
    for(let j = 0; j < fl; j++){ const yy = y0 + 3.1 * j; if(!j) S(K.fwin(m - .7, yy, 1.4, 2.3, z, { c:q, arch:1, glass:C('#6a4a32', z), trim:'#e0c090', noref:1 })); [X0 + w * .12, X1 - w * .12 - 1.5].forEach(x => S(K.fwin(x, yy + 1, 1.5, 1.4, z, { c:q, glass:G(.8), trim:'#e0c090' }))); }
    // 軒の草の縁
    [[X0 - e, -1], [X1 + e, 1]].forEach(([xe]) => { const A = P(xe, Y - .5, za), B = P(m, Y + rh + .1, za), n = 13; S(`<path d="M${f(A[0])} ${f(A[1])}L${f(B[0])} ${f(B[1])}" stroke="${C('#6a4a30', z)}" stroke-width="${f(.42 * k)}" stroke-linecap="round"/>`); for(let i = 0; i <= n; i++){ const x = A[0] + (B[0] - A[0]) * i / n, y = A[1] + (B[1] - A[1]) * i / n, s = (.42 + r() * .34) * k; S(`<ellipse cx="${f(x)}" cy="${f(y - .28 * k)}" rx="${f(s)}" ry="${f(s * .66)}" fill="${C(gr[(i + 1) % 4], z)}"/>`); } });
    // 縁側と手すり
    S(c.box(X0 - .8, X1 + .8, y0 - .3, y0, z - 2.4, z, ['#8a6440', '#6a4a30', '#c09a68', '#3a2a20'].map(a => C(a, z)))); let g = ''; const zz = z - 2.3; for(let x = X0 - .6; x <= X1 + .7; x += 1){ if(Math.abs(x - m) < 1.1) continue; const a = P(x, y0, zz), b = P(x, y0 + .9, zz); g += `M${f(a[0])} ${f(a[1])}V${f(b[1])}`; } const a = P(X0 - .7, y0 + .9, zz), b = P(m - 1.1, 0, zz), d = P(m + 1.1, 0, zz), n = P(X1 + .7, 0, zz); S(`<path d="${g}M${f(a[0])} ${f(a[1])}H${f(b[0])}M${f(d[0])} ${f(a[1])}H${f(n[0])}" stroke="${C('#a87c50', z)}" stroke-width="${f(Math.max(.7, .13 * k))}" fill="none"/>`); shroom(X0 - .2, y0 + .9, zz, 3, .8); if(o.chim){ const p = P(m + w * .2, Y + rh * .7, z + dep * .5), kk = c.k(z + dep * .5); S(`<rect x="${f(p[0] - .5 * kk)}" y="${f(p[1] - 2 * kk)}" width="${f(kk)}" height="${f(2.4 * kk)}" fill="${C('#8a8478', z)}"/>`); } };
  // 板の小道（杭の上）。足もとをヒカリタケが照らす
  const trail = (pts, w) => { for(let i = 0; i < pts.length - 1; i++){ const [x0, y0, z0] = pts[i], [x1, y1, z1] = pts[i + 1], n = Math.max(4, Math.round(Math.hypot(x1 - x0, z1 - z0) / 1)); for(let u = 0; u < n; u++){ const e = u / n, z = z0 + (z1 - z0) * e, x = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * e, hz2 = Math.abs(x1 - x0) > Math.abs(z1 - z0), k = c.k(z), p = P(x, y, z); if(u % 4 === 0) S(`<path d="M${f(p[0])} ${f(p[1])}v${f(3 * k)}" stroke="${C('#5a4230', z)}" stroke-width="${f(.25 * k)}"/>`); S(hz2 ? c.flat(x, x + (x1 - x0) / n * .86, y, z - w / 2, z + w / 2, C(u % 2 ? '#c8a272' : '#b48e60', z)) : c.flat(x - w / 2, x + w / 2, y, z, z + (z1 - z0) / n * .86, C(u % 2 ? '#c8a272' : '#b48e60', z))); if(u % 6 === 3) shroom(x + w * .6, y, z, 2, .7); } } };
  const man = (x, y, z, a, h) => { const g = tdCam(c.vx, c.vy, 430, 23 - y); S(g.man(x, 0, z, C(a, z), C('#4a3e30', z), C('#e0b490', z), C(h || '#3a2a1c', z))); };
  // 奥の斜面
  hill([[-80, 1], [-50, 5], [-24, 1], [0, -6], [24, -3], [52, 5], [90, 3]], 100, '#5f8a54');
  let fl = plant(100); [[-60, 4, 17], [-38, 3, 14], [44, 3, 16], [62, 4, 18], [22, -4, 11], [-16, -3, 12]].forEach(([x, y, h], i) => pl(['conifer1', 'broad2', 'conifer3', 'broad1'][i % 4], x, y, 100, h, fl));
  lodge(-52, 10, 98, 9, 3.6, 1); lodge(30, 10, 96, 9, 1, 2, { c:'#b89468' }); lodge(-29, 9, 92, 8, -1, 1, { c:'#b89468' }); lodge(6, 9, 90, 8, -7, 1);
  hill([[-60, 5], [-38, 6], [-18, -2], [-2, -8], [14, -7], [30, 1], [60, 6]], 72, '#6a9458');
  trail([[-24, 0, 74], [-6, -6.4, 72], [12, -5.4, 72], [26, .6, 74]], 2); man(-10, -4.8, 72, '#4f7a4a'); man(4, -5.6, 72, '#d8c49a', '#8a6a44'); man(6, -5.6, 72, '#a8603c');
  fl = plant(68); [[-46, 5, 16], [44, 3, 15], [19, -5, 9]].forEach(([x, y, h], i) => pl(['broad3', 'conifer2', 'broad2'][i], x, y, 68, h, fl));
  lodge(-40, 11, 66, 10, 4.4, 2, { chim:1 }); lodge(24, 10.5, 62, 9, 1.4, 1, { c:'#b48a5c' });
  // 手前：薬草の段々畑と大きな家
  hill([[-40, 9], [-24, 7], [-12, 1], [2, -3], [14, 1], [24, 7], [40, 10]], 44, '#719c5c');
  for(let i = 0; i < 4; i++) for(let u = 0; u < 13; u++){ const z = 43 - i * 2, p = P(-10 + u * 1.25 + i * .3, -.6 - i * 1.4 - Math.sin(u * .26) * 1.6, z), s = .5 * c.k(z); S(`<path d="M${f(p[0] - s)} ${f(p[1])}Q${f(p[0] - s)} ${f(p[1] - s)} ${f(p[0] - s * 1.3)} ${f(p[1] - s * 1.4)}M${f(p[0])} ${f(p[1])}v${f(-s * 1.7)}M${f(p[0] + s)} ${f(p[1])}Q${f(p[0] + s)} ${f(p[1] - s)} ${f(p[0] + s * 1.3)} ${f(p[1] - s * 1.4)}" stroke="${C(['#8fc06a', '#5f9a5a', '#a8c86a', '#74a878'][i], z)}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`); if((u + i) % 3 === 0) S(`<circle cx="${f(p[0])}" cy="${f(p[1] - s * 1.8)}" r="1.8" fill="${C(['#c8a0e0', '#f4f0d0', '#f0c060'][u % 3], z)}"/>`); }
  man(-6, .6, 40.5, '#5a8a5a'); man(5, -.8, 40, '#c8703f', '#d8c8a8');
  lodge(-30, 11, 42, 10, 6.6, 2, { c:'#b08456', chim:1 });
  trail([[13, 5.6, 46], [16, 7, 40], [18, 8, 35]], 2); lodge(16, 11, 36, 10, 7, 1, { c:'#a87c50' });
  if(N > .25) for(let i = 0; i < 46; i++) S(`<circle cx="${f(r() * W)}" cy="${f(H * (.62 + r() * .36))}" r="${f(.6 + r() * .9)}" fill="${spore}" opacity="${f(N * (.35 + r() * .5))}"${i % 3 ? '' : ' class="rm-twinkle"'}/>`);
  // 窓のすぐ外の枝（左右の端だけ。景色はふさがない）
  fl = plant(20); S(`<g transform="translate(${(-W * .15).toFixed(0)} 0)">${tdPlant('broad3', 0, H * 1.0, H * 1.02, fl)}</g>`, tdPlant('broad1', W * 1.13, H * 1.02, H * 1.04, fl));
  out.push(v.birds(H * .3, 4, 3.5, .5));
  return v.done();
};
const TD_OWN_SKY = {};   // 自分で空（月）を描く景色（今はなし。月は tdWindow が暦どおりに描く）

/* --------------------------------------------------------------------------
   8.5 部屋の描き込み（第2版）
      ROOM_STYLE に v2:true を付けた国だけ、ここの描き方を使う。
      - 床と座卓は一点透視で描く（目の高さ1.1m、奥の壁まで4m。奥の壁の上では1m＝200px）
      - 夜は「暗くする層」と「明かりを足す層」を分ける（tdLightV2）
      - 物には厚み・上面の明るさ・接地の影をつける
      実物の決まりごと：
        畳     祝儀敷き（継ぎ目を十字にしない）。縁（へり）は長手の2辺だけ。畳目は短手に平行
        床の間 床柱・落とし掛け・床框・床板。花と掛け軸は季節で替える
        掛け軸 八双・風帯（天を縦に三等分）・一文字（上は下の2倍）・中廻し・本紙・軸先
               本紙は龍の書の言葉（龍教の龍は姿を持たないので、龍の絵は描かない）
   -------------------------------------------------------------------------- */

const TD_P = { cx:600, hy:300, f:800, eye:1.1 };
// 部屋の中の点（左右u・奥行きz・高さh、単位はm）を画面の座標へ
function tdP(u, z, h){ return [TD_P.cx + TD_P.f * u / z, TD_P.hy + TD_P.f * (TD_P.eye - (h || 0)) / z]; }
const tdPt = p => p[0].toFixed(1) + ' ' + p[1].toFixed(1);
const tdPoly = (pts, attrs) => `<path d="M${pts.map(tdPt).join(' L')}Z" ${attrs}/>`;

// 座卓の大きさと、上に置く物の位置
const TD_ZATAKU = {
  u0:-.55, u1:1.25, z0:2.98, z1:3.73, h:.33,
  // 湯のみ（元の位置 572,452）と端末（元の足元 837,452）を座卓の上へ
  tea:'translate(640 493) scale(1.22) translate(-572 -452)',
  term:'translate(790 474) scale(.74) translate(-837 -452)'
};

/* ---------- 手で描いた線にする ---------- */
// 第2版の絵は、まず定規で描いたような図形として作り、最後にここを通して
//   ・線をほんの少し揺らす（0.5〜1px）
//   ・塗りの色より濃い色で、細く縁取る
// ようにしている。揺らし方は「画面のどこにある点か」だけで決まる（同じ場所の点は必ず同じだけ動く）ので、
// 隣り合う形の辺は一緒に動き、間に隙間ができない。
// 対象：<rect>（角丸なし）・<line>・<circle>・<ellipse>（色で塗ったもの）・<path>（円弧 A を含まないもの）。
// 影・光・グラデーション・押せる所の枠・画面いっぱいの背景は、そのままにする。
function tdHandField(x, y, amp){
  // 細かくうねらせず、長い距離でわずかにたわむだけ（線はほぼまっすぐのまま）
  return [amp * (.7 * Math.sin(x * .013 + y * .009 + 1.3) + .3 * Math.sin(x * .031 - y * .017 + 4.1)),
          amp * (.7 * Math.sin(y * .012 - x * .010 + 2.2) + .3 * Math.sin(y * .029 + x * .021 + 0.7))];
}
function tdHand(svg, seed, opt){
  const o = Object.assign({ amp:.35, ink:true, inkW:.9, inkA:.55 }, opt || {});
  const get = (tag, n) => { const m = tag.match(new RegExp('\\s' + n + '="([^"]*)"')); return m ? m[1] : null; };
  const del = (tag, ns) => ns.reduce((t, n) => t.replace(new RegExp('\\s' + n + '="[^"]*"', 'g'), ''), tag);
  const f = p => { const d = tdHandField(p[0], p[1], o.amp); return [p[0] + d[0], p[1] + d[1]]; };
  // 長い辺は細かく分ける（分けた点も同じ揺れの場を通るので、まっすぐな辺がわずかに波打つ）
  const dense = (pts, closed) => {
    const out = [], seg = closed ? pts.length : pts.length - 1;
    for(let i = 0; i < seg; i++){
      const a = pts[i], b = pts[(i + 1) % pts.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = Math.min(8, Math.floor(len / 60));
      out.push(a);
      for(let k = 1; k <= n; k++){ const t = k / (n + 1); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    }
    if(!closed) out.push(pts[pts.length - 1]);
    return out;
  };
  const fmt = (pts, closed) => 'M' + pts.map(f).map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') + (closed ? 'Z' : '');
  // パスを点の並びにする（曲線は細かく刻む）。円弧などは扱わない
  const parse = d => {
    const tk = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g);
    if(!tk || /[AaSsTt]/.test(d)) return null;
    const subs = []; let cur = null, cmd = '', i = 0, x = 0, y = 0, sx = 0, sy = 0;
    const num = () => +tk[i++];
    while(i < tk.length){
      if(/[a-zA-Z]/.test(tk[i])) cmd = tk[i++];
      const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase();
      if(C === 'Z'){ if(cur) cur.closed = true; x = sx; y = sy; continue; }
      if(C === 'M'){ x = (rel ? x : 0) + num(); y = (rel ? y : 0) + num(); sx = x; sy = y; cur = { pts:[[x, y]], closed:false }; subs.push(cur); cmd = rel ? 'l' : 'L'; continue; }
      if(!cur){ return null; }
      if(C === 'L'){ x = (rel ? x : 0) + num(); y = (rel ? y : 0) + num(); cur.pts.push([x, y]); }
      else if(C === 'H'){ x = (rel ? x : 0) + num(); cur.pts.push([x, y]); }
      else if(C === 'V'){ y = (rel ? y : 0) + num(); cur.pts.push([x, y]); }
      else if(C === 'Q' || C === 'C'){
        const n = C === 'Q' ? 2 : 3, c = [];
        for(let k = 0; k < n; k++) c.push([(rel ? x : 0) + num(), (rel ? y : 0) + num()]);
        const p0 = [x, y];
        for(let t = 1; t <= 8; t++){
          const u = t / 8, v = 1 - u;
          cur.pts.push(n === 2 ? [v * v * p0[0] + 2 * v * u * c[0][0] + u * u * c[1][0], v * v * p0[1] + 2 * v * u * c[0][1] + u * u * c[1][1]]
                               : [v * v * v * p0[0] + 3 * v * v * u * c[0][0] + 3 * v * u * u * c[1][0] + u * u * u * c[2][0], v * v * v * p0[1] + 3 * v * v * u * c[0][1] + 3 * v * u * u * c[1][1] + u * u * u * c[2][1]]);
        }
        x = c[n - 1][0]; y = c[n - 1][1];
      } else return null;
    }
    return subs;
  };
  const inkFor = tag => {
    if(!o.ink) return '';
    const fl = get(tag, 'fill'), op = get(tag, 'opacity');
    if(!fl || !/^#[0-9a-f]{6}$/i.test(fl) || get(tag, 'stroke') || get(tag, 'filter') || (op && +op < .6)) return '';
    return ` stroke="${tdMix(fl, '#000000', .42)}" stroke-width="${o.inkW}" stroke-opacity="${o.inkA}" stroke-linejoin="round"`;
  };
  const solid = tag => /^#[0-9a-f]{6}$/i.test(get(tag, 'fill') || '');
  const skip = tag => /rm-hot-ring|filter=|transform=|url\(#rm-(plaster|grain)/.test(tag);
  const ring = (cx, cy, rx, ry) => { const pts = [], n = Math.max(16, Math.min(48, Math.round((rx + ry) * 1.2))); for(let k = 0; k < n; k++){ const a = k / n * Math.PI * 2; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return pts; };
  return svg
    .replace(/<rect\b[^>]*?\/>/g, tag => {
      if(skip(tag) || get(tag, 'rx')) return tag;
      const x = +(get(tag, 'x') || 0), y = +(get(tag, 'y') || 0), w = +get(tag, 'width'), h = +get(tag, 'height');
      if(!(w > 0 && h > 0) || w >= 1000 || h >= 400) return tag;
      const small = w < 3 || h < 3;
      const d = fmt(dense([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], true), true);
      return del(tag, ['x', 'y', 'width', 'height']).replace('<rect', `<path d="${d}"${small ? '' : inkFor(tag)}`);
    })
    .replace(/<(circle|ellipse)\b[^>]*?\/>/g, (tag, kind) => {
      if(skip(tag) || !solid(tag)) return tag;
      const cx = +get(tag, 'cx'), cy = +get(tag, 'cy'), rx = +(get(tag, kind === 'circle' ? 'r' : 'rx')), ry = +(get(tag, kind === 'circle' ? 'r' : 'ry'));
      if(!(rx >= 3 && ry >= 1.5)) return tag;
      return del(tag, ['cx', 'cy', 'r', 'rx', 'ry']).replace('<' + kind, `<path d="${fmt(ring(cx, cy, rx, ry), true)}"${inkFor(tag)}`);
    })
    .replace(/<path\b[^>]*?\/>/g, tag => {
      if(skip(tag)) return tag;
      const d = get(tag, 'd'), subs = d && parse(d);
      if(!subs || !subs.length) return tag;
      const nd = subs.map(sp => fmt(sp.closed ? dense(sp.pts, true) : dense(sp.pts, false), sp.closed)).join(' ');
      const closed = subs.some(sp => sp.closed);
      return tag.replace(/\sd="[^"]*"/, ` d="${nd}"`).replace('<path', closed ? `<path${inkFor(tag)}` : '<path');
    })
    .replace(/<line\b[^>]*?\/>/g, tag => {
      if(skip(tag)) return tag;
      const x1 = +get(tag, 'x1'), y1 = +get(tag, 'y1'), x2 = +get(tag, 'x2'), y2 = +get(tag, 'y2');
      return del(tag, ['x1', 'y1', 'x2', 'y2']).replace('<line', `<path d="${fmt(dense([[x1, y1], [x2, y2]], false), false)}" fill="none"`);
    });
}

// 筆で塗ったような色むら（大きく、ぼかした、細長いストローク）
function tdBrushWash(base, seed, x, y, w, h, n){
  const r = tdRand(seed);
  let o = '';
  for(let i = 0; i < n; i++){
    const cx = x + r() * w, cy = y + r() * h, rx = 60 + r() * 160, ry = 10 + r() * 26, a = (r() - .5) * 24;
    const c = r() < .5 ? tdMix(base, '#000000', .1) : tdMix(base, '#ffffff', .35);
    o += `<ellipse cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" rx="${rx.toFixed(0)}" ry="${ry.toFixed(0)}" fill="${c}" opacity="${(.12 + r() * .12).toFixed(2)}" transform="rotate(${a.toFixed(1)} ${cx.toFixed(0)} ${cy.toFixed(0)})" filter="url(#rm-blur8)"/>`;
  }
  return o;
}

/* ---------- 壁：砂壁（聚楽壁）の細かなざらつき ---------- */
function tdWallWashiV2(wall, lit, dark){
  const r = tdRand('plaster');
  let dots = '';
  for(let i = 0; i < 70; i++){
    const c = r() < .5 ? dark(wall, .12) : tdMix(wall, '#ffffff', .35);
    dots += `<circle cx="${(r() * 48).toFixed(1)}" cy="${(r() * 48).toFixed(1)}" r="${(.4 + r() * .7).toFixed(2)}" fill="${c}" opacity="${(.35 + r() * .4).toFixed(2)}"/>`;
  }
  return `<defs><pattern id="rm-plaster" width="48" height="48" patternUnits="userSpaceOnUse">${dots}</pattern>
      <linearGradient id="rm-wallv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".06"/><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".07"/></linearGradient></defs>
    <rect width="1200" height="525" fill="url(#rm-plaster)"/>
    ${tdBrushWash(wall, 'wall-wash', 0, 0, 1200, 520, 14)}
    <rect width="1200" height="525" fill="url(#rm-wallv)"/>
    <rect x="0" y="12" width="922" height="13" fill="${lit('#7a5a3c')}"/><rect x="0" y="12" width="922" height="2" fill="#fff" opacity=".16"/><rect x="0" y="25" width="922" height="3" fill="#000" opacity=".1"/>`;
}

/* ---------- 床：畳（祝儀敷き） ---------- */
function tdTatamiV2(lit, dark, L){
  const s = [];
  const tones = ['#c4b878', '#bcb06f', '#c9bd80', '#c0b474', '#c6ba7c'];
  const heri = lit('#353a33'), heriLine = lit('#5f675b');
  const mats = [];
  // 奥の列は長手を壁に沿わせ、手前の列は長手を奥行きに向ける。継ぎ目は0.44mずらして十字にしない
  for(let u = -4.76; u < 3.5; u += 1.76) mats.push({ u0:u, u1:u + 1.76, z0:3.12, z1:4, long:'u' });
  for(let u = -3.44; u < 3.5; u += .88) mats.push({ u0:u, u1:u + .88, z0:1.36, z1:3.12, long:'z' });
  mats.forEach((m, i) => {
    const base = lit(tones[i % tones.length]);
    s.push(tdPoly([tdP(m.u0, m.z1), tdP(m.u1, m.z1), tdP(m.u1, m.z0), tdP(m.u0, m.z0)], `fill="${base}"`));
    // 畳目：短手に平行な細い線
    let g = '';
    if(m.long === 'u'){
      for(let u = m.u0 + .06; u < m.u1 - .02; u += .06){ const a = tdP(u, m.z1), b = tdP(u, m.z0); g += `M${tdPt(a)} L${tdPt(b)} `; }
    } else {
      for(let z = m.z0 + .05; z < m.z1 - .02; z += .05){ const a = tdP(m.u0 + .03, z), b = tdP(m.u1 - .03, z); g += `M${tdPt(a)} L${tdPt(b)} `; }
    }
    s.push(`<path d="${g}" stroke="${dark(base, .22)}" stroke-width=".7" opacity=".45" fill="none"/>`);
    // 縁（へり）：長手の2辺だけ
    const W = .03;
    if(m.long === 'u'){
      [[m.z1 - W, m.z1], [m.z0, m.z0 + W]].forEach(([za, zb]) => s.push(tdPoly([tdP(m.u0, zb), tdP(m.u1, zb), tdP(m.u1, za), tdP(m.u0, za)], `fill="${heri}"`)));
    } else {
      [[m.u0, m.u0 + W], [m.u1 - W, m.u1]].forEach(([ua, ub]) => s.push(tdPoly([tdP(ua, m.z1), tdP(ub, m.z1), tdP(ub, m.z0), tdP(ua, m.z0)], `fill="${heri}"`)));
      s.push(`<path d="M${tdPt(tdP(m.u0 + .015, m.z1))} L${tdPt(tdP(m.u0 + .015, m.z0))}" stroke="${heriLine}" stroke-width=".6" opacity=".7"/>`);
    }
  });
  // 窓側（奥）ほど明るく、い草のつや
  s.push(`<defs><linearGradient id="rm-tatsheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe6" stop-opacity="${(.14 * L).toFixed(3)}"/><stop offset="1" stop-color="#fffbe6" stop-opacity="0"/></linearGradient></defs>`);
  s.push(`<rect y="520" width="1200" height="100" fill="url(#rm-tatsheen)"/>`);
  return s.join('');
}

/* ---------- 座卓 ---------- */
function tdZatakuV2(lit, dark){
  const { u0, u1, z0, z1, h } = TD_ZATAKU, th = .04;
  const top = lit('#6e4528'), edge = dark(top, .35), leg = dark(top, .28);
  const s = [];
  // 畳に落ちる影
  s.push(tdPoly([tdP(u0 - .02, z1 + .04), tdP(u1 + .06, z1 + .04), tdP(u1 + .1, z0 - .08), tdP(u0 - .02, z0 - .08)], `fill="#000" opacity=".22" filter="url(#rm-soft6)"`));
  // 脚（奥→手前の順）
  const legAt = (u, z) => { const a = tdP(u, z, h - th), b = tdP(u + .06, z, 0); return `<rect x="${a[0].toFixed(1)}" y="${a[1].toFixed(1)}" width="${(b[0] - a[0]).toFixed(1)}" height="${(b[1] - a[1]).toFixed(1)}" fill="${leg}"/>`; };
  s.push(legAt(u0 + .06, z1 - .06), legAt(u1 - .12, z1 - .06));
  // 幕板（天板の下の板）
  s.push(tdPoly([tdP(u0 + .05, z0 + .05, h - th), tdP(u1 - .05, z0 + .05, h - th), tdP(u1 - .05, z0 + .05, h - .09), tdP(u0 + .05, z0 + .05, h - .09)], `fill="${dark(top, .45)}"`));
  s.push(legAt(u0 + .06, z0 + .04), legAt(u1 - .12, z0 + .04));
  // 天板の上面・木目・つや・木口
  s.push(tdPoly([tdP(u0, z1, h), tdP(u1, z1, h), tdP(u1, z0, h), tdP(u0, z0, h)], `fill="${top}"`));
  const r = tdRand('keyaki');
  let grain = '';
  for(let i = 0; i < 9; i++){
    const z = z0 + .04 + r() * (z1 - z0 - .08), wob = (r() - .5) * .06;
    const a = tdP(u0 + .05, z, h), m = tdP((u0 + u1) / 2, z + wob, h), b = tdP(u1 - .05, z, h);
    grain += `M${tdPt(a)} Q${tdPt(m)} ${tdPt(b)} `;
  }
  s.push(`<path d="${grain}" stroke="${dark(top, .25)}" stroke-width=".8" fill="none" opacity=".5"/>`);
  s.push(`<defs><linearGradient id="rm-ztop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".6" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>`);
  s.push(tdPoly([tdP(u0, z1, h), tdP(u1, z1, h), tdP(u1, z0, h), tdP(u0, z0, h)], `fill="url(#rm-ztop)"`));
  s.push(tdPoly([tdP(u0, z0, h), tdP(u1, z0, h), tdP(u1, z0, h - th), tdP(u0, z0, h - th)], `fill="${edge}"`));
  s.push(`<path d="M${tdPt(tdP(u0, z0, h))} L${tdPt(tdP(u1, z0, h))}" stroke="#fff" stroke-width="1" opacity=".22"/>`);
  return s.join('');
}

/* ---------- 湯のみと茶托 ---------- */
// 湯のみは高さ8〜9cmほど。絵として見えるよう、実寸より少し大きめ（1.5倍）に描く
function tdYunomiV2(lit, dark){
  const b = tdP(.1, 3.1, TD_ZATAKU.h), x = b[0], y = b[1], k = 1.5;
  const X = v => (x + v * k).toFixed(1), Y = v => (y + v * k).toFixed(1);
  const glaze = lit('#5d6b5a'), saucer = lit('#4a2e1c'), tea = lit('#9aa94e');
  // 湯気：細い筋が3本、ゆらぎながら昇って消える
  const steam = [[-3, 0], [1.5, -1.1], [5, -2.2]].map(([dx, dl]) =>
    `<path class="rm-steam-v2" style="animation-delay:${dl}s" d="M${X(dx)} ${Y(-24)} C${X(dx - 5)} ${Y(-31)} ${X(dx + 5)} ${Y(-37)} ${X(dx)} ${Y(-44)} S${X(dx - 4)} ${Y(-54)} ${X(dx + 1)} ${Y(-60)}" stroke="#ffffff" stroke-width="2" fill="none" stroke-linecap="round"/>`).join('');
  return `<ellipse cx="${X(2)}" cy="${Y(1.5)}" rx="${17 * k}" ry="${4 * k}" fill="#000" opacity=".25"/>
    <ellipse cx="${x}" cy="${y}" rx="${16 * k}" ry="${4.6 * k}" fill="${saucer}"/><ellipse cx="${x}" cy="${Y(-1)}" rx="${13 * k}" ry="${3.4 * k}" fill="${dark(saucer, .2)}"/>
    <path d="M${X(-9)} ${Y(-22)} L${X(9)} ${Y(-22)} L${X(8)} ${Y(-2)} Q${x} ${Y(1)} ${X(-8)} ${Y(-2)}Z" fill="${glaze}"/>
    <path d="M${X(-9)} ${Y(-12)} Q${x} ${Y(-10)} ${X(9)} ${Y(-12)} L${X(8.6)} ${Y(-6)} Q${x} ${Y(-4)} ${X(-8.6)} ${Y(-6)}Z" fill="${dark(glaze, .2)}" opacity=".6"/>
    <path d="M${X(-7)} ${Y(-20)} L${X(-6)} ${Y(-4)}" stroke="#fff" stroke-width="2.2" opacity=".22" stroke-linecap="round"/>
    <ellipse cx="${x}" cy="${Y(-22)}" rx="${9 * k}" ry="${2.6 * k}" fill="${dark(glaze, .3)}"/><ellipse cx="${x}" cy="${Y(-21.6)}" rx="${7.6 * k}" ry="${2 * k}" fill="${tea}"/>
    <g pointer-events="none" opacity=".75">${steam}</g>`;
}

/* ---------- 窓：木の額縁と、外側のアルミサッシ（引き違い） ---------- */
function tdWindowCasingV2(g){
  const { WX, WY, WW, WH, frame } = g, p = 14;
  return `<rect x="${WX - p}" y="${WY - p}" width="${WW + p * 2}" height="${WH + p * 2}" fill="${frame}"/>
    <rect x="${WX - p}" y="${WY - p}" width="${WW + p * 2}" height="2" fill="#fff" opacity=".15"/>
    <rect x="${WX - 4}" y="${WY - 4}" width="${WW + 8}" height="${WH + 8}" fill="${tdMix(frame, '#000', .35)}"/>`;
}
function tdSashV2(g, L){
  const { WX, WY, WW, WH } = g;
  const al = tdMix('#2a2724', '#6b645c', .35 + .5 * L), hi = tdMix(al, '#ffffff', .25), mx = WX + WW / 2;
  return `<rect x="${WX + 3}" y="${WY + 3}" width="${WW - 6}" height="${WH - 6}" fill="none" stroke="${al}" stroke-width="7"/>
    <rect x="${mx - 9}" y="${WY}" width="7" height="${WH}" fill="${al}"/><rect x="${mx + 1}" y="${WY}" width="7" height="${WH}" fill="${tdMix(al, '#000', .15)}"/>
    <rect x="${mx - 9}" y="${WY}" width="1.2" height="${WH}" fill="${hi}" opacity=".6"/>
    <rect x="${mx - 6}" y="${WY + WH * .55}" width="11" height="5" rx="2" fill="${tdMix('#9aa0a8', '#2a2e33', 1 - L)}"/>`;
}

/* ---------- 障子：引き分けて両脇に寄せた内障子（横繁の組子） ---------- */
function tdShojiV2(g, lit, dark){
  const { WX, WW, WY, WH } = g;
  const wood = lit('#cdb48e'), kumi = lit('#b89a70'), paper = lit('#f6f1e3');
  const y0 = WY - 14, y1 = WY + WH + 10, s = [];
  // 鴨居
  s.push(`<rect x="${WX - 100}" y="${y0 - 12}" width="${WW + 200}" height="12" fill="${lit('#7a5a3c')}"/><rect x="${WX - 100}" y="${y0 - 1}" width="${WW + 200}" height="2" fill="#000" opacity=".15"/>`);
  [[WX - 92, 74], [WX + WW + 18, 74]].forEach(([x, w], k) => {
    // 壁に落ちる影（窓の光で、外側へ）
    s.push(`<rect x="${k ? x + 6 : x - 6}" y="${y0 + 4}" width="${w}" height="${y1 - y0}" fill="#000" opacity=".08" filter="url(#rm-blur3)"/>`);
    s.push(`<rect x="${x}" y="${y0}" width="${w}" height="${y1 - y0}" fill="${paper}"/>`);
    let k2 = '';
    for(let yy = y0 + 22; yy < y1 - 6; yy += 22) k2 += `<rect x="${x}" y="${yy}" width="${w}" height="1.6" fill="${kumi}"/>`;
    for(let c = 1; c < 3; c++) k2 += `<rect x="${(x + w * c / 3 - .8).toFixed(1)}" y="${y0}" width="1.6" height="${y1 - y0}" fill="${kumi}"/>`;
    s.push(k2);
    s.push(`<rect x="${x}" y="${y0}" width="${w}" height="${y1 - y0}" fill="none" stroke="${wood}" stroke-width="6"/>`);
    s.push(`<rect x="${x + 3}" y="${y0 + 3}" width="${w - 6}" height="1.2" fill="#fff" opacity=".25"/>`);
    // 引手
    s.push(`<rect x="${k ? x + 8 : x + w - 14}" y="${(y0 + y1) / 2 - 10}" width="6" height="20" rx="2" fill="${dark(wood, .3)}"/>`);
  });
  return s.join('');
}

/* ---------- 時計：木枠の掛け時計 ---------- */
/* ---------- 国ごとの端末（テレビ）の外側 ---------- */
// 画面は x700〜870・y362〜428、机の面は y452。b：画面のうしろに描く物、f：画面の手前に重ねる物
function tdTermFrameV2(id, lit, L){
  const N = 1 - L, r = tdRand('term-' + id), f = n => n.toFixed(1), dk = (c, k) => lit(tdMix(c, '#000000', k)), lt = (c, k) => lit(tdMix(c, '#ffffff', k));
  const ring = (x0, y0, x1, y1, R, c, ex) => `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="${R}" fill="${c}"${ex || ''}/>`;
  const sh = (rx, op) => `<ellipse cx="785" cy="452" rx="${rx}" ry="4.5" fill="#000" opacity="${op || .22}"/>`;
  const inner = `<rect x="698" y="360" width="174" height="70" rx="3" fill="#0c0e12"/>`;
  const glare = `<path d="M704 424L742 364H764L726 424Z" fill="#fff" opacity=".07"/>`;
  const screw = (x, y, c, q) => `<circle cx="${x}" cy="${y}" r="${q || 2.4}" fill="${c}"/><path d="M${x - 1.5} ${y - 1}l3 2" stroke="#000" stroke-width=".8" opacity=".55"/>`;
  const leaf = (x, y, l, a, c) => `<path d="M${f(x)} ${f(y)}q${f(l * .35)} ${f(-l * .36)} ${f(l)} 0q${f(-l * .65)} ${f(l * .36)} ${f(-l)} 0Z" fill="${lit(c)}" transform="rotate(${a} ${f(x)} ${f(y)})"/>`;
  switch(id){
    case 'niporan': { // 黒漆の枠に金の縁。台も漆塗りの低い台
      const u = lit('#1c1214'), g = lit('#c9a24a');
      return { b: sh(66) + `<path d="M742 452L748 445H822L828 452Z" fill="${u}"/><path d="M748 445H822" stroke="${g}" stroke-width="1.2"/><path d="M768 445L772 434H798L802 445Z" fill="${u}"/>` + ring(691, 353, 879, 437, 3, u) + `<rect x="694.5" y="356.5" width="181" height="77" rx="1.5" fill="none" stroke="${g}" stroke-width="1.3"/>` + inner + `<path d="M693 355H877" stroke="#fff" stroke-width="1.6" opacity=".25"/>`, f: glare + `<path d="M858 433q4 -5 9 -3q-1 5 -9 3ZM866 431q3 -6 8 -5q0 5 -8 5Z" fill="${g}"/>` }; }
    case 'hubert': { // 白い薄型。角は丸く、足は円い皿。右下のボタンは肉球の形
      const w = lit('#f6f8fa'), e = lit('#cfd8e0'), p = '#7fd4ff';
      return { b: sh(48, .16) + `<ellipse cx="785" cy="450" rx="40" ry="5" fill="${e}"/><ellipse cx="785" cy="448.4" rx="38" ry="4.2" fill="${w}"/><path d="M779 449C781 442 780 438 779 430H791C790 438 789 442 791 449Z" fill="${e}"/>` + ring(690, 352, 880, 440, 13, e) + ring(690, 351, 880, 438, 13, w) + inner, f: glare + `<g fill="${p}"><ellipse cx="860" cy="434.6" rx="2.6" ry="2"/><circle cx="856.6" cy="431.8" r="1"/><circle cx="858.9" cy="430.8" r="1"/><circle cx="861.4" cy="430.8" r="1"/><circle cx="863.6" cy="431.8" r="1"/></g>` }; }
    case 'larliafrus': { // 皮つきの一枚板をくり抜いた枠。左右の縁は木の皮のまま、枝の二本足。上にヒカリタケ
      const w = '#8a6240', bk = '#4e3826'; let l, q = ''; { const p = []; for(let y = 354; y <= 438; y += 14) p.push([687 + r() * 6, y]); p.push([700, 442], [870, 442]); for(let y = 438; y >= 354; y -= 14) p.push([877 + r() * 6, y]); p.push([870, 348], [700, 348]); const n = p.length, m = (a, b) => `${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2)}`; l = `M${m(p[n - 1], p[0])}` + p.map((a, k) => `Q${f(a[0])} ${a[1]} ${m(a, p[(k + 1) % n])}`).join('') + 'Z'; }
      for(let i = 0; i < 7; i++){ const y = 351 + r() * 88; q += `M694 ${f(y)}Q785 ${f(y + (r() - .5) * 5)} 876 ${f(y + (r() - .5) * 4)}`; }
      return { b: sh(70) + `<path d="M728 452L742 438M842 452L828 438" stroke="${lit(bk)}" stroke-width="8" stroke-linecap="round"/><path d="M727 451L740 438M841 451L828 439" stroke="${lt(bk, .16)}" stroke-width="2.4" stroke-linecap="round"/><path d="${l}" fill="${lit(bk)}"/><path d="${l}" fill="${lit(w)}" transform="translate(785 395) scale(.965 .97) translate(-785 -395)"/><path d="${q}" stroke="${dk(w, .3)}" stroke-width="1" fill="none" opacity=".7"/><ellipse cx="690" cy="374" rx="2.6" ry="5" fill="${dk(w, .4)}"/>` + inner, f: glare + [[842, 9, 6], [852, 13, 7.5], [862, 8, 5.5]].map(([x, h, w2]) => `<path d="M${x} 349v${-h}" stroke="${lit('#e4e8e4')}" stroke-width="2.4"/><path d="M${x - w2} ${349 - h}Q${x} ${349 - h - w2 * 1.5} ${x + w2} ${349 - h}Q${x} ${352 - h} ${x - w2} ${349 - h}Z" fill="${N > .3 ? '#bfeaff' : lit('#dbe8ee')}"/>${N > .3 ? `<circle cx="${x}" cy="${346 - h}" r="${w2 * 1.7}" fill="#8fd8ff" opacity=".22"/>` : ''}`).join('') }; }
    case 'yuretsuea': { // 銅板をびょうで留めた箱。横の窓から中の歯車が見える。名札つき
      const c = '#a8683c', br = lit('#c8a050'); let rv = ''; for(let x = 698; x <= 876; x += 16) rv += `<circle cx="${x}" cy="353.5" r="1.7" fill="${br}"/><circle cx="${x}" cy="436.5" r="1.7" fill="${br}"/>`;
      let t = ''; for(let i = 0; i < 10; i++) t += `<rect x="-1.3" y="-9.4" width="2.6" height="3" transform="rotate(${i * 36})" fill="${br}"/>`;
      return { b: sh(74) + `<path d="M730 452V446H746L752 438H818L824 446H840V452Z" fill="${dk(c, .45)}"/>` + ring(688, 349, 896, 441, 4, dk(c, .25)) + ring(688, 349, 896, 438, 4, lit(c)) + `<path d="M690 351H894" stroke="#fff" stroke-width="1.8" opacity=".3"/>${rv}<rect x="876" y="366" width="16" height="50" rx="7" fill="${lit('#241a12')}"/><g transform="translate(884 381)"><g class="rm-gear">${t}<circle r="7.4" fill="${br}"/><circle r="2.4" fill="${lit('#241a12')}"/></g></g><g transform="translate(884 401) scale(.72)"><g class="rm-gear">${t}<circle r="7.4" fill="${lit('#b8bcc0')}"/><circle r="2.4" fill="${lit('#241a12')}"/></g></g><rect x="876" y="366" width="16" height="50" rx="7" fill="none" stroke="${br}" stroke-width="1.6"/>` + inner, f: glare + `<path d="M702 438L697 445" stroke="${lit('#7a6a50')}" stroke-width=".9"/><rect x="682" y="444" width="34" height="12" rx="2" fill="${lit('#f1e6cc')}" transform="rotate(-6 699 450)"/><text x="699" y="453" text-anchor="middle" class="rm-t rm-t-tag" fill="${lit('#5a4632')}" transform="rotate(-6 699 450)">トルテ</text>` }; }
    case 'maimok': { // ホテルに残った古い箱形。割れた角はテープ、曲がったアンテナ、つまみ
      const c = '#8a5a74';
      return { b: sh(76) + `<path d="M792 350L764 312M796 350L838 322" stroke="${lit('#b8b0b8')}" stroke-width="1.8"/><circle cx="764" cy="312" r="2.6" fill="${lit('#d8d0d8')}"/><path d="M838 322l9 5" stroke="${lit('#b8b0b8')}" stroke-width="1.8"/><ellipse cx="794" cy="351" rx="15" ry="4.4" fill="${dk(c, .4)}"/><path d="M716 452L720 440H730L728 452ZM842 452L840 440H850L854 452Z" fill="${dk(c, .5)}"/>` + ring(686, 350, 902, 443, 9, dk(c, .3)) + ring(686, 349, 902, 440, 9, lit(c)) + `<path d="M694 353H894" stroke="#fff" stroke-width="2" opacity=".2"/><rect x="695" y="357" width="180" height="76" rx="9" fill="${dk(c, .6)}"/>${[374, 392].map((y, i) => `<circle cx="888.5" cy="${y}" r="6.4" fill="${lit('#e8c8d8')}"/><path d="M888.5 ${y}l${i ? 3.6 : -2} ${i ? 3 : -5}" stroke="${dk(c, .6)}" stroke-width="1.8"/>`).join('')}<path d="M882 406h13M882 411h13M882 416h13M882 421h13M882 426h13" stroke="${dk(c, .6)}" stroke-width="1.6"/>` + inner, f: glare + `<path d="M868 362L846 372L854 380L832 394M846 372L836 366M854 380L868 384" stroke="#fff" stroke-width=".9" fill="none" opacity=".55"/><path d="M684 428L708 446L714 438L690 420Z" fill="${lit('#e8dcc0')}" opacity=".88"/>` }; }
    case 'orgaron': { // 金の額縁に画面を入れ、小さな画架に立てかける。縁に絵の具がついている
      const g = '#c8963a', w = lit('#8a6038');
      return { b: sh(64) + `<path d="M785 340L742 452M785 340L828 452M785 344L790 450" stroke="${w}" stroke-width="5" stroke-linecap="round"/><rect x="726" y="439" width="118" height="6" rx="1.5" fill="${w}"/><rect x="726" y="443" width="118" height="2.4" fill="#000" opacity=".25"/>` + ring(687, 349, 883, 441, 2, dk(g, .3)) + `<path d="M687 349H883L872 360H698Z" fill="${lt(g, .35)}"/><path d="M687 349L698 360V430L687 441Z" fill="${lit(g)}"/><path d="M883 349L872 360V430L883 441Z" fill="${dk(g, .22)}"/><path d="M687 441L698 430H872L883 441Z" fill="${dk(g, .38)}"/>${[[692, 354], [878, 354], [692, 436], [878, 436]].map(([x, y]) => `<path d="M${x - 5} ${y}q5 -7 10 0q-5 7 -10 0Z" fill="${lt(g, .5)}"/>`).join('')}${[715, 745, 785, 825, 855].map(x => `<path d="M${x - 8} 354.500q4 -4 8 0t8 0" stroke="${dk(g, .4)}" stroke-width="1.2" fill="none"/>`).join('')}` + inner, f: glare + `<path d="M694 416q5 -6 9 1q2 9 -1 14q-3 3 -4 -3q-1 -5 -4 -12Z" fill="${lit('#2e6fc0')}"/><path d="M852 433q8 -5 15 0q1 5 -5 5q-2 5 -4 0q-6 0 -6 -5Z" fill="${lit('#e3462e')}"/>` }; }
    case 'kyuma': { // 復元した初期の受像機。木の箱、真鍮の円い口金、目盛りのつまみ、布張りの音の口、上に真空管
      const w = '#7a4e2e', br = lit('#c8a050');
      return { b: sh(80) + [712, 730, 748].map((x, i) => `<rect x="${x - 6}" y="343" width="12" height="7" rx="1.5" fill="${lit('#3a3230')}"/><path d="M${x - 5} 343V332Q${x - 5} 324 ${x} 322Q${x + 5} 324 ${x + 5} 332V343Z" fill="${lit('#f4e2c0')}" opacity=".5"/><path d="M${x - 2} 341v-8h4v8" stroke="${N > .2 ? '#ffb050' : lit('#d88a40')}" stroke-width="1.5" fill="none"/>${N > .2 ? `<circle cx="${x}" cy="335" r="11" fill="#ffb060" opacity=".25"/>` : ''}`).join('') + `<path d="M702 452V442H716V452ZM868 452V442H882V452Z" fill="${dk(w, .5)}"/>` + ring(686, 349, 906, 445, 5, dk(w, .3)) + ring(686, 349, 906, 442, 5, lit(w)) + `<path d="M690 352H902" stroke="#fff" stroke-width="2" opacity=".2"/><path d="M690 438q80 -4 190 0M692 356q90 3 200 0" stroke="${dk(w, .35)}" stroke-width="1" fill="none" opacity=".6"/><rect x="693" y="355" width="184" height="80" rx="8" fill="${br}"/><rect x="695.5" y="357.5" width="179" height="75" rx="6" fill="${dk('#c8a050', .4)}"/><circle cx="891" cy="373" r="8" fill="${br}"/><circle cx="891" cy="373" r="4.6" fill="${lit('#3a2a20')}"/><path d="M891 373v-7" stroke="${br}" stroke-width="1.6"/><rect x="883" y="388" width="16" height="40" rx="7" fill="${lit('#c8b088')}"/><path d="M886 394h10M885 400h12M885 406h12M885 412h12M885 418h12M887 423h8" stroke="${dk('#c8b088', .4)}" stroke-width="1.2"/>` + inner, f: glare }; }
    case 'sanrudo': { // 金の段々の縁に黒い石の台。左が黄金、右が白金
      const g = '#d4a93c', p = '#dfe3e8';
      const step = (o, a, b) => `<path d="M785 ${353 - o}H${694 - o}V${437 + o * .5}H785Z" fill="${a}"/><path d="M785 ${353 - o}H${876 + o}V${437 + o * .5}H785Z" fill="${b}"/>`;
      return { b: sh(76, .3) + `<path d="M716 452L724 444H846L854 452Z" fill="${lit('#17171b')}"/><path d="M724 444H846" stroke="#fff" stroke-width="1.2" opacity=".3"/><path d="M757 444L763 436H807L813 444Z" fill="${dk(g, .4)}"/>` + step(8, dk(g, .4), dk(p, .4)) + step(6, lit(g), lit(p)) + step(3, dk(g, .28), dk(p, .28)) + step(1, lt(g, .35), lt(p, .5)) + `<path d="M765 345L785 334L805 345Z" fill="${lit('#17171b')}"/><path d="M785 336v8M777 340h16M774.5 344q2.5 2.5 5 0M790.5 344q2.5 2.5 5 0" stroke="${lit(g)}" stroke-width="1.1" fill="none"/>` + `<rect x="696.5" y="358.5" width="177" height="73" fill="#101014"/>` + inner, f: glare }; }
    case 'belnea': { // 竹の枠。足もとは苔の鉢で、つる草が枠に巻きつく。上に虫めがねのような小さな観察カメラ
      const b = '#c8b060'; const bam = (x0, y0, x1, y1) => { const h = y0 === y1; let q = `<path d="M${x0} ${y0}L${x1} ${y1}" stroke="${dk(b, .3)}" stroke-width="9" stroke-linecap="round"/><path d="M${x0} ${y0}L${x1} ${y1}" stroke="${lit(b)}" stroke-width="7" stroke-linecap="round"/><path d="M${x0} ${y0 - (h ? 1.8 : 0)}L${x1} ${y1 - (h ? 1.8 : 0)}" stroke="#fff" stroke-width="1.4" opacity=".35"/>`; const n = h ? 5 : 3; for(let i = 1; i < n; i++){ const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; q += h ? `<path d="M${x} ${y - 4.5}v9" stroke="${dk(b, .45)}" stroke-width="1.6"/>` : `<path d="M${x - 4.5} ${y}h9" stroke="${dk(b, .45)}" stroke-width="1.6"/>`; } return q; };
      return { b: sh(66) + `<path d="M734 452L729 440H841L836 452Z" fill="${lit('#b0603c')}"/><path d="M727 437H843V442H727Z" fill="${lit('#c87a52')}"/><path d="M731 438Q745 429 760 435Q785 427 806 434Q826 429 839 438Z" fill="${lit('#6fa24a')}"/>` + inner + bam(692, 352, 692, 436) + bam(878, 352, 878, 436) + bam(686, 356, 884, 356) + bam(686, 433, 884, 433), f: glare + `<path d="M738 436C716 440 694 430 690 408C688 390 698 376 690 352M832 436C856 440 880 432 882 414" stroke="${lit('#4f8a44')}" stroke-width="1.8" fill="none"/>` + [[722, 437, 13, 200], [700, 428, 13, 250], [689, 408, 12, 190], [693, 388, 12, -20], [693, 366, 12, 200], [690, 352, 13, -70], [852, 438, 13, -20], [872, 432, 12, -60], [882, 414, 13, -90], [762, 434, 11, -120], [806, 432, 11, -60]].map(([x, y, l, a], i) => leaf(x, y, l, a, i % 2 ? '#6fb458' : '#4f9a48')).join('') }; }
    case 'wonhead': { // 台所のほうろうの箱。赤い本体に白い縁、上に取っ手、横に磁石で留めた買い物の書きつけ
      const c = '#c8452e';
      return { b: sh(72) + `<path d="M752 350V342Q752 335 760 335H810Q818 335 818 342V350" stroke="${lit('#d8d4cc')}" stroke-width="5" fill="none"/><path d="M712 442H734L730 452H716ZM856 442H878L874 452H860Z" fill="${lit('#3a3230')}"/>` + ring(687, 348, 902, 445, 15, dk(c, .3)) + ring(687, 347, 902, 443, 15, lit(c)) + `<path d="M702 350.500H888" stroke="#fff" stroke-width="2.6" opacity=".4" stroke-linecap="round"/>` + ring(694, 356, 876, 434, 8, lit('#f6f0e2')) + `<path d="M690 432l5 3l-1 5l-5 -2Z" fill="${lit('#2a2422')}" opacity=".7"/><rect x="879" y="374" width="19" height="27" fill="${lit('#fbf6e4')}" transform="rotate(4 888 387)"/><path d="M882 382h12M882 387h11M881.5 392h8" stroke="${lit('#8a7a68')}" stroke-width="1.1" transform="rotate(4 888 387)"/><circle cx="889" cy="375" r="3.2" fill="${lit('#f0b23a')}"/><circle cx="889" cy="417" r="6" fill="${lit('#f6f0e2')}"/><path d="M889 417v-5" stroke="${lit(c)}" stroke-width="1.8"/>` + inner, f: glare }; }
    case 'chiriludo-ailtsua': { // 氷の塊に画面を閉じこめた。足は木の受け皿と、雪犬の毛の敷物
      const i0 = lit('#b4dcf0'); return { b: sh(82) + `<path d="M690 452Q692 445 704 446H868Q880 445 882 452Z" fill="${lit('#efe6d6')}"/>${Array.from({ length:22 }, (_, i) => `<path d="M${692 + i * 9} 451l${f((r() - .5) * 5)} 3.5" stroke="${lit('#d8ccb6')}" stroke-width="1.4"/>`).join('')}<path d="M700 447L704 439H868L872 447Z" fill="${lit('#8a6644')}"/><path d="M684 440L681 366Q682 350 697 346L842 343L872 347Q889 351 890 366L887 440Z" fill="${i0}"/><path d="M684 440L681 366Q682 350 697 346L842 343L872 347Q889 351 890 366L887 440L875 432V360H696V432Z" fill="${lit('#8cc2e0')}" opacity=".55"/><path d="M688 432L686 368Q688 354 700 351L838 348" stroke="#fff" stroke-width="2.8" fill="none" opacity=".85" stroke-linecap="round"/><path d="M880 372l-4 14l5 10l-3 16M704 438l12 -4l10 5M820 346l8 8l12 -3" stroke="#fff" stroke-width="1.1" fill="none" opacity=".75"/>${[[689, 400, 1.6], [686, 412, 1.1], [882, 424, 1.5], [860, 353, 1.3], [752, 354, 1.2], [770, 352, .9]].map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}" fill="#fff" opacity=".7"/>`).join('')}` + inner, f: glare + `<path d="M698 360h26l-8 5h-18Z" fill="#fff" opacity=".35"/><path d="M872 430h-34l10 -6h24Z" fill="#cfeaf8" opacity=".4"/>` }; }
    case 'tasumenio': { // 船の丸窓にならった真鍮の枠。ちょうつがいと、ちょうねじの留め具。台は結んだ綱
      const b = '#b8863c'; return { b: sh(66) + `<ellipse cx="785" cy="448" rx="54" ry="6.5" fill="${dk('#c8a870', .35)}"/><ellipse cx="785" cy="445" rx="54" ry="6.5" fill="${lit('#d8bc88')}"/><path d="M731 446q9 7 18 5M749 451q9 2 18 1M768 452q9 1 18 0M786 452q9 -1 18 -2M804 450q10 -1 18 -4" stroke="${dk('#c8a870', .4)}" stroke-width="1.4" fill="none"/><ellipse cx="785" cy="440" rx="44" ry="5" fill="${lit('#c8a870')}"/>` + ring(686, 348, 884, 442, 26, dk(b, .35)) + ring(686, 347, 884, 440, 26, lit(b)) + `<rect x="689.5" y="350.5" width="191" height="86" rx="23" fill="none" stroke="${lt(b, .5)}" stroke-width="1.8" opacity=".8"/><rect x="694" y="356" width="182" height="78" rx="10" fill="${dk(b, .3)}"/>` + [[785, 351.5], [728, 351.5], [842, 351.5], [728, 437], [842, 437], [690.5, 394]].map(([x, y]) => screw(x, y, dk(b, .15), 2.5)).join('') + `<rect x="680" y="380" width="8" height="28" rx="2" fill="${dk(b, .3)}"/><circle cx="889" cy="386" r="4" fill="${lit(b)}"/><circle cx="889" cy="402" r="4" fill="${lit(b)}"/><rect x="882" y="391" width="12" height="6" rx="2" fill="${dk(b, .25)}"/>` + inner, f: glare + `<path d="M700 362h12q-10 2 -12 12Z M870 362h-12q10 2 12 12Z M700 428h12q-10 -2 -12 -12Z M870 428h-12q10 -2 12 -12Z" fill="${dk(b, .3)}"/>` }; }
    case 'fumora-skypill': { // 白い輪に浮かせた薄い画面。環状の国の形。輪の上を小さな灯りが回る
      const w = lit('#f6f8fc'), y = lit('#e8c61a'); return { b: sh(60, .16) + `<ellipse cx="785" cy="449" rx="52" ry="6" fill="${lit('#c4cfdf')}"/><ellipse cx="785" cy="446.5" rx="52" ry="6" fill="${w}"/><ellipse cx="785" cy="446.5" rx="38" ry="3.8" fill="none" stroke="${y}" stroke-width="2.2"/><path d="M778 446L781 432H789L792 446Z" fill="${lit('#dfe6f0')}"/><ellipse cx="785" cy="395" rx="112" ry="20" fill="none" stroke="${dk('#e8c61a', .35)}" stroke-width="6"/><ellipse cx="785" cy="393.5" rx="112" ry="20" fill="none" stroke="${y}" stroke-width="4.6"/>` + ring(692, 354, 878, 436, 9, w) + `<rect x="692" y="354" width="186" height="82" rx="9" fill="none" stroke="${lit('#c4cfdf')}" stroke-width="1.4"/>` + inner, f: glare + `<path d="M673.5 396A112 20 0 0 0 698 408M896.5 396A112 20 0 0 1 872 408" stroke="${y}" stroke-width="4.6" fill="none"/><circle cx="676" cy="400" r="2.4" fill="#fffbe0" class="rm-blink"/><circle cx="893" cy="401" r="2.4" fill="#fffbe0" class="rm-blink" style="animation-delay:-.8s"/>` }; }
    case 'sertcity': { // 研究室のガラス板の表示器。縁だけが光り、金属の腕で支える
      const m = lit('#aab6c2'); return { b: sh(44, .16) + `<rect x="746" y="446" width="78" height="6" rx="2" fill="${m}"/><path d="M750 446h70" stroke="#fff" stroke-width="1.2" opacity=".6"/><path d="M810 446V404H790" stroke="${lit('#8a96a4')}" stroke-width="7" fill="none" stroke-linejoin="round"/><circle cx="810" cy="430" r="5" fill="${m}"/><rect x="686" y="348" width="198" height="94" rx="4" fill="#bfeaf6" opacity=".28"/><rect x="686" y="348" width="198" height="94" rx="4" fill="none" stroke="#7fe8ff" stroke-width="1.6" opacity="${(.6 + .4 * N).toFixed(2)}"/><path d="M690 438L716 350h10L700 438Z" fill="#fff" opacity=".28"/>${[[692, 354], [878, 354], [692, 436], [878, 436]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${m}"/>`).join('')}`, f: glare + `<text x="700" y="438.5" class="rm-t rm-t-tag" fill="${lit('#3a5a70')}" style="font-size:6px">SERT-07</text><circle cx="866" cy="436" r="1.6" fill="#5fe07a" class="rm-blink"/>` }; }
  }
  return null;
}

/* ---------- 国ごとの掛け時計 ---------- */
// どれも針は今の時刻。中心 (CX, 62)、下はカレンダーの留め具（y98）まで
function tdClockNationV2(id, now, lit, CX){
  const CY = 62, f = n => n.toFixed(1), hr = (now.getHours() % 12 + now.getMinutes() / 60) / 12 * Math.PI * 2, mn = now.getMinutes() / 60 * Math.PI * 2;
  const dk = (c, k) => lit(tdMix(c, '#000000', k)), lt = (c, k) => lit(tdMix(c, '#ffffff', k)), at = (a, q) => [CX + Math.sin(a) * q, CY - Math.cos(a) * q], pt = (a, q) => at(a, q).map(f).join(' ');
  const hand = (a, l, w, c, tail) => `<path d="M${pt(a, -(tail || 3))}L${pt(a, l)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const blade = (a, l, w, c) => `<path d="M${pt(a, -4)}L${pt(a - w / l, l * .5)}L${pt(a, l)}L${pt(a + w / l, l * .5)}Z" fill="${c}"/>`;
  const ticks = (q0, q1, c, w, big) => { let g = ''; for(let i = 0; i < 12; i++) g += `<path d="M${pt(i * Math.PI / 6, i % 3 ? q0 : q0 - (big || 0))}L${pt(i * Math.PI / 6, q1)}" stroke="${c}" stroke-width="${i % 3 ? w : w * 1.7}"/>`; return g; };
  const roman = (q, c, s, rot) => ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].map((t, i) => { const [x, y] = at(i * Math.PI / 6, q); return `<text x="${f(x)}" y="${f(y + s * .35)}" text-anchor="middle" font-size="${s}" font-family="Georgia, 'Times New Roman', serif" fill="${c}"${rot === false ? '' : ` transform="rotate(${i * 30} ${f(x)} ${f(y)})"`}>${t}</text>`; }).join('');
  const shd = (rx, ry) => `<ellipse cx="${CX + 3}" cy="${CY + 5}" rx="${rx}" ry="${ry || rx}" fill="#000" opacity=".16" filter="url(#rm-blur3)"/>`;
  const poly = (n, q, a0) => 'M' + Array.from({ length:n }, (_, i) => pt((a0 || 0) + i * 2 * Math.PI / n, q)).join('L') + 'Z';
  const ink = lit('#1e1a16');
  const pin = c => `<circle cx="${CX}" cy="${CY}" r="2.4" fill="${c}"/>`;
  switch(id){
    case 'niporan': { // 八角時計：八角の木の枠、丸い文字板、ローマ数字、真鍮の内輪
      const w = '#5a3220'; return shd(33) + `<path d="${poly(8, 35, Math.PI / 8)}" fill="${dk(w, .25)}"/><path d="${poly(8, 33, Math.PI / 8)}" fill="${lit(w)}"/><path d="${poly(8, 29, Math.PI / 8)}" fill="none" stroke="${dk(w, .5)}" stroke-width="1.4"/>${Array.from({ length:8 }, (_, i) => `<path d="M${pt(Math.PI / 8 + i * Math.PI / 4, 28)}L${pt(Math.PI / 8 + i * Math.PI / 4, 34)}" stroke="${dk(w, .5)}" stroke-width="1"/>`).join('')}<circle cx="${CX}" cy="${CY}" r="25.5" fill="${lit('#c8a050')}"/><circle cx="${CX}" cy="${CY}" r="23.5" fill="${lit('#f4ecd8')}"/>${roman(18.5, ink, 6.4)}<circle cx="${CX}" cy="${CY}" r="13" fill="none" stroke="${lit('#c8a050')}" stroke-width="1"/>` + blade(hr, 12, 2.2, ink) + blade(mn, 19, 1.8, ink) + pin(lit('#c8a050')); }
    case 'hubert': { // 白い丸に猫の耳。目盛りは最小限、中心は青
      const w = lit('#ffffff'), e = lit('#cfd8e0'); return shd(30) + [-1, 1].map(s => `<path d="M${CX + s * 8} ${CY - 27}L${CX + s * 23} ${CY - 39}Q${CX + s * 30} ${CY - 28} ${CX + s * 28} ${CY - 12}Z" fill="${w}" stroke="${e}" stroke-width="1.5" stroke-linejoin="round"/><path d="M${CX + s * 15} ${CY - 26}L${CX + s * 22} ${CY - 33}Q${CX + s * 25} ${CY - 27} ${CX + s * 24.5} ${CY - 20}Z" fill="${lit('#f4d0d4')}"/>`).join('') + `<circle cx="${CX}" cy="${CY}" r="30" fill="${w}" stroke="${e}" stroke-width="1.8"/>` + [0, 3, 6, 9].map(i => `<circle cx="${f(at(i * Math.PI / 6, 24)[0])}" cy="${f(at(i * Math.PI / 6, 24)[1])}" r="1.8" fill="${lit('#6a7684')}"/>`).join('') + hand(hr, 13, 3.4, lit('#4a5664')) + hand(mn, 20, 2.2, lit('#4a5664')) + pin('#4ab8f0'); }
    case 'larliafrus': { // 丸太の輪切り。皮つきで、年輪がそのまま文字板。針は小枝
      const r = tdRand('lar-clock'); let o = '', rg = ''; { const p = Array.from({ length:20 }, (_, i) => at(i / 20 * 6.283, 30.5 + r() * 3)), m = (a, b) => `${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2)}`; o = `M${m(p[19], p[0])}` + p.map((a, i) => `Q${f(a[0])} ${f(a[1])} ${m(a, p[(i + 1) % 20])}`).join(''); } for(let q = 5; q < 27; q += 3 + r() * 1.6) rg += `<ellipse cx="${f(CX + (r() - .5) * 1.5)}" cy="${f(CY + 1)}" rx="${f(q)}" ry="${f(q * .97)}" fill="none" stroke="${lit('#b08a58')}" stroke-width="${f(.7 + r() * .7)}"/>`;
      return shd(32) + `<path d="${o}Z" fill="${lit('#5a4230')}"/><circle cx="${CX}" cy="${CY}" r="28" fill="${lit('#dcc090')}"/>${rg}<path d="M${CX + 6} ${CY + 9}L${CX + 17} ${CY + 24}" stroke="${lit('#8a6a42')}" stroke-width="1.2"/>` + Array.from({ length:12 }, (_, i) => { const [x, y] = at(i * Math.PI / 6, 23.5); return i % 3 ? `<circle cx="${f(x)}" cy="${f(y)}" r="1.2" fill="${lit('#5a3a22')}"/>` : `<path d="M${f(x)} ${f(y)}m-4 0q4 -4 8 0q-4 4 -8 0Z" fill="${lit('#4f8a48')}" transform="rotate(${i * 30 - 90} ${f(x)} ${f(y)})"/>`; }).join('') + hand(hr, 12, 3.2, lit('#4a3020')) + hand(mn, 19, 2.2, lit('#4a3020')) + `<path d="M${pt(mn, 12)}L${pt(mn + .22, 15.5)}" stroke="${lit('#4a3020')}" stroke-width="1.3" stroke-linecap="round"/>` + pin(lit('#4a3020')); }
    case 'yuretsuea': { // 真鍮の胴に、下半分をくり抜いて動く歯車を見せる。小さな月齢の窓
      const b = '#b8904a'; let t = ''; for(let i = 0; i < 12; i++) t += `<rect x="-1.2" y="-8.6" width="2.4" height="3" transform="rotate(${i * 30})" fill="${lit('#d8b060')}"/>`; const g = (x, y, s, c) => `<g transform="translate(${CX + x} ${CY + y}) scale(${s})"><g class="rm-gear">${t}<circle r="6.6" fill="${lit(c)}"/><circle r="4.6" fill="${lit('#2a1e14')}"/><path d="M-6 0H6M0 -6V6" stroke="${lit(c)}" stroke-width="1.4"/></g></g>`;
      return shd(31) + `<circle cx="${CX}" cy="${CY - 32}" r="4" fill="none" stroke="${lit(b)}" stroke-width="2.2"/><circle cx="${CX}" cy="${CY}" r="30.5" fill="${dk(b, .3)}"/><circle cx="${CX}" cy="${CY}" r="29.5" fill="${lit(b)}"/><circle cx="${CX}" cy="${CY}" r="26" fill="${lit('#f4ecd8')}"/><path d="M${CX - 17} ${CY + 2}A17.1 17.1 0 0 0 ${CX + 17} ${CY + 2}Z" fill="${lit('#2a1e14')}"/>${g(-6.5, 9, .8, '#d8b060')}${g(5, 9.5, .66, '#b8bcc0')}<path d="M${CX - 17} ${CY + 2}A17.1 17.1 0 0 0 ${CX + 17} ${CY + 2}Z" fill="none" stroke="${lit(b)}" stroke-width="1.2"/>${roman(21.6, ink, 5.6)}<path d="M${CX - 8} ${CY - 5}A8 8 0 0 1 ${CX + 8} ${CY - 5}Z" fill="${lit('#223a6a')}"/><circle cx="${CX + 1}" cy="${CY - 8.5}" r="2.8" fill="${lit('#f4e4a8')}"/>` + blade(hr, 13, 2, lit('#24407a')) + blade(mn, 21, 1.6, lit('#24407a')) + pin(lit(b)); }
    case 'orgaron': { // 絵の具のパレット。12色の絵の具が時刻の目盛り、針は筆とペインティングナイフ
      const cs = ['#e3462e', '#e87a3a', '#f0b23a', '#e8d84a', '#8ac04a', '#3a9a6a', '#3aa8a8', '#2e6fc0', '#3a3a8a', '#8a4ab0', '#c84a90', '#f4f0e6'], w = '#d8b07a'; return shd(32) + `<path d="M${CX - 32} ${CY - 2}C${CX - 33} ${CY - 24} ${CX - 14} ${CY - 34} ${CX + 4} ${CY - 33}C${CX + 26} ${CY - 32} ${CX + 36} ${CY - 14} ${CX + 33} ${CY + 4}C${CX + 31} ${CY + 24} ${CX + 12} ${CY + 34} ${CX - 6} ${CY + 31}C${CX - 15} ${CY + 29} ${CX - 10} ${CY + 21} ${CX - 18} ${CY + 19}C${CX - 26} ${CY + 18} ${CX - 31} ${CY + 10} ${CX - 32} ${CY - 2}Z" fill="${dk(w, .3)}" transform="translate(0 1.5)"/><path d="M${CX - 32} ${CY - 2}C${CX - 33} ${CY - 24} ${CX - 14} ${CY - 34} ${CX + 4} ${CY - 33}C${CX + 26} ${CY - 32} ${CX + 36} ${CY - 14} ${CX + 33} ${CY + 4}C${CX + 31} ${CY + 24} ${CX + 12} ${CY + 34} ${CX - 6} ${CY + 31}C${CX - 15} ${CY + 29} ${CX - 10} ${CY + 21} ${CX - 18} ${CY + 19}C${CX - 26} ${CY + 18} ${CX - 31} ${CY + 10} ${CX - 32} ${CY - 2}Z" fill="${lit(w)}"/><ellipse cx="${CX - 9}" cy="${CY + 11}" rx="4.5" ry="3.4" fill="${dk(w, .55)}"/>` + cs.map((c, i) => { const [x, y] = at(i * Math.PI / 6, i === 7 ? 21 : 25); return `<path d="M${f(x - 3.6)} ${f(y)}q.5 -3.6 3.8 -3.400q4 .2 3.4 3.600q-.8 3.2 -4 2.800q-3.4 .2 -3.2 -3Z" fill="${lit(c)}"/><circle cx="${f(x - 1)}" cy="${f(y - 1.2)}" r=".9" fill="#fff" opacity=".6"/>`; }).join('') + blade(hr, 13, 3, lit('#8a9098')) + hand(mn, 15, 2.2, lit('#5a3a24'), 6) + `<path d="M${pt(mn, 14)}L${pt(mn, 21)}" stroke="${lit('#e3462e')}" stroke-width="3.4" stroke-linecap="round"/>` + pin(lit('#5a3a24')); }
    case 'kyuma': { // 骨組みだけの復元時計。環の文字板の内側に、古代の歯車がむき出し
      const b = '#c8984a', gear = (x, y, q, n, c) => { let t = ''; for(let i = 0; i < n; i++) t += `<rect x="-1.3" y="${-q - 2.4}" width="2.6" height="3.4" transform="rotate(${i * 360 / n})"/>`; let sp = ''; for(let i = 0; i < 5; i++) sp += `<path d="M0 0V${-q + 1.5}" transform="rotate(${i * 72})"/>`; return `<g transform="translate(${CX + x} ${CY + y})"><g class="rm-gear"><g fill="${lit(c)}">${t}</g><circle r="${q - .8}" fill="none" stroke="${lit(c)}" stroke-width="2.6"/><g stroke="${lit(c)}" stroke-width="1.6">${sp}</g><circle r="2.6" fill="${lit(c)}"/></g></g>`; };
      return `<circle cx="${CX + 3}" cy="${CY + 5}" r="28" fill="none" stroke="#000" stroke-width="7" opacity=".14" filter="url(#rm-blur3)"/>` + gear(-6, 6, 12, 18, '#a87a3a') + gear(9, -8, 8.5, 14, '#b8bcb4') + `<circle cx="${CX}" cy="${CY}" r="27" fill="none" stroke="${dk(b, .35)}" stroke-width="9.6"/><circle cx="${CX}" cy="${CY}" r="27" fill="none" stroke="${lit(b)}" stroke-width="8"/><circle cx="${CX}" cy="${CY}" r="27" fill="none" stroke="${lit('#f0e4c4')}" stroke-width="6"/>${roman(27, ink, 6)}` + blade(hr, 15, 2.6, lit('#2a2018')) + blade(mn, 22, 2, lit('#2a2018')) + pin(lit(b)); }
    case 'sanrudo': { // 左半分が黄金、右半分が白金、境に黒。ローマ数字
      const g = '#d4a93c', p = '#dfe3e8', half = (q, a, b) => `<path d="M${CX} ${CY - q}A${q} ${q} 0 0 0 ${CX} ${CY + q}Z" fill="${a}"/><path d="M${CX} ${CY - q}A${q} ${q} 0 0 1 ${CX} ${CY + q}Z" fill="${b}"/>`; return shd(32) + half(33, dk(g, .35), dk(p, .4)) + half(31.5, lit(g), lit(p)) + half(28, dk(g, .25), dk(p, .28)) + half(26.5, lt(g, .55), lt(p, .5)) + roman(21.5, ink, 6.2) + `<path d="M${CX} ${CY - 33}V${CY + 33}" stroke="${lit('#17171b')}" stroke-width="1.8"/><circle cx="${CX}" cy="${CY}" r="14" fill="none" stroke="${lit('#17171b')}" stroke-width=".7"/>` + blade(hr, 13.5, 2.8, lit('#17171b')) + blade(mn, 21, 2, lit('#17171b')) + pin(lit(g)); }
    case 'belnea': { // 木の輪にガラスをはめ、押し葉を12枚ならべた標本の時計
      const w = '#c4a274'; const lf = ['#5f9a48', '#c87a3a', '#3f7a4a', '#d8b04a', '#7aac58', '#a84a34']; return shd(31) + `<circle cx="${CX}" cy="${CY}" r="32" fill="${dk(w, .3)}"/><circle cx="${CX}" cy="${CY}" r="31" fill="${lit(w)}"/><circle cx="${CX}" cy="${CY}" r="27" fill="${lit('#fbf8ea')}"/>` + Array.from({ length:12 }, (_, i) => { const [x, y] = at(i * Math.PI / 6, 20.5), l = i % 3 ? 4.6 : 6.4, c = lf[i % 6]; return `<g transform="translate(${f(x)} ${f(y)}) rotate(${i * 30})"><path d="M0 ${l}C${-l * .8} ${l * .3} ${-l * .6} ${-l * .6} 0 ${-l}C${l * .6} ${-l * .6} ${l * .8} ${l * .3} 0 ${l}Z" fill="${lit(c)}"/><path d="M0 ${l * 1.3}V${-l * .7}M0 0l${l * .4} ${-l * .4}M0 0l${-l * .4} ${-l * .4}M0 ${l * .5}l${l * .4} ${-l * .4}M0 ${l * .5}l${-l * .4} ${-l * .4}" stroke="${dk(c, .35)}" stroke-width=".7" fill="none"/></g>`; }).join('') + hand(hr, 11, 2.8, lit('#3f5654')) + hand(mn, 17.5, 1.9, lit('#3f5654')) + pin(lit('#4FA7A2')) + `<path d="M${CX - 20} ${CY - 11}A23 23 0 0 1 ${CX - 4} ${CY - 22.5}" stroke="#fff" stroke-width="2.6" fill="none" opacity=".5" stroke-linecap="round"/>`; }
    case 'wonhead': { // 蒸籠（せいろ）のふた。竹の輪に、編んだ竹の面。針は箸
      const b = '#d8b070'; let wv = ''; for(let i = -8; i <= 8; i++) for(let k = -8; k <= 8; k++){ const x = i * 3.2, y = k * 3.2; if(x * x + y * y > 590 || (i + k) % 2) continue; wv += (i % 4 + 4) % 4 < 2 ? `M${f(CX + x)} ${f(CY + y - 2.4)}v4.8` : `M${f(CX + x - 2.4)} ${f(CY + y)}h4.8`; } return shd(32) + `<circle cx="${CX}" cy="${CY}" r="32" fill="${dk(b, .4)}"/><circle cx="${CX}" cy="${CY}" r="30.8" fill="${lit(b)}"/><circle cx="${CX}" cy="${CY}" r="28.5" fill="none" stroke="${dk(b, .3)}" stroke-width="1"/><circle cx="${CX}" cy="${CY}" r="26" fill="${lt(b, .35)}"/><path d="${wv}" stroke="${dk(b, .2)}" stroke-width="1.5" opacity=".6"/><path d="M${CX - 4} ${CY + 32}h8v-5h-8Z" fill="${lit('#a87a42')}"/>` + Array.from({ length:12 }, (_, i) => { const [x, y] = at(i * Math.PI / 6, 22.5); return `<circle cx="${f(x)}" cy="${f(y)}" r="${i % 3 ? 1.5 : 2.6}" fill="${lit(i % 3 ? '#8a4a2a' : '#c8402a')}"/>`; }).join('') + [[hr, 13, 3], [mn, 20, 2.4]].map(([a, l, w]) => `<path d="M${pt(a - .5 / 6, -5)}L${pt(a - .7 / l, l)}L${pt(a + .7 / l, l)}L${pt(a + .5 / 6, -5)}Z" fill="${lit('#8a2a1e')}" stroke="${lit('#8a2a1e')}" stroke-width="${w * .5}" stroke-linejoin="round"/>`).join('') + pin(lit('#f0c050')); }
    case 'chiriludo-ailtsua': { // 六角の氷の板。目盛りは雪の結晶の枝、針は木
      let s = ''; for(let i = 0; i < 6; i++) s += `<g transform="rotate(${i * 60} ${CX} ${CY})"><path d="M${CX} ${CY - 9}V${CY - 25}M${CX} ${CY - 20}l-5 -4M${CX} ${CY - 20}l5 -4M${CX} ${CY - 15}l-4 -3.400M${CX} ${CY - 15}l4 -3.4" stroke="#ffffff" stroke-width="1.7" stroke-linecap="round" fill="none" opacity=".95"/></g><circle cx="${f(at((i + .5) * Math.PI / 3, 22)[0])}" cy="${f(at((i + .5) * Math.PI / 3, 22)[1])}" r="1.5" fill="#fff"/>`; return shd(32) + `<path d="${poly(6, 35, 0)}" fill="${lit('#6fa8cc')}"/><path d="${poly(6, 33, 0)}" fill="${lit('#a9d6ee')}"/><path d="${poly(6, 28, 0)}" fill="${lit('#7fb8da')}" opacity=".6"/><path d="M${pt(-Math.PI / 3, 32)}L${pt(0, 32)}L${pt(Math.PI / 3, 32)}" stroke="#fff" stroke-width="2.2" fill="none" opacity=".8" stroke-linecap="round"/>${s}` + hand(hr, 13, 3.6, lit('#5a3e28')) + hand(mn, 21, 2.4, lit('#5a3e28')) + pin(lit('#c8553a')); }
    case 'tasumenio': { // 船の時計。真鍮の丸窓形、ちょうつがいと留めねじ、白い文字板に24時の内輪
      const b = '#b8863c'; return shd(32) + `<rect x="${CX - 37}" y="${CY - 7}" width="9" height="14" rx="2" fill="${dk(b, .25)}"/><circle cx="${CX + 34}" cy="${CY - 3.5}" r="3" fill="${lit(b)}"/><circle cx="${CX + 34}" cy="${CY + 3.5}" r="3" fill="${lit(b)}"/><circle cx="${CX}" cy="${CY}" r="32" fill="${dk(b, .35)}"/><circle cx="${CX}" cy="${CY}" r="31" fill="${lit(b)}"/><circle cx="${CX}" cy="${CY}" r="29.5" fill="none" stroke="${lt(b, .5)}" stroke-width="1.4"/>${Array.from({ length:8 }, (_, i) => { const [x, y] = at((i + .5) * Math.PI / 4, 27.8); return `<circle cx="${f(x)}" cy="${f(y)}" r="1.5" fill="${dk(b, .4)}"/>`; }).join('')}<circle cx="${CX}" cy="${CY}" r="24.5" fill="${lit('#fbfaf2')}"/>${ticks(20.5, 23.5, ink, 1.1, 2)}<circle cx="${CX}" cy="${CY}" r="13" fill="none" stroke="${lit('#2e7a9a')}" stroke-width="2.4" stroke-dasharray="6.8 6.8"/>` + blade(hr, 13, 2.6, lit('#16344a')) + blade(mn, 20, 1.8, lit('#16344a')) + pin(lit('#e8a030')); }
    case 'fumora-skypill': { // 環の時計。中は空いていて、金の環に都市の点。針は小さなポッド
      const y = '#e8c61a'; return `<circle cx="${CX + 3}" cy="${CY + 5}" r="28" fill="none" stroke="#000" stroke-width="6" opacity=".14" filter="url(#rm-blur3)"/><circle cx="${CX}" cy="${CY}" r="28" fill="none" stroke="${dk(y, .3)}" stroke-width="8"/><circle cx="${CX}" cy="${CY}" r="28" fill="none" stroke="${lit(y)}" stroke-width="6"/><circle cx="${CX}" cy="${CY}" r="18" fill="none" stroke="${lit('#c4cfdf')}" stroke-width="1.6"/>` + Array.from({ length:12 }, (_, i) => { const [x, y2] = at(i * Math.PI / 6, 28); return `<circle cx="${f(x)}" cy="${f(y2)}" r="${i % 3 ? 1.3 : 2.5}" fill="${lit('#ffffff')}"/>`; }).join('') + hand(hr, 17, 2.2, lit('#3a465c'), 0) + hand(mn, 26, 1.5, lit('#3a465c'), 0) + [[hr, 17, 5.4], [mn, 27.5, 4.6]].map(([a, q, s]) => { const [x, y2] = at(a, q); return `<g transform="translate(${f(x)} ${f(y2)}) rotate(${f(a * 180 / Math.PI)})"><ellipse rx="${s}" ry="${s * .62}" fill="${lit('#ffffff')}" stroke="${lit('#3a465c')}" stroke-width="1"/><path d="M${s * .1} ${-s * .4}Q${s * .8} ${-s * .3} ${s * .8} 0H${s * .1}Z" fill="${lit('#6fa8d8')}"/></g>`; }).join('') + `<circle cx="${CX}" cy="${CY}" r="4" fill="${lit('#3a465c')}"/><circle cx="${CX}" cy="${CY}" r="1.8" fill="${lit(y)}"/>`; }
  }
  return null;
}

function tdClockV2(now, lit, dark, wall, accent, CX){
  const CY = 66, r = 25;
  const hr = (now.getHours() % 12 + now.getMinutes() / 60) / 12 * Math.PI * 2, mn = now.getMinutes() / 60 * Math.PI * 2;
  const rim = lit('#6e4a2e'), face = lit('#f3ecdc'), ink = lit('#1e1a16');
  let s = `<circle cx="${CX + 3}" cy="${CY + 5}" r="${r + 6}" fill="#000" opacity=".16" filter="url(#rm-blur3)"/>
    <circle cx="${CX}" cy="${CY}" r="${r + 6}" fill="${rim}"/><circle cx="${CX}" cy="${CY}" r="${r + 6}" fill="none" stroke="#fff" stroke-opacity=".15" stroke-width="1.5"/>
    <circle cx="${CX}" cy="${CY}" r="${r}" fill="${face}"/><circle cx="${CX}" cy="${CY}" r="${r}" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="2"/>`;
  for(let i = 0; i < 60; i++){
    const a = i / 60 * Math.PI * 2, big = i % 5 === 0, r0 = big ? r * .78 : r * .88;
    s += `<line x1="${(CX + Math.sin(a) * r0).toFixed(1)}" y1="${(CY - Math.cos(a) * r0).toFixed(1)}" x2="${(CX + Math.sin(a) * r * .94).toFixed(1)}" y2="${(CY - Math.cos(a) * r * .94).toFixed(1)}" stroke="${ink}" stroke-width="${big ? 1.8 : .6}"/>`;
  }
  s += `<line x1="${CX}" y1="${CY}" x2="${(CX + Math.sin(hr) * 12).toFixed(1)}" y2="${(CY - Math.cos(hr) * 12).toFixed(1)}" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`;
  s += `<line x1="${CX}" y1="${CY}" x2="${(CX + Math.sin(mn) * 19).toFixed(1)}" y2="${(CY - Math.cos(mn) * 19).toFixed(1)}" stroke="${ink}" stroke-width="1.8" stroke-linecap="round"/><circle cx="${CX}" cy="${CY}" r="2.4" fill="${accent}"/>`;
  s += `<path d="M${CX - r * .7} ${CY - r * .45} A${r * .85} ${r * .85} 0 0 1 ${CX + r * .2} ${CY - r * .82}" stroke="#fff" stroke-width="3" fill="none" opacity=".35" stroke-linecap="round"/>`;
  return s;
}

/* ---------- 日めくり（曜日は載せない） ---------- */
function tdHimekuri(now, info, lit, dark, accent, L){
  const ev = info.events[0];
  const line1 = ev ? tdShort(ev.name, 8) : '行事なし';
  const line2 = ev ? (info.events.length > 1 ? `ほか${info.events.length - 1}件` : ev.type)
                   : (info.next ? `次 ${info.next.month}/${info.next.day}（あと${info.next.days}日）` : '');
  const X = 796, Y = 118, W = 92, paper = lit('#faf7ef'), ink = lit('#1c1a18'), red = lit('#c0262d');
  const board = lit('#efe7d6'), head = lit(accent);
  const dayCol = ev ? red : ink;
  return `
    <g class="rm-hot" data-target="rm-card-events" tabindex="0" role="button" aria-label="今日の行事：${ev ? ev.name : '行事なし'}">
      <line x1="${X + W / 2}" y1="100" x2="${X + 14}" y2="${Y}" stroke="${lit('#4a3a2a')}" stroke-width="1"/><line x1="${X + W / 2}" y1="100" x2="${X + W - 14}" y2="${Y}" stroke="${lit('#4a3a2a')}" stroke-width="1"/>
      <circle cx="${X + W / 2}" cy="100" r="2.4" fill="${lit('#8a8f96')}"/>
      <rect x="${X + 3}" y="${Y + 4}" width="${W}" height="150" fill="#000" opacity=".2" filter="url(#rm-blur3)"/>
      <rect x="${X}" y="${Y}" width="${W}" height="24" rx="2" fill="${board}"/>
      <rect x="${X}" y="${Y}" width="${W}" height="5" rx="2" fill="${head}"/>
      <text x="${X + W / 2}" y="${Y + 19}" text-anchor="middle" class="rm-t rm-t-hk-month" fill="${ink}">${now.getMonth() + 1}月</text>
      <path d="M${X + 4} ${Y + 24} l5 3 l5 -3 l5 3 l5 -3 l5 3 l5 -3 l5 3 l5 -3 l5 3 l5 -3 l5 3 l5 -3 l5 3 l5 -3 l5 3 l5 -3 l4 2 L${X + W - 4} ${Y + 28} L${X + 4} ${Y + 28}Z" fill="${paper}" opacity=".85"/>
      <rect x="${X + 4}" y="${Y + 30}" width="${W - 6}" height="118" fill="${dark(paper, .1)}"/>
      <rect x="${X + 3}" y="${Y + 29}" width="${W - 6}" height="117" fill="${dark(paper, .05)}"/>
      <rect x="${X + 2}" y="${Y + 28}" width="${W - 6}" height="116" fill="${paper}"/>
      <text x="${X + W / 2 - 1}" y="${Y + 92}" text-anchor="middle" class="rm-t rm-t-hk-day" fill="${dayCol}">${now.getDate()}</text>
      <line x1="${X + 12}" y1="${Y + 104}" x2="${X + W - 14}" y2="${Y + 104}" stroke="${ink}" stroke-opacity=".25"/>
      <text x="${X + W / 2 - 1}" y="${Y + 120}" text-anchor="middle" class="rm-t rm-t-hk-ev" fill="${ev ? ink : tdMix(ink, paper, .45)}">${line1}</text>
      <text x="${X + W / 2 - 1}" y="${Y + 135}" text-anchor="middle" class="rm-t rm-t-hk-sub" fill="${tdMix(ink, paper, .35)}">${line2}</text>
      ${ev ? `<circle cx="${X + W - 13}" cy="${Y + 40}" r="3.5" fill="${red}" class="rm-pulse-dot"/>` : ''}
      <rect class="rm-hot-ring" x="${X - 4}" y="${Y - 4}" width="${W + 8}" height="156" rx="3"/>
    </g>`;
}

/* ---------- 行灯：畳に置く。中の明かりはアナザニウム灯（火は使わない） ---------- */
function tdAndonV2(on, lit, dark, L){
  const u0 = -1.6, u1 = -1.33, z0 = 3.24, z1 = 3.5, hb = .08, ht = .62;
  const wood = lit('#4a3322'), paperOff = lit('#efe6d2'), paper = on ? '#ffe9bf' : paperOff;
  const side = on ? '#f2cf94' : dark(paperOff, .12);
  const s = [];
  s.push(tdPoly([tdP(u0 - .03, z1 + .03), tdP(u1 + .05, z1 + .03), tdP(u1 + .08, z0 - .06), tdP(u0 - .03, z0 - .06)], `fill="#000" opacity=".25" filter="url(#rm-soft6)"`));
  // 右の側面（見えている面）
  s.push(tdPoly([tdP(u1, z0, ht), tdP(u1, z1, ht), tdP(u1, z1, hb), tdP(u1, z0, hb)], `fill="${side}"`));
  // 正面
  const a = tdP(u0, z0, ht), b = tdP(u1, z0, hb);
  const x0 = a[0], y0 = a[1], x1 = b[0], y1 = b[1], w = x1 - x0, h = y1 - y0;
  s.push(`<rect x="${x0.toFixed(1)}" y="${y0.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${paper}"/>`);
  if(on) s.push(`<rect x="${x0.toFixed(1)}" y="${y0.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="url(#rm-andonin)" class="rm-andon-breathe"/>`);
  // 組子と枠・脚・天板
  s.push(`<rect x="${x0.toFixed(1)}" y="${(y0 + h * .5).toFixed(1)}" width="${w.toFixed(1)}" height="1.6" fill="${wood}"/><rect x="${(x0 + w / 2 - .7).toFixed(1)}" y="${y0.toFixed(1)}" width="1.4" height="${h.toFixed(1)}" fill="${wood}" opacity=".7"/>`);
  s.push(`<rect x="${x0.toFixed(1)}" y="${y0.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="none" stroke="${wood}" stroke-width="3"/>`);
  s.push(tdPoly([tdP(u1, z0, ht), tdP(u1, z1, ht), tdP(u1, z1, hb), tdP(u1, z0, hb)], `fill="none" stroke="${wood}" stroke-width="2"`));
  s.push(tdPoly([tdP(u0 - .01, z1, ht + .015), tdP(u1 + .01, z1, ht + .015), tdP(u1 + .01, z0 - .01, ht + .015), tdP(u0 - .01, z0 - .01, ht + .015)], `fill="${dark(wood, .1)}"`));
  const leg = (u, z) => { const p = tdP(u, z, hb), q = tdP(u + .025, z, 0); return `<rect x="${p[0].toFixed(1)}" y="${p[1].toFixed(1)}" width="${(q[0] - p[0]).toFixed(1)}" height="${(q[1] - p[1]).toFixed(1)}" fill="${wood}"/>`; };
  s.push(leg(u1 - .025, z1), leg(u0, z0), leg(u1 - .025, z0));
  s.push(`<defs><radialGradient id="rm-andonin" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#fff6dc" stop-opacity=".9"/><stop offset="1" stop-color="#ffcf80" stop-opacity="0"/></radialGradient></defs>`);
  return s.join('');
}

/* ---------- 配電盤：アナザニウムの小窓（青白い＝充電済み） ---------- */
function tdAnaPanel(lit, dark, L){
  const X = 870, Y = 300, body = lit('#e4e2da');
  return `<g><title>配電盤 ― 小窓のアナザニウムが青白く光っていれば充電済み</title>
    <rect x="${X + 2}" y="${Y + 3}" width="46" height="62" rx="3" fill="#000" opacity=".16" filter="url(#rm-blur3)"/>
    <rect x="${X}" y="${Y}" width="46" height="62" rx="3" fill="${body}"/><rect x="${X}" y="${Y}" width="46" height="62" rx="3" fill="none" stroke="${dark(body, .18)}"/>
    <rect x="${X + 1}" y="${Y + 1}" width="44" height="1.4" fill="#fff" opacity=".4"/>
    <rect x="${X + 9}" y="${Y + 9}" width="28" height="14" rx="3" fill="#101a2a"/>
    <path d="M${X + 14} ${Y + 22} l0 -7 l2.5 -3 l2.5 3 l0 7Z M${X + 20} ${Y + 22} l0 -10 l2.5 -3 l2.5 3 l0 10Z M${X + 26} ${Y + 22} l0 -6 l2.5 -2.5 l2.5 2.5 l0 6Z" fill="#dff4ff"/><path d="M${X + 22.5} ${Y + 10} v12" stroke="#9fdcff" stroke-width=".6"/>
    <rect x="${X + 9}" y="${Y + 9}" width="28" height="14" rx="3" fill="#7fd8ff" opacity=".35" class="rm-breathe"/>
    <rect x="${X + 9}" y="${Y + 31}" width="28" height="2" fill="${dark(body, .25)}"/><rect x="${X + 9}" y="${Y + 37}" width="20" height="2" fill="${dark(body, .25)}"/>
    <rect x="${X + 18}" y="${Y + 48}" width="10" height="6" rx="1" fill="${dark(body, .2)}"/>
  </g>`;
}

/* ---------- 床の間 ---------- */
// 季節の花（12〜2月 椿、3〜5月 桜、6〜8月 紫陽花、9〜11月 紅葉）
function tdTokoFlower(month){
  if(month === 12 || month <= 2) return { leaf:'#2f5a34', bloom:'#c0262d', kind:'tsubaki' };
  if(month <= 5) return { leaf:'#5b4a3a', bloom:'#f4c4cf', kind:'sakura' };
  if(month <= 8) return { leaf:'#3d6b44', bloom:'#7c95d6', kind:'ajisai' };
  return { leaf:'#5b4a3a', bloom:'#d9632a', kind:'momiji' };
}

function tdTokonomaV2(lit, dark, L, now){
  const s = [];
  const plaster = lit('#e3dccb'), back = dark(plaster, .14);
  const X0 = 946, YB = 467, YF = 500;
  s.push(`<defs>
    <linearGradient id="rm-log" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${lit('#8f7454')}"/><stop offset=".35" stop-color="${lit('#eadbbd')}"/><stop offset=".55" stop-color="${lit('#d9c39d')}"/><stop offset="1" stop-color="${lit('#86694a')}"/></linearGradient>
    <linearGradient id="rm-alcT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".32"/><stop offset=".25" stop-color="#000" stop-opacity="0"/></linearGradient>
    <linearGradient id="rm-alcL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset=".18" stop-color="#000" stop-opacity="0"/></linearGradient>
    <linearGradient id="rm-tokoita" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lit('#7a5634')}"/><stop offset="1" stop-color="${lit('#9a734a')}"/></linearGradient>
  </defs>`);
  // 小壁・落とし掛け
  s.push(`<rect x="${X0}" y="0" width="${1200 - X0}" height="66" fill="${plaster}"/><rect x="${X0}" y="0" width="${1200 - X0}" height="66" fill="url(#rm-plaster)"/>`);
  // 奥の壁（一段奥まっている）
  s.push(`<rect x="${X0}" y="66" width="${1200 - X0}" height="${YB - 66}" fill="${back}"/><rect x="${X0}" y="66" width="${1200 - X0}" height="${YB - 66}" fill="url(#rm-plaster)" opacity=".7"/>`);
  // 床板（上から少し見える）
  s.push(`<rect x="${X0}" y="${YB}" width="${1200 - X0}" height="${YF - YB}" fill="url(#rm-tokoita)"/>`);
  for(let i = 0; i < 5; i++) s.push(`<path d="M${X0} ${YB + 5 + i * 6} Q${X0 + 120} ${YB + 3 + i * 6} 1200 ${YB + 6 + i * 6}" stroke="${lit('#5d3f24')}" stroke-width=".7" opacity=".45" fill="none"/>`);
  // 掛け軸と花
  s.push(tdKakejiku(1064, 92, 74, 270, lit, dark));
  s.push(tdIkebana(now, lit, dark));
  // 奥まった所の陰
  s.push(`<rect x="${X0}" y="66" width="${1200 - X0}" height="${YF - 66}" fill="url(#rm-alcT)"/><rect x="${X0}" y="66" width="${1200 - X0}" height="${YF - 66}" fill="url(#rm-alcL)"/>`);
  s.push(`<rect x="${X0}" y="54" width="${1200 - X0}" height="13" fill="${lit('#8a6844')}"/><rect x="${X0}" y="54" width="${1200 - X0}" height="1.5" fill="#fff" opacity=".2"/><rect x="${X0}" y="66" width="${1200 - X0}" height="2" fill="#000" opacity=".25"/>`);
  // 床框（黒漆）
  s.push(`<rect x="${X0}" y="${YF}" width="${1200 - X0}" height="20" fill="${lit('#1d1a19')}"/><rect x="${X0}" y="${YF}" width="${1200 - X0}" height="2" fill="#fff" opacity=".28"/><rect x="${X0}" y="${YF + 6}" width="${1200 - X0}" height="1" fill="#fff" opacity=".08"/>`);
  // 床柱（北山杉の磨き丸太）
  s.push(`<rect x="924" y="0" width="24" height="520" fill="url(#rm-log)"/>`);
  const r = tdRand('kitayama');
  let shibo = '';
  for(let i = 0; i < 5; i++){ const x = 928 + r() * 16; shibo += `<path d="M${x.toFixed(1)} 0 C${(x + 3).toFixed(1)} 150 ${(x - 3).toFixed(1)} 330 ${(x + 1).toFixed(1)} 520" stroke="${lit('#7a5e40')}" stroke-width=".8" opacity=".35" fill="none"/>`; }
  s.push(shibo);
  s.push(`<rect x="948" y="0" width="6" height="520" fill="#000" opacity=".12"/>`);
  return s.join('');
}

// 掛け軸。各部の高さは実物の比率に合わせる（一文字は上が下の2倍、風帯は天と同じ長さ）
function tdKakejiku(cx, top, W, H, lit, dark){
  const x = cx - W / 2;
  const ten = lit('#4f5a63'), chu = lit('#8b7b52'), ichi = lit('#b8953f'), honshi = lit('#eee3c8'), jiku = lit('#2a211b');
  const hTen = 50, hChuU = 24, hIchiU = 8, hHon = 136, hIchiD = 4, hChuD = 12;
  const y1 = top + hTen, y2 = y1 + hChuU, y3 = y2 + hIchiU, y4 = y3 + hHon, y5 = y4 + hIchiD, y6 = y5 + hChuD, yb = top + H;
  const m = 7; // 中廻しの柱の幅
  const s = [];
  s.push(`<rect x="${x + 4}" y="${top + 6}" width="${W}" height="${H}" fill="#000" opacity=".22" filter="url(#rm-blur3)"/>`);
  // 掛緒
  s.push(`<path d="M${cx - 16} ${top} L${cx} ${top - 26} L${cx + 16} ${top}" stroke="${lit('#3a2e24')}" stroke-width="1.2" fill="none"/>`);
  s.push(`<rect x="${x}" y="${top}" width="${W}" height="${H}" fill="${ten}"/>`);
  s.push(`<rect x="${x}" y="${y1}" width="${W}" height="${y6 - y1}" fill="${chu}"/>`);
  // 中廻しの細かな地紋
  let mon = '';
  for(let yy = y1 + 4; yy < y6; yy += 7) for(let xx = x + 3 + ((yy / 7) % 2) * 3; xx < x + W - 2; xx += 6) mon += `<circle cx="${xx.toFixed(1)}" cy="${yy.toFixed(1)}" r=".7" fill="${dark(chu, .25)}"/>`;
  s.push(mon);
  s.push(`<rect x="${x + m}" y="${y2}" width="${W - m * 2}" height="${hIchiU}" fill="${ichi}"/><rect x="${x + m}" y="${y4}" width="${W - m * 2}" height="${hIchiD}" fill="${ichi}"/>`);
  s.push(`<rect x="${x + m}" y="${y3}" width="${W - m * 2}" height="${hHon}" fill="${honshi}"/>`);
  s.push(tdSumiSho(x + m, y3, W - m * 2, hHon, lit));
  // 八双と風帯（天を縦に三等分する位置）・露
  s.push(`<rect x="${x - 1}" y="${top - 2}" width="${W + 2}" height="5" rx="2" fill="${jiku}"/>`);
  [W / 3, W * 2 / 3].forEach(fx => {
    const fxp = x + fx - 3;
    s.push(`<rect x="${fxp.toFixed(1)}" y="${top + 3}" width="6" height="${hTen - 3}" fill="${ichi}"/><rect x="${fxp.toFixed(1)}" y="${top + 3}" width="1" height="${hTen - 3}" fill="#000" opacity=".2"/>`);
    s.push(`<path d="M${(fxp + .5).toFixed(1)} ${y1} l-.5 4 M${(fxp + 5.5).toFixed(1)} ${y1} l.5 4" stroke="${lit('#f4f1ea')}" stroke-width="1.4"/>`);
  });
  // 軸棒と軸先
  s.push(`<rect x="${x - 1}" y="${yb - 5}" width="${W + 2}" height="7" rx="3" fill="${jiku}"/><rect x="${x - 7}" y="${yb - 5}" width="7" height="7" rx="2" fill="${lit('#3b2f27')}"/><rect x="${x + W}" y="${yb - 5}" width="7" height="7" rx="2" fill="${lit('#3b2f27')}"/>`);
  return s.join('');
}

// 本紙：龍の書の言葉を墨で書いた一行書（龍教の龍は姿を持たないので、絵にはしない）
function tdSumiSho(x, y, w, h, lit){
  const ink = lit('#1b1c20');
  const cx = x + w / 2;
  return `<text x="${(cx + 7).toFixed(1)}" y="${(y + 10).toFixed(1)}" class="rm-t rm-t-sho" fill="${ink}" style="writing-mode:vertical-rl" opacity=".92">龍とは姿ではない</text>
    <text x="${(cx - 12).toFixed(1)}" y="${(y + 46).toFixed(1)}" class="rm-t rm-t-sho rm-t-sho-s" fill="${ink}" style="writing-mode:vertical-rl" opacity=".9">理である</text>
    <rect x="${(cx - 17).toFixed(1)}" y="${(y + h - 22).toFixed(1)}" width="6" height="6" fill="${lit('#b71c1c')}" opacity=".85"/>
    <rect x="${(cx - 17).toFixed(1)}" y="${(y + h - 14).toFixed(1)}" width="6" height="6" fill="none" stroke="${lit('#b71c1c')}" stroke-width="1.2" opacity=".85"/>`;
}

function tdIkebana(now, lit, dark){
  const f = tdTokoFlower(now.getMonth() + 1);
  const bx = 1148, by = 486, vase = lit('#2f3a46');
  const s = [];
  s.push(`<ellipse cx="${bx + 2}" cy="${by + 2}" rx="18" ry="3" fill="#000" opacity=".25"/>`);
  s.push(`<path d="M${bx - 10} ${by} Q${bx - 15} ${by - 26} ${bx - 6} ${by - 38} L${bx + 6} ${by - 38} Q${bx + 15} ${by - 26} ${bx + 10} ${by}Z" fill="${vase}"/><path d="M${bx - 6} ${by - 34} q-4 14 -2 30" stroke="#fff" stroke-width="1.5" opacity=".18" fill="none"/>`);
  const leaf = lit(f.leaf), bloom = lit(f.bloom), stem = lit('#4a3a2a');
  // 主枝は左上へ大きく、添えを右へ（花の向きは床柱の反対ではなく、部屋の中へ）
  // 枝は掛け軸にかからない高さまで
  s.push(`<path d="M${bx} ${by - 38} C${bx - 8} ${by - 66} ${bx - 34} ${by - 84} ${bx - 60} ${by - 96} M${bx} ${by - 38} C${bx + 8} ${by - 56} ${bx + 18} ${by - 64} ${bx + 32} ${by - 68}" stroke="${stem}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`);
  const at = [[bx - 24, by - 78], [bx - 44, by - 90], [bx - 60, by - 96], [bx + 18, by - 62], [bx + 32, by - 68], [bx - 8, by - 58]];
  at.forEach(([px, py], i) => {
    if(f.kind === 'tsubaki'){
      s.push(`<ellipse cx="${px + 6}" cy="${py + 3}" rx="7" ry="3.4" fill="${leaf}" transform="rotate(${i * 50} ${px} ${py})"/>`);
      if(i % 2 === 0) s.push(`<circle cx="${px}" cy="${py}" r="5" fill="${bloom}"/><circle cx="${px}" cy="${py}" r="1.8" fill="${lit('#f0c84a')}"/>`);
    } else if(f.kind === 'sakura'){
      for(let k = 0; k < 3; k++) s.push(`<circle cx="${px + (k - 1) * 4}" cy="${py + (k % 2) * 3}" r="2.8" fill="${bloom}"/>`);
    } else if(f.kind === 'ajisai'){
      if(i % 2 === 0) for(let k = 0; k < 7; k++) s.push(`<circle cx="${(px + Math.cos(k) * 5).toFixed(1)}" cy="${(py + Math.sin(k) * 4).toFixed(1)}" r="2.6" fill="${bloom}"/>`);
      else s.push(`<ellipse cx="${px}" cy="${py}" rx="8" ry="4" fill="${leaf}"/>`);
    } else {
      s.push(`<path d="M${px} ${py} l-5 -2 l4 -1 l-1 -5 l3 4 l2 -6 l2 6 l3 -4 l-1 5 l4 1 l-5 2Z" fill="${bloom}"/>`);
    }
  });
  return s.join('');
}

/* ---------- 床（第2版・畳以外）：一点透視で、材質ごとの張り方 ---------- */
// 板張り＝奥へ向かう板で継ぎ目は互い違い／甲板＝横に渡した板とすき間／金属＝1m角の鋼板と鋲／
// 石＝馬目地（半分ずらし）／大理石＝目地をそろえた大判に筋模様／市松＝45cm角の白黒／絨毯＝斜めの柄と染み／氷＝ずらし積みの氷のブロック
function tdFloorV2(type, baseHex, lit, dark){
  const s = [];
  const ZN = 2.3, ZB = 4, U = 4.4;
  const r = tdRand('floor:' + type + baseHex);
  const base = lit(baseHex);
  const vary = k => tdMix(base, r() < .5 ? '#000000' : '#ffffff', r() * k);
  const quad = (u0, u1, z0, z1, fill, extra) => tdPoly([tdP(u0, z1), tdP(u1, z1), tdP(u1, z0), tdP(u0, z0)], `fill="${fill}"${extra ? ' ' + extra : ''}`);
  s.push(quad(-U, U, ZN, ZB, base));
  switch(type){
    case 'wood': {
      const w = .16;
      for(let u = -U; u < U; u += w){
        let z = ZB, first = true;
        while(z > ZN){ const len = first ? .3 + r() * 2.2 : 1.6 + r() * 1.2; const z2 = Math.max(ZN, z - len); s.push(quad(u, u + w, z2, z, vary(.1))); z = z2; first = false; }
      }
      break;
    }
    case 'deck': {
      const w = .13;
      for(let z = ZB; z > ZN; z -= w){
        for(let u = -U - r() * 2; u < U;){ const len = 2 + r() * 1.6; s.push(quad(u, u + len, z - w + .012, z, vary(.1))); u += len; }
      }
      break;
    }
    case 'metal': {
      const w = 1;
      for(let z = ZB; z > ZN; z -= w) for(let u = -U; u < U; u += w){
        s.push(quad(u, u + w, Math.max(ZN, z - w), z, vary(.07)));
        [[.06, .06], [w - .06, .06]].forEach(([du, dz]) => { const p = tdP(u + du, z - dz); s.push(`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(TD_P.f * .012 / (z - dz)).toFixed(2)}" fill="${dark(base, .35)}"/>`); });
      }
      break;
    }
    case 'stone': {
      const w = .55;
      for(let z = ZB, k = 0; z > ZN; z -= w, k++) for(let u = -U + (k % 2) * w / 2; u < U; u += w) s.push(quad(u, u + w, Math.max(ZN, z - w), z, vary(.12)));
      break;
    }
    case 'marble': {
      const w = .9;
      for(let z = ZB; z > ZN; z -= w) for(let u = -U; u < U; u += w){
        s.push(quad(u, u + w, Math.max(ZN, z - w), z, vary(.05)));
        const a = tdP(u + r() * w, z - r() * w * .3), m = tdP(u + r() * w, z - w * .5), b = tdP(u + r() * w, z - w * (.7 + r() * .3));
        s.push(`<path d="M${tdPt(a)} Q${tdPt(m)} ${tdPt(b)}" stroke="${dark(base, .18)}" stroke-width=".7" fill="none" opacity=".45"/>`);
      }
      break;
    }
    case 'checker': {
      const w = .45, blk = lit('#2a2a2e');
      for(let z = ZB, k = 0; z > ZN; z -= w, k++) for(let u = -U, j = 0; u < U; u += w, j++) s.push(quad(u, u + w, Math.max(ZN, z - w), z, (k + j) % 2 ? blk : base));
      s.push(`<defs><linearGradient id="rm-gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>`);
      s.push(quad(-U, U, ZN, ZB, 'url(#rm-gloss)'));
      break;
    }
    case 'carpet': {
      // 斜めの格子柄（床の上で45度の線を2方向）
      let g = '';
      for(let c = -8; c < 8; c += .4){
        g += `M${tdPt(tdP(c, ZB))} L${tdPt(tdP(c + ZN - ZB, ZN))} M${tdPt(tdP(c, ZB))} L${tdPt(tdP(c - ZN + ZB, ZN))} `;
      }
      s.push(`<path d="${g}" stroke="${tdMix(base, '#ffffff', .25)}" stroke-width=".7" opacity=".35" fill="none"/>`);
      for(let i = 0; i < 5; i++){
        const u = -2.5 + r() * 5, z = 2.6 + r() * 1.3, p = tdP(u, z);
        s.push(`<ellipse cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" rx="${(TD_P.f * (.15 + r() * .25) / z).toFixed(1)}" ry="${(TD_P.f * (.05 + r() * .06) / z).toFixed(1)}" fill="${dark(base, .22)}" opacity=".45"/>`);
      }
      break;
    }
    case 'ice': {
      const w = .9, d = .6;
      for(let z = ZB, k = 0; z > ZN; z -= d, k++) for(let u = -U + (k % 2) * w / 2; u < U; u += w)
        s.push(quad(u + .01, u + w - .01, Math.max(ZN, z - d + .01), z - .01, tdMix(base, '#ffffff', r() * .25), 'stroke="#ffffff" stroke-opacity=".7" stroke-width="1"'));
      s.push(`<defs><linearGradient id="rm-icesheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>`);
      s.push(quad(-U, U, ZN, ZB, 'url(#rm-icesheen)'));
      break;
    }
  }
  return s.join('');
}

/* ---------- 床に落ちる光（家具より先に描く） ---------- */
function tdFloorLightV2(st, id, ph, wx, G){
  const L = ph.light, N = 1 - L, { WX, WY, WW, WH } = G;
  const clearish = ['clear', 'partly', 'managed', 'dome', 'indoor'].includes(wx.kind);
  const u0 = (WX - 600) / 200, u1 = (WX + WW - 600) / 200, mid = (WX + WW / 2 - 600) / 200, shift = .45, zf = 3.05;
  const patch = (a, b) => tdPoly([tdP(a, 4), tdP(b, 4), tdP(b + shift, zf), tdP(a + shift, zf)], '');
  const split = ['plain', 'arch', 'wide', 'shoji', 'heavy'].includes(st.window);
  const shape = split ? patch(u0, mid - .02) + patch(mid + .02, u1) : patch(u0, u1);
  const s = [];
  const sunColor = tdMix('#fff4d8', ph.bottom, .45);
  s.push(`<defs><linearGradient id="rm-v2sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sunColor}" stop-opacity="1"/><stop offset="1" stop-color="${sunColor}" stop-opacity=".25"/></linearGradient></defs>`);
  const noSun = ['sertcity', 'garhyura', 'maimok'].includes(id) || st.lamp === 'ceiling';
  const sun = !noSun && L > .3 ? (L - .3) * (clearish ? .55 : .2) : 0;
  const glowAmt = id === 'garhyura' ? .7 : (id === 'maimok' ? .75 : N);
  const g = [];
  if(sun > .01) g.push(`<g fill="url(#rm-v2sun)" opacity="${sun.toFixed(3)}" filter="url(#rm-blur3)">${shape}</g>`);
  if(glowAmt > .3) g.push(`<g fill="${st.glow}" opacity="${(glowAmt * .1).toFixed(3)}" filter="url(#rm-blur3)">${shape}</g>`);
  if(g.length) s.push(`<g style="mix-blend-mode:screen" pointer-events="none">${g.join('')}</g>`);
  // 壁ぎわの陰と、床の奥・手前の暗さ（家具の下に入るよう、ここで描く）
  s.push(`<rect x="0" y="440" width="1200" height="80" fill="url(#rm-ao)" pointer-events="none"/><rect x="0" y="520" width="1200" height="100" fill="url(#rm-floorfade)" pointer-events="none"/>`);
  return s.join('');
}

/* ---------- 机（第2版）：壁ぎわに置いた机を遠近で描く ---------- */
// 机の上の物は、元の絵（天板の高さ y=452、奥の壁と同じ大きさ）で描いてから、TD_DESK.xf で机の上へ移す
const TD_DESK = { u0:-1.2, u1:1.7, z0:3.55, z1:4, zi:3.8, h:.55 };
TD_DESK.s = 4 / TD_DESK.zi;
TD_DESK.y = TD_P.hy + TD_P.f * (TD_P.eye - TD_DESK.h) / TD_DESK.zi;
TD_DESK.xf = `translate(600 ${TD_DESK.y.toFixed(1)}) scale(${TD_DESK.s.toFixed(4)}) translate(-600 -452)`;
// 家具の配置（国ごと）。窓・棚・壁の小物・時計・机の位置を、絵の部品ごと動かす。
//   wx：窓の左端 / feat・wall：棚と壁の小物の移動 / cc：時計とカレンダーの横移動 / u：机の左右の端
//   lamp・prop・term：机の上の灯り・小物・端末の横移動
const TD_MIRROR = 'translate(1200 0) scale(-1 1)';
const TD_LAYOUT_A = { u:[-1.35, 1.34], lamp:-70, prop:-55, term:-58 };                                              // 棚は右。机は窓の下、棚の手前で終わる
const TD_LAYOUT_B = { wx:330, feat:'translate(-905 0)', cc:229, u:[-.2, 2.6], lamp:165, prop:172, term:223 };       // 棚は左、窓は中央、机は右
const TD_LAYOUT_C = { wx:310, cc:-641, u:[-2.6, -.2], lamp:-85, prop:-200, term:-622 };                             // 机は左の角、窓は中央、棚は右
const TD_LAYOUT = {
  kyuma: TD_LAYOUT_A, larliafrus: TD_LAYOUT_A,
  orgaron: Object.assign({}, TD_LAYOUT_A, { u:[-1.35, 1.24], lamp:-95, prop:-92, term:-80 }),
  wonhead: Object.assign({}, TD_LAYOUT_A, { prop:-78 }),
  belnea: Object.assign({}, TD_LAYOUT_B, { feat:'translate(-900 0)', wall:TD_MIRROR, holes:-900 }),
  'fumora-skypill': Object.assign({}, TD_LAYOUT_B, { feat:'translate(-912 0)', wall:'translate(1138 0)', cc:252, term:211 }),
  maimok: Object.assign({}, TD_LAYOUT_B, { feat:TD_MIRROR, wall:'translate(1132 0)', term:204 }),
  sanrudo: Object.assign({}, TD_LAYOUT_B, { wx:372, cc:266, term:224, holes:-905 }),
  sertcity: Object.assign({}, TD_LAYOUT_B, { wall:'translate(1148 0)', cc:222 }),
  yuretsuea: Object.assign({}, TD_LAYOUT_B, { wx:342, feat:'translate(-914 0)', wall:'translate(1142 0)', cc:229, term:210 }),
  'chiriludo-ailtsua': TD_LAYOUT_C, hubert: Object.assign({}, TD_LAYOUT_C, { catX:490 }), tasumenio: Object.assign({}, TD_LAYOUT_C, { cc:'translate(-641 14)' })
};
const TD_DESK_BASE = { u0:TD_DESK.u0, u1:TD_DESK.u1 };
function tdUseLayout(id, on){
  const y = (on && TD_LAYOUT[id]) || {};
  TD_DESK.u0 = y.u ? y.u[0] : TD_DESK_BASE.u0; TD_DESK.u1 = y.u ? y.u[1] : TD_DESK_BASE.u1;
  TD_DESK.lamp = y.lamp || 0; TD_DESK.prop = y.prop || 0; TD_DESK.term = y.term || 0;
  return y;
}
const tdMove = (t, svg) => t ? `<g transform="${typeof t === 'number' ? `translate(${t} 0)` : t}">${svg}</g>` : svg;
const tdDeskPt = (x, y) => [600 + (x - 600) * TD_DESK.s, TD_DESK.y + (y - 452) * TD_DESK.s];

function tdDeskV2(type, top, lit, dark){
  const { u0, u1, z0, z1, h } = TD_DESK;
  const th = type === 'workbench' || type === 'rustic' ? .065 : (type === 'bench' ? .025 : .035);
  const edge = dark(top, .3), leg = dark(top, .22), s = [];
  const Q = (a, b, c, d, f, x) => tdPoly([a, b, c, d], `fill="${f}"${x ? ' ' + x : ''}`);
  s.push(Q(tdP(u0, z1 + .02), tdP(u1 + .05, z1 + .02), tdP(u1 + .1, z0 - .1), tdP(u0 - .02, z0 - .1), '#000', 'opacity=".22" filter="url(#rm-soft6)"'));
  const lw = type === 'bench' ? .03 : (type === 'workbench' || type === 'rustic' ? .075 : .045);
  const legAt = (u, z, x) => { const a = tdP(u, z, h - th), b = tdP(u + lw, z, 0); return `<rect x="${a[0].toFixed(1)}" y="${a[1].toFixed(1)}" width="${(b[0] - a[0]).toFixed(1)}" height="${(b[1] - a[1]).toFixed(1)}" fill="${x || leg}"/>`; };
  s.push(legAt(u0 + .06, z1 - .05), legAt(u1 - .06 - lw, z1 - .05));
  if(type === 'workbench'){
    // 下の棚板
    s.push(Q(tdP(u0 + .06, z1 - .05, .14), tdP(u1 - .06, z1 - .05, .14), tdP(u1 - .06, z0 + .05, .14), tdP(u0 + .06, z0 + .05, .14), dark(top, .1)));
    s.push(Q(tdP(u0 + .06, z0 + .05, .14), tdP(u1 - .06, z0 + .05, .14), tdP(u1 - .06, z0 + .05, .11), tdP(u0 + .06, z0 + .05, .11), edge));
  }
  if(type === 'bench'){
    const a = tdP(u0 + .08, z0 + .04, h - th - .02), b = tdP(u1 - .08, z0 + .04, .05), c = tdP(u1 - .08, z0 + .04, h - th - .02), d = tdP(u0 + .08, z0 + .04, .05);
    s.push(`<path d="M${tdPt(a)} L${tdPt(b)} M${tdPt(c)} L${tdPt(d)}" stroke="${leg}" stroke-width="2.4"/>`);
  }
  s.push(legAt(u0 + .04, z0 + .03), legAt(u1 - .04 - lw, z0 + .03));
  // 天板
  const c = type === 'round' ? .08 : 0;
  const topPts = c ? [tdP(u0 + c, z1, h), tdP(u1 - c, z1, h), tdP(u1, z1 - c, h), tdP(u1, z0 + c, h), tdP(u1 - c, z0, h), tdP(u0 + c, z0, h), tdP(u0, z0 + c, h), tdP(u0, z1 - c, h)]
                   : [tdP(u0, z1, h), tdP(u1, z1, h), tdP(u1, z0, h), tdP(u0, z0, h)];
  s.push(tdPoly(topPts, `fill="${top}"`));
  s.push(`<defs><linearGradient id="rm-dtop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/></linearGradient></defs>`);
  s.push(tdPoly(topPts, 'fill="url(#rm-dtop)"'));
  s.push(Q(tdP(u0 + c, z0, h), tdP(u1 - c, z0, h), tdP(u1 - c, z0, h - th), tdP(u0 + c, z0, h - th), edge));
  if(type === 'table'){
    // 食卓の布（手前に少し垂れる）
    const cl = lit('#f3ead9');
    s.push(Q(tdP(u0 + .3, z1 - .02, h + .002), tdP(u1 - .3, z1 - .02, h + .002), tdP(u1 - .3, z0 - .005, h + .002), tdP(u0 + .3, z0 - .005, h + .002), cl));
    s.push(Q(tdP(u0 + .3, z0 - .005, h + .002), tdP(u1 - .3, z0 - .005, h + .002), tdP(u1 - .3, z0 - .005, h - .1), tdP(u0 + .3, z0 - .005, h - .1), dark(cl, .08)));
  }
  if(type === 'rustic'){
    // 一枚板の木目（天板と木口）と、脚をつなぐ貫
    const r = tdRand('rustic-desk');
    let g = '';
    for(let i = 0; i < 7; i++){ const z = z0 + .03 + r() * (z1 - z0 - .06), w = (r() - .5) * .04; g += `M${tdPt(tdP(u0 + .04, z, h))} Q${tdPt(tdP((u0 + u1) / 2, z + w, h))} ${tdPt(tdP(u1 - .04, z, h))} `; }
    s.push(`<path d="${g}" stroke="${dark(top, .28)}" stroke-width=".8" fill="none" opacity=".5"/>`);
    let f = '';
    for(let i = 0; i < 3; i++){ const hh = h - th * (.25 + i * .25); f += `M${tdPt(tdP(u0 + .02, z0, hh))} Q${tdPt(tdP((u0 + u1) / 2, z0, hh + (r() - .5) * .01))} ${tdPt(tdP(u1 - .02, z0, hh))} `; }
    s.push(`<path d="${f}" stroke="${dark(top, .5)}" stroke-width=".7" fill="none" opacity=".5"/>`);
    s.push(Q(tdP(u0 + .08, z0 + .05, .16), tdP(u1 - .08, z0 + .05, .16), tdP(u1 - .08, z0 + .05, .13), tdP(u0 + .08, z0 + .05, .13), leg));
  }
  s.push(`<path d="M${tdPt(tdP(u0 + c, z0, h))} L${tdPt(tdP(u1 - c, z0, h))}" stroke="#fff" stroke-width="1" opacity=".22"/>`);
  return s.join('');
}

/* ---------- 日めくり（ニポラン以外）：留め具や紙の状態を国ごとに ---------- */
function tdDayCalV2(style, now, info, lit, dark, accent, L){
  const ev = info.events[0];
  const line1 = ev ? tdShort(ev.name, 8) : '行事なし';
  const line2 = ev ? (info.events.length > 1 ? `ほか${info.events.length - 1}件` : ev.type)
                   : (info.next ? `次 ${info.next.month}/${info.next.day}（あと${info.next.days}日）` : '');
  const X = 790, Y = 112, W = 92;
  const paperC = style === 'pinned' ? '#d9d4c4' : (style === 'torn' ? '#eadde4' : '#faf7ef');
  const paper = lit(paperC), ink = lit('#1c1a18'), red = lit('#c0262d'), head = style === 'pinned' ? lit('#5a1414') : lit(accent);
  const tf = style === 'torn' ? ` transform="rotate(-5 ${X + W / 2} ${Y})"` : '';
  let top;
  if(style === 'pinned'){
    top = `<circle cx="${X + W / 2}" cy="${Y + 6}" r="3.4" fill="${lit('#8a8f96')}"/><circle cx="${X + W / 2 - 1}" cy="${Y + 5}" r="1.2" fill="#fff" opacity=".5"/>`;
  } else {
    // 金属のクリップで留めた紙の束
    top = `<rect x="${X + W / 2 - 18}" y="${Y - 6}" width="36" height="12" rx="3" fill="${lit('#9aa0a8')}"/><rect x="${X + W / 2 - 18}" y="${Y - 6}" width="36" height="3" rx="1.5" fill="#fff" opacity=".35"/><circle cx="${X + W / 2}" cy="${Y - 14}" r="2.2" fill="${lit('#8a8f96')}"/><path d="M${X + W / 2} ${Y - 14} L${X + W / 2} ${Y - 6}" stroke="${lit('#6a6f76')}" stroke-width="1.2"/>`;
  }
  const torn = style === 'torn' ? `<path d="M${X + W - 28} ${Y + 134} l6 -5 l4 3 l6 -7 l4 2 l6 -8 L${X + W} ${Y + 134}Z" fill="${lit('#d9c3cf')}"/>` : '';
  return `
    <g class="rm-hot" data-target="rm-card-events" tabindex="0" role="button" aria-label="今日の行事：${ev ? ev.name : '行事なし'}"><g${tf}>
      <rect x="${X + 3}" y="${Y + 4}" width="${W}" height="132" fill="#000" opacity=".2" filter="url(#rm-blur3)"/>
      <rect x="${X + 3}" y="${Y + 3}" width="${W - 2}" height="132" fill="${dark(paper, .12)}"/>
      <rect x="${X + 1.5}" y="${Y + 1.5}" width="${W - 1}" height="132" fill="${dark(paper, .06)}"/>
      <rect x="${X}" y="${Y}" width="${W}" height="132" fill="${paper}"/>
      <rect x="${X}" y="${Y}" width="${W}" height="20" fill="${head}"/>
      <text x="${X + W / 2}" y="${Y + 15}" text-anchor="middle" class="rm-t rm-t-hk-month" fill="${tdContrast(head)}">${now.getMonth() + 1}月</text>
      <text x="${X + W / 2 - 1}" y="${Y + 78}" text-anchor="middle" class="rm-t rm-t-hk-day" fill="${ev ? red : ink}">${now.getDate()}</text>
      <line x1="${X + 12}" y1="${Y + 90}" x2="${X + W - 12}" y2="${Y + 90}" stroke="${ink}" stroke-opacity=".25"/>
      <text x="${X + W / 2 - 1}" y="${Y + 107}" text-anchor="middle" class="rm-t rm-t-hk-ev" fill="${ev ? ink : tdMix(ink, paper, .45)}">${line1}</text>
      <text x="${X + W / 2 - 1}" y="${Y + 122}" text-anchor="middle" class="rm-t rm-t-hk-sub" fill="${tdMix(ink, paper, .35)}">${line2}</text>
      ${top}${torn}
      ${ev ? `<circle cx="${X + W - 12}" cy="${Y + 32}" r="3.5" fill="${red}" class="rm-pulse-dot"/>` : ''}
      <rect class="rm-hot-ring" x="${X - 4}" y="${Y - 8}" width="${W + 8}" height="146" rx="3"/>
    </g></g>`;
}

/* ---------- 光と影（第2版） ---------- */
function tdLightV2(st, ph, wx, lampOn, G, ctx){
  const L = ph.light, N = 1 - L, NR = 1 - ctx.roomL, id = ctx.id, { WX, WY, WW, WH } = G;
  const tint = tdMix('#3c4a7c', ph.bottom, .2);
  const s = [];
  // 暗くしない所：窓の外、明かりそのもの、画面
  const holes = [];
  if(st.window === 'arch') holes.push(`<path d="M${WX} ${WY + WH} L${WX} ${WY + 90} Q${WX} ${WY - 28} ${WX + WW / 2} ${WY - 28} Q${WX + WW} ${WY - 28} ${WX + WW} ${WY + 90} L${WX + WW} ${WY + WH}Z" fill="#000"/>`);
  else holes.push(`<rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" rx="${(st.window === 'round' || st.window === 'jalousie') ? 80 : (st.window === 'rounded' ? 26 : 0)}" fill="#000"/>`);
  if(st.lamp === 'andon' && lampOn) holes.push(tdPoly([tdP(-1.6, 3.24, .62), tdP(-1.33, 3.24, .62), tdP(-1.33, 3.5, .62), tdP(-1.33, 3.5, .08), tdP(-1.33, 3.24, .08), tdP(-1.6, 3.24, .08)], 'fill="#000"'));
  if(st.terminal !== 'offline'){
    if(st.desk === 'zataku') holes.push(`<rect x="727" y="407" width="126" height="49" fill="#000"/>`);
    else { const a = tdDeskPt(752 + TD_DESK.term, 362), b = tdDeskPt(922 + TD_DESK.term, 428); holes.push(`<rect x="${a[0].toFixed(1)}" y="${a[1].toFixed(1)}" width="${(b[0] - a[0]).toFixed(1)}" height="${(b[1] - a[1]).toFixed(1)}" fill="#000"/>`); }
  }
  // 夜も明かりが点いている棚：ベルネアの槽、サンルドの仮面のケース
  if(id === 'belnea') [[940, 93, 104, 91], [1058, 81, 104, 103], [940, 235, 142, 97], [940, 365, 222, 129]].forEach(([x, y, w, h]) => holes.push(`<rect x="${x + (ctx.lay.holes || 0)}" y="${y}" width="${w}" height="${h}" fill="#3a3a3a"/>`));
  if(id === 'sanrudo') holes.push(`<rect x="${938 + (ctx.lay.holes || 0)}" y="190" width="224" height="162" fill="#7a7a7a"/>`);
  if(id === 'niporan') holes.push(`<rect x="879" y="309" width="28" height="14" fill="#000"/>`);
  s.push(`<defs><mask id="rm-v2mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="620"><rect width="1200" height="620" fill="#fff"/>${holes.join('')}</mask>
    <radialGradient id="rm-v2warm"><stop offset="0" stop-color="#ffcf8a" stop-opacity="1"/><stop offset=".4" stop-color="#ffb86a" stop-opacity=".35"/><stop offset="1" stop-color="#ffb86a" stop-opacity="0"/></radialGradient>
    <radialGradient id="rm-v2cool"><stop offset="0" stop-color="#bfe4ff" stop-opacity="1"/><stop offset="1" stop-color="#bfe4ff" stop-opacity="0"/></radialGradient>
    <radialGradient id="rm-v2ana"><stop offset="0" stop-color="#a8ecff" stop-opacity="1"/><stop offset=".45" stop-color="#6fc8ff" stop-opacity=".3"/><stop offset="1" stop-color="#6fc8ff" stop-opacity="0"/></radialGradient>
    <radialGradient id="rm-v2pink"><stop offset="0" stop-color="#ff9fd0" stop-opacity="1"/><stop offset="1" stop-color="#ff9fd0" stop-opacity="0"/></radialGradient>
    <radialGradient id="rm-v2hika"><stop offset="0" stop-color="#8fd8ff" stop-opacity="1"/><stop offset="1" stop-color="#8fd8ff" stop-opacity="0"/></radialGradient>
    <radialGradient id="rm-v2glow"><stop offset="0" stop-color="${st.glow}" stop-opacity="1"/><stop offset="1" stop-color="${st.glow}" stop-opacity="0"/></radialGradient>
    <radialGradient id="rm-v2sunglow"><stop offset="0" stop-color="${tdMix('#fff3d8', ph.bottom, .35)}" stop-opacity=".9"/><stop offset="1" stop-color="#fff3d8" stop-opacity="0"/></radialGradient>
    <radialGradient id="rm-v2corner" cx=".5" cy=".42" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2a2018" stop-opacity=".55"/></radialGradient>
  </defs>`);
  // 部屋の隅は窓から遠いので暗い（昼も）
  s.push(`<rect width="1200" height="620" fill="url(#rm-v2corner)" opacity="${(.35 + .25 * L).toFixed(2)}" style="mix-blend-mode:multiply" mask="url(#rm-v2mask)" pointer-events="none"/>`);
  // 1. 暗くする層（部屋の明るさで決める。空の色も少し拾う）
  const darkAmt = Math.max(0, NR - .1) * .95;
  if(darkAmt > .01) s.push(`<rect width="1200" height="620" fill="${tint}" opacity="${darkAmt.toFixed(3)}" style="mix-blend-mode:multiply" mask="url(#rm-v2mask)" pointer-events="none"/>`);
  // 朝夕は空の色が部屋にも入る
  const duskK = st.lamp === 'ceiling' ? 0 : Math.max(0, 1 - Math.abs(L - .55) / .42);
  if(duskK > .01) s.push(`<rect width="1200" height="620" fill="${tdMix('#ffffff', ph.bottom, .7)}" opacity="${(duskK * .6).toFixed(3)}" style="mix-blend-mode:multiply" mask="url(#rm-v2mask)" pointer-events="none"/>`);
  // 2. 明かりを足す層
  const add = [];
  const pool = (grad, cx, cy, rx, ry, op) => `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="url(#${grad})" opacity="${op.toFixed(3)}"/>`;
  const onK = Math.max(st.minL && lampOn ? .85 : 0, Math.min(1, Math.max(0, (1 - L / .62) * 1.15)));
  const deskLamp = (hx, hy, grad) => {
    // 机の上の明かり：天板の光だまり・後ろの壁・部屋全体
    const h = tdDeskPt(hx + TD_DESK.lamp, hy), d = tdDeskPt(hx + 10 + TD_DESK.lamp, 452);
    return pool(grad, d[0], d[1], 170, 22, .6) + pool(grad, h[0], h[1], 150, 150, .4) + pool(grad, h[0], h[1] + 40, 520, 420, .13);
  };
  let lampSvg = '';
  switch(st.lamp){
    case 'andon': if(lampOn){ const c = tdP(-1.46, 3.37, .3), f = tdP(-1.46, 3.3, 0);
      lampSvg = pool('rm-v2warm', f[0], f[1], 260, 62, .55) + pool('rm-v2warm', c[0], c[1] - 10, 190, 190, .42) + pool('rm-v2warm', c[0], c[1], 560, 560, .14); } break;
    case 'brass': if(lampOn) lampSvg = deskLamp(440, 400, 'rm-v2warm'); break;
    case 'pink': if(lampOn) lampSvg = deskLamp(440, 392, 'rm-v2pink'); break;
    case 'lantern': if(lampOn) lampSvg = deskLamp(440, 414, 'rm-v2warm'); break;
    case 'paper': if(lampOn) lampSvg = deskLamp(440, 384, 'rm-v2warm'); break;
    case 'icelamp': if(lampOn) lampSvg = deskLamp(440, 424, 'rm-v2warm'); break;
    case 'led': if(lampOn) lampSvg = deskLamp(498, 392, 'rm-v2ana'); break;
    case 'hikaritake': { const k = Math.max(0, 1 - L / .5); if(k > .01) lampSvg = `<g opacity="${k.toFixed(2)}">${pool('rm-v2hika', 190, 575, 210, 50, .5)}${pool('rm-v2hika', 190, 540, 250, 190, .16)}</g>`; break; }
    case 'bulb': { const f = 620, k = .55 + .45 * N;
      lampSvg = `<g opacity="${k.toFixed(2)}" class="rm-flicker">${pool('rm-v2warm', f, 330, 120, 120, .5)}${pool('rm-v2warm', f, 560, 300, 60, .35)}${pool('rm-v2warm', f, 360, 520, 400, .12)}</g>`; break; }
    case 'pendant': if(lampOn){ [[470, 274], [650, 292]].forEach(([x, y]) => { const d = tdDeskPt(x, 452); lampSvg += pool('rm-v2warm', d[0], d[1], 150, 20, .55) + pool('rm-v2warm', x, y + 20, 130, 110, .35); }); lampSvg += pool('rm-v2warm', 560, 360, 560, 380, .14); } break;
    case 'ceiling': lampSvg = `<rect x="0" y="0" width="1200" height="320" fill="url(#rm-ceil)" opacity="${(.6 + .4 * N).toFixed(2)}"/>`; break;
    default: if(lampOn) lampSvg = deskLamp(483, 386, 'rm-v2ana');
  }
  if(lampSvg) add.push(st.lamp === 'bulb' || st.lamp === 'ceiling' ? lampSvg : `<g opacity="${(st.lamp === 'hikaritake' ? 1 : onK).toFixed(3)}"><g class="rm-andon-breathe">${lampSvg}</g></g>`);
  // 昼：窓から入る光が、窓辺の机や壁をやわらかく照らす（日の差す国だけ）
  const noSunL = ['sertcity', 'garhyura', 'maimok'].includes(id) || st.lamp === 'ceiling';
  if(!noSunL && L > .3) add.push(`<ellipse cx="${WX + WW / 2}" cy="${WY + WH + 10}" rx="${WW * .75}" ry="120" fill="url(#rm-v2sunglow)" opacity="${((L - .3) * .5).toFixed(3)}"/>`);
  // 窓の外の明かりが、窓辺ににじむ
  const glowAmt = id === 'garhyura' ? .7 : (id === 'maimok' ? .75 : N);
  if(glowAmt > .3) add.push(`<ellipse cx="${WX + WW / 2}" cy="${WY + WH + 40}" rx="${WW * .6}" ry="70" fill="url(#rm-v2glow)" opacity="${(glowAmt * .14).toFixed(3)}"/>`);
  // 端末の画面
  if(N > .3 && st.terminal !== 'offline'){
    const c = st.desk === 'zataku' ? [790, 470] : tdDeskPt(837 + TD_DESK.term, 452);
    add.push(pool('rm-v2cool', c[0], c[1], 110, 40, N * .2));
  }
  if(id === 'niporan' && N > .3) add.push(pool('rm-v2cool', 893, 316, 30, 30, N * .35));
  if(add.length) s.push(`<g style="mix-blend-mode:screen" pointer-events="none">${add.join('')}</g>`);
  // 紙の粒：絵全体に、描いた紙のようなざらつき
  s.push(`<defs><pattern id="rm-grain" width="256" height="256" patternUnits="userSpaceOnUse"><image href="assets/images/room/paper-grain.png" width="256" height="256"/></pattern></defs>
    <rect width="1200" height="620" fill="url(#rm-grain)" opacity=".55" style="mix-blend-mode:soft-light" pointer-events="none"/>`);
  return s.join('');
}

/* --------------------------------------------------------------------------
   9. 部屋の内装（国ごと）
      未来世界の人はほとんど本を読まないので、本棚は置かない。
      部屋の右側は、その国の暮らしがいちばん出る家具の場所（feature）にしている。
        wall    壁の仕上げと色（plain / wood / ice / metal / panel / stone / washi / wainscot / stained）
        floor   床（wood / tatami / ice / metal / stone / marble / carpet / deck）
        frame   窓枠の色   window 窓の形（plain / shoji / arch / heavy / panel / round / wide）
        curtain カーテン（true / false / 'torn'）
        lamp    明かり（anazanium / hikaritake / ceiling / bulb / pink / andon / brass）
        clock   時計（wall / digital / none）
        calendar カレンダー（paper / digital / pinned / torn）
        terminal 机の端末（screen / offline / noise）
        desk    机（desk / workbench / table）
        feature 部屋の右側（tdFeature を参照）
        props   小物（tdWallProps / tdDeskProps / tdFloorProps を参照）
        glow    夜、窓から部屋に入る光の色
      新しい国は、近い国の行をコピーして書き換える。書かなかった国は DEFAULT になる。
   -------------------------------------------------------------------------- */

const ROOM_STYLE_DEFAULT = {
  v2:true, wall:['plain', '#e9edf2'], floor:['wood', '#b9a68a'], frame:'#f7f8fa', window:'plain', curtain:true,
  lamp:'anazanium', clock:'wall', calendar:'paper', terminal:'screen', desk:'desk', feature:'plants', props:['plant'], glow:'#bfd8ff'
};

const ROOM_STYLE = {
  // 東京の高層階。障子、畳、床の間に龍の掛け軸（龍教）。夜は街の光が差し込む
  // v2：第2版の描き方（一点透視の床・光と影の2層・日めくり）。座卓、祝儀敷きの畳、季節で替わる床の間の花、龍の書の掛け軸
  niporan:            { v2:true, wall:['washi', '#ece6d8'], floor:['tatami', '#c8c08c'], frame:'#7a5a3c', window:'shoji', curtain:false,
                        lamp:'andon', desk:'zataku', calendar:'himekuri', feature:'tokonoma', props:['tea'], glow:'#ff9fe0' },
  // 閉鎖型施設の中の研究都市。管理された照明、サーバー、データ表示
  sertcity:           { wall:['panel', '#e6ebf1'], floor:['metal', '#ccd3dc'], frame:'#a4afbd', curtain:false,
                        lamp:'ceiling', clock:'digital', calendar:'digital', feature:'server', props:['datapanel'], glow:'#7fe8ff' },
  // 白い研究都市の住宅。猫と暮らす設計（羽根と猫）
  hubert:             { wall:['panelwhite', '#f1f4f6'], floor:['wood', '#e2d8c6'], frame:'#ffffff', window:'rounded', curtain:false,
                        desk:'round', feature:'hubertHome', props:['catwalk', 'cat', 'catdesk'], glow:'#7fd4ff', lamp:'led' },
  // リフランの木の家。外に月脈樹。夜は明かりを抑え、ヒカリタケと月脈樹の光で過ごす
  // 森の木の家：太い梁、厚い天板の木の机、木枠の端末
  larliafrus:         { wall:['wood', '#b8986a'], floor:['wood', '#86663f'], frame:'#6a4e2f', window:'arch', curtain:false,
                        lamp:'hikaritake', feature:'greenery', props:['vines'], glow:'#e6efff',
                        desk:'rustic', deskWood:'#7a5434', termFrame:'wood', beam:true },
  // 物に名前を付け、手入れして長く使う工匠の部屋
  yuretsuea:          { wall:['plasterwood', '#e6dcc8'], floor:['wood', '#94714a'], frame:'#5a4632', curtain:true,
                        lamp:'brass', desk:'workbench', feature:'workshop', props:['repair', 'smallclocks'], glow:'#ffd9a0', curtainColor:'#7a7a5a', deskWood:'#8a6a46', termFrame:'wood' },
  // 極寒の首都。生活感がなく、肉が干されているだけ。外は煤煙と赤い光、ネットは使えない
  garhyura:           { wall:['metal', '#6f757e'], floor:['metal', '#575c63'], frame:'#34383e', window:'heavy', curtain:false,
                        lamp:'bulb', calendar:'pinned', terminal:'offline', desk:'bench', feature:'meatrack', props:['pipes', 'frost'], glow:'#ff2a2a',
                        clock:'speaker', calV2:'tally', termV2:'none' },
  // マルネアのホテルの一室。管理者はいないがロボットが動いている。煙が漂い、物が散らかり、時計はない
  maimok:             { wall:['stained', '#d9c3cf'], floor:['carpet', '#a88498'], frame:'#8a7480', curtain:'torn',
                        lamp:'pink', clock:'none', calendar:'torn', terminal:'noise', feature:'hotelbed', props:['clutter', 'robot', 'smoke'], glow:'#ff3fb0' },
  // 芸術が暮らしの延長にあるアトリエ。描きかけのキャンバス（未完の創造）
  orgaron:            { wall:['plain', '#f3ede4'], floor:['wood', '#b88d5f'], frame:'#ece4d7', window:'arch', curtain:true,
                        feature:'atelier', props:['ink', 'easel', 'violin', 'brushes'], glow:'#ffb0d8', lamp:'paper', deskWood:'#a87e52', termFrame:'wood' },
  // 復元住宅。砂岩の壁、歯車（シンボル）、古い地図、発掘品の陳列棚
  kyuma:              { wall:['stone', '#dcc6a0'], floor:['stone', '#b7976e'], frame:'#7a5a3a', window:'arch', curtain:true,
                        lamp:'brass', feature:'kyumaHome', props:['gear', 'map', 'lens', 'digtools', 'costume'], glow:'#ffd9a0', deskWood:'#7d5434', termFrame:'wood' },
  // 黄金と白金、天秤。役割を示す仮面
  sanrudo:            { wall:['twotone', '#efe2c0'], floor:['checker', '#e8e2d4'], frame:'#c6a24a', curtain:'velvet',
                        lamp:'brass', feature:'salon', props:['scale', 'chips', 'cards'], glow:'#ffd36a', deskWood:'#4a2f22' },
  // 生物と暮らす家。水槽やテラリウムの共生体、観察記録
  belnea:             { wall:['plain', '#e2ede8'], floor:['wood', '#c3cfc5'], frame:'#d2e0da', curtain:false,
                        feature:'terrarium', props:['notes'], lamp:'led', deskWood:'#c4a274', termFrame:'wood' },
  // 鍋を囲む台所と食卓。発酵の瓶、吊るした食材（火は使わない）
  wonhead:            { wall:['tile', '#f2e2c6'], floor:['wood', '#a4774b'], frame:'#7a5434', curtain:true,
                        lamp:'pendant', desk:'table', feature:'dining', props:['pot', 'bowls', 'chairs'], glow:'#ffc070' },
  // 氷のブロックの家。家族の一員の大きな犬、地下の氷保管庫
  'chiriludo-ailtsua':{ wall:['ice', '#e3eff7'], floor:['ice', '#d3e3ee'], frame:'#cddfeb', curtain:false,
                        feature:'chiriHome', props:['dog', 'hatch'], glow:'#bfe0ff', lamp:'icelamp', deskWood:'#a8835c', termFrame:'wood',
                        minL:.58 },   // 冬は昼も暗いので、家の明かりはいつも点いている
  // ルハータの高床の家。丸窓、透明な送水パイプ、船の模型と貝
  tasumenio:          { wall:['wainscot', '#e8f1f3'], floor:['deck', '#b39772'], frame:'#3d6f86', window:'jalousie', curtain:false,
                        feature:'waterpipe', props:['ship'], glow:'#7fffe0', deskWood:'#b49a76', lamp:'lantern' },
  // 回転する空中都市の部屋。大きな窓、多文化が混ざった家具
  'fumora-skypill':   { wall:['plain', '#edf2fa'], floor:['marble', '#d4dce9'], frame:'#ffffff', window:'wide', curtain:false,
                        feature:'lounge', props:['gauge', 'skydrink'], glow:'#fff4b0', lamp:'led', deskWood:'#dfe5ee' }
};

function tdRoomStyle(id){ return Object.assign({}, ROOM_STYLE_DEFAULT, ROOM_STYLE[id] || {}); }

// インクの飛び散り（しずく・垂れを含む）
function tdInk(r, x, y, size, color, op){
  // しずくの丸い突起がつながった形。角が立たないよう、点の中間を通る曲線で結ぶ
  const n = 18, q = [];
  for(let i = 0; i < n; i++){
    const a = i / n * Math.PI * 2, rr = size * (i % 2 ? .62 + r() * .75 : .5 + r() * .2);
    q.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * .85]);
  }
  const md = (a, b) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
  let d = `M${md(q[n - 1], q[0])}`;
  for(let i = 0; i < n; i++) d += ` Q${q[i][0].toFixed(1)} ${q[i][1].toFixed(1)} ${md(q[i], q[(i + 1) % n])}`;
  let o = `<path d="${d}Z" fill="${color}" opacity="${op}"/>`;
  for(let i = 0; i < 10; i++){
    const a = r() * Math.PI * 2, dist = size * (1.2 + r() * 1.8);
    o += `<circle cx="${(x + Math.cos(a) * dist).toFixed(1)}" cy="${(y + Math.sin(a) * dist).toFixed(1)}" r="${(size * (.06 + r() * .14)).toFixed(1)}" fill="${color}" opacity="${op}"/>`;
  }
  for(let i = 0; i < 3; i++){
    const dx = (r() - .5) * size, len = size * (.8 + r() * 2.4), w = size * (.08 + r() * .1);
    o += `<rect x="${(x + dx - w / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${len.toFixed(1)}" rx="${(w / 2).toFixed(1)}" fill="${color}" opacity="${op}"/><circle cx="${(x + dx).toFixed(1)}" cy="${(y + len).toFixed(1)}" r="${(w * .8).toFixed(1)}" fill="${color}" opacity="${op}"/>`;
  }
  return o;
}
const TD_INKS = ['#1a2a6a', '#141414', '#b0203a', '#e3a02e', '#2e8a8a', '#7a2ab0'];

function tdRoomSvg(nation, now, wx, ph, info){
  const id = nation.id;
  const st = tdRoomStyle(id);
  const V2 = !!st.v2;
  const L = ph.light, N = 1 - L;
  const accent = nation.accentColor || '#1F6BFF';

  // 明かり
  let lampOn = L < .62;
  if(st.lamp === 'hikaritake') lampOn = false;
  if(st.lamp === 'ceiling') lampOn = true;
  if(st.lamp === 'bulb') lampOn = true;
  if(st.minL && L < .85) lampOn = true;   // 極夜の国：昼も灯りを点けている
  const roomL = Math.max(st.minL || 0, st.lamp === 'ceiling' ? Math.max(L, .55) : (id === 'garhyura' ? .5 + .26 * L : L));
  const NIGHT = '#0f1524';
  const boost = lampOn && st.lamp !== 'ceiling' ? .12 : 0;
  // 第2版：色そのものは暗くしすぎず、夜の暗さは最後に「暗くする層」で掛ける
  const lit = V2 ? (c, k) => tdMix(NIGHT, c, .5 + .5 * Math.min(1, roomL * (k == null ? 1 : k)))
                 : (c, k) => tdMix(NIGHT, c, .14 + .86 * Math.min(1, roomL * (k == null ? 1 : k) + boost));
  const dark = (c, t) => tdMix(c, '#000000', t);

  const wall = lit(st.wall[1]);
  const floor = lit(st.floor[1]);
  const frame = lit(st.frame);
  const deskBase = { metal:'#5d636b', ice:'#b9cfdd' }[st.floor[0]] || '#a8957a';
  const wood = lit(st.deskWood || (st.desk === 'table' ? '#9a6b42' : (id === 'sertcity' ? '#c9d1db' : (id === 'garhyura' ? '#5f646b' : deskBase))));
  const woodDark = dark(wood, .25);

  const wide = st.window === 'wide';
  const lay = tdUseLayout(id, V2);
  const G = { WX: lay.wx || (wide ? 70 : 96), WY: 54, WW: wide ? 640 : 584, WH: 372, catX: lay.catX };
  const { WX, WY, WW, WH } = G;
  const out = [];

  /* ---------- 壁 ---------- */
  out.push(`<rect width="1200" height="525" fill="${wall}"/>`);
  const wallStart = out.length;
  switch(st.wall[0]){
    case 'wood':
      for(let x = 0; x < 1200; x += 38) out.push(`<rect x="${x}" y="0" width="1.5" height="525" fill="${dark(wall, .18)}" opacity=".6"/>`);
      break;
    case 'ice':
      if(V2){ out.push(tdIceWallV2(lit, roomL)); break; }
      for(let y = 0, r = 0; y < 525; y += 52, r++){
        out.push(`<rect x="0" y="${y}" width="1200" height="1.5" fill="#ffffff" opacity="${.35 + .3 * roomL}"/>`);
        for(let x = (r % 2) * 60; x < 1200; x += 120) out.push(`<rect x="${x}" y="${y}" width="1.5" height="52" fill="#ffffff" opacity="${.35 + .3 * roomL}"/>`);
      }
      break;
    case 'metal':
      for(let x = 0; x < 1200; x += 150){
        out.push(`<rect x="${x}" y="0" width="2" height="525" fill="${dark(wall, .3)}"/>`);
        for(let y = 20; y < 525; y += 60) out.push(`<circle cx="${x + 10}" cy="${y}" r="2.2" fill="${dark(wall, .35)}"/><circle cx="${x + 140}" cy="${y}" r="2.2" fill="${dark(wall, .35)}"/>`);
      }
      out.push(`<rect x="0" y="0" width="1200" height="525" fill="url(#rm-rust)" opacity=".3"/>`);
      break;
    case 'panel':
      for(let x = 0; x < 1200; x += 100) out.push(`<rect x="${x}" y="0" width="1" height="525" fill="${dark(wall, .1)}"/>`);
      out.push(`<rect x="0" y="262" width="1200" height="1" fill="${dark(wall, .1)}"/>`);
      break;
    case 'stone':
      for(let y = 0, r = 0; y < 525; y += 36, r++){
        out.push(`<rect x="0" y="${y}" width="1200" height="1.5" fill="${dark(wall, .14)}"/>`);
        for(let x = (r % 2) * 45; x < 1200; x += 90) out.push(`<rect x="${x}" y="${y}" width="1.5" height="36" fill="${dark(wall, .14)}"/>`);
      }
      break;
    case 'washi':
      if(V2){ out.push(tdHand(tdWallWashiV2(wall, lit, dark), 'wall', { amp:.2 })); break; }
      out.push(`<rect x="0" y="330" width="1200" height="190" fill="${dark(wall, .06)}"/><rect x="0" y="328" width="1200" height="4" fill="${lit('#6e5238')}"/>`);
      break;
    case 'wainscot':
      out.push(`<rect x="0" y="360" width="1200" height="160" fill="${lit('#c9b08a')}"/>`);
      for(let x = 0; x < 1200; x += 30) out.push(`<rect x="${x}" y="360" width="1.2" height="160" fill="${dark(lit('#c9b08a'), .2)}"/>`);
      out.push(`<rect x="0" y="356" width="1200" height="6" fill="${lit('#2f5f78')}"/>`);
      break;
    case 'stained': {
      // 色あせた壁紙と染み
      for(let x = 0; x < 1200; x += 46) out.push(`<rect x="${x}" y="0" width="22" height="525" fill="${dark(wall, .05)}"/>`);
      const r = tdRand('stain');
      for(let i = 0; i < 7; i++) out.push(`<ellipse cx="${(r() * 1200).toFixed(0)}" cy="${(r() * 500).toFixed(0)}" rx="${(20 + r() * 50).toFixed(0)}" ry="${(14 + r() * 30).toFixed(0)}" fill="${dark(wall, .12)}" opacity=".5"/>`);
      out.push(`<path d="M0 300 L1200 300" stroke="${dark(wall, .15)}" stroke-width="2"/>`);
      break;
    }
    case 'twotone': {
      // 黄金と白金。境目に、どちらにも偏らない調律の黒い線
      const g = lit('#efe2c0'), pl = lit('#e9edf1');
      out.push(`<rect x="0" y="0" width="600" height="525" fill="${g}"/><rect x="600" y="0" width="600" height="525" fill="${pl}"/>`);
      for(let y = 20; y < 520; y += 60) for(let x = 20; x < 1200; x += 60){
        const c = x < 600 ? dark(g, .1) : dark(pl, .08);
        out.push(`<path d="M${x} ${y - 12} Q${x + 8} ${y} ${x} ${y + 12} Q${x - 8} ${y} ${x} ${y - 12}Z" fill="${c}" opacity=".6"/><circle cx="${x + 30}" cy="${y + 30}" r="2" fill="${c}"/>`);
      }
      out.push(`<rect x="597" y="0" width="6" height="525" fill="${lit('#1e1e22')}"/>`);
      out.push(`<rect x="0" y="360" width="1200" height="160" fill="${lit('#1e1e22')}" opacity=".9"/><rect x="0" y="356" width="1200" height="5" fill="${lit('#c9a24a')}"/>`);
      for(let x = 20; x < 1200; x += 80) out.push(`<rect x="${x}" y="376" width="60" height="128" fill="none" stroke="${lit('#c9a24a')}" stroke-width="1.2" opacity=".6"/>`);
      break;
    }
    case 'panelwhite':
      // 角を丸めた白いパネル
      for(let x = 0; x < 1200; x += 120) out.push(`<rect x="${x + 4}" y="6" width="112" height="250" rx="14" fill="none" stroke="${dark(wall, .06)}" stroke-width="2"/><rect x="${x + 4}" y="268" width="112" height="244" rx="14" fill="none" stroke="${dark(wall, .06)}" stroke-width="2"/>`);
      break;
    case 'plasterwood':
      out.push(`<rect x="0" y="330" width="1200" height="190" fill="${lit('#8a6a45')}"/>`);
      for(let x = 0; x < 1200; x += 60) out.push(`<rect x="${x + 6}" y="342" width="48" height="164" rx="2" fill="none" stroke="${dark(lit('#8a6a45'), .25)}" stroke-width="2"/>`);
      out.push(`<rect x="0" y="324" width="1200" height="8" fill="${lit('#6b4f33')}"/><rect x="0" y="40" width="1200" height="6" fill="${lit('#6b4f33')}"/>`);
      break;
    case 'tile':
      out.push(`<rect x="0" y="300" width="1200" height="220" fill="${lit('#f6efe2')}"/>`);
      for(let y = 300; y < 520; y += 22) out.push(`<rect x="0" y="${y}" width="1200" height="1.2" fill="${dark(lit('#f6efe2'), .14)}"/>`);
      for(let y = 300, k = 0; y < 520; y += 22, k++) for(let x = (k % 2) * 22; x < 1200; x += 44) out.push(`<rect x="${x}" y="${y}" width="1.2" height="22" fill="${dark(lit('#f6efe2'), .14)}"/>`);
      out.push(`<rect x="0" y="296" width="1200" height="6" fill="${lit('#b2483a')}"/>`);
      break;
    default:
      out.push(`<rect x="0" y="300" width="1200" height="2" fill="${tdMix(accent, wall, .6)}" opacity=".5"/>`);
  }
  if(V2 && st.beam){
    // 天井の梁（太い角材）と、その下の影
    const bm = lit('#5e4329');
    out.push(`<rect x="0" y="0" width="1200" height="34" fill="${bm}"/><rect x="0" y="30" width="1200" height="4" fill="#000" opacity=".25"/><rect x="0" y="34" width="1200" height="16" fill="#000" opacity=".1"/>`);
    const r = tdRand('beam');
    let g = ''; for(let i = 0; i < 4; i++){ const y = 5 + r() * 16; g += `M0 ${y.toFixed(1)} Q600 ${(y + (r() - .5) * 5).toFixed(1)} 1200 ${(y + (r() - .5) * 4).toFixed(1)} `; }
    out.push(`<path d="${g}" stroke="${tdMix(bm, '#000000', .35)}" stroke-width="1" fill="none" opacity=".5"/>`);
  }
  if(V2 && st.wall[0] !== 'washi'){
    // 第2版：壁の模様も手で描いた線にし、筆の色むらを足す
    const w = out.splice(wallStart).join('');
    out.push(tdHand(w, 'wall-' + id, { amp:.2, inkW:.6, inkA:.3 }), tdBrushWash(wall, 'wash-' + id, 0, 0, 1200, 520, 14));
  }
  out.push(`<rect y="0" width="1200" height="40" fill="${dark(wall, .08)}" opacity=".5"/>`);

  /* ---------- 床 ---------- */
  out.push(`<rect y="520" width="1200" height="100" fill="${floor}"/>`);
  if(V2 && st.floor[0] !== 'tatami') out.push(tdHand(tdFloorV2(st.floor[0], st.floor[1], lit, dark), 'floor-' + id, { amp:.25, inkW:.6, inkA:.3, ink: st.floor[0] !== 'ice' }));
  else switch(st.floor[0]){
    case 'wood': case 'deck':
      for(let y = 532; y < 620; y += st.floor[0] === 'deck' ? 16 : 22) out.push(`<rect x="0" y="${y}" width="1200" height="1.2" fill="${dark(floor, .2)}"/>`);
      break;
    case 'tatami':
      if(V2){ out.push(tdHand(tdTatamiV2(lit, dark, roomL), 'tatami', { amp:.25, inkW:.7, inkA:.35 })); break; }
      for(let x = 0; x < 1200; x += 240) out.push(`<rect x="${x}" y="520" width="4" height="100" fill="${lit('#3d4a3a')}"/>`);
      out.push(`<rect x="0" y="568" width="1200" height="3" fill="${lit('#3d4a3a')}"/>`);
      break;
    case 'ice':
      out.push(`<ellipse cx="320" cy="585" rx="190" ry="22" fill="${lit('#9aa8b8')}" opacity=".9"/>`);
      break;
    case 'metal':
      for(let x = 0; x < 1200; x += 60) out.push(`<rect x="${x}" y="520" width="1.5" height="100" fill="${dark(floor, .2)}"/>`);
      break;
    case 'stone': case 'marble':
      for(let x = 0; x < 1200; x += 120) out.push(`<rect x="${x}" y="520" width="1.2" height="100" fill="${dark(floor, .12)}"/>`);
      out.push(`<rect x="0" y="566" width="1200" height="1.2" fill="${dark(floor, .12)}"/>`);
      break;
    case 'checker':
      for(let y = 520, k = 0; y < 620; y += 25, k++) for(let x = (k % 2) * 50; x < 1200; x += 100) out.push(`<rect x="${x}" y="${y}" width="50" height="25" fill="${lit('#2a2a2e')}" opacity=".9"/>`);
      break;
    case 'carpet': {
      out.push(`<rect x="0" y="520" width="1200" height="100" fill="url(#rm-carpet)" opacity=".18"/>`);
      const r = tdRand('carpet');
      for(let i = 0; i < 4; i++) out.push(`<ellipse cx="${(r() * 1200).toFixed(0)}" cy="${(540 + r() * 70).toFixed(0)}" rx="${(30 + r() * 40).toFixed(0)}" ry="8" fill="${dark(floor, .2)}" opacity=".5"/>`);
      break;
    }
  }
  out.push(V2 ? `<rect y="513" width="1200" height="7" fill="${st.wall[0] === 'washi' ? lit('#7a5a3c') : dark(wall, .38)}"/><rect y="513" width="1200" height="1.5" fill="#fff" opacity=".18"/>`
              : `<rect y="516" width="1200" height="6" fill="${woodDark}"/>`);

  // オルガロン：壁と床にインクの飛び散り
  if(st.props.includes('ink')){
    const ir = tdRand('ink-wall');
    [[30, 60, 26], [880, 70, 30], [720, 330, 22], [905, 300, 16], [30, 300, 18], [1180, 250, 24], [640, 20, 14], [760, 60, 12], [1000, 470, 20], [400, 40, 12]].forEach(([x, y, sz], i) => out.push(tdInk(ir, x, y, sz, lit(TD_INKS[i % TD_INKS.length]), .85)));
    [[300, 590, 34], [700, 600, 28], [520, 560, 18], [980, 600, 24]].forEach(([x, y, sz], i) => out.push(tdInk(ir, x, y, sz, lit(TD_INKS[(i + 2) % TD_INKS.length]), .8)));
  }

  /* ---------- 窓から入る光（昼は日差し、夜は街や樹の光） ---------- */
  if(V2) out.push(tdFloorLightV2(st, id, ph, wx, G));
  if(!V2 && L > .35 && st.lamp !== 'ceiling' && id !== 'garhyura') out.push(`<path d="M${WX} ${WY + WH} L${WX + WW} ${WY + WH} L${WX + WW + 160} 620 L${WX - 60} 620Z" fill="${tdMix('#fff6df', ph.bottom, .3)}" opacity="${((L - .35) * .28).toFixed(3)}"/>`);
  const nightGlow = id === 'garhyura' ? .7 : (id === 'maimok' ? .75 : N);
  if(!V2 && nightGlow > .2) out.push(`<ellipse cx="${WX + WW / 2}" cy="${WY + WH / 2 + 60}" rx="${WW * .9}" ry="330" fill="url(#rm-winglow)" opacity="${(nightGlow * .8).toFixed(2)}"/>`);

  /* ---------- 窓・カーテン ---------- */
  out.push(tdWindow(st, nation, now, wx, ph, Object.assign({ frame }, G)));
  tdRoomSvg.win = out[out.length - 1];   // 国の窓（windows.js）では、ここだけを使う
  const H2 = (svg, seed, o) => V2 ? tdHand(svg, seed + '-' + id, Object.assign({ amp:.35 }, o || {})) : svg;
  out.push(st.window === 'shoji' ? tdCurtains(st, G, lit, dark, accent, woodDark) : H2(tdCurtains(st, G, lit, dark, accent, woodDark), 'curtain'));

  /* ---------- 壁の小物 ---------- */
  out.push(tdMove(lay.wall, H2(tdWallProps(st, id, lit, dark, accent, roomL), 'wallprops')));

  /* ---------- 部屋の右側（国ごとの家具） ---------- */
  out.push(st.feature === 'tokonoma' ? tdFeature(st, id, lit, dark, accent, roomL, now) : tdMove(lay.feat, H2(tdFeature(st, id, lit, dark, accent, roomL, now), 'feature')));

  /* ---------- 時計とカレンダー ---------- */
  tdClock.info = info; tdClock.id = id;
  // 時計だけは毎分描き直すので、ほかと分けておく
  tdRoomSvg.clock = t => { tdClock.info = info; tdClock.id = id; return tdClock(st, t, lit, dark, wall, accent); };
  out.push(tdMove(lay.cc, `<g class="rm-live rm-clock">${tdRoomSvg.clock(now)}</g>` + tdCalendar(st, now, info, lit, dark, wall, accent, roomL)));

  if(V2) out.push(H2(tdRoomExtra(id, 'back', lit, L), 'exback'));

  /* ---------- 机 ---------- */
  if(!V2) out.push(`<ellipse cx="650" cy="538" rx="320" ry="12" fill="#000" opacity=".16"/>`);
  if(st.desk === 'zataku'){
    out.push(tdHand(tdZatakuV2(lit, dark), 'zataku', { amp:.6 }));
  } else if(V2){
    out.push(tdHand(tdDeskV2(st.desk, wood, lit, dark), 'desk-' + id, { amp:.45 }));
  } else if(st.desk === 'table'){
    out.push(`<rect x="350" y="452" width="590" height="16" rx="3" fill="${wood}"/><rect x="380" y="468" width="12" height="68" fill="${woodDark}"/><rect x="898" y="468" width="12" height="68" fill="${woodDark}"/>`);
    out.push(`<path d="M350 452 L940 452 L940 462 L350 462Z" fill="${lit('#f3ead9')}" opacity=".85"/>`);
  } else if(st.desk === 'workbench'){
    out.push(`<rect x="350" y="448" width="590" height="20" rx="1" fill="${wood}"/><rect x="350" y="448" width="590" height="3" fill="#ffffff" opacity=".12"/><rect x="370" y="468" width="16" height="70" fill="${woodDark}"/><rect x="904" y="468" width="16" height="70" fill="${woodDark}"/><rect x="386" y="500" width="518" height="6" fill="${woodDark}"/>`);
  } else if(st.desk === 'bench'){
    // 金属の作業台。何も置かれていない
    out.push(`<rect x="370" y="452" width="560" height="10" fill="${wood}"/><rect x="384" y="462" width="6" height="74" fill="${woodDark}"/><rect x="912" y="462" width="6" height="74" fill="${woodDark}"/><path d="M390 470 L912 530 M912 470 L390 530" stroke="${woodDark}" stroke-width="3"/>`);
  } else {
    out.push(`<rect x="360" y="452" width="580" height="14" rx="${st.desk === 'round' ? 7 : 2}" fill="${wood}"/><rect x="360" y="452" width="580" height="3" rx="2" fill="#ffffff" opacity=".14"/><rect x="380" y="466" width="10" height="70" fill="${woodDark}"/><rect x="910" y="466" width="10" height="70" fill="${woodDark}"/><rect x="390" y="466" width="520" height="5" fill="${woodDark}" opacity=".6"/>`);
  }

  /* ---------- 明かり・机の上 ---------- */
  const onDesk = ['anazanium', 'brass', 'pink', 'hikaritake', 'lantern', 'led', 'icelamp', 'paper'].includes(st.lamp);
  if(V2 && st.lamp === 'andon'){
    out.push(tdHand(tdAndonV2(lampOn, lit, dark, L), 'andon', { amp:.5 }));
  } else if(V2){
    // 明かりの光は tdLightV2 で足す。机の上の明かりは机と一緒に動かす
    const lamp = H2(tdLamp(st, lampOn, lit, dark, L), 'lamp');
    out.push(onDesk ? `<g transform="${TD_DESK.xf}">${tdMove(TD_DESK.lamp, lamp)}</g>` : lamp);
  } else {
    out.push(tdLampGlow(st, lampOn, L));
    out.push(tdLamp(st, lampOn, lit, dark, L));
  }
  if(st.desk === 'zataku'){
    // 座卓の上に置き直す（奥行きに合わせて大きさも変える）
    out.push(tdHand(tdYunomiV2(lit, dark), 'yunomi', { amp:.5 }));
    out.push(`<g transform="${TD_ZATAKU.term}">${tdTerminal(st, info, lit, roomL, id, accent)}</g>`);
  } else if(V2){
    out.push(`<g transform="${TD_DESK.xf}">${tdMove(TD_DESK.prop, H2(tdDeskProps(st, id, lit, dark, accent, roomL), 'deskprops'))}${tdMove(TD_DESK.term, H2(tdTerminal(st, info, lit, roomL, id, accent), 'term', { ink:false }))}</g>`);
  } else {
    out.push(tdDeskProps(st, id, lit, dark, accent, roomL));
    out.push(tdTerminal(st, info, lit, roomL, id, accent));
  }
  if(V2 && id === 'niporan') out.push(tdAnaPanel(lit, dark, L));   // 配電盤の小窓（ほかの国は置き場所を決めてから）

  /* ---------- 床・窓辺 ---------- */
  out.push(H2(tdFloorProps(st, id, lit, dark, accent, roomL, ph.h, G), 'floorprops'));
  if(V2) out.push(H2(tdRoomExtra(id, 'front', lit, L), 'exfront'));
  if(V2 && st.props.includes('dog')) out.push(tdSnowDogV2(lit));   // 毛はやわらかく見せたいので、線のかすれは入れない

  if(st.props.includes('ink')){
    const ir = tdRand('ink-front');
    let ink = '';
    [[470, 448, 10], [620, 452, 8], [880, 450, 9]].forEach(([x, y, sz], i) => { ink += tdInk(ir, x, y, sz, lit(TD_INKS[(i + 4) % TD_INKS.length]), .85); });
    out.push(V2 ? `<g transform="${TD_DESK.xf}">${tdMove(TD_DESK.prop, ink)}</g>` : ink);
  }

  /* ---------- 漂うもの・陰り ---------- */
  if(st.props.includes('smoke')){
    const r = tdRand('smoke-room');
    let s = '';
    for(let i = 0; i < 7; i++) s += `<ellipse class="rm-drift" style="animation-delay:-${(r() * 20).toFixed(1)}s;animation-duration:${(18 + r() * 14).toFixed(0)}s" cx="${(r() * 1200).toFixed(0)}" cy="${(120 + r() * 360).toFixed(0)}" rx="${(90 + r() * 120).toFixed(0)}" ry="${(18 + r() * 20).toFixed(0)}" fill="#f6d6e6" opacity="${(.1 + r() * .08).toFixed(2)}" filter="url(#rm-blur8)"/>`;
    out.push(`<g pointer-events="none">${s}</g>`);
    out.push(`<g class="rm-fog" pointer-events="none"><rect width="1200" height="620" fill="url(#rm-pink)" fill-opacity="${(.1 + .12 * L).toFixed(2)}"/></g>`);
  }
  if(st.props.includes('frost')){
    // 冷え切った部屋：壁の下のほうにうっすら霜
    out.push(`<rect x="0" y="440" width="1200" height="80" fill="url(#rm-frostwall)"/>`);
  }
  // 第2版：暗くする層 → 明かりを足す層
  if(V2) out.push(tdLightV2(st, ph, wx, lampOn, G, { id, roomL, lay }));
  // 壁際の陰、床の陰影（第2版は床を描いた直後に入れている）、部屋の四隅の暗さ
  if(!V2){
    out.push(`<rect x="0" y="440" width="1200" height="80" fill="url(#rm-ao)" pointer-events="none"/>`);
    out.push(`<rect x="0" y="520" width="1200" height="100" fill="url(#rm-floorfade)" pointer-events="none"/>`);
  }
  out.push(`<rect width="1200" height="620" fill="url(#rm-vignette)" pointer-events="none"/>`);
  const shade = lampOn && st.lamp !== 'ceiling' ? N * .22 : (st.lamp === 'hikaritake' ? N * .16 : 0);
  if(shade && !V2) out.push(`<rect width="1200" height="620" fill="#05080f" opacity="${shade.toFixed(3)}" pointer-events="none"/>`);

  const hazeColor = { garhyura:'#b8261c', maimok:'#ff7ac8' }[id] || ph.bottom;
  const redSky = [tdMix('#2a0608', '#7a1414', L * .6 + .2), tdMix('#5a0c0e', '#c42a1e', L * .5 + .3)];
  const pinkSky = [tdMix('#120a24', '#6a3a7a', L), tdMix('#ff3fae', '#ffb3d9', L * .6)];

  return `
  <svg class="rm-svg" viewBox="0 0 1200 620" role="img" aria-label="${nation.title}の部屋。${ph.label}、窓の外は${wx.label}。">
    <defs>
      <linearGradient id="rm-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ph.top}"/><stop offset="1" stop-color="${ph.bottom}"/></linearGradient>
      <linearGradient id="rm-redsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${redSky[0]}"/><stop offset="1" stop-color="${redSky[1]}"/></linearGradient>
      <linearGradient id="rm-pinksky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${pinkSky[0]}"/><stop offset="1" stop-color="${pinkSky[1]}"/></linearGradient>
      <linearGradient id="rm-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tdMix('#0e2a3a', '#4fc2b4', L)}"/><stop offset="1" stop-color="${tdMix('#06161f', '#1f8a8a', L)}"/></linearGradient>
      <radialGradient id="rm-winglow"><stop offset="0" stop-color="${st.glow}" stop-opacity=".32"/><stop offset=".6" stop-color="${st.glow}" stop-opacity=".08"/><stop offset="1" stop-color="${st.glow}" stop-opacity="0"/></radialGradient>
      <radialGradient id="rm-lamp"><stop offset="0" stop-color="#4FDAE0" stop-opacity=".45"/><stop offset=".45" stop-color="#3a8fd6" stop-opacity=".14"/><stop offset="1" stop-color="#3a8fd6" stop-opacity="0"/></radialGradient>
      <radialGradient id="rm-warm"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".42"/><stop offset=".5" stop-color="#ffb070" stop-opacity=".12"/><stop offset="1" stop-color="#ffb070" stop-opacity="0"/></radialGradient>
      <radialGradient id="rm-pinkglow"><stop offset="0" stop-color="#ff8fc8" stop-opacity=".5"/><stop offset="1" stop-color="#ff8fc8" stop-opacity="0"/></radialGradient>
      <radialGradient id="rm-hika"><stop offset="0" stop-color="#9dffd8" stop-opacity=".5"/><stop offset="1" stop-color="#9dffd8" stop-opacity="0"/></radialGradient>
      <linearGradient id="rm-ceil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eaf6ff" stop-opacity=".35"/><stop offset="1" stop-color="#eaf6ff" stop-opacity="0"/></linearGradient>
      <linearGradient id="rm-pink" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9fcf"/><stop offset="1" stop-color="#f6b8d8"/></linearGradient>
      <linearGradient id="rm-fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d7dde3" stop-opacity=".55"/><stop offset=".6" stop-color="#d7dde3" stop-opacity=".85"/><stop offset="1" stop-color="#e6eaee" stop-opacity=".95"/></linearGradient>
      <linearGradient id="rm-rust" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a5a3a"/><stop offset=".5" stop-color="#8a5a3a" stop-opacity="0"/><stop offset="1" stop-color="#6a4a3a"/></linearGradient>
      <radialGradient id="rm-frost"><stop offset="0" stop-color="#f2f7fb" stop-opacity=".75"/><stop offset=".55" stop-color="#e6eef5" stop-opacity=".35"/><stop offset="1" stop-color="#e6eef5" stop-opacity="0"/></radialGradient>
      <linearGradient id="rm-frostwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8f0f6" stop-opacity="0"/><stop offset="1" stop-color="#e8f0f6" stop-opacity=".22"/></linearGradient>
      <linearGradient id="rm-water" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7fe8ff" stop-opacity=".15"/><stop offset=".5" stop-color="#7fe8ff" stop-opacity=".55"/><stop offset="1" stop-color="#7fe8ff" stop-opacity=".15"/></linearGradient>
      <pattern id="rm-carpet" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M12 0 L24 12 L12 24 L0 12Z" fill="none" stroke="#fff" stroke-width="1"/></pattern>
      <linearGradient id="rm-hz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hazeColor}" stop-opacity="0"/><stop offset=".5" stop-color="${hazeColor}" stop-opacity=".85"/><stop offset="1" stop-color="${hazeColor}" stop-opacity="0"/></linearGradient>
      <radialGradient id="rm-winshade" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient>
      <radialGradient id="rm-vignette" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></radialGradient>
      <linearGradient id="rm-ao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
      <linearGradient id="rm-floorfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".4" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>
      <filter id="rm-blur3" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
      <filter id="rm-blur8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
      <filter id="rm-soft6" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
      <clipPath id="rm-win"><rect x="0" y="0" width="${WW}" height="${WH}" rx="${(st.window === 'round' || st.window === 'jalousie') ? 80 : (st.window === 'rounded' ? 26 : 0)}"/></clipPath>
      <clipPath id="rm-win-arch"><path d="M0 ${WH} L0 90 Q0 -28 ${WW / 2} -28 Q${WW} -28 ${WW} 90 L${WW} ${WH}Z"/></clipPath>
      <linearGradient id="rm-ice" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${tdMix('#f4fbff', '#cfe6ff', N)}"/><stop offset=".5" stop-color="${tdMix('#bfe0f4', '#8fb8e8', N)}"/><stop offset="1" stop-color="${tdMix('#8fc0e0', '#5a7ab8', N)}"/></linearGradient>
      <linearGradient id="rm-icein" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${lit('#f6fbff')}"/><stop offset="1" stop-color="${lit('#9fc4e0')}"/></linearGradient>
      <linearGradient id="rm-dogfur" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${lit('#ffffff')}"/><stop offset=".6" stop-color="${lit('#f1f5f8')}"/><stop offset="1" stop-color="${lit('#d4dee8')}"/></linearGradient>
      <clipPath id="rm-flowclip"><rect x="934" y="134" width="232" height="16"/></clipPath>
      <clipPath id="rm-screen"><rect x="702" y="364" width="166" height="60"/></clipPath>
    </defs>
    ${out.join('')}
  </svg>`;
}

/* ---------- 部屋の中の描きこみ（9か国） ---------- */
// back：机より奥（壁ぎわ・机の下）、front：机より手前と机の上。どちらも手描きの線で仕上げる
function tdRoomExtra(id, layer, lit, L){
  const f = n => (+n).toFixed(1), s = [], S = (...a) => s.push(...a), c = q => lit(q), hi = (q, t) => lit(tdMix(q, '#ffffff', t || .28)), lo = (q, t) => lit(tdMix(q, '#1c1420', t || .34));
  const N = 1 - L, r = tdRand('ex-' + id + layer);
  const shade = (x, y, rx, ry, o) => S(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry || 7}" fill="#000" opacity="${o || .2}"/>`);
  const R = (x, y, w, h, q, rx, ex) => S(`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${q}"${rx ? ` rx="${rx}"` : ''}${ex || ''}/>`), P = (d, q, ex) => S(`<path d="${d}" fill="${q}"${ex || ''}/>`), W = (d, q, w, ex) => S(`<path d="${d}" stroke="${q}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"${ex || ''}/>`);
  // 床に敷いた四角いじゅうたん（奥がすぼまる）。帯・ひし形・房
  const rug = (x0, x1, y0, y1, q, q2, q3, kind) => { const k = 46, X = (u, t) => x0 + (x1 - x0) * u + (1 - t) * (k - 2 * k * u), Y = t => y0 + (y1 - y0) * t, quad = (a, b, t0, t1, col) => P(`M${f(X(a, t0))} ${f(Y(t0))}L${f(X(b, t0))} ${f(Y(t0))}L${f(X(b, t1))} ${f(Y(t1))}L${f(X(a, t1))} ${f(Y(t1))}Z`, col); P(`M${f(X(0, 0) - 4)} ${f(Y(0) + 3)}L${f(X(1, 0) + 4)} ${f(Y(0) + 3)}L${x1 + 5} ${y1 + 5}L${x0 - 5} ${y1 + 5}Z`, '#000', ' opacity=".16"'); quad(0, 1, 0, 1, c(q)); quad(.03, .97, .08, .92, c(q2)); quad(.05, .95, .16, .84, c(q));
    if(kind === 'stripe') for(let i = 0; i < 12; i++) quad(.07 + i * .073, .07 + i * .073 + .03, .16, .84, c(i % 3 ? q2 : q3)); else for(let i = 0; i < 6; i++){ const a = .08 + i * .142, m = a + .07; P(`M${f(X(m, .22))} ${f(Y(.22))}L${f(X(m + .062, .5))} ${f(Y(.5))}L${f(X(m, .78))} ${f(Y(.78))}L${f(X(m - .062, .5))} ${f(Y(.5))}Z`, c(q3)); P(`M${f(X(m, .36))} ${f(Y(.36))}L${f(X(m + .03, .5))} ${f(Y(.5))}L${f(X(m, .64))} ${f(Y(.64))}L${f(X(m - .03, .5))} ${f(Y(.5))}Z`, c(q2)); }
    let t = ''; for(let i = 0; i <= 11; i++){ const e = i / 11; t += `M${f(X(0, e))} ${f(Y(e))}l-7 1.6M${f(X(1, e))} ${f(Y(e))}l7 1.6`; } W(t, hi(q3), 1.6); };
  const round = (x, y, rx, ry, qs) => { S(`<ellipse cx="${x}" cy="${y + 4}" rx="${rx + 3}" ry="${ry + 2}" fill="#000" opacity=".14"/>`); qs.forEach((q, i) => { const k = 1 - i / qs.length; S(`<ellipse cx="${x}" cy="${y}" rx="${f(rx * k)}" ry="${f(ry * k)}" fill="${c(q)}"/>`); }); let t = ''; for(let i = 0; i < 70; i++){ const a = i * .0898, k = .3 + (i % 5) * .15; t += `M${f(x + Math.cos(a) * rx * k)} ${f(y + Math.sin(a) * ry * k)}l${f(-Math.sin(a) * 9)} ${f(Math.cos(a) * 2.2)}`; } W(t, lo(qs[0], .3), 1, ' opacity=".4"'); };
  const books = (x, y, list) => { list.forEach(([w, h, q, lean]) => { S(`<g transform="rotate(${lean || 0} ${x + w} ${y})">`); R(x, y - h, w, h, c(q), 1); R(x, y - h * .82, w, 2, hi(q, .5)); R(x, y - h * .24, w, 1.6, hi(q, .5)); R(x + w - 2, y - h, 2, h, lo(q)); S('</g>'); x += w + 1; }); };
  // 横向きの本の山
  const pile = (x, y, list) => list.forEach(([w, h, q, o]) => { y -= h; R(x + (o || 0), y, w, h, c(q), 1.5); R(x + (o || 0) + w - 5, y + 1.4, 5, h - 2.8, c('#f2ead8')); R(x + (o || 0) + 7, y, 2, h, hi(q, .5)); });
  const leaf = (x, y, h, q, n) => { for(let i = 0; i < n; i++){ const a = -1.2 + 2.4 * i / (n - 1), l = h * (.7 + .3 * Math.cos(a)), ex = x + Math.sin(a) * l * .8, ey = y - Math.cos(a) * l, mx = x + Math.sin(a) * l * .3, my = y - Math.cos(a) * l * .7, w = h * .1; P(`M${f(x)} ${f(y)}Q${f(mx - w)} ${f(my)} ${f(ex)} ${f(ey)}Q${f(mx + w)} ${f(my + w)} ${f(x)} ${f(y)}Z`, i % 2 ? c(q) : hi(q, .16)); W(`M${f(x)} ${f(y)}Q${f(mx)} ${f(my + w * .4)} ${f(ex)} ${f(ey)}`, lo(q, .3), .9, ' opacity=".6"'); } };
  // 机の前の椅子（うしろから見た姿）：背もたれ、座面、脚
  const chair = (x, y, q, seat, kind) => { shade(x, y + 2, 42, 7, .22); W(`M${x - 26} ${y - 64}L${x - 32} ${y}M${x + 26} ${y - 64}L${x + 32} ${y}`, lo(q), 7); W(`M${x - 22} ${y - 66}L${x - 26} ${y - 14}M${x + 22} ${y - 66}L${x + 26} ${y - 14}`, lo(q, .5), 5); W(`M${x - 28} ${y - 26}H${x + 28}`, c(q), 4); P(`M${x - 34} ${y - 74}Q${x} ${y - 82} ${x + 34} ${y - 74}L${x + 31} ${y - 62}Q${x} ${y - 57} ${x - 31} ${y - 62}Z`, c(seat)); P(`M${x - 33} ${y - 67}Q${x} ${y - 60} ${x + 33} ${y - 67}L${x + 31} ${y - 62}Q${x} ${y - 57} ${x - 31} ${y - 62}Z`, lo(seat)); W(`M${x - 28} ${y - 68}L${x - 31} ${y - 138}M${x + 28} ${y - 68}L${x + 31} ${y - 138}`, c(q), 7);
    if(kind === 'rattan'){ P(`M${x - 34} ${y - 138}Q${x} ${y - 168} ${x + 34} ${y - 138}L${x + 28} ${y - 82}Q${x} ${y - 76} ${x - 28} ${y - 82}Z`, c(seat)); let t = ''; for(let i = -4; i <= 4; i++) t += `M${x + i * 6.4} ${y - 80}Q${x + i * 8} ${y - 120} ${x + i * 7.6} ${y - 150 + i * i * .7}`; for(let i = 0; i < 6; i++) t += `M${x - 29 - i * .8} ${y - 90 - i * 9}Q${x} ${y - 86 - i * 9} ${x + 29 + i * .8} ${y - 90 - i * 9}`; W(t, lo(seat, .3), 1.4); W(`M${x - 34} ${y - 138}Q${x} ${y - 168} ${x + 34} ${y - 138}`, c(q), 5); }
    else { P(`M${x - 35} ${y - 142}Q${x} ${y - 152} ${x + 35} ${y - 142}L${x + 34} ${y - 126}Q${x} ${y - 134} ${x - 34} ${y - 126}Z`, hi(q, .12)); W(`M${x - 30} ${y - 104}Q${x} ${y - 110} ${x + 30} ${y - 104}`, c(q), 7); W(`M${x - 11} ${y - 130}L${x - 10} ${y - 74}M${x + 11} ${y - 130}L${x + 10} ${y - 74}`, lo(q, .2), 4); } };
  const basket = (x, y, w, h, q) => { shade(x + w / 2, y, w * .56, 6); P(`M${x} ${y - h}Q${x + w * .04} ${y} ${x + w * .14} ${y}H${x + w * .86}Q${x + w * .96} ${y} ${x + w} ${y - h}Z`, c(q)); let t = ''; for(let j = 0; j < h / 7; j++) for(let i = 0; i < w / 9; i++) t += `M${f(x + 3 + i * 9 + (j % 2) * 4.5)} ${f(y - 4 - j * 7)}q2.2 -3 4.5 0`; W(t, lo(q, .3), 1.3); S(`<ellipse cx="${x + w / 2}" cy="${y - h}" rx="${w / 2}" ry="5" fill="${lo(q, .45)}"/>`); W(`M${x} ${y - h}Q${x + w / 2} ${y - h + 10} ${x + w} ${y - h}`, hi(q), 4); };
  const crate = (x, y, w, h, q) => { shade(x + w / 2, y, w * .56, 6); R(x, y - h, w, h, lo(q, .4)); for(let i = 0; i < 3; i++) R(x, y - h + 2 + i * h / 3, w, h / 3 - 4, i % 2 ? c(q) : hi(q, .1), 1); R(x, y - h, 6, h, hi(q, .14)); R(x + w - 6, y - h, 6, h, lo(q, .14)); [4, h / 3 + 4, h * 2 / 3 + 4].forEach(j => { S(`<circle cx="${x + 3}" cy="${f(y - h + j)}" r="1" fill="#000" opacity=".4"/><circle cx="${x + w - 3}" cy="${f(y - h + j)}" r="1" fill="#000" opacity=".4"/>`); }); };

  if(id === 'niporan'){
    if(layer === 'back'){
      // 茶だんす：引き戸と小引き出し、黒い金具。上に鉄びんと木彫りの熊ではなく、松の小鉢
      const x = 8, y = 536, q = '#8a5a38'; shade(x + 88, y + 2, 98, 8); R(x, y - 92, 176, 90, c(q)); R(x - 4, y - 97, 184, 7, hi(q, .2), 1); R(x, y - 90, 176, 3, '#000', 0, ' opacity=".22"'); R(x + 6, y - 6, 164, 7, lo(q, .5));
      [[6, 52], [62, 52], [118, 52]].forEach(([a, w]) => { R(x + a, y - 84, w, 22, hi(q, .08), 1); R(x + a, y - 63, w, 2, lo(q, .5)); W(`M${x + a + w / 2 - 6} ${y - 75}q6 7 12 0`, lit('#241c1c'), 2.4); }); [[6, 80], [90, 80]].forEach(([a, w], i) => { R(x + a, y - 57, w, 48, i ? c(q) : hi(q, .06)); for(let k = 1; k < 7; k++) R(x + a + k * w / 7, y - 57, 1.4, 48, lo(q, .3)); S(`<circle cx="${x + a + (i ? 10 : w - 10)}" cy="${y - 33}" r="4" fill="${lit('#241c1c')}"/>`); }); [[0, 0], [166, 0], [0, 80], [166, 80]].forEach(([a, b]) => R(x + a, y - 92 + b, 10, 9, lit('#2a2222'), 1));
      // 鉄びん・松
      P(`M${x + 24} ${y - 97}q-9 -26 14 -28h12q23 2 14 28Z`, lit('#2c2c32')); P(`M${x + 64} ${y - 108}q10 -2 14 -12l5 2q-4 14 -17 18Z`, lit('#2c2c32')); W(`M${x + 28} ${y - 122}q16 -28 32 0`, lit('#3a3a42'), 3); R(x + 38, y - 129, 12, 4, lit('#4a4a54'), 2); for(let i = 0; i < 12; i++) S(`<circle cx="${x + 28 + (i % 6) * 6}" cy="${y - 116 + Math.floor(i / 6) * 6}" r="1" fill="${lit('#54545e')}"/>`);
      P(`M${x + 112} ${y - 108}h44l-5 11h-34Z`, lit('#4a6a7a')); W(`M${x + 134} ${y - 108}q-14 -14 2 -24q12 -8 4 -20`, lit('#5a4030'), 4); [[122, -132, 16], [146, -142, 15], [132, -156, 13], [150, -124, 11]].forEach(([a, b, w]) => { P(`M${x + a - w} ${y + b}q${w * .2} -9 ${w} -10q${w * .8} 1 ${w} 10q-${w} 5 -${w * 2} 0Z`, lit('#3f6a48')); W(`M${x + a - w * .7} ${y + b - 2}l3 -5M${x + a - 3} ${y + b - 3}l1 -6M${x + a + w * .5} ${y + b - 2}l-2 -6`, lit('#74a070'), 1.2); });
    } else {
      // 座布団
      [[395, 572, 1], [720, 588, 1]].forEach(([x, y], i) => { const q = i ? '#7a3040' : '#2f4a6a'; shade(x, y + 11, 68, 9, .22); P(`M${x - 58} ${y - 8}Q${x} ${y - 20} ${x + 58} ${y - 8}Q${x + 72} ${y + 8} ${x + 62} ${y + 11}Q${x} ${y + 19} ${x - 62} ${y + 11}Q${x - 72} ${y + 8} ${x - 58} ${y - 8}Z`, c(q)); P(`M${x - 66} ${y + 4}Q${x} ${y + 14} ${x + 66} ${y + 4}Q${x + 68} ${y + 10} ${x + 62} ${y + 11}Q${x} ${y + 19} ${x - 62} ${y + 11}Q${x - 68} ${y + 10} ${x - 66} ${y + 4}Z`, lo(q)); for(let k = -3; k <= 3; k++) W(`M${x + k * 16 - 6} ${y - 3 + Math.abs(k) * .5}q6 -6 12 0M${x + k * 16 - 3} ${y - 2 + Math.abs(k) * .5}q3 -3 6 0`, hi(q, .45), 1.2); W(`M${x} ${y - 4}v6M${x - 3} ${y - 2}l6 3`, c('#f0e4c8'), 1.6); });
      // 急須・湯のみの盆、みかんの籠、読みかけの本
      const y = 486; S(`<ellipse cx="548" cy="${y + 4}" rx="42" ry="9" fill="#000" opacity=".2"/><ellipse cx="548" cy="${y}" rx="42" ry="9" fill="${lit('#3a2420')}"/><ellipse cx="548" cy="${y - 2}" rx="37" ry="7" fill="${lit('#6a3a2c')}"/>`); P(`M528 ${y - 3}q-7 -20 10 -23h14q17 3 10 23q-17 6 -34 0Z`, lit('#8a4a34')); P(`M560 ${y - 16}q9 -2 12 -9l4 2q-3 11 -13 14Z`, lit('#8a4a34')); R(537, y - 30, 16, 4, lit('#a85e42'), 2); S(`<circle cx="545" cy="${y - 32}" r="2.6" fill="${lit('#6a3424')}"/>`); W(`M530 ${y - 14}h-15`, lit('#6a3424'), 5);
      const bx = 894, by = 498; [[-18, -12], [0, -14], [18, -12], [-9, -23], [10, -24], [0, -33]].forEach(([a, b]) => { S(`<circle cx="${bx + a}" cy="${by + b}" r="10.5" fill="${lit('#ee8f2c')}"/><circle cx="${bx + a - 3}" cy="${by + b - 4}" r="3" fill="${lit('#ffc270')}"/>`); W(`M${bx + a} ${by + b - 9}l2 -2`, lit('#4a7a3a'), 2.4); }); basket(bx - 34, by + 6, 68, 16, '#b8925a');
      P(`M640 ${y + 14}l34 -5l33 5l33 -6l5 11l-37 6l-33 -5l-38 5Z`, lit('#f6f0e2')); W(`M707 ${y + 14}l1 11M646 ${y + 15}l25 -3M647 ${y + 19}l27 -3M714 ${y + 13}l22 -3M716 ${y + 17}l24 -3`, lit('#9a8f80'), 1);
    }
  }
  if(id === 'garhyura'){
    if(layer === 'back'){
      // 壁の作業外套（厚い羊毛、革の襟）と鉄かぶと
      const x = 822, y = 262; R(x - 48, y - 6, 96, 9, lit('#5a4a44')); [-34, 0, 34].forEach(a => W(`M${x + a} ${y}v7q0 5 5 4`, lit('#8a8a90'), 3)); P(`M${x - 40} ${y + 12}q14 -8 24 0l12 16l14 122q-26 9 -58 2l-6 -92Z`, c('#6a5a50')); P(`M${x - 40} ${y + 12}q-16 20 -20 86l13 4q2 -44 14 -70Z`, lo('#6a5a50', .2)); P(`M${x - 36} ${y + 11}q12 -7 22 1l-8 20l-14 -8Z`, c('#a8886a')); W(`M${x - 14} ${y + 36}l7 114`, lo('#6a5a50', .6), 2); [52, 76, 100].forEach(a => S(`<circle cx="${x - 14 + (a - 36) * .06}" cy="${y + a}" r="2.6" fill="${lit('#c0a070')}"/>`)); R(x - 38, y + 90, 17, 3, lo('#6a5a50', .5));
      P(`M${x + 14} ${y + 26}q0 -22 21 -22t21 22Z`, c('#b8863a')); P(`M${x + 8} ${y + 25}h54l3 6h-60Z`, lo('#b8863a', .25)); W(`M${x + 22} ${y + 14}q4 -7 11 -7`, '#ffffff', 2, ' opacity=".35"');
      // 石炭の箱
      crate(956, 540, 92, 46, '#6a5240'); for(let i = 0; i < 16; i++){ const a = 964 + (i % 8) * 10.6, b = 494 - (i > 7 ? 7 : 0); P(`M${a - 7} ${b + 4}l3 -9l8 -2l5 7l-3 6Z`, i % 5 === 2 ? '#c8452a' : lit(i % 2 ? '#2a262c' : '#3a363e')); } W('M1034 492l24 -52', lit('#8a8a90'), 4); P('M1022 486l20 6l-6 16q-14 0 -18 -8Z', lit('#6a6e76'));
      // 作業台の下の道具箱と、積んだ毛布
      R(470, 478, 96, 44, c('#7a3428'), 3); R(470, 478, 96, 12, hi('#7a3428', .12), 3); R(512, 488, 14, 8, lit('#a8a8ac'), 1); W('M500 478v-9h36v9', lit('#8a8a90'), 4); [['#6a6a72', 0], ['#5a4a48', 13], ['#7a746c', 26]].forEach(([q, b]) => { R(740, 508 - b, 112, 13, c(q), 5); W(`M744 ${515 - b}h104`, lo(q, .4), 1.2); R(790, 508 - b, 12, 13, hi(q, .2)); });
    } else {
      // 鉄の寝台：灰色の毛布、へこんだ枕、足もとの長靴
      const y = 606; shade(150, y + 2, 176, 10, .35); W(`M10 ${y}V${y - 128}Q12 ${y - 140} 28 ${y - 140}H28`, lit('#6a6e76'), 7); W(`M302 ${y}V${y - 74}`, lit('#6a6e76'), 7); W(`M10 ${y - 96}H26M10 ${y - 36}H302`, lit('#5a5e66'), 6); P(`M8 ${y - 72}Q60 ${y - 80} 300 ${y - 68}L304 ${y - 36}H8Z`, lit('#a8a098')); P(`M12 ${y - 70}q2 -24 34 -24q42 -2 46 12q2 16 -8 18q-40 6 -72 -6Z`, lit('#c8c0b8')); W(`M30 ${y - 84}q18 8 40 2`, lo('#c8c0b8', .3), 1.6); P(`M92 ${y - 80}Q150 ${y - 92} 304 ${y - 72}Q312 ${y - 40} 306 ${y - 18}Q270 ${y - 10} 240 ${y - 20}Q190 ${y - 6} 150 ${y - 20}Q116 ${y - 12} 96 ${y - 26}Q86 ${y - 56} 92 ${y - 80}Z`, c('#6e6a74')); P(`M92 ${y - 80}Q112 ${y - 86} 128 ${y - 85}Q120 ${y - 50} 130 ${y - 18}Q108 ${y - 16} 96 ${y - 26}Q86 ${y - 56} 92 ${y - 80}Z`, hi('#6e6a74', .14)); W(`M160 ${y - 84}Q150 ${y - 50} 158 ${y - 24}M214 ${y - 80}Q206 ${y - 50} 216 ${y - 20}M264 ${y - 74}Q256 ${y - 48} 262 ${y - 16}`, lo('#6e6a74', .4), 2); [[-30, 3], [-36, 3]].forEach(([b]) => W(`M96 ${y + b}Q200 ${y + b + 12} 306 ${y + b - 2}`, c('#a83a30'), 3));
      [[322, 0], [348, 4]].forEach(([x, b]) => { P(`M${x} ${y - 50 + b}h19l2 32q14 3 13 14h-34Z`, c('#4a3a36')); R(x - 1, y - 5 + b, 36, 5, lit('#1c1618'), 2); R(x - 1, y - 52 + b, 21, 6, c('#8a7a6a'), 2); W(`M${x + 9} ${y - 38 + b}h9M${x + 9} ${y - 30 + b}h10`, lit('#a89a8a'), 1.4); });
      // 作業台の上：配給の黒パンとナイフ、ブリキの杯、手袋
      const t = 424; S(`<ellipse cx="560" cy="${t}" rx="38" ry="5" fill="#000" opacity=".25"/>`); P(`M526 ${t}q-4 -22 20 -24h26q22 2 20 24Z`, c('#7a5238')); P(`M572 ${t - 24}q22 2 20 24h-16q3 -14 -4 -24Z`, c('#c89a6a')); W(`M540 ${t - 20}l6 8M554 ${t - 22}l6 8`, lo('#7a5238', .5), 2); W(`M602 ${t}l38 -4`, lit('#c0c4ca'), 4); W(`M638 ${t - 4}l16 -2`, lit('#5a4030'), 6);
      P(`M690 ${t}l-3 -25h28l-3 25Z`, lit('#a4a8ae')); W(`M714 ${t - 20}q12 1 8 10q-2 5 -9 5`, lit('#8a8e96'), 3); R(687, t - 26, 28, 3, lit('#d0d4d8'), 1); W(`M700 ${t - 30}q-5 -8 0 -14t0 -14`, '#ffffff', 2.4, ' opacity=".3" class="rm-steam2"');
      P(`M776 ${t}q-4 -14 10 -16l22 -4q4 -7 9 -5q3 3 -2 9q10 -2 11 3q9 0 7 6q-2 8 -20 9Z`, c('#8a6a48')); W(`M790 ${t - 14}q14 4 34 -2M812 ${t - 4}l16 -2`, lo('#8a6a48', .4), 1.6);
      // ボイラーの上のやかん
      P(`M1096 414q-6 -26 14 -29h20q20 3 14 29Z`, lit('#7a7e86')); P(`M1144 398q10 -2 13 -12l5 2q-3 15 -17 19Z`, lit('#7a7e86')); W('M1100 390q20 -26 40 0', lit('#4a4e56'), 3); R(1112, 380, 16, 5, lit('#9a9ea6'), 2);
    }
  }
  if(id === 'hubert'){
    if(layer === 'back'){
      // 机の下の引き出しと、窓の下の低い本棚（猫の通り道と、くつろぐ穴つき）
      const D = (x, w) => { R(x, 430, w, 88, c('#f2f4f7'), 6); R(x + w - 9, 432, 9, 84, lo('#e2e8ee', .1), 4); [0, 1, 2].forEach(i => { R(x + 6, 436 + i * 27, w - 18, 23, hi('#eaf0f5', .3), 4); R(x + w / 2 - 14, 445 + i * 27, 24, 4, lit('#8fc8ec'), 2); }); }; D(58, 104);
      const x = 566, y = 518, w = 346; shade(x + w / 2, y + 3, w / 2 + 6, 6); R(x, y - 78, w, 78, c('#f4f6f9'), 8); R(x - 5, y - 84, w + 10, 9, c('#d8b98c'), 3); [0, 1, 2, 3].forEach(i => R(x + 9 + i * 84, y - 68, 76, 60, lo('#cdd8e2', .16), 6));
      books(x + 14, y - 9, [[11, 48, '#5fa8d8'], [9, 44, '#f0f0ea'], [13, 52, '#2f5a80'], [8, 40, '#e8b86a'], [10, 47, '#8fc8b0', 7]]); S(`<circle cx="${x + 131}" cy="${y - 37}" r="26" fill="${lo('#5a6a7a', .4)}"/>`); P(`M${x + 109} ${y - 24}q4 -20 22 -20t22 20q-22 14 -44 0Z`, c('#8a8078')); P(`M${x + 116} ${y - 36}l1 -10l8 6ZM${x + 146} ${y - 36}l-1 -10l-8 6Z`, c('#8a8078')); S(`<circle cx="${x + 126}" cy="${y - 32}" r="2" fill="#e8e06a"/><circle cx="${x + 137}" cy="${y - 32}" r="2" fill="#e8e06a"/>`);
      pile(x + 182, y - 9, [[62, 9, '#e8e4da'], [56, 8, '#6fb0d8', 4], [60, 10, '#3a5a78', 1]]); P(`M${x + 200} ${y - 36}h26l-4 -14h-18Z`, c('#f4f6f8')); leaf(x + 213, y - 48, 20, '#6fae78', 5); books(x + 268, y - 9, [[9, 42, '#f0f0ea'], [12, 50, '#8fc8ec'], [10, 46, '#d88a7a'], [12, 50, '#4a7a9a'], [9, 40, '#f0f0ea', 9]]);
      // 白い戸棚の上の研究の道具：顕微鏡、青い液のフラスコ
      const cy = 398; W(`M1108 ${cy}h44M1138 ${cy}q20 -24 2 -50`, lit('#5a6a7c'), 7); P(`M1118 ${cy - 68}l12 -5l13 32l-12 5Z`, c('#f2f5f8')); R(1112, cy - 78, 14, 11, lit('#3a4654'), 3); R(1114, cy - 24, 32, 5, lit('#5a6a7c'), 2);
      [[1078, 34, '#6fc8f0'], [1054, 25, '#8fe0c8']].forEach(([a, h, q]) => { P(`M${a - 4} ${cy - h}v${h * .4}l-11 ${h * .6}h30l-11 -${h * .6}v-${h * .4}Z`, '#ffffff', ' opacity=".5"'); P(`M${a - 9} ${cy - h * .32}l-6 ${h * .32}h30l-6 -${h * .32}Z`, c(q)); R(a - 6, cy - h - 3, 12, 4, '#ffffff', 2, ' opacity=".8"'); });
    } else {
      round(700, 575, 212, 32, ['#d4e4f0', '#ffffff', '#c4dcec', '#f6fafc', '#b4d2e6']);
      // 白い一体成形の椅子
      const x = 330, y = 588; shade(x, y + 2, 46, 8); W(`M${x} ${y - 50}V${y - 8}`, lit('#a8b8c6'), 8); S(`<ellipse cx="${x}" cy="${y - 4}" rx="36" ry="7" fill="${lit('#c8d4de')}"/><ellipse cx="${x}" cy="${y - 7}" rx="36" ry="7" fill="${c('#f4f7fa')}"/>`); P(`M${x - 44} ${y - 62}Q${x - 52} ${y - 150} ${x} ${y - 154}Q${x + 52} ${y - 150} ${x + 44} ${y - 62}Q${x + 34} ${y - 44} ${x} ${y - 44}Q${x - 34} ${y - 44} ${x - 44} ${y - 62}Z`, c('#fafcfd')); P(`M${x + 20} ${y - 151}Q${x + 52} ${y - 142} ${x + 44} ${y - 62}Q${x + 34} ${y - 44} ${x} ${y - 44}Q${x + 34} ${y - 70} ${x + 20} ${y - 151}Z`, lo('#d8e2ea', .1)); P(`M${x - 40} ${y - 66}Q${x} ${y - 78} ${x + 40} ${y - 66}Q${x + 32} ${y - 50} ${x} ${y - 50}Q${x - 32} ${y - 50} ${x - 40} ${y - 66}Z`, c('#8fc4e4'));
      // 毛糸玉、ねずみのおもちゃ
      S(`<ellipse cx="596" cy="584" rx="15" ry="4" fill="#000" opacity=".2"/><circle cx="596" cy="572" r="14" fill="${c('#e88a6a')}"/>`); W('M584 566q12 -8 24 2M583 574q14 -10 27 0M588 582q10 -12 20 -2M610 578q24 12 44 2t38 6', lo('#e88a6a', .3), 1.5); P('M806 588q2 -12 18 -11q10 1 13 11Z', c('#9aa4ae')); W('M806 586q-12 2 -14 -6', c('#9aa4ae'), 2); S(`<circle cx="829" cy="577" r="4" fill="${c('#e8b8b0')}"/>`);
      // 机の上：紙と薄い端末、湯気のカップ
      const t = 424; P(`M268 ${t}l8 -10h58l6 10Z`, c('#f8fafb')); W(`M284 ${t - 7}h38M282 ${t - 4}h44`, lit('#9ab4c8'), 1.2); P(`M498 ${t}l-3 -19h23l-3 19Z`, c('#fafafa')); W(`M516 ${t - 15}q9 1 6 8q-2 4 -8 4`, c('#e4e8ec'), 3); R(496, t - 13, 21, 4, c('#6fb0d8')); W(`M506 ${t - 23}q-4 -7 0 -12t0 -12`, '#ffffff', 2.4, ' opacity=".6" class="rm-steam2"');
    }
  }
  if(id === 'sertcity'){
    const cy = '#4fd8ea';
    if(layer === 'back'){
      // 家事のアンドロイド（充電台の上で待機）
      const x = 268, y = 520; S(`<ellipse cx="${x}" cy="${y}" rx="40" ry="8" fill="${lit('#5a6676')}"/><ellipse cx="${x}" cy="${y - 4}" rx="40" ry="8" fill="${lit('#dfe6ec')}"/><ellipse cx="${x}" cy="${y - 4}" rx="30" ry="5.4" fill="none" stroke="${cy}" stroke-width="1.6"/>`);
      const A = c('#f4f7f9'), B = lo('#c4d0da', .12), G = lit('#3a4654'); [[-13], [13]].forEach(([d]) => { P(`M${x + d - 9} ${y - 106}h18l-2 48h-14Z`, A); S(`<circle cx="${x + d}" cy="${y - 56}" r="7" fill="${G}"/>`); P(`M${x + d - 8} ${y - 52}h16l-3 42h-10Z`, A); P(`M${x + d - 10} ${y - 12}h20v7h-20Z`, G); }); P(`M${x - 25} ${y - 112}h50l-5 14h-40Z`, G); P(`M${x - 30} ${y - 192}Q${x} ${y - 204} ${x + 30} ${y - 192}L${x + 23} ${y - 112}H${x - 23}Z`, A); P(`M${x + 8} ${y - 198}L${x + 30} ${y - 192}L${x + 23} ${y - 112}H${x + 10}Z`, B); S(`<circle cx="${x}" cy="${y - 166}" r="7" fill="${G}"/><circle cx="${x}" cy="${y - 166}" r="4" fill="${cy}" class="rm-breathe"/>`); W(`M${x - 18} ${y - 136}H${x + 18}M${x - 16} ${y - 128}H${x + 16}`, B, 2);
      [[-1], [1]].forEach(([d]) => { S(`<circle cx="${x + d * 33}" cy="${y - 184}" r="9" fill="${G}"/>`); P(`M${x + d * 28} ${y - 178}L${x + d * 41} ${y - 178}L${x + d * 42} ${y - 136}H${x + d * 31}Z`, A); S(`<circle cx="${x + d * 37}" cy="${y - 132}" r="5" fill="${G}"/>`); P(`M${x + d * 32} ${y - 128}H${x + d * 42}L${x + d * 39} ${y - 94}H${x + d * 33}Z`, A); P(`M${x + d * 32} ${y - 94}h${d * 9}l${-d} 13h${-d * 7}Z`, G); }); R(x - 6, y - 212, 12, 14, G); P(`M${x - 19} ${y - 246}Q${x} ${y - 262} ${x + 19} ${y - 246}V${y - 224}Q${x + 14} ${y - 208} ${x} ${y - 208}Q${x - 14} ${y - 208} ${x - 19} ${y - 224}Z`, A); P(`M${x - 15} ${y - 240}Q${x} ${y - 246} ${x + 15} ${y - 240}V${y - 226}Q${x} ${y - 220} ${x - 15} ${y - 226}Z`, lit('#18222e')); W(`M${x - 8} ${y - 233}h5M${x + 3} ${y - 233}h5`, cy, 2.6);
      // 机の下の引き出しと計算機、束ねた配線
      R(1010, 434, 96, 84, c('#e4eaef'), 3); [0, 1, 2].forEach(i => { R(1015, 440 + i * 26, 86, 22, hi('#eef2f5', .3), 2); R(1015, 460 + i * 26, 86, 2, lo('#b0bcc8')); R(1048, 448 + i * 26, 20, 3, lit('#5a6a7a')); }); R(640, 446, 44, 72, c('#2c3644'), 3); [0, 1, 2, 3, 4].forEach(i => R(646, 454 + i * 7, 32, 2.6, lit('#5a6a7c'))); S(`<circle cx="662" cy="502" r="5" fill="none" stroke="${cy}" stroke-width="2"/>`); W('M684 500q30 26 60 8t70 8t60 -2M684 508q40 22 80 6', lit('#4a5664'), 2.4);
    } else {
      // 網の背の椅子
      const x = 806, y = 596; shade(x, y, 52, 8, .24); W(`M${x} ${y - 60}V${y - 16}M${x} ${y - 18}L${x - 44} ${y - 4}M${x} ${y - 18}L${x + 44} ${y - 4}M${x} ${y - 18}L${x - 18} ${y}M${x} ${y - 18}L${x + 18} ${y}`, lit('#8a98a6'), 6); [[-44, -2], [44, -2], [-18, 2], [18, 2]].forEach(([a, b]) => S(`<circle cx="${x + a}" cy="${y + b}" r="5" fill="${lit('#2a323c')}"/>`)); P(`M${x - 42} ${y - 76}Q${x} ${y - 84} ${x + 42} ${y - 76}L${x + 38} ${y - 60}Q${x} ${y - 54} ${x - 38} ${y - 60}Z`, c('#3a4654')); P(`M${x - 34} ${y - 172}Q${x} ${y - 182} ${x + 34} ${y - 172}L${x + 38} ${y - 92}Q${x} ${y - 84} ${x - 38} ${y - 92}Z`, c('#f0f4f7')); P(`M${x - 28} ${y - 166}Q${x} ${y - 174} ${x + 28} ${y - 166}L${x + 31} ${y - 98}Q${x} ${y - 91} ${x - 31} ${y - 98}Z`, lit('#566474')); let t = ''; for(let i = 0; i < 9; i++) t += `M${x - 28 - i * .3} ${y - 160 + i * 7.4}Q${x} ${y - 168 + i * 8} ${x + 28 + i * .3} ${y - 160 + i * 7.4}`; W(t, lit('#7a8a9a'), 1.2); W(`M${x - 40} ${y - 78}v-30h-10v-4h20M${x + 40} ${y - 78}v-30h10v-4h-20`, lit('#3a4654'), 5); W(`M${x} ${y - 90}v18`, lit('#8a98a6'), 8);
      // 机の上：光る鍵盤、ニューロシンクの頭につける輪、測定の紙、濃いコーヒー
      const d = 424; P(`M690 ${d}l10 -12h118l8 12Z`, lit('#dfe6ec')); for(let i = 0; i < 3; i++) W(`M${704 - i * 3} ${d - 9 + i * 3.4}h${112 + i * 5}`, i === 1 ? cy : lit('#8a9aaa'), 1.8, ' stroke-dasharray="5 2.4"'); W(`M890 ${d - 2}V${d - 30}`, lit('#8a98a6'), 4); S(`<ellipse cx="890" cy="${d - 1}" rx="16" ry="3.6" fill="${lit('#c4ced8')}"/>`); W(`M866 ${d - 24}Q866 ${d - 56} 890 ${d - 56}T914 ${d - 24}`, c('#f4f7f9'), 7); [866, 914].forEach(a => { S(`<circle cx="${a}" cy="${d - 22}" r="7" fill="${lit('#3a4654')}"/><circle cx="${a}" cy="${d - 22}" r="3" fill="${cy}" class="rm-breathe"/>`); }); P(`M644 ${d}l-3 -22h24l-3 22Z`, c('#2c3644')); W(`M663 ${d - 17}q9 1 6 9q-2 4 -8 4`, c('#2c3644'), 3); W(`M652 ${d - 26}q-4 -8 0 -13t0 -12`, '#ffffff', 2.4, ' opacity=".55" class="rm-steam2"');
      // 床をまわる掃除機
      S(`<g class="rm-roam">`); shade(420, 586, 36, 6); P('M386 582q0 -17 34 -17t34 17Z', c('#eef2f5')); R(384, 580, 72, 6, lit('#5a6878'), 3); S(`<ellipse cx="420" cy="569" rx="9" ry="2.6" fill="${cy}"/></g>`);
    }
  }
  if(id === 'kyuma'){
    if(layer === 'back'){
      // 机の下の旅行かばんと、丸めた発掘の図面
      const x = 372, y = 520; shade(x + 66, y, 74, 6); R(x, y - 58, 132, 58, c('#8a5434'), 6); R(x, y - 58, 132, 8, hi('#8a5434', .14), 5); W(`M${x} ${y - 36}h132`, lo('#8a5434', .5), 2); [22, 100].forEach(a => { R(x + a, y - 58, 11, 58, lo('#5a3424', .2)); R(x + a - 1, y - 42, 13, 9, lit('#d8b05a'), 1); }); W(`M${x + 50} ${y - 58}v-8h32v8`, lo('#5a3424', .1), 5); R(x + 44, y - 26, 34, 18, c('#f0e2c0'), 1); W(`M${x + 49} ${y - 20}h22M${x + 49} ${y - 14}h16`, lit('#8a7050'), 1.2); [[0, '#f0e2c0'], [14, '#e4d0a4'], [8, '#f6ecd4']].forEach(([a, q], i) => { R(700 + a, 498 - (i === 2 ? 15 : 0), 116, 14, c(q), 7); S(`<ellipse cx="${816 + a}" cy="${505 - (i === 2 ? 15 : 0)}" rx="4" ry="7" fill="${lo(q, .3)}"/>`); R(750 + a, 498 - (i === 2 ? 15 : 0), 6, 14, c('#a8402e')); });
    } else { rug(290, 900, 556, 610, '#8a2f2c', '#d8b070', '#2f4a5a');
      // 真鍮の足つきの地球儀
      const x = 208, y = 592; shade(x, y, 44, 7, .24); W(`M${x} ${y - 50}V${y - 26}M${x} ${y - 28}L${x - 32} ${y - 2}M${x} ${y - 28}L${x + 32} ${y - 2}M${x} ${y - 28}L${x + 6} ${y + 2}`, c('#6a4028'), 6); S(`<circle cx="${x}" cy="${y - 92}" r="41" fill="${c('#8fb0a8')}"/>`); P(`M${x - 30} ${y - 112}q12 -14 26 -8q4 12 -6 18q-2 12 -14 12q-10 -8 -6 -22ZM${x + 4} ${y - 88}q16 -10 30 0q-2 20 -16 26q-14 -8 -14 -26ZM${x - 18} ${y - 74}q8 -2 12 6q-4 8 -10 6Z`, c('#d8c08a')); P(`M${x + 14} ${y - 131}A41 41 0 0 1 ${x + 14} ${y - 53}Q${x + 30} ${y - 92} ${x + 14} ${y - 131}Z`, '#000', ' opacity=".14"'); W(`M${x - 41} ${y - 92}q41 14 82 0M${x} ${y - 133}q-20 41 0 82M${x} ${y - 133}q20 41 0 82`, lo('#6a8a84', .2), 1); W(`M${x - 18} ${y - 136}A47 47 0 1 0 ${x + 26} ${y - 53}`, lit('#d8b05a'), 4); }
  }
  if(id === 'larliafrus'){
    if(layer === 'back'){ // 机の下の薪ではなく、薬草を干す籠と木箱
      basket(350, 520, 92, 40, '#b88a54'); for(let i = 0; i < 9; i++) leaf(362 + i * 8.6, 484, 22 + (i % 3) * 6, ['#6a9a54', '#8fae6a', '#4f7f4a'][i % 3], 3); crate(720, 520, 100, 44, '#a87c50'); [['#e8c25a', 0], ['#d87a4a', 20], ['#c84a3a', 40], ['#e8c25a', 60], ['#8fae5a', 76]].forEach(([q, a], i) => { S(`<circle cx="${735 + a}" cy="${474 - (i % 2) * 5}" r="11" fill="${c(q)}"/><circle cx="${731 + a}" cy="${470 - (i % 2) * 5}" r="3" fill="${hi(q, .5)}"/>`); W(`M${735 + a} ${463 - (i % 2) * 5}q1 -5 5 -6`, lit('#5a7a3a'), 2.4); });
    } else { round(560, 578, 218, 32, ['#7a9a5a', '#e8dcb4', '#5a7a4a', '#c8a468', '#8fae6a']); chair(520, 598, '#8a6038', '#c8a868');
      // 机の上：すり鉢と棒、葉のしおりの本、木の椀
      const t = 424; P(`M610 ${t}q-13 -3 -13 -22h46q0 19 -13 22Z`, c('#9a9488')); S(`<ellipse cx="620" cy="${t - 22}" rx="23" ry="5" fill="${lo('#7a7468', .3)}"/>`); W(`M624 ${t - 22}l15 -26`, c('#c89a64'), 7); for(let i = 0; i < 5; i++) S(`<circle cx="${608 + i * 5}" cy="${t - 23 - (i % 2) * 2}" r="3" fill="${lit('#7aa45a')}"/>`); P(`M446 ${t - 2}l38 -8l36 7l37 -8l6 11l-40 7l-36 -6l-40 6Z`, c('#f4ecd4')); W(`M520 ${t - 3}l3 9`, lit('#a89878'), 1.4); leaf(484, t, 12, '#5f8a4a', 3); W(`M534 ${t - 5}l20 -4M536 ${t - 1}l20 -4`, lit('#a89878'), 1.2); P(`M668 ${t}q-9 -3 -9 -14h34q0 11 -9 14Z`, c('#a86a3c')); W(`M676 ${t - 18}q-4 -7 0 -12t0 -12`, '#ffffff', 2.4, ' opacity=".5" class="rm-steam2"'); }
  }
  if(id === 'tasumenio'){
    if(layer === 'back'){
      // 額に入れた海流の図
      const x = 946, y = 214; R(x - 6, y - 6, 178, 106, c('#a87a48'), 2); R(x - 6, y - 6, 178, 4, hi('#a87a48', .3)); R(x, y, 166, 94, c('#eee2c0')); P(`M${x + 58} ${y + 30}q16 -16 38 -8q20 4 16 22q-8 18 -34 16q-26 -4 -20 -30Z`, c('#c8b27a')); P(`M${x + 126} ${y + 60}q10 -6 17 2q0 10 -10 11q-9 -3 -7 -13ZM${x + 22} ${y + 66}q8 -5 13 2q-2 8 -9 7Z`, c('#c8b27a')); W(`M${x + 8} ${y + 22}q28 -16 48 0t60 -10t44 6M${x + 6} ${y + 50}q24 10 44 4M${x + 118} ${y + 44}q20 -10 42 -2M${x + 10} ${y + 84}q40 -14 76 -2t74 -6`, lit('#4a8aa8'), 1.8); W(`M${x + 116} ${y + 12}l7 4l-6 5M${x + 88} ${y + 76}l6 6l-8 3`, lit('#4a8aa8'), 1.6); W(`M${x + 146} ${y + 16}v18M${x + 137} ${y + 25}h18M${x + 140} ${y + 19}l12 12M${x + 152} ${y + 19}l-12 12`, lit('#a8503a'), 1.4);
      // 窓の下の腰かけ：ふたつき、しまの座ぶとん、巻いた綱と網の籠
      const a = 562, b = 520, w = 332; shade(a + w / 2, b + 2, w / 2 + 6, 6); R(a, b - 60, w, 58, c('#d8c4a0'), 2); for(let i = 1; i < 11; i++) R(a + i * w / 11, b - 58, 1.4, 56, lo('#b89c74', .2)); R(a - 6, b - 68, w + 12, 10, c('#f0e8d4'), 3); [[0, '#3f8aa8'], [110, '#f0e8d8'], [220, '#e07a5a']].forEach(([o, q], i) => { R(a + 6 + o, b - 84, 104, 18, c(q), 8); for(let k = 0; k < 6; k++) R(a + 16 + o + k * 15, b - 84, 5, 18, i === 1 ? c('#3f8aa8') : hi(q, .7)); });
      basket(76, 520, 78, 44, '#a88858'); W('M84 478q12 -14 24 0t24 0t16 0M88 470q14 -10 28 0t28 0', c('#e8dcc0'), 3); S(`<circle cx="102" cy="470" r="9" fill="${c('#4fa8a0')}"/><circle cx="128" cy="472" r="7" fill="${c('#e88a4a')}"/>`);
    } else { rug(520, 960, 554, 612, '#f0e6d0', '#3f8aa8', '#e07a5a', 'stripe'); chair(300, 598, '#a87848', '#dcc08c', 'rattan');
      // 巻いた綱、立てかけた櫂、サンダル
      const x = 1000, y = 552; for(let i = 0; i < 4; i++){ S(`<ellipse cx="${x - 14}" cy="${y - i * 7}" rx="${34 - i * 2}" ry="9" fill="none" stroke="${i % 2 ? c('#d8bc8a') : lo('#c8a874', .12)}" stroke-width="7"/>`); } W(`M${x + 18} ${y - 4}q16 8 30 2`, c('#d8bc8a'), 6); [[470, 590, -8], [498, 594, 4]].forEach(([a, b, q]) => { S(`<g transform="rotate(${q} ${a} ${b})"><ellipse cx="${a}" cy="${b + 3}" rx="15" ry="6" fill="#000" opacity=".2"/><ellipse cx="${a}" cy="${b}" rx="15" ry="5.6" fill="${c('#c8a06a')}"/><path d="M${a - 5} ${b - 4}q8 -5 10 0t-3 6" stroke="${c('#3f8aa8')}" stroke-width="3" fill="none"/></g>`); });
      // 机の上：航海日誌、コンパス、椰子の実の飲みもの
      const t = 424; P(`M478 ${t}q-20 -4 -18 -20q4 -14 20 -14t20 14q2 16 -18 20Z`, c('#7a5236')); S(`<ellipse cx="480" cy="${t - 32}" rx="14" ry="4.4" fill="${c('#f4f0e4')}"/>`); W(`M484 ${t - 32}l10 -22`, c('#e07a5a'), 3); W(`M466 ${t - 22}q4 10 12 14`, hi('#7a5236', .3), 1.4); }
  }
  if(id === 'wonhead'){
    if(layer === 'back'){ rug(330, 800, 566, 614, '#c8502f', '#f4dca8', '#3a7a6a', 'stripe'); }
  }
  if(id === 'yuretsuea'){
    if(layer === 'back'){ // 作業台の下：部品の引き出し箱と、真鍮の板
      const x = 742, y = 520; shade(x + 62, y, 70, 6); R(x, y - 72, 124, 72, c('#8a5a38'), 2); for(let j = 0; j < 3; j++) for(let i = 0; i < 4; i++){ R(x + 5 + i * 29, y - 67 + j * 22, 26, 18, hi('#a87448', .06), 1); R(x + 11 + i * 29, y - 63 + j * 22, 14, 6, c('#f0e4c4')); S(`<circle cx="${x + 18 + i * 29}" cy="${y - 53 + j * 22}" r="1.8" fill="${lit('#d8b05a')}"/>`); } [[620, 0], [634, 6], [650, 3]].forEach(([a, b]) => R(a, 452 + b, 11, 68 - b, c(b ? '#c89a4a' : '#a8683c'), 1)); }
    else { rug(400, 900, 562, 612, '#4a3a5a', '#c8a45a', '#7a8a6a');
      // 革張りの丸椅子
      const x = 640, y = 596; shade(x, y, 40, 7, .24); W(`M${x - 18} ${y - 56}L${x - 32} ${y}M${x + 18} ${y - 56}L${x + 32} ${y}M${x} ${y - 56}V${y + 2}`, c('#6a4630'), 6); W(`M${x - 27} ${y - 22}Q${x} ${y - 14} ${x + 27} ${y - 22}`, lit('#c89a4a'), 3.4); P(`M${x - 36} ${y - 66}V${y - 58}Q${x} ${y - 46} ${x + 36} ${y - 58}V${y - 66}Z`, lo('#7a3a34', .2)); S(`<ellipse cx="${x}" cy="${y - 66}" rx="36" ry="9" fill="${c('#8a4a40')}"/>`); for(let i = -4; i <= 4; i++) S(`<circle cx="${x + i * 8}" cy="${f(y - 55 + (16 - i * i) * .32)}" r="1.4" fill="${lit('#e0bc6a')}"/>`); }
  }
  return s.join('');
}

/* ---------- 月 ---------- */
// 月齢（0＝新月、0.5＝満月）。2000年1月6日18:14（UTC）の新月から、朔望月29.530588日で数える
function tdMoonPhase(d){
  const days = (d.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 864e5;
  return ((days / 29.530588) % 1 + 1) % 1;
}
// 光っている部分を、外側の縁（半円）と明暗の境目（楕円の半分）で直接描く。空の色の円で隠す描き方はしない
function tdMoonSvg(cx, cy, R, phase, op){
  const lit = (1 - Math.cos(phase * 2 * Math.PI)) / 2;          // 光って見える割合
  if(lit < .03) return '';                                        // 新月の前後は見えない
  const k = Math.cos(phase * 2 * Math.PI), waxing = phase < .5;   // 満ちていく月は右側が光る
  const tx = Math.max(.01, Math.abs(k) * R);
  const outer = waxing ? 1 : 0, term = waxing ? (k > 0 ? 0 : 1) : (k > 0 ? 1 : 0);
  const X = v => v.toFixed(1);
  const d = `M${X(cx)} ${X(cy - R)} A${R} ${R} 0 0 ${outer} ${X(cx)} ${X(cy + R)} A${X(tx)} ${R} 0 0 ${term} ${X(cx)} ${X(cy - R)}Z`;
  return `<defs><radialGradient id="rm-moonhalo"><stop offset="0" stop-color="#dfe8ff" stop-opacity=".35"/><stop offset=".35" stop-color="#cfdcff" stop-opacity=".12"/><stop offset="1" stop-color="#cfdcff" stop-opacity="0"/></radialGradient>
      <clipPath id="rm-moonclip"><path d="${d}"/></clipPath></defs>
    <g opacity="${op}">
      <circle cx="${X(cx)}" cy="${X(cy)}" r="${X(R * 4.2)}" fill="url(#rm-moonhalo)" opacity="${(.35 + .65 * lit).toFixed(2)}"/>
      <circle cx="${X(cx)}" cy="${X(cy)}" r="${R}" fill="#9fb2d6" opacity=".08"/>
      <path d="${d}" fill="#f3f1e4"/>
      <g clip-path="url(#rm-moonclip)" fill="#b9b7a8" opacity=".45">
        <ellipse cx="${X(cx - R * .25)}" cy="${X(cy - R * .3)}" rx="${X(R * .32)}" ry="${X(R * .24)}"/>
        <ellipse cx="${X(cx + R * .2)}" cy="${X(cy - R * .05)}" rx="${X(R * .22)}" ry="${X(R * .3)}"/>
        <ellipse cx="${X(cx - R * .05)}" cy="${X(cy + R * .4)}" rx="${X(R * .18)}" ry="${X(R * .13)}"/>
      </g>
    </g>`;
}

/* ---------- 窓 ---------- */
function tdWindow(st, nation, now, wx, ph, g){
  const { WX, WY, WW, WH, frame } = g;
  const L = ph.light, id = nation.id, h = ph.h;
  const custom = TD_VIEWS[id];
  const clearish = ['clear', 'partly', 'managed', 'dome', 'indoor'].includes(wx.kind);
  const showSky = !['sertcity', 'garhyura', 'maimok'].includes(id) && !(TD_OWN_SKY[id] && L < .5);

  let celestial = '', stars = '', clouds = '', fx = '';
  if(showSky && wx.kind !== 'fog'){
    const polar = id === 'chiriludo-ailtsua' && [11, 12, 1].includes(now.getMonth() + 1);   // 極夜：太陽は昇らない
    if(h >= 5.5 && h <= 18.6 && !polar){
      const t = (h - 5.5) / 13.1, sx = 30 + t * (WW - 60), sy = 250 - Math.sin(Math.PI * t) * 210;
      const op = clearish ? 1 : .35;
      celestial = `<circle cx="${sx.toFixed(0)}" cy="${sy.toFixed(0)}" r="34" fill="#fff6dc" opacity="${.18 * op}"/><circle cx="${sx.toFixed(0)}" cy="${sy.toFixed(0)}" r="15" fill="${tdMix('#ffb27a', '#fff8e6', Math.sin(Math.PI * t))}" opacity="${op}"/>`;
    } else {
      // 月：満ち欠けも、出ている時間も暦どおり（南中は 12時＋月齢×24時間。南中の前後およそ6時間だけ空にある）
      const phase = tdMoonPhase(now), transit = (12 + phase * 24) % 24;
      const fromTransit = ((h - transit + 36) % 24) - 12;
      if(Math.abs(fromTransit) < 6.2){
        const t = (fromTransit + 6.2) / 12.4, mx = 40 + t * (WW - 80), my = 230 - Math.sin(Math.PI * t) * 180;
        celestial = tdMoonSvg(mx, my, 11, phase, clearish ? 1 : .3);
      }
    }
    if(L < .3 && clearish){
      const r = tdRand('stars:' + id);
      for(let i = 0; i < 70; i++) stars += `<circle cx="${(r() * WW).toFixed(0)}" cy="${(r() * 200).toFixed(0)}" r="${(r() * 1.1 + .3).toFixed(1)}" fill="#fff" opacity="${((.4 + r() * .6) * (1 - L / .3)).toFixed(2)}" class="${r() < .25 ? 'rm-twinkle' : ''}"/>`;
    }
    const nCloud = { partly:3, cloudy:7, rain:7, heavy:8, snow:6, blizzard:8, clear:1 }[wx.kind] || 0;
    if(nCloud && id !== 'hubert'){
      const r = tdRand('cloud:' + id + tdYmd(now));
      const cc = tdMix(tdMix('#3a4560', '#ffffff', L), '#8f99a8', wx.kind === 'partly' || wx.kind === 'clear' ? 0 : .45);
      for(let i = 0; i < nCloud; i++){
        const x = r() * WW, y = 20 + r() * 120, s = 30 + r() * 50;
        clouds += `<g class="rm-cloud" style="animation-duration:${(70 + r() * 60).toFixed(0)}s;animation-delay:-${(r() * 60).toFixed(0)}s"><ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${s.toFixed(0)}" ry="${(s * .34).toFixed(0)}" fill="${cc}" opacity=".85"/><ellipse cx="${(x + s * .35).toFixed(0)}" cy="${(y - s * .16).toFixed(0)}" rx="${(s * .5).toFixed(0)}" ry="${(s * .32).toFixed(0)}" fill="${cc}" opacity=".85"/></g>`;
      }
    }
  }
  const r2 = tdRand('fx:' + id);
  if(wx.kind === 'rain' || wx.kind === 'heavy'){
    const n = wx.kind === 'heavy' ? 90 : 50;
    for(let i = 0; i < n; i++){ const x = r2() * (WW + 60), y = r2() * WH; fx += `<line class="rm-rain" x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${(x - 6).toFixed(0)}" y2="${(y + 18).toFixed(0)}" style="animation-delay:-${(r2()).toFixed(2)}s"/>`; }
  }
  if((wx.kind === 'snow' || wx.kind === 'blizzard') && id !== 'garhyura'){
    const n = wx.kind === 'blizzard' ? 110 : 60;
    for(let i = 0; i < n; i++) fx += `<circle class="rm-snow ${wx.kind === 'blizzard' ? 'is-blizzard' : ''}" cx="${(r2() * WW).toFixed(0)}" cy="${(r2() * WH).toFixed(0)}" r="${(1 + r2() * 1.8).toFixed(1)}" style="animation-delay:-${(r2() * 6).toFixed(2)}s;animation-duration:${(4 + r2() * 4).toFixed(1)}s"/>`;
  }
  if(wx.kind === 'fog' && id !== 'maimok') fx += `<g class="rm-fog"><rect y="-40" width="${WW}" height="${WH + 40}" fill="url(#rm-fog)"/></g>`;
  if(wx.kind === 'sand') fx += `<g class="rm-fog"><rect y="-40" width="${WW}" height="${WH + 40}" fill="#c9a374" fill-opacity=".45"/></g>`;

  // 回る窓（フーモラ）は景色が左右に40ずつ動くので、その分だけ広く描いて端が見えないようにする
  const scene = custom ? (st.window === 'wide' ? `<g transform="translate(-50 0)">${custom(WW + 100, WH, L, ph, wx, now)}</g>` : custom(WW, WH, L, ph, wx, now)) : tdScene(id, now, wx, ph, WW, WH);
  const arch = st.window === 'arch', heavy = st.window === 'heavy', round = st.window === 'round' || st.window === 'jalousie';
  const archPath = (pad) => `M${WX - pad} ${WY + WH + pad} L${WX - pad} ${WY + 90} Q${WX - pad} ${WY - 28 - pad} ${WX + WW / 2} ${WY - 28 - pad} Q${WX + WW + pad} ${WY - 28 - pad} ${WX + WW + pad} ${WY + 90} L${WX + WW + pad} ${WY + WH + pad}Z`;
  const pad = heavy ? 20 : 12;

  const s = [];
  s.push(`<g class="rm-hot" data-target="rm-card-window" tabindex="0" role="button" aria-label="窓の外：${wx.label}">`);
  if(st.v2 && st.window === 'shoji') s.push(tdHand(tdWindowCasingV2(g), 'casing', { amp:.2 }));
  else s.push(arch ? `<path d="${archPath(12)}" fill="${frame}"/>` : `<rect x="${WX - pad}" y="${WY - pad}" width="${WW + pad * 2}" height="${WH + pad * 2}" rx="${round ? 90 : (st.window === 'rounded' ? 36 : 3)}" fill="${frame}"/>`);
  s.push(`<g transform="translate(${WX} ${WY})" clip-path="url(#${arch ? 'rm-win-arch' : 'rm-win'})">`);
  s.push(`<rect y="-40" width="${WW}" height="${WH + 40}" fill="url(#rm-sky)"/>`);
  s.push(stars + celestial);
  s.push(`<g${st.window === 'wide' ? ' class="rm-rotate"' : ''}>${clouds}${scene}</g>`);
  s.push(fx);
  if(!custom) s.push(`<rect x="-60" y="${(WH * .42).toFixed(0)}" width="${WW + 120}" height="${(WH * .3).toFixed(0)}" fill="url(#rm-hz)" opacity=".55"/>`);
  // 窓ガラス：内側の陰り、斜めの映り込み
  s.push(`<rect y="-40" width="${WW}" height="${WH + 40}" fill="url(#rm-winshade)"/>`);
  s.push(`<path d="M${WW * .08} -40 L${WW * .2} -40 L${WW * .02} ${WH} L-${WW * .1} ${WH}Z" fill="#ffffff" opacity="${(.03 + .03 * L).toFixed(3)}"/><path d="M${WW * .26} -40 L${WW * .3} -40 L${WW * .12} ${WH} L${WW * .08} ${WH}Z" fill="#ffffff" opacity="${(.025 + .025 * L).toFixed(3)}"/>`);
  if(heavy){
    // 窓の四隅ににじむ霜と、細い氷の結晶
    [[0, 0, 110], [WW, 0, 80], [0, WH, 90], [WW, WH, 120]].forEach(([x, y, rr]) => s.push(`<circle cx="${x}" cy="${y}" r="${rr}" fill="url(#rm-frost)"/>`));
    const fr = tdRand('frost');
    for(let i = 0; i < 26; i++){
      const corner = [[0, 0], [WW, 0], [0, WH], [WW, WH]][i % 4], a = fr() * Math.PI * 2, len = 10 + fr() * 40;
      const x = corner[0] + (corner[0] ? -1 : 1) * fr() * 60, y = corner[1] + (corner[1] ? -1 : 1) * fr() * 60;
      s.push(`<path d="M${x.toFixed(0)} ${y.toFixed(0)} l${(Math.cos(a) * len).toFixed(0)} ${(Math.sin(a) * len).toFixed(0)}" stroke="#f4f8fb" stroke-width=".8" opacity=".6"/>`);
    }
  }
  s.push(`</g>`);
  // 桟
  if(st.v2 && st.window === 'shoji'){
    s.push(tdHand(tdSashV2(g, L), 'sash', { amp:.15, ink:false }));
  } else if(st.window === 'shoji'){
    for(let k = 1; k < 4; k++) s.push(`<rect x="${WX + WW * k / 4 - 2}" y="${WY}" width="4" height="${WH}" fill="${frame}"/>`);
    s.push(`<rect x="${WX}" y="${WY + WH / 2 - 2}" width="${WW}" height="4" fill="${frame}"/>`);
  } else if(st.window === 'panel'){
    s.push(`<rect x="${WX}" y="${WY}" width="${WW}" height="${WH}" fill="none" stroke="#4FDAE0" stroke-width="1" opacity=".35"/><text x="${WX + 12}" y="${WY + 22}" class="rm-t rm-t-mono" fill="#4FDAE0" opacity=".8">VIEW ・ INNER CITY</text>`);
  } else if(st.window === 'jalousie'){
    // 角の丸い窓：ルーバーも窓の形で切る
    s.push(`<g transform="translate(${WX} ${WY})" clip-path="url(#rm-win)"><g transform="translate(${-WX} ${-WY})">${tdHand(tdJalousie(g, L, frame), 'jalousie', { amp:.15, ink:false })}</g></g>`);
  } else if(st.window === 'rounded'){
    s.push(`<rect x="${WX + WW * .62 - 2}" y="${WY}" width="4" height="${WH}" fill="${frame}" opacity=".9"/>`);
  } else if(st.window === 'wide'){
    s.push(`<rect x="${WX + WW / 2 - 2}" y="${WY}" width="4" height="${WH}" fill="${frame}" opacity=".9"/>`);
  } else if(!round){
    s.push(`<rect x="${WX + WW / 2 - 4}" y="${WY - (arch ? 28 : 0)}" width="8" height="${WH + (arch ? 28 : 0)}" fill="${frame}"/>`);
    if(!heavy) s.push(`<rect x="${WX}" y="${WY + 150}" width="${WW}" height="6" fill="${frame}"/>`);
  }
  if(heavy) for(let y = WY - 12; y < WY + WH + 14; y += 46) s.push(`<circle cx="${WX - 10}" cy="${y}" r="3" fill="${tdMix(frame, '#000', .4)}"/><circle cx="${WX + WW + 10}" cy="${y}" r="3" fill="${tdMix(frame, '#000', .4)}"/>`);
  s.push(`<rect x="${WX - 22}" y="${WY + WH + 10}" width="${WW + 44}" height="12" rx="2" fill="${frame}"/>`);
  s.push(arch ? `<path class="rm-hot-ring" d="${archPath(12)}"/>` : `<rect class="rm-hot-ring" x="${WX - pad}" y="${WY - pad}" width="${WW + pad * 2}" height="${WH + pad * 2}" rx="${round ? 90 : (st.window === 'rounded' ? 36 : 3)}"/>`);
  s.push(`</g>`);
  return s.join('');
}

/* ---------- ガルヒューラの部屋（第2版） ---------- */
// 外部のネットはない。時計もカレンダーもない。壁の拡声器が王の号令を流し、日数は壁に刻んで数える。
// 実物にならう：干し肉は鉄のS字鉤に吊るし、赤身に白い脂の縁、表面は乾いて黒ずむ。寒さで霜がつく。
// 暖房はフロスタン由来の古いジェネレーター式の小型ボイラー（格子の奥が赤く光る）
function tdGarSpeaker(lit, info){
  const headline = info.news[0] ? info.news[0].title : '新しいニュースはありません';
  const iron = lit('#3a3e44'), ironL = lit('#5a6068'), rust = lit('#6a4a3a');
  return `<g class="rm-hot" data-target="rm-card-news" tabindex="0" role="button" aria-label="拡声器：${headline}">`
    + `<rect x="828" y="30" width="16" height="30" fill="${iron}"/><rect x="824" y="56" width="24" height="6" fill="${ironL}"/>`
    + `<g transform="rotate(-32 836 64)"><path d="M836 62 L836 74" stroke="${iron}" stroke-width="4"/>`
    + `<path d="M808 74 L864 74 L888 120 L784 120Z" fill="${iron}"/><path d="M790 116 L882 116 L888 120 L784 120Z" fill="${ironL}"/>`
    + `<ellipse cx="836" cy="120" rx="52" ry="7" fill="${lit('#16181c')}"/><ellipse cx="836" cy="120" rx="52" ry="7" fill="none" stroke="${ironL}" stroke-width="2"/>`
    + `<path d="M812 86 L860 86 M804 100 L868 100" stroke="${rust}" stroke-width="2" opacity=".6"/><circle cx="836" cy="120" r="10" fill="${lit('#0c0d10')}"/></g>`
    + `<path d="M844 40 Q880 40 900 10" stroke="${lit('#22252a')}" stroke-width="2" fill="none"/>`
    + `<rect class="rm-hot-ring" x="780" y="26" width="112" height="102" rx="4"/></g>`;
}
function tdGarTally(lit, now, info){
  // 壁に刻んだ日数：5本ずつの束（4本の縦線に斜めの1本）。今月の日付の数だけ刻む
  const ev = info.events[0];
  const d = now.getDate(), scr = lit('#9aa0a8'), sh = lit('#22262c');
  let g = '';
  for(let i = 0; i < d; i++){
    const grp = Math.floor(i / 5), k = i % 5, gx = 784 + (grp % 3) * 38, gy = 160 + Math.floor(grp / 3) * 44;
    const jitter = ((i * 37) % 7 - 3) * .6;
    if(k < 4) g += `<path d="M${gx + k * 7 + jitter * .3} ${gy} L${gx + k * 7 + jitter} ${gy + 30}" stroke="${sh}" stroke-width="2.4" stroke-linecap="round"/><path d="M${gx + k * 7 + jitter * .3 + 1} ${gy} L${gx + k * 7 + jitter + 1} ${gy + 30}" stroke="${scr}" stroke-width="1" opacity=".7"/>`;
    else g += `<path d="M${gx - 4} ${gy + 26} L${gx + 26} ${gy + 4}" stroke="${sh}" stroke-width="2.4" stroke-linecap="round"/><path d="M${gx - 3} ${gy + 27} L${gx + 27} ${gy + 5}" stroke="${scr}" stroke-width="1" opacity=".7"/>`;
  }
  return `<g class="rm-hot" data-target="rm-card-events" tabindex="0" role="button" aria-label="壁の刻み：${d}日目${ev ? '・' + ev.name : ''}">${g}<rect class="rm-hot-ring" x="774" y="150" width="124" height="${Math.ceil(Math.ceil(d / 5) / 3) * 44 + 14}" rx="3"/></g>`;
}
function tdGarRoomV2(lit, L){
  const s = [], iron = lit('#3c4148'), ironL = lit('#5a6068');
  // 干し肉：鉄の竿にS字鉤。赤身・脂の縁・乾いた黒ずみ・麻ひも。表面に霜
  s.push(`<rect x="928" y="118" width="236" height="10" rx="2" fill="${iron}"/><rect x="928" y="118" width="236" height="2" fill="#fff" opacity=".12"/>`);
  [940, 1150].forEach(x => s.push(`<rect x="${x}" y="128" width="8" height="392" fill="${iron}"/><rect x="${x - 6}" y="514" width="20" height="8" fill="${ironL}"/>`));
  const cuts = [[972, 92, 'leg'], [1012, 70, 'slab'], [1050, 108, 'rib'], [1092, 80, 'slab'], [1128, 96, 'leg']];
  cuts.forEach(([x, h, kind], k) => {
    const y0 = 146, red = lit(['#6a1e1a', '#5a1a16', '#7a2a22'][k % 3]), dry = lit('#3a1210'), fat = lit('#d8c8b0');
    s.push(`<path d="M${x} 128 q-6 6 0 10 q6 4 0 8" stroke="${ironL}" stroke-width="2" fill="none"/><path d="M${x - 3} ${y0 - 2} l6 0 l-1 6 l-4 0Z" fill="${lit('#b8a27a')}"/>`);
    if(kind === 'leg') s.push(`<path d="M${x - 4} ${y0 + 4} Q${x - 18} ${y0 + h * .5} ${x - 12} ${y0 + h} Q${x} ${y0 + h + 10} ${x + 12} ${y0 + h} Q${x + 18} ${y0 + h * .5} ${x + 4} ${y0 + 4}Z" fill="${red}"/><path d="M${x - 12} ${y0 + h} Q${x} ${y0 + h + 10} ${x + 12} ${y0 + h}" stroke="${fat}" stroke-width="4" fill="none"/><rect x="${x - 2}" y="${y0}" width="4" height="12" fill="${fat}"/>`);
    else if(kind === 'rib') { s.push(`<path d="M${x - 16} ${y0 + 4} L${x + 16} ${y0 + 4} L${x + 14} ${y0 + h} L${x - 14} ${y0 + h}Z" fill="${red}"/>`); for(let y = y0 + 14; y < y0 + h - 6; y += 12) s.push(`<path d="M${x - 14} ${y} Q${x} ${y + 3} ${x + 14} ${y}" stroke="${fat}" stroke-width="2.6" fill="none"/>`); }
    else s.push(`<path d="M${x - 13} ${y0 + 4} L${x + 13} ${y0 + 4} Q${x + 15} ${y0 + h * .6} ${x + 10} ${y0 + h} L${x - 10} ${y0 + h} Q${x - 15} ${y0 + h * .6} ${x - 13} ${y0 + 4}Z" fill="${red}"/><path d="M${x - 13} ${y0 + 4} L${x + 13} ${y0 + 4}" stroke="${fat}" stroke-width="5"/><path d="M${x - 6} ${y0 + 20} Q${x + 2} ${y0 + 30} ${x - 4} ${y0 + 46}" stroke="${fat}" stroke-width="1.6" fill="none" opacity=".7"/>`);
    s.push(`<path d="M${x - 10} ${y0 + 8} L${x - 10} ${y0 + h - 6}" stroke="${dry}" stroke-width="5" opacity=".45"/>`);
    // 霜（表面の白い粉）
    for(let i = 0; i < 6; i++) s.push(`<circle cx="${(x - 8 + (i * 7) % 16).toFixed(1)}" cy="${(y0 + 10 + (i * 13) % (h - 14)).toFixed(1)}" r="1.2" fill="#e8eef4" opacity=".6"/>`);
  });
  s.push('<g transform="translate(84 0)">');
  // 小型ボイラー（ジェネレーター式の暖房）：鉄の箱、格子の奥が赤く光る、上に圧力計
  s.push(`<ellipse cx="1012" cy="524" rx="62" ry="5" fill="#000" opacity=".3"/><rect x="956" y="430" width="112" height="92" rx="4" fill="${lit('#2a2d32')}"/><rect x="956" y="430" width="112" height="6" fill="${ironL}"/>`);
  s.push(`<rect x="968" y="452" width="88" height="48" rx="2" fill="#2a0806"/><rect x="968" y="452" width="88" height="48" rx="2" fill="#ff3a20" opacity="${(.35 + .3 * (1 - L)).toFixed(2)}" class="rm-andon-breathe"/>`);
  for(let x = 972; x < 1056; x += 8) s.push(`<rect x="${x}" y="452" width="3" height="48" fill="${lit('#1a1c20')}"/>`);
  s.push(`<circle cx="1046" cy="420" r="11" fill="${lit('#d8d0c0')}" stroke="${iron}" stroke-width="3"/><path d="M1046 420 L1052 413" stroke="#b03a2e" stroke-width="1.6"/><rect x="1043" y="430" width="6" height="4" fill="${iron}"/>`);
  s.push(`<rect x="972" y="380" width="12" height="52" fill="${iron}"/><rect x="968" y="376" width="20" height="6" fill="${ironL}"/>`);
  s.push(`<ellipse cx="1012" cy="440" rx="80" ry="40" fill="#ff3a20" opacity="${(.06 + .12 * (1 - L)).toFixed(2)}" filter="url(#rm-blur3)"/>`);
  s.push('</g>');
  return s.join('');
}
function tdGarPipesV2(lit){
  // 壁の配管：保温材を巻いた太い管と細い管、継ぎ手、管に付いた霜
  const s = [], p = lit('#4f545b'), p2 = lit('#62686f'), frost = '#e8eef4';
  s.push(`<rect x="6" y="0" width="20" height="520" fill="${p}"/><rect x="6" y="0" width="5" height="520" fill="#fff" opacity=".08"/><rect x="32" y="0" width="10" height="520" fill="${p2}"/>`);
  [120, 300, 460].forEach(y => s.push(`<rect x="2" y="${y}" width="28" height="12" rx="2" fill="${lit('#3a3e44')}"/><rect x="29" y="${y + 40}" width="16" height="10" rx="2" fill="${lit('#3a3e44')}"/>`));
  s.push(`<rect x="0" y="16" width="1200" height="16" fill="${p}"/><rect x="0" y="16" width="1200" height="4" fill="#fff" opacity=".08"/>`);
  for(let x = 60; x < 1200; x += 180) s.push(`<rect x="${x}" y="12" width="10" height="24" rx="2" fill="${lit('#3a3e44')}"/>`);
  // 霜：管の下側に白くこびりつく
  for(let i = 0; i < 40; i++){ const x = (i * 97) % 1200; s.push(`<ellipse cx="${x}" cy="32" rx="${6 + (i % 4) * 3}" ry="2.2" fill="${frost}" opacity=".55"/>`); }
  for(let i = 0; i < 16; i++){ const y = 30 + (i * 61) % 480; s.push(`<ellipse cx="16" cy="${y}" rx="9" ry="3" fill="${frost}" opacity=".45"/>`); }
  return s.join('');
}

/* ---------- チリルドの家（第2版） ---------- */
// 実物にならう：雪氷（スナイス）の壁に、澄んだ氷の塊をはめ込む。棚は壁を彫りこんだアーチ形のくぼみで、奥に明かりを仕込む。
// 氷彫刻の道具（平のみ、V字のみ、のこ、氷ばさみ）と、犬ぞりの引き具。雪犬の毛で織った毛布
function tdIceWallV2(lit, L){
  const r = tdRand('ice-wall'), s = [];
  for(let y = 0, k = 0; y < 525; k++){
    const h = 46 + r() * 16;
    for(let x = -r() * 90; x < 1200;){
      const w = 84 + r() * 70, clear = r() < .16;
      const c = lit(clear ? tdMix('#8fc4e2', '#c4e4f4', r()) : tdMix('#dfecf5', '#f6fafd', r()));
      s.push(`<rect x="${(x + 1.5).toFixed(1)}" y="${(y + 1.5).toFixed(1)}" width="${(w - 3).toFixed(1)}" height="${(h - 3).toFixed(1)}" rx="5" fill="${c}"/>`);
      s.push(`<path d="M${(x + 6).toFixed(1)} ${(y + 4).toFixed(1)} h${(w - 14).toFixed(1)}" stroke="#ffffff" stroke-width="1.6" opacity="${clear ? .6 : .45}" stroke-linecap="round"/>`);
      if(clear){
        // 澄んだ氷：斜めのひかりと、閉じこめられた小さな泡、ひび
        s.push(`<path d="M${(x + w * .2).toFixed(1)} ${(y + h - 5).toFixed(1)} L${(x + w * .42).toFixed(1)} ${(y + 5).toFixed(1)} h${(w * .12).toFixed(1)} L${(x + w * .32).toFixed(1)} ${(y + h - 5).toFixed(1)}Z" fill="#ffffff" opacity=".22"/>`);
        for(let i = 0; i < 5; i++) s.push(`<circle cx="${(x + 10 + r() * (w - 20)).toFixed(1)}" cy="${(y + 8 + r() * (h - 16)).toFixed(1)}" r="${(.8 + r() * 1.3).toFixed(1)}" fill="#ffffff" opacity=".55"/>`);
        s.push(`<path d="M${(x + w * .6).toFixed(1)} ${(y + 6).toFixed(1)} l${(w * .08).toFixed(1)} ${(h * .3).toFixed(1)} l${(-w * .05).toFixed(1)} ${(h * .3).toFixed(1)}" stroke="#ffffff" stroke-width=".8" fill="none" opacity=".5"/>`);
      }
      x += w;
    }
    y += h;
  }
  return s.join('');
}
function tdChiriHomeV2(lit, L){
  const s = [], r = tdRand('chiri-home');
  const back = lit('#7fb4d4'), lip = lit('#ffffff'), glowK = (.45 + .4 * (1 - L)).toFixed(2);
  // 壁を彫りこんだアーチ形のくぼみ（奥の壁は青く、上に明かり。下の縁に厚み）
  const niche = (x, y, w, h) => {
    const d = `M${x} ${y + h} L${x} ${y + 34} Q${x} ${y} ${x + 40} ${y} L${x + w - 40} ${y} Q${x + w} ${y} ${x + w} ${y + 34} L${x + w} ${y + h}Z`;
    s.push(`<path d="${d}" fill="${back}"/><path d="M${x} ${y + h} L${x} ${y + 34} Q${x} ${y} ${x + 40} ${y} L${x + w - 40} ${y} Q${x + w} ${y} ${x + w} ${y + 34} L${x + w - 9} ${y + 38} Q${x + w - 9} ${y + 10} ${x + w - 44} ${y + 10} L${x + 48} ${y + 10} Q${x + 13} ${y + 10} ${x + 13} ${y + 38} L${x + 13} ${y + h}Z" fill="${lit('#4f88ac')}" opacity=".55"/>`);
    s.push(`<clipPath id="ch-n${y}"><path d="${d}"/></clipPath><g clip-path="url(#ch-n${y})"><ellipse cx="${x + w / 2}" cy="${y + 20}" rx="${w * .42}" ry="${h * .6}" fill="#fff4d6" opacity="${glowK}" filter="url(#rm-soft6)"/></g><rect x="${x + 44}" y="${y + 9}" width="${w - 88}" height="3" rx="1.5" fill="#fff8e4"/>`);
    s.push(`<path d="${d}" fill="none" stroke="${lip}" stroke-width="3.5" opacity=".9"/><path d="M${x - 8} ${y + h} H${x + w + 8} L${x + w + 4} ${y + h + 10} H${x - 4}Z" fill="${lit('#f4f9fd')}"/><path d="M${x - 4} ${y + h + 10} H${x + w + 4} v3 H${x - 4}Z" fill="${lit('#8fb0c8')}" opacity=".7"/>`);
  };
  niche(932, 54, 236, 104); niche(932, 196, 236, 92);
  const ic = 'url(#rm-icein)', deep = lit('#6fa8cc'), hi = '#ffffff';
  // 上：家族の彫った氷像。結晶・子犬・魚
  { const y = 158;
    // 六花の結晶（台つき）
    let fl = ''; for(let i = 0; i < 6; i++) fl += `<g transform="rotate(${i * 60} 984 116)"><path d="M984 116 V84 M984 104 l-9 -7 M984 104 l9 -7 M984 95 l-7 -6 M984 95 l7 -6" stroke="${lit('#eaf7fe')}" stroke-width="4" stroke-linecap="round" fill="none"/></g>`;
    s.push(`<path d="M970 ${y} L974 ${y - 12} H994 L998 ${y}Z" fill="${ic}"/>${fl}<circle cx="984" cy="116" r="6" fill="${lit('#ffffff')}"/>`);
    // 座った子犬
    s.push(`<path d="M1066 ${y} C1072 ${y - 14} 1070 ${y - 30} 1058 ${y - 38} C1060 ${y - 46} 1058 ${y - 52} 1056 ${y - 54} L1054 ${y - 62} L1049 ${y - 56} C1043 ${y - 57} 1038 ${y - 54} 1036 ${y - 50} L1029 ${y - 47} C1028 ${y - 43} 1032 ${y - 42} 1038 ${y - 42} C1040 ${y - 34} 1039 ${y - 20} 1038 ${y}Z" fill="${ic}" stroke="${hi}" stroke-width="1.2"/><path d="M1066 ${y - 3} q12 -2 9 -14" stroke="${lit('#cfe8f5')}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M1050 ${y - 2} C1048 ${y - 12} 1052 ${y - 20} 1060 ${y - 20}" stroke="${deep}" stroke-width="1.4" fill="none" opacity=".7"/>`);
    // はねる魚
    s.push(`<path d="M1108 ${y} Q1118 ${y - 10} 1132 ${y - 7} Q1144 ${y - 10} 1150 ${y}Z" fill="${ic}"/><path d="M1116 ${y - 12} C1112 ${y - 34} 1124 ${y - 54} 1144 ${y - 56} C1144 ${y - 40} 1136 ${y - 22} 1124 ${y - 12} L1128 ${y - 4} L1119 ${y - 8} L1110 ${y - 5}Z" fill="${ic}" stroke="${hi}" stroke-width="1.2"/><circle cx="1138" cy="${y - 48}" r="1.6" fill="${deep}"/><path d="M1121 ${y - 26} q7 2 12 -4 M1124 ${y - 36} q7 2 11 -4" stroke="${deep}" stroke-width="1.2" fill="none" opacity=".7"/>`); }
  // 下：雪犬の毛の毛布（たたんだ三枚、房つき）、アシマヤソースの瓶、にんにく
  { const y = 288;
    [['#f2ebdd', '#b5654a', 26], ['#dcd2c0', '#4a6a8a', 24], ['#f7f2e8', '#8a7a5a', 22]].reduce((yy, [c, b, h], i) => { const x = 950 + i * 3, w = 88 - i * 6;
      s.push(`<rect x="${x}" y="${yy - h}" width="${w}" height="${h}" rx="9" fill="${lit(c)}"/><path d="M${x + 7} ${yy - h / 2} H${x + w - 2}" stroke="${lit(tdMix(c, '#000000', .22))}" stroke-width="1.4"/><rect x="${x + w * .3}" y="${yy - h + 1}" width="5" height="${h - 2}" fill="${lit(b)}" opacity=".8"/><rect x="${x + w * .42}" y="${yy - h + 1}" width="3" height="${h - 2}" fill="${lit(b)}" opacity=".6"/>`);
      let fr = ''; for(let k = 3; k < h - 2; k += 3) fr += `M${x + w} ${(yy - h + k).toFixed(0)} h${(3 + r() * 3).toFixed(1)} `;
      s.push(`<path d="${fr}" stroke="${lit(tdMix(c, '#000000', .1))}" stroke-width="1.3"/>`); return yy - h; }, y);
    [[1076, 44, '#5a2e1c'], [1102, 38, '#7a4a26']].forEach(([x, h, c]) => s.push(`<path d="M${x - 9} ${y} V${y - h + 16} Q${x - 9} ${y - h + 8} ${x - 4} ${y - h + 5} V${y - h - 3} H${x + 4} V${y - h + 5} Q${x + 9} ${y - h + 8} ${x + 9} ${y - h + 16} V${y}Z" fill="${lit(c)}"/><rect x="${x - 5}" y="${y - h - 7}" width="10" height="6" rx="1.5" fill="${lit('#c8a878')}"/><rect x="${x - 9}" y="${y - 22}" width="18" height="12" fill="${lit('#f2ead8')}"/><path d="M${x - 5} ${y - 16} h10" stroke="${lit('#8a5a3a')}" stroke-width="1.2"/><rect x="${x - 6}" y="${y - h + 16}" width="2" height="${h - 20}" fill="#fff" opacity=".35"/>`));
    [[1130, 9], [1146, 8], [1138, 7]].forEach(([x, q], i) => s.push(`<path d="M${x} ${y - q * 2.1 - (i === 2 ? 9 : 0)} q-2 ${q * .5} -${q} ${q} q-1 ${q} ${q} ${q * 1.1} q${q + 1} 0 ${q} -${q * 1.1} q-${q - 2} -${q * .5} -${q} -${q}Z" fill="${lit('#f4ecdc')}"/><path d="M${x} ${y - q * 1.6 - (i === 2 ? 9 : 0)} v${q * 1.4}" stroke="${lit('#c8b8c4')}" stroke-width="1"/>`)); }
  // 窓の左の壁：氷のみ、のこ、犬ぞりの引き具を木の掛け板に
  const wd = lit('#8a6644'), st = lit('#9aa8b4'), stD = lit('#5f6c78');
  s.push(`<rect x="10" y="92" width="72" height="12" rx="3" fill="${wd}"/><rect x="10" y="92" width="72" height="2.5" rx="1" fill="#fff" opacity=".25"/>`);
  [[22, 0], [40, 1]].forEach(([x, k]) => s.push(`<rect x="${x - 3.5}" y="100" width="7" height="50" rx="3.5" fill="${lit(k ? '#6a4a30' : '#a87a4c')}"/><rect x="${x - 2.5}" y="148" width="5" height="8" fill="${stD}"/><path d="${k ? `M${x - 7} 156 H${x + 7} L${x + 2} 200 L${x} 204 L${x - 2} 200Z` : `M${x - 7} 156 H${x + 7} V200 L${x - 7} 206Z`}" fill="${st}"/><path d="M${x - 4} 158 V198" stroke="#fff" stroke-width="1.2" opacity=".5"/>`));
  let teeth = 'M58 122 '; for(let y = 122; y < 214; y += 6) teeth += `L52 ${y + 3} L58 ${y + 6} `;
  s.push(`<path d="${teeth} L76 216 L70 122Z" fill="${st}"/><path d="M56 122 Q54 100 66 100 Q78 100 72 122Z" fill="${lit('#a87a4c')}"/><ellipse cx="66" cy="111" rx="4" ry="5" fill="${lit('#e4eef5')}"/>`);
  s.push(`<rect x="10" y="252" width="72" height="10" rx="3" fill="${wd}"/>`);
  s.push(`<path d="M28 262 C12 296 14 340 34 356 C56 344 62 300 46 262 M20 300 H56 M34 356 V390" stroke="${lit('#b0483a')}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M28 262 C12 296 14 340 34 356 C56 344 62 300 46 262 M20 300 H56" stroke="${lit('#e8d8b8')}" stroke-width="1.4" fill="none" stroke-dasharray="4 3"/><circle cx="34" cy="394" r="5" fill="none" stroke="${st}" stroke-width="2.4"/>`);
  [[20, 318], [48, 318], [34, 340]].forEach(([x, y]) => s.push(`<circle cx="${x}" cy="${y}" r="4.6" fill="${lit('#d0a84a')}"/><path d="M${x - 3} ${y + 1} h6" stroke="${lit('#7a5a1e')}" stroke-width="1.1"/><circle cx="${x - 1.4}" cy="${y - 1.6}" r="1.2" fill="#fff" opacity=".7"/>`));
  return s.join('');
}
function tdChiriHatchV2(lit){
  // 床下の氷保管庫のふた：厚い板を並べ、鉄の帯と輪の取っ手。縁に霜。少し見える縁の厚みで床に埋まって見せる
  const s = [], u0 = -.75, u1 = .25, z0 = 2.92, z1 = 3.5, wd = '#9a7450';
  const Q = (a, b, c, d, f, x) => tdPoly([a, b, c, d], `fill="${f}"${x ? ' ' + x : ''}`);
  s.push(Q(tdP(u0 - .08, z1 + .07), tdP(u1 + .08, z1 + .07), tdP(u1 + .08, z0 - .06), tdP(u0 - .08, z0 - .06), lit('#f2f8fc')));
  s.push(Q(tdP(u0 - .02, z1 + .02), tdP(u1 + .02, z1 + .02), tdP(u1 + .02, z0 - .02), tdP(u0 - .02, z0 - .02), lit('#3a4654')));
  for(let i = 0; i < 5; i++){ const a = u0 + (u1 - u0) * i / 5 + .008, b = u0 + (u1 - u0) * (i + 1) / 5 - .008; s.push(Q(tdP(a, z1), tdP(b, z1), tdP(b, z0), tdP(a, z0), lit(tdMix(wd, i % 2 ? '#6a4c30' : '#b88e64', .3)))); const g0 = tdP((a + b) / 2, z1), g1 = tdP((a + b) / 2 + .02, z0); s.push(`<path d="M${tdPt(g0)} L${tdPt(g1)}" stroke="${lit('#6a4c30')}" stroke-width="1" opacity=".5"/>`); }
  [z0 + .12, z1 - .12].forEach(z => { s.push(Q(tdP(u0, z + .03), tdP(u1, z + .03), tdP(u1, z - .03), tdP(u0, z - .03), lit('#4a5460'))); for(let i = 0; i < 5; i++){ const p = tdP(u0 + (u1 - u0) * (i + .5) / 5, z); s.push(`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="1.8" fill="${lit('#9aa8b4')}"/>`); } });
  const c = tdP((u0 + u1) / 2, (z0 + z1) / 2);
  s.push(`<ellipse cx="${c[0].toFixed(1)}" cy="${(c[1] + 2).toFixed(1)}" rx="17" ry="6" fill="none" stroke="#000" stroke-width="4" opacity=".25"/><ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="17" ry="6" fill="none" stroke="${lit('#7a8894')}" stroke-width="4"/><rect x="${(c[0] - 5).toFixed(1)}" y="${(c[1] - 9).toFixed(1)}" width="10" height="5" rx="2" fill="${lit('#4a5460')}"/>`);
  return s.join('');
}

/* ---------- キューマ・サンルド・フーモラの室内（第2版） ---------- */
// 丸みのある物に使う横方向の陰影
function tdRound(id, c, lit, k){
  const m = lit(c), a = tdMix(m, '#000000', k || .32), b = tdMix(m, '#ffffff', .24);
  return `<linearGradient id="${id}"><stop offset="0" stop-color="${tdMix(m, '#000000', .12)}"/><stop offset=".3" stop-color="${b}"/><stop offset=".6" stop-color="${m}"/><stop offset="1" stop-color="${a}"/></linearGradient>`;
}
// キューマの復元住宅。実物にならう：
//   ・復元した土器は、足りない所を石膏で埋め、元の破片と見分けがつくように色を変えない
//   ・蒸気機関の模型は木の台に、横置きの真鍮のボイラー、シリンダー、はずみ車
function tdKyuHomeV2(lit, L){
  const s = [], wood = lit('#6e4c30'), wD = lit('#4a321f'), wL = lit('#91694a'), brass = lit('#c0924a'), plaster = lit('#efe8da');
  s.push(`<defs>${tdRound('ky-pot', '#c07a4a', lit)}${tdRound('ky-pot2', '#8a5a3c', lit)}${tdRound('ky-brass', '#c79a4e', lit, .4)}<linearGradient id="ky-boil" x2="0" y2="1"><stop offset="0" stop-color="${lit('#a87c38')}"/><stop offset=".28" stop-color="${lit('#f0d290')}"/><stop offset=".6" stop-color="${lit('#b98a42')}"/><stop offset="1" stop-color="${lit('#6a4a20')}"/></linearGradient></defs>`);
  // 拓本：木の額、余白の紙、墨の面
  s.push(`<rect x="941" y="43" width="222" height="138" fill="#000" opacity=".18"/><rect x="938" y="38" width="222" height="138" fill="${wood}"/><path d="M938 38 H1160 L1152 46 H946Z" fill="${wL}"/><path d="M938 176 H1160 L1152 168 H946Z" fill="${wD}"/><rect x="946" y="46" width="206" height="122" fill="${lit('#efe4ca')}"/><rect x="958" y="54" width="182" height="98" fill="${lit('#2c2620')}"/>`);
  if(typeof tenyokuGroup === 'function') s.push(tenyokuGroup(977, 57, 144, { stroke: lit('#eadab0'), sw: .9, attrs: 'opacity=".92"' }));
  s.push(`<text x="1049" y="163" text-anchor="middle" class="rm-t rm-t-tag" fill="${lit('#5a4632')}">天翼紋 拓本</text>`);
  // 陳列棚：蛇腹のついた上枠、台輪、奥行きのある内側
  s.push(`<rect x="922" y="206" width="256" height="9" fill="${wL}"/><rect x="926" y="215" width="248" height="6" fill="${wD}"/><rect x="928" y="221" width="244" height="292" fill="${wood}"/><rect x="922" y="506" width="256" height="14" fill="${wD}"/><rect x="922" y="506" width="256" height="2.5" fill="${wL}"/>`);
  const X0 = 940, X1 = 1160;
  s.push(`<rect x="${X0}" y="231" width="220" height="196" fill="${lit('#8d7556')}"/><path d="M${X0} 231 H${X1} V246 H${X0 + 12} V427 H${X0}Z" fill="#000" opacity=".2"/>`);
  [326].forEach(y => s.push(`<rect x="${X0}" y="${y}" width="220" height="6" fill="${wL}"/><rect x="${X0}" y="${y + 6}" width="220" height="12" fill="#000" opacity=".16"/>`));
  s.push(`<rect x="${X0}" y="427" width="220" height="8" fill="${wL}"/>`);
  // 上段：復元した壺、破片を並べた盆、油の灯火皿
  { const y = 326, x = 984;
    s.push(`<ellipse cx="${x}" cy="${y - 1}" rx="17" ry="3.4" fill="${wD}"/><path d="M${x - 9} ${y - 2} C${x - 12} ${y - 14} ${x - 32} ${y - 28} ${x - 28} ${y - 50} C${x - 25} ${y - 62} ${x - 11} ${y - 64} ${x - 9} ${y - 72} L${x - 13} ${y - 84} H${x + 13} L${x + 9} ${y - 72} C${x + 11} ${y - 64} ${x + 25} ${y - 62} ${x + 28} ${y - 50} C${x + 32} ${y - 28} ${x + 12} ${y - 14} ${x + 9} ${y - 2}Z" fill="url(#ky-pot)"/>`);
    // 取っ手
    [-1, 1].forEach(k => s.push(`<path d="M${x + k * 10} ${y - 78} C${x + k * 30} ${y - 82} ${x + k * 33} ${y - 66} ${x + k * 24} ${y - 56}" stroke="${lit(k > 0 ? '#9a5e38' : '#c98a5a')}" stroke-width="4.6" fill="none"/>`));
    s.push(`<ellipse cx="${x}" cy="${y - 84}" rx="13" ry="3" fill="${lit('#5a3422')}"/>`);
    // 石膏で埋めた所と、つなぎ目
    s.push(`<path d="M${x + 3} ${y - 58} L${x + 19} ${y - 59} L${x + 26} ${y - 44} L${x + 14} ${y - 34} L${x + 4} ${y - 41}Z M${x - 22} ${y - 26} L${x - 10} ${y - 30} L${x - 4} ${y - 17} L${x - 11} ${y - 12}Z" fill="${plaster}" opacity=".92"/><path d="M${x - 28} ${y - 48} L${x - 12} ${y - 42} L${x + 4} ${y - 41} M${x - 12} ${y - 42} L${x - 10} ${y - 30} M${x - 4} ${y - 17} L${x + 14} ${y - 34} M${x - 10} ${y - 63} L${x - 12} ${y - 42}" stroke="${lit('#6a3c24')}" stroke-width="1" fill="none"/><path d="M${x - 27} ${y - 55} Q${x - 12} ${y - 50} ${x + 2} ${y - 51}" stroke="${lit('#4a2a1c')}" stroke-width="2.2" fill="none"/>`);
    // 破片の盆（番号札つき）
    s.push(`<path d="M1030 ${y - 5} H1106 L1102 ${y} H1034Z" fill="${wD}"/><path d="M1030 ${y - 5} L1038 ${y - 22} H1098 L1106 ${y - 5}Z" fill="${lit('#e6dabd')}"/>`);
    [[1044, -18, 10, 7, '#b9774a'], [1057, -19, 9, 6, '#a4653c'], [1070, -18, 12, 7, '#c68a5a'], [1085, -19, 9, 7, '#8a5a3c'], [1041, -10, 12, 6, '#9a6444'], [1058, -10, 10, 6, '#c07a4a'], [1075, -10, 9, 5, '#7a4e36'], [1088, -10, 11, 6, '#b06c42']].forEach(([a, b, w, h, c], i) => s.push(`<path d="M${a} ${y + b + h * .3} L${a + w * .4} ${y + b} L${a + w} ${y + b + h * .4} L${a + w * .7} ${y + b + h} L${a + w * .15} ${y + b + h * .9}Z" fill="${lit(c)}" stroke="${lit('#5a3a26')}" stroke-width=".6"/>${i % 2 ? '' : `<rect x="${a + w + .5}" y="${y + b + h - 3}" width="3.6" height="2.8" fill="${lit('#ffffff')}"/>`}`));
    // 天翼紋の刻まれた石片
    s.push(`<path d="M1112 ${y} L1115 ${y - 40} L1127 ${y - 52} L1146 ${y - 46} L1152 ${y - 20} L1150 ${y}Z" fill="${lit('#b9b2a4')}"/><path d="M1146 ${y - 46} L1152 ${y - 20} L1150 ${y} L1143 ${y} L1142 ${y - 30}Z" fill="${lit('#8e877a')}"/><path d="M1128 ${y - 12} V${y - 36} M1128 ${y - 32} C1120 ${y - 38} 1118 ${y - 30} 1119 ${y - 24} M1128 ${y - 32} C1136 ${y - 38} 1138 ${y - 30} 1137 ${y - 24} M1128 ${y - 24} C1123 ${y - 28} 1121 ${y - 22} 1122 ${y - 17} M1128 ${y - 24} C1133 ${y - 28} 1135 ${y - 22} 1134 ${y - 17}" stroke="${lit('#5e584e')}" stroke-width="1.5" fill="none"/>`); }
  // 中段：動く蒸気機関の模型、野帳
  { const y = 427;
    s.push(`<rect x="958" y="${y - 9}" width="126" height="9" rx="1.5" fill="${lit('#7a4a2a')}"/><rect x="958" y="${y - 9}" width="126" height="2" fill="#fff" opacity=".25"/>`);
    s.push(`<path d="M967 ${y - 9} V${y - 22} H973 V${y - 9}Z M1012 ${y - 9} V${y - 22} H1018 V${y - 9}Z" fill="${lit('#3a3a3e')}"/><rect x="962" y="${y - 48}" width="62" height="27" rx="8" fill="url(#ky-boil)"/><path d="M972 ${y - 48} v27 M1014 ${y - 48} v27" stroke="${lit('#7a5626')}" stroke-width="1.6"/>`);
    let rv = ''; for(let a = 975; a < 1013; a += 5) rv += `<circle cx="${a}" cy="${y - 45}" r=".9" fill="${lit('#7a5626')}"/>`;
    s.push(rv + `<rect x="970" y="${y - 74}" width="8" height="27" fill="${lit('#34363c')}"/><rect x="967.5" y="${y - 77}" width="13" height="4" rx="1" fill="${brass}"/><path d="M989 ${y - 48} v-8 h8 v8Z" fill="url(#ky-brass)"/><circle cx="993" cy="${y - 59}" r="4" fill="url(#ky-brass)"/><circle cx="1006" cy="${y - 55}" r="6" fill="${lit('#f6f0e2')}" stroke="${brass}" stroke-width="1.8"/><path d="M1006 ${y - 55} l3 -3" stroke="#a02a1a" stroke-width="1"/><path d="M1020 ${y - 40} H1036 V${y - 26}" stroke="${brass}" stroke-width="2.4" fill="none"/>`);
    s.push(`<rect x="1026" y="${y - 27}" width="22" height="12" rx="2" fill="url(#ky-boil)"/><rect x="1030" y="${y - 15}" width="14" height="6" fill="${lit('#3a3a3e')}"/><path d="M1048 ${y - 21} H1058 L1070 ${y - 26}" stroke="${lit('#c8ccd2')}" stroke-width="2" fill="none"/><path d="M1064 ${y - 9} L1069 ${y - 26} H1073 L1078 ${y - 9}Z" fill="${lit('#3a3a3e')}"/>`);
    let sp = ''; for(let i = 0; i < 6; i++) sp += `<rect x="-1.1" y="-18" width="2.2" height="18" fill="${lit('#8a2f22')}" transform="rotate(${i * 60})"/>`;
    s.push(`<g transform="translate(1071 ${y - 30})"><g class="rm-gear"><circle r="19" fill="none" stroke="${lit('#a83a2a')}" stroke-width="4.6"/>${sp}<circle r="4" fill="${brass}"/></g></g>`);
    // 立てた野帳と巻いた図面
    [['#7a3a2a', 9, 58], ['#3f5a4a', 8, 52], ['#c9b27c', 10, 60], ['#5a4a6a', 7, 50]].reduce((x, [c, w, h]) => { s.push(`<rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="1" fill="${lit(c)}"/><rect x="${x + 1.5}" y="${y - h + 8}" width="${w - 3}" height="7" fill="${lit('#efe4ca')}"/><rect x="${x}" y="${y - h}" width="1.6" height="${h}" fill="#fff" opacity=".22"/>`); return x + w + .8; }, 1104);
    s.push(`<path d="M1143 ${y} L1146 ${y - 54} L1156 ${y - 53} L1155 ${y}Z" fill="${lit('#e8d8b2')}"/><ellipse cx="1151" cy="${y - 53.5}" rx="5" ry="2" fill="${lit('#b8a47a')}"/>`); }
  // ガラス戸の桟と反射
  s.push(`<rect x="1047" y="231" width="6" height="196" fill="${wood}"/><rect x="${X0}" y="231" width="220" height="196" fill="none" stroke="${wD}" stroke-width="2.4"/><path d="M${X0 + 10} 427 L${X0 + 66} 231 H${X0 + 88} L${X0 + 32} 427Z M1064 427 L1118 231 H1128 L1074 427Z" fill="#fff" opacity=".08"/><circle cx="1043" cy="340" r="2.6" fill="${brass}"/><circle cx="1057" cy="340" r="2.6" fill="${brass}"/>`);
  // 下：標本の引き出し（真鍮の札入れ取っ手）
  for(let j = 0; j < 2; j++) for(let i = 0; i < 3; i++){ const x = X0 + i * 74, y = 440 + j * 32; s.push(`<rect x="${x}" y="${y}" width="72" height="29" fill="${lit(['#7c5636', '#83593a', '#785030'][(i + j) % 3])}"/><path d="M${x} ${y + 29} V${y} H${x + 72}" stroke="${wL}" stroke-width="1.4" fill="none"/><path d="M${x + 72} ${y} V${y + 29} H${x}" stroke="${wD}" stroke-width="1.6" fill="none"/><rect x="${x + 24}" y="${y + 7}" width="24" height="9" fill="${lit('#efe4ca')}" stroke="${brass}" stroke-width="1.4"/><path d="M${x + 28} ${y + 11.5} h16" stroke="${lit('#7a6a50')}" stroke-width="1"/><path d="M${x + 29} ${y + 18} q7 7 14 0Z" fill="${brass}"/>`); }
  return s.join('');
}
// 国のシンボルの歯車（鋳物、6本の腕）と、発掘の地層断面図
function tdKyuWallV2(lit){
  const s = [], c = lit('#a5834e'), cD = lit('#6e5430'), n = 20; let d = '';
  for(let i = 0; i < n; i++){ const a = i / n * 6.2832, q = 6.2832 / n, p = (r, t) => `${(Math.cos(a + q * t) * r).toFixed(1)} ${(Math.sin(a + q * t) * r).toFixed(1)}`; d += `${i ? 'L' : 'M'}${p(42, 0)} L${p(49, .16)} L${p(49, .42)} L${p(42, .58)} `; }
  let arm = ''; for(let i = 0; i < 6; i++) arm += `<path d="M-4 -10 L-2.6 -34 H2.6 L4 -10Z" fill="${c}" transform="rotate(${i * 60})"/>`;
  const g = (col) => `<path d="${d}Z M33 0 A33 33 0 1 0 -33 0 A33 33 0 1 0 33 0Z" fill-rule="evenodd" fill="${col}"/>`;
  s.push(`<g transform="translate(25 126)" opacity=".28"><circle r="42" fill="none" stroke="#000" stroke-width="10"/></g><g transform="translate(22 120)"><g class="rm-gear">${g(c)}<circle r="37.5" fill="none" stroke="${cD}" stroke-width="1" opacity=".7"/>${arm}<circle r="12" fill="${c}" stroke="${cD}" stroke-width="1.2"/><circle r="5" fill="${cD}"/></g></g>`);
  // 地層断面図：上から表土、火山灰、文化層、地山。目盛りと旗印
  s.push(`<rect x="4" y="206" width="40" height="126" fill="${lit('#f0e6cf')}" stroke="${lit('#6e4c30')}" stroke-width="3"/>`);
  [['#7a6242', 218, 232], ['#c9bfae', 232, 240], ['#a87a4c', 240, 262], ['#8a5236', 262, 282], ['#d0b684', 282, 300], ['#9a9284', 300, 322]].forEach(([k, a, b], i) => s.push(`<path d="M14 ${a} q7 ${i % 2 ? 3 : -3} 14 0 t11 ${i % 3 - 1} V${b} q-6 ${i % 2 ? -3 : 3} -12 0 t-13 0Z" fill="${lit(k)}"/>`));
  s.push(`<path d="M10 218 V322 M8 218 h4 M8 239 h4 M8 260 h4 M8 281 h4 M8 302 h4 M8 322 h4" stroke="${lit('#4a3a2a')}" stroke-width="1" fill="none"/><path d="M22 272 l7 -4 l5 4 l-3 6 h-7Z" fill="${lit('#e8d8b8')}" stroke="${lit('#4a3a2a')}" stroke-width=".8"/>`);
  return s.join('');
}
// 普段着の歴史衣装：前あわせの上着を、木の脚のトルソーに着せる。肩・くびれ・裾の広がりと、返り襟
function tdKyuCoatV2(lit){
  const c = '#7d3428', C = lit(c), D = lit(tdMix(c, '#000000', .34)), H = lit(tdMix(c, '#ffffff', .16)), g = lit('#d0a650'), w = lit('#5a3e26');
  let s = `<ellipse cx="76" cy="611" rx="46" ry="6" fill="#000" opacity=".2"/><path d="M76 540 V592 M76 588 C62 590 50 598 42 609 M76 588 C90 590 102 598 110 609 M76 590 V611" stroke="${w}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M71 560 h10 v8 h-10Z" fill="${lit('#7a5636')}"/>`;
  s += `<path d="M68 366 Q76 362 84 366 L85 382 H67Z" fill="${lit('#e6d8bc')}"/><ellipse cx="76" cy="365" rx="8" ry="3" fill="${w}"/><circle cx="76" cy="359" r="4.5" fill="${lit('#7a5636')}"/>`;
  // 左右の袖
  s += `<path d="M46 392 C34 398 31 412 28 436 L22 484 Q29 490 38 486 L46 446Z" fill="${C}"/><path d="M106 392 C118 398 121 412 124 436 L130 484 Q123 490 114 486 L106 446Z" fill="${D}"/><path d="M22 476 L38 479 L38 486 Q29 490 22 484Z M130 476 L114 479 L114 486 Q123 490 130 484Z" fill="${g}"/>`;
  // 身ごろ
  s += `<path d="M62 380 L46 391 C44 414 48 436 49 450 C44 480 38 520 34 548 Q76 560 118 548 C114 520 108 480 103 450 C104 436 108 414 106 391 L90 380 L76 394Z" fill="${C}"/><path d="M103 450 C104 436 108 414 106 391 L98 386 C100 420 92 440 94 456 C100 490 102 520 104 551 L118 548 C114 520 108 480 103 450Z" fill="${D}"/><path d="M49 450 Q76 458 103 450" stroke="${D}" stroke-width="1.6" fill="none"/><path d="M58 458 C54 490 50 520 48 550 M88 458 C90 490 92 520 92 553" stroke="${D}" stroke-width="1.8" fill="none" opacity=".7"/>`;
  s += `<path d="M66 379 L76 400 L86 379 L83 376 H69Z" fill="${lit('#f0e8d6')}"/><path d="M72 384 L76 388 L80 384 L79 400 L76 405 L73 400Z" fill="${lit('#2f4a5a')}"/><path d="M62 380 L56 392 L63 396 L60 402 L76 426 L76 402Z" fill="${H}"/><path d="M90 380 L96 392 L89 396 L92 402 L76 426 L76 402Z" fill="${lit(tdMix(c, '#ffffff', .06))}"/><path d="M76 424 V554" stroke="${D}" stroke-width="1.8"/>`;
  [432, 446, 462, 480].forEach(y => { s += `<circle cx="69" cy="${y}" r="2.7" fill="${g}"/><circle cx="83" cy="${y}" r="2.7" fill="${g}"/>`; });
  return s + `<path d="M34 548 Q76 560 118 548" stroke="${g}" stroke-width="2.2" fill="none"/>`;
}

// サンルドの仮面。実物にならう：顔ぜんたいを覆う白い面（ヴォルト）は卵形で、眉・鼻すじ・唇の起伏がある。
// バウタは角ばった顎が前に張り出し、口の穴がない。道化師は房の先に鈴
function tdSanSalonV2(lit, L, now){
  const s = [], gold = lit('#c9a24a'), gD = lit('#7e5f22'), gL = lit('#f0d68e'), blk = lit('#17171b'), pl = lit('#e6e8ec');
  s.push(`<defs><linearGradient id="sa-g" x2="1" y2=".25"><stop offset="0" stop-color="${lit('#a87c24')}"/><stop offset=".35" stop-color="${lit('#f8e2a0')}"/><stop offset=".65" stop-color="${lit('#d4a93c')}"/><stop offset="1" stop-color="${lit('#80591a')}"/></linearGradient><linearGradient id="sa-p" x2="1" y2=".25"><stop offset="0" stop-color="${lit('#b4bac4')}"/><stop offset=".35" stop-color="${lit('#ffffff')}"/><stop offset=".65" stop-color="${lit('#dfe3e8')}"/><stop offset="1" stop-color="${lit('#8a92a0')}"/></linearGradient><linearGradient id="sa-b" x2="1" y2=".25"><stop offset="0" stop-color="${lit('#26262a')}"/><stop offset=".4" stop-color="${lit('#4a4a50')}"/><stop offset="1" stop-color="${lit('#121214')}"/></linearGradient></defs>`);
  // 市場の表示
  s.push(`<rect x="933" y="60" width="240" height="100" fill="#000" opacity=".2"/><rect x="928" y="52" width="244" height="102" fill="${gold}"/><path d="M928 52 H1172 L1165 59 H935Z" fill="${gL}"/><path d="M928 154 H1172 L1165 147 H935Z" fill="${gD}"/><rect x="935" y="59" width="230" height="88" fill="#101014"/><text x="944" y="75" class="rm-t rm-t-mono" fill="#e0b23a">VALUE FLOW ・ LARWOT</text>`);
  const rr = tdRand('flow' + tdYmd(now)); let a = '', b = '', y1 = 100, y2 = 114;
  for(let i = 0; i <= 44; i++){ const x = 942 + i * 4.9; y1 = Math.max(84, Math.min(122, y1 + (rr() - .52) * 11)); y2 = Math.max(92, Math.min(126, y2 + (rr() - .5) * 5)); a += `${x.toFixed(1)},${y1.toFixed(1)} `; b += `${x.toFixed(1)},${y2.toFixed(1)} `; }
  for(let y = 88; y <= 124; y += 12) s.push(`<path d="M942 ${y} H1158" stroke="#fff" stroke-width=".6" opacity=".13"/>`);
  s.push(`<polyline points="${a}" fill="none" stroke="#e8b93e" stroke-width="1.7"/><polyline points="${b}" fill="none" stroke="#e8ecf2" stroke-width="1.5" opacity=".9"/><g clip-path="url(#rm-flowclip)"><text x="1170" y="142" class="rm-t rm-t-ticker-sm" fill="#e8ecf2">黄金 ▲0.42　白金 ▼0.08　信用指数 102.6　契約流量 ▲1.3　競売 ヴォルグレン 開場</text></g>`);
  // 仮面のケース：黒い額、ビロードの内張り、上からの小さな灯り
  s.push(`<rect x="926" y="178" width="248" height="186" fill="${blk}"/><rect x="930" y="182" width="240" height="178" fill="none" stroke="${gold}" stroke-width="1.6"/><rect x="938" y="190" width="224" height="162" fill="${lit('#4a1c28')}"/><path d="M938 190 H1162 V202 H948 V352 H938Z" fill="#000" opacity=".3"/>`);
  [984, 1050, 1116].forEach(x => s.push(`<path d="M${x - 6} 191 H${x + 6} L${x + 34} 330 H${x - 34}Z" fill="#ffe6b0" opacity="${(.13 + .12 * (1 - L)).toFixed(2)}"/><rect x="${x - 7}" y="190" width="14" height="4" rx="1.5" fill="#fff0c8"/>`));
  // 面の共通の形：卵形の輪郭、眉の張り、鼻、唇、頬の影
  const mask = (x, y, id, o) => {
    const dk = o.dk, hi = o.hi, sq = o.square;
    const out = sq ? `M${x - 25} ${y - 26} Q${x} ${y - 46} ${x + 25} ${y - 26} C${x + 28} ${y - 6} ${x + 24} ${y + 10} ${x + 21} ${y + 22} L${x + 17} ${y + 42} Q${x} ${y + 50} ${x - 17} ${y + 42} L${x - 21} ${y + 22} C${x - 24} ${y + 10} ${x - 28} ${y - 6} ${x - 25} ${y - 26}Z`
                   : `M${x} ${y - 42} C${x + 22} ${y - 42} ${x + 30} ${y - 22} ${x + 27} ${y} C${x + 25} ${y + 20} ${x + 14} ${y + 42} ${x} ${y + 45} C${x - 14} ${y + 42} ${x - 25} ${y + 20} ${x - 27} ${y} C${x - 30} ${y - 22} ${x - 22} ${y - 42} ${x} ${y - 42}Z`;
    let g = `<path d="${out}" fill="#000" opacity=".35" transform="translate(4 4)"/><path d="${out}" fill="url(#${id})"/>`;
    [-1, 1].forEach(k => { g += `<path d="M${x + k * 5} ${y - 7} Q${x + k * 12} ${y - 14} ${x + k * 21} ${y - 7} Q${x + k * 13} ${y - 1} ${x + k * 5} ${y - 7}Z" fill="#0b0a0c"/><path d="M${x + k * 4} ${y - 15} Q${x + k * 13} ${y - 23} ${x + k * 23} ${y - 13}" stroke="${dk}" stroke-width="1.8" fill="none" opacity=".75"/>`; });
    g += `<path d="M${x + 2} ${y - 16} L${x + 7} ${y + 12} Q${x + 2} ${y + 17} ${x - 5} ${y + 12}" stroke="${dk}" stroke-width="1.6" fill="none" opacity=".8"/><path d="M${x - 1} ${y - 14} L${x - 2} ${y + 9}" stroke="${hi}" stroke-width="2.6" opacity=".6"/>`;
    if(sq) g += `<path d="M${x - 21} ${y + 18} Q${x} ${y + 10} ${x + 21} ${y + 18} L${x + 17} ${y + 42} Q${x} ${y + 50} ${x - 17} ${y + 42}Z" fill="#fff" opacity=".07"/><path d="M${x - 21} ${y + 18} Q${x} ${y + 10} ${x + 21} ${y + 18}" stroke="${dk}" stroke-width="1.8" fill="none"/>`;
    else g += `<path d="M${x - 9} ${y + 26} Q${x - 4} ${y + 22} ${x} ${y + 24.5} Q${x + 4} ${y + 22} ${x + 9} ${y + 26} Q${x} ${y + 34} ${x - 9} ${y + 26}Z" fill="${o.lip}"/><path d="M${x - 9} ${y + 26} Q${x} ${y + 28} ${x + 9} ${y + 26}" stroke="${dk}" stroke-width="1" fill="none"/><path d="M${x + 24} ${y + 2} Q${x + 19} ${y + 22} ${x + 5} ${y + 40} Q${x + 14} ${y + 22} ${x + 24} ${y + 2}Z" fill="${dk}" opacity=".28"/>`;
    return g;
  };
  const Y = 272;
  // 台
  [984, 1050, 1116].forEach(x => s.push(`<rect x="${x - 2.5}" y="${Y + 40}" width="5" height="34" fill="url(#sa-g)"/><path d="M${x - 17} ${Y + 80} Q${x - 14} ${Y + 72} ${x} ${Y + 72} Q${x + 14} ${Y + 72} ${x + 17} ${Y + 80}Z" fill="url(#sa-g)"/>`));
  // 黄金の道化師：額から三つに分かれる布の房、先に鈴
  s.push(`<path d="M${984 - 26} ${Y - 14} C${984 - 34} ${Y - 40} ${984 - 40} ${Y - 46} ${984 - 41} ${Y - 26} C${984 - 44} ${Y - 58} ${984 - 22} ${Y - 62} ${984 - 9} ${Y - 38}Z" fill="${lit('#8a1f2c')}"/><path d="M${984 + 26} ${Y - 14} C${984 + 34} ${Y - 40} ${984 + 40} ${Y - 46} ${984 + 41} ${Y - 26} C${984 + 44} ${Y - 58} ${984 + 22} ${Y - 62} ${984 + 9} ${Y - 38}Z" fill="${lit('#1f1f26')}"/><path d="M${984 - 14} ${Y - 36} Q${984 - 6} ${Y - 60} ${984 + 1} ${Y - 72} Q${984 + 8} ${Y - 58} ${984 + 14} ${Y - 36}Z" fill="url(#sa-g)"/>`);
  s.push(mask(984, Y, 'sa-g', { dk:gD, hi:'#fff6d8', lip:lit('#8a1f2c') }));
  [[-41, -24], [41, -24], [1, -74]].forEach(([dx, dy]) => s.push(`<circle cx="${984 + dx}" cy="${Y + dy}" r="4.4" fill="url(#sa-g)" stroke="${gD}" stroke-width=".8"/><path d="M${984 + dx - 3} ${Y + dy + 1.4} h6" stroke="${gD}" stroke-width="1"/>`));
  s.push(`<path d="M${984 - 13} ${Y + 1} l3.5 6 l-3.5 6 l-3.5 -6Z" fill="${lit('#1f1f26')}"/>`);
  // 天秤の仮面：艶のない黒。飾りは額の細い天秤だけ
  s.push(mask(1050, Y, 'sa-b', { dk:'#000000', hi:lit('#6a6a72'), square:true }));
  s.push(`<path d="M1050 ${Y - 35} V${Y - 22} M1038 ${Y - 32} H1062 M1034 ${Y - 26} q4 4 8 0Z M1058 ${Y - 26} q4 4 8 0Z M1038 ${Y - 32} l-4 6 M1038 ${Y - 32} l4 6 M1062 ${Y - 32} l-4 6 M1062 ${Y - 32} l4 6" stroke="${lit('#8a8a92')}" stroke-width="1.1" fill="none"/>`);
  // 白金の魔術師：片目の下に細い線
  s.push(mask(1116, Y, 'sa-p', { dk:lit('#6a7280'), hi:'#ffffff', lip:lit('#a8aeb8') }));
  s.push(`<path d="M1129 ${Y - 1} V${Y + 16} M1125 ${Y + 4} L1129 ${Y + 9} L1133 ${Y + 4}" stroke="${lit('#5a6270')}" stroke-width="1.2" fill="none"/><path d="M1096 ${Y - 28} Q1116 ${Y - 40} 1136 ${Y - 28}" stroke="${lit('#8a92a0')}" stroke-width="1.4" fill="none"/>`);
  s.push(`<path d="M952 352 L1000 190 H1018 L970 352Z" fill="#fff" opacity=".05"/>`);
  // 飾り棚：石の天板、前面の張り出し、面取りした扉。左が黄金、右が白金、間に黒
  s.push(`<rect x="918" y="376" width="264" height="10" rx="2" fill="${lit('#f2efe8')}"/><path d="M930 379 q30 6 60 0 t70 2 t90 -2" stroke="${lit('#b8b2a4')}" stroke-width="1" fill="none"/><rect x="922" y="386" width="256" height="5" fill="url(#sa-g)"/><rect x="926" y="391" width="248" height="118" fill="${lit('#26181a')}"/><path d="M930 509 h26 l-6 11 h-14Z M1144 509 h26 l-6 11 h-14Z" fill="url(#sa-g)"/>`);
  [[934, 'sa-g'], [1054, 'sa-p']].forEach(([x, id]) => s.push(`<rect x="${x}" y="399" width="112" height="102" fill="${lit('#3a2426')}"/><rect x="${x + 6}" y="405" width="100" height="90" fill="none" stroke="url(#${id})" stroke-width="2.4"/><path d="M${x + 56} 414 L${x + 96} 450 L${x + 56} 486 L${x + 16} 450Z" fill="${lit('#4c3032')}" stroke="url(#${id})" stroke-width="1.6"/><circle cx="${x + 56}" cy="450" r="10" fill="none" stroke="url(#${id})" stroke-width="2"/><path d="M${x + 56} 422 V478 M${x + 26} 450 H${x + 86}" stroke="url(#${id})" stroke-width="1"/>`));
  s.push(`<rect x="1046" y="395" width="8" height="110" fill="${blk}"/><path d="M1040 444 v14 M1060 444 v14" stroke="${gold}" stroke-width="3.4" stroke-linecap="round"/>`);
  return s.join('');
}
// サンルドの机：天秤（柱・さお・三本づりの皿）、賭け札の山、封ろうを二つ押した契約書
function tdSanDeskV2(lit){
  const s = [], g = 'url(#sa-g)', p = 'url(#sa-p)', gD = lit('#7e5f22');
  const cx = 640;
  s.push(`<ellipse cx="${cx}" cy="453" rx="30" ry="4" fill="#000" opacity=".3"/><path d="M${cx - 24} 453 L${cx - 20} 445 H${cx + 20} L${cx + 24} 453Z" fill="${lit('#2a2022')}"/><path d="M${cx - 12} 445 Q${cx - 3} 440 ${cx - 3} 430 V372 H${cx + 3} V430 Q${cx + 3} 440 ${cx + 12} 445Z" fill="${g}"/><circle cx="${cx}" cy="408" r="4.6" fill="${g}"/><path d="M${cx - 46} 376 Q${cx - 20} 366 ${cx} 369 Q${cx + 20} 366 ${cx + 46} 376 L${cx + 45} 379 Q${cx + 20} 373 ${cx} 377 Q${cx - 20} 373 ${cx - 45} 379Z" fill="${g}"/><path d="M${cx - 3} 368 L${cx} 356 L${cx + 3} 368Z" fill="${g}"/><path d="M${cx} 377 V396" stroke="${gD}" stroke-width="1.2"/>`);
  [[-45, g, '#d4af37'], [45, p, '#e5e4e2']].forEach(([dx, f, c]) => { const x = cx + dx; s.push(`<path d="M${x} 378 L${x - 17} 418 M${x} 378 L${x + 17} 418 M${x} 378 L${x + 3} 420" stroke="${gD}" stroke-width=".9"/><rect x="${x - 6}" y="411" width="12" height="7" fill="${lit(c)}" stroke="${tdMix(lit(c), '#000000', .4)}" stroke-width=".8"/><path d="M${x - 6} 411 l2 -3 h12 l-2 3Z" fill="${tdMix(lit(c), '#ffffff', .4)}"/><path d="M${x - 19} 418 Q${x} 432 ${x + 19} 418Z" fill="${f}"/><ellipse cx="${x}" cy="418" rx="19" ry="2.2" fill="${gD}" opacity=".5"/>`); });
  // 賭け札：縁の縞
  [[522, 6, '#c99a2e'], [546, 9, '#d9dce2'], [532, 3, '#2a2a30']].forEach(([x, n, c], k) => { const y0 = k === 2 ? 455 : 450; for(let i = 0; i < n; i++){ const y = y0 - i * 3.6; s.push(`<path d="M${x - 11} ${y - 3} V${y} A11 3.4 0 0 0 ${x + 11} ${y} V${y - 3}Z" fill="${tdMix(lit(c), '#000000', .22)}"/><path d="M${x - 7} ${y + 1} v-2.6 M${x} ${y + 2.6} v-2.6 M${x + 7} ${y + 1} v-2.6" stroke="${lit('#fbf6e8')}" stroke-width="2.6"/><ellipse cx="${x}" cy="${y - 3}" rx="11" ry="3.4" fill="${lit(c)}"/>`); } s.push(`<ellipse cx="${x}" cy="${y0 - (n - 1) * 3.6 - 3}" rx="6.5" ry="1.9" fill="none" stroke="${lit('#fbf6e8')}" stroke-width="1"/>`); });
  // 契約書（机に寝かせて置く）
  s.push(`<path d="M690 455 L700 439 H752 L748 455Z" fill="${lit('#f5eedc')}"/><path d="M690 455 H748" stroke="${lit('#b8ab8c')}" stroke-width="1.4"/><path d="M705 442.5 h36 M703 445.5 h38 M701 448.5 h24" stroke="${lit('#7a705c')}" stroke-width=".9"/><ellipse cx="730" cy="450.6" rx="4.6" ry="2.3" fill="${g}"/><ellipse cx="741" cy="450.6" rx="4.6" ry="2.3" fill="${p}"/>`);
  return s.join('');
}

// フーモラの部屋。決まった文化がなく、世界中の布と道具が混ざる。
// 壁の環は国の形（環に並ぶ都市と、中心の軸フレモア）の案内盤
function tdFumLoungeV2(lit, L, now){
  const s = [], y0 = lit('#e8c61a'), yD = lit('#a88a10'), ink = lit('#3a465c'), white = lit('#ffffff');
  s.push(`<defs>${tdRound('fu-pouf', '#b4552f', lit, .4)}<linearGradient id="fu-sofa" x2="0" y2="1"><stop offset="0" stop-color="${lit('#8fa3cc')}"/><stop offset="1" stop-color="${lit('#6d80ac')}"/></linearGradient></defs>`);
  // 案内盤：真横から少し見下ろした環
  const cx = 1050, cy = 128, R = 92, names = ['スカイラリス', 'フーモララッソ', 'フリンサ', 'スカイアロー', 'スモラス', 'スレンタロリス'];
  s.push(`<rect x="924" y="44" width="256" height="172" rx="16" fill="#000" opacity=".1"/><rect x="920" y="38" width="256" height="172" rx="16" fill="${white}"/><rect x="920" y="38" width="256" height="172" rx="16" fill="none" stroke="${lit('#c4cfdf')}" stroke-width="2"/>`);
  s.push(`<ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="44" fill="none" stroke="${y0}" stroke-width="8"/><ellipse cx="${cx}" cy="${cy + 2.6}" rx="${R}" ry="44" fill="none" stroke="${yD}" stroke-width="2.4" opacity=".7"/><ellipse cx="${cx}" cy="${cy}" rx="${R * .62}" ry="28" fill="none" stroke="${lit('#c4cfdf')}" stroke-width="2"/>`);
  for(let i = 0; i < 6; i++){ const a = i / 6 * 6.2832; s.push(`<path d="M${cx} ${cy} L${(cx + Math.cos(a) * R).toFixed(1)} ${(cy + Math.sin(a) * 44).toFixed(1)}" stroke="${lit('#d4dde9')}" stroke-width="1.6"/>`); }
  s.push(`<path d="M${cx - 6} ${cy + 5} V${cy - 34} Q${cx} ${cy - 46} ${cx + 6} ${cy - 34} V${cy + 5} Q${cx} ${cy + 9} ${cx - 6} ${cy + 5}Z" fill="${ink}"/>${[-26, -16, -6].map(k => `<ellipse cx="${cx}" cy="${cy + k}" rx="${13 + (k + 26) * .2}" ry="3" fill="${y0}"/>`).join('')}<text x="${cx}" y="${cy + 20}" text-anchor="middle" font-size="8.5" class="rm-t" fill="${ink}">フレモア</text>`);
  names.forEach((n, i) => { const a = (i + .5) / 6 * 6.2832, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * 44, up = Math.sin(a) < -.1, mid = Math.abs(Math.sin(a)) < .1 || Math.abs(Math.cos(a)) > .95; s.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="${white}" stroke="${ink}" stroke-width="2"/><text x="${x.toFixed(1)}" y="${(y + (up ? -10 : 17)).toFixed(1)}" text-anchor="middle" font-size="8.5" class="rm-t" fill="${ink}" stroke="${white}" stroke-width="3" paint-order="stroke">${n}</text>`); });
  // ソファ：座面・背・ひじ掛け、縫い目、短い木の脚
  const wd = lit('#a37c52');
  s.push(`<ellipse cx="1056" cy="520" rx="138" ry="7" fill="#000" opacity=".18"/><path d="M944 500 l-4 19 h7 l5 -19Z M1166 500 l4 19 h-7 l-5 -19Z" fill="${wd}"/>`);
  s.push(`<path d="M940 446 V388 Q940 366 964 366 H1148 Q1172 366 1172 388 V446Z" fill="url(#fu-sofa)"/><path d="M1056 368 V446" stroke="${lit('#566890')}" stroke-width="1.6"/><path d="M944 384 Q948 370 966 369 H1146 Q1164 370 1168 384" stroke="#fff" stroke-width="2" fill="none" opacity=".25"/>`);
  // クッション：絣（菱形のにじみ）、つづれ織（段々の幾何学）、刺繍の丸花、藍の絞り
  const cu = (x, y, w, rot, c, art) => s.push(`<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M${-w} ${-w} Q0 ${-w * .84} ${w} ${-w} Q${w * .86} 0 ${w} ${w} Q0 ${w * .86} ${-w} ${w} Q${-w * .86} 0 ${-w} ${-w}Z" fill="${lit(tdMix(c, '#000000', .3))}" transform="translate(2 2)" opacity=".5"/><path d="M${-w} ${-w} Q0 ${-w * .84} ${w} ${-w} Q${w * .86} 0 ${w} ${w} Q0 ${w * .86} ${-w} ${w} Q${-w * .86} 0 ${-w} ${-w}Z" fill="${lit(c)}"/>${art}</g>`);
  const L1 = c => lit(c);
  cu(1144, 416, 23, 8, '#28406e', [[-9, -9], [9, -9], [0, 0], [-9, 9], [9, 9]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="4.6" fill="none" stroke="${L1('#e8eef6')}" stroke-width="1.6" stroke-dasharray="1.6 1.4"/><circle cx="${a}" cy="${b}" r="1.4" fill="${L1('#e8eef6')}"/>`).join(''));
  cu(1100, 418, 23, -5, '#f0e4cc', `<circle r="13" fill="${L1('#b32f3a')}"/><circle r="8" fill="${L1('#e8b04a')}"/><circle r="4" fill="${L1('#7a1f2c')}"/>${[0, 60, 120, 180, 240, 300].map(a => `<path d="M0 -14 q4 -4 0 -7 q-4 3 0 7Z" fill="${L1('#3f7a55')}" transform="rotate(${a})"/>`).join('')}`);
  cu(1010, 418, 24, 5, '#b8412e', [-14, 0, 14].map((b, i) => `<path d="M-19 ${b} l5 -5 h4 l5 5 l5 -5 h4 l5 5 l5 -5 h4 l1 5 l-5 5 h-4 l-5 -5 l-5 5 h-4 l-5 -5 l-5 5 h-4Z" fill="${L1(['#f0d9a4', '#2f5a5e', '#f0d9a4'][i])}"/>`).join(''));
  cu(970, 416, 23, -8, '#3a8f8a', [-10, 10].map(a => `<path d="M${a} -17 L${a + 7} 0 L${a} 17 L${a - 7} 0Z" fill="${L1('#f4ead2')}"/><path d="M${a} -10 L${a + 4} 0 L${a} 10 L${a - 4} 0Z" fill="${L1('#d8782e')}"/>`).join(''));
  s.push(`<path d="M948 442 H1056 Q1058 456 1056 472 H948 Q944 456 948 442Z M1056 442 H1164 Q1168 456 1164 472 H1056 Q1058 456 1056 442Z" fill="${lit('#94a8d0')}"/><path d="M950 445 H1162" stroke="#fff" stroke-width="1.6" opacity=".35"/><path d="M1056 443 V472" stroke="${lit('#566890')}" stroke-width="1.6"/><rect x="944" y="472" width="224" height="30" rx="4" fill="${lit('#66799f')}"/>`);
  [928, 1160].forEach(x => s.push(`<path d="M${x} 502 V426 Q${x} 412 ${x + 12} 412 Q${x + 26} 412 ${x + 26} 426 V502Z" fill="${lit('#7e92bd')}"/><path d="M${x + 3} 498 V427 Q${x + 4} 416 ${x + 12} 415" stroke="#fff" stroke-width="1.8" fill="none" opacity=".28"/>`));
  // ひざ掛け（房つきの縞）
  s.push(`<path d="M1040 364 H1074 L1077 402 H1038Z" fill="${lit('#f2ead8')}"/><path d="M1040 372 H1075 M1039 378 H1075.4 M1038.6 390 H1076 " stroke="${lit('#c8643a')}" stroke-width="2.4"/><path d="M1039 384 H1076" stroke="${lit('#2f5a7a')}" stroke-width="2"/><path d="M1041 402 v6 M1047 402 v6 M1053 402 v6 M1059 402 v6 M1065 402 v6 M1071 402 v6 M1076 402 v6" stroke="${lit('#e4d8bc')}" stroke-width="1.8"/>`);
  // 壁の細い棚：各地の器と空中庭園の苗
  s.push(`<rect x="924" y="310" width="248" height="7" rx="2" fill="${wd}"/><rect x="924" y="317" width="248" height="5" fill="#000" opacity=".1"/><path d="M944 317 v9 M1152 317 v9" stroke="${lit('#8a93a4')}" stroke-width="3"/>`);
  const B = 310;
  s.push(`<path d="M966 ${B} C950 ${B - 8} 950 ${B - 30} 964 ${B - 36} L963 ${B - 46} H979 L978 ${B - 36} C992 ${B - 30} 992 ${B - 8} 976 ${B}Z" fill="${lit('#f4f7fa')}"/><path d="M956 ${B - 20} q7 -9 14 0 t14 0 M960 ${B - 9} q5 -4 11 0 t11 0 M963 ${B - 40} h16" stroke="${lit('#2f5aa8')}" stroke-width="2" fill="none"/>`);
  s.push(`<path d="M1012 ${B} q-8 -2 -9 -12 h30 q-1 10 -9 12Z" fill="${lit('#b9773e')}"/><path d="M1003 ${B - 10} h30" stroke="${lit('#7a4a22')}" stroke-width="2"/>${[[-12, 26, '#4f9a5c'], [-5, 34, '#3f8650'], [4, 36, '#5aa868'], [12, 27, '#4a9058'], [0, 24, '#6ab878']].map(([d, h, c]) => `<path d="M1018 ${B - 11} C${1018 + d * .3} ${B - 11 - h * .6} ${1018 + d} ${B - 11 - h} ${1018 + d * 1.6} ${B - 6 - h} C${1018 + d * 1.1} ${B - 6 - h * .5} ${1018 + d * .6} ${B - 14} 1019 ${B - 11}Z" fill="${lit(c)}"/>`).join('')}`);
  // 銅のお茶わかし（注ぎ口・ふた・つる）
  s.push(`<path d="M1060 ${B} C1052 ${B - 8} 1054 ${B - 24} 1066 ${B - 26} H1086 C1098 ${B - 24} 1100 ${B - 8} 1092 ${B}Z" fill="${lit('#c4793e')}"/><path d="M1096 ${B - 14} q10 -2 13 -13 l4 1 q-3 16 -16 20Z" fill="${lit('#a8622e')}"/><path d="M1064 ${B - 24} Q1066 ${B - 46} 1076 ${B - 46} Q1088 ${B - 46} 1090 ${B - 24}" stroke="${lit('#8a5028')}" stroke-width="2.6" fill="none"/><path d="M1068 ${B - 26} q8 -6 16 0Z" fill="${lit('#e0a068')}"/><circle cx="1076" cy="${B - 31}" r="2.4" fill="${lit('#8a5028')}"/><path d="M1062 ${B - 18} q1 9 5 14" stroke="#fff" stroke-width="2.2" fill="none" opacity=".4"/>`);
  // 寄木の小箱、招き猫にはせず木彫りの鳥
  s.push(`<path d="M1128 ${B} V${B - 7} H1146 V${B}Z" fill="${lit('#6a4a30')}"/><path d="M1122 ${B - 22} C1126 ${B - 34} 1138 ${B - 34} 1144 ${B - 25} L1160 ${B - 16} L1144 ${B - 13} C1136 ${B - 5} 1126 ${B - 9} 1122 ${B - 22}Z" fill="${lit('#d8652e')}"/><path d="M1122 ${B - 24} l-8 2 l8 3Z" fill="${lit('#e8c04a')}"/><circle cx="1127" cy="${B - 25}" r="1.3" fill="#141414"/><path d="M1132 ${B - 20} q8 -1 14 5 q-8 4 -14 -5Z" fill="${lit('#2f6a8a')}"/>`);
  return s.join('');
}
// 自記気圧計のような丸い計器（空気ドームの内圧を見る）
function tdFumGaugeV2(lit){
  let t = ''; for(let i = 0; i <= 10; i++) t += `<path d="M0 -20 V-${i % 5 ? 17 : 15}" stroke="${lit('#3a465c')}" stroke-width="${i % 5 ? .9 : 1.6}" transform="rotate(${-120 + i * 24})"/>`;
  return `<circle cx="33" cy="124" r="29" fill="#000" opacity=".14"/><circle cx="30" cy="120" r="29" fill="${lit('#aab6c8')}"/><circle cx="30" cy="120" r="25.5" fill="${lit('#fbfcfe')}"/><path d="M10.9 131 A22 22 0 0 1 23.2 99" stroke="${lit('#5a9ad8')}" stroke-width="3.4" fill="none"/><path d="M36.8 99 A22 22 0 0 1 49.1 131" stroke="${lit('#e8c61a')}" stroke-width="3.4" fill="none"/><g transform="translate(30 120)">${t}<path d="M-1.6 5 L0 -17 L1.6 5Z" fill="${lit('#c23a2a')}" transform="rotate(8)"/><circle r="3" fill="${lit('#3a465c')}"/></g><text x="30" y="137" text-anchor="middle" font-size="6.5" class="rm-t" fill="${lit('#3a465c')}">ドーム内圧</text><path d="M8 100 Q16 90 28 91" stroke="#fff" stroke-width="2.4" fill="none" opacity=".7"/>`;
}
// 机：空景ドリンク（空の色の層）と、スカイラリスパフェ（塔の形に環の飾り）
function tdFumDeskV2(lit){
  const s = [];
  s.push(`<defs><linearGradient id="fu-dr" x2="0" y2="1"><stop offset="0" stop-color="${lit('#ffd9a0')}"/><stop offset=".25" stop-color="${lit('#f4a8b8')}"/><stop offset=".55" stop-color="${lit('#7aa8e8')}"/><stop offset="1" stop-color="${lit('#2f4fa8')}"/></linearGradient></defs>`);
  s.push(`<ellipse cx="574" cy="453" rx="15" ry="3" fill="#000" opacity=".22"/><path d="M563 412 H585 L582 450 Q574 453 566 450Z" fill="url(#fu-dr)"/><path d="M560 398 H588 L583 451 Q574 455 565 451Z" fill="#ffffff" opacity=".2" stroke="#ffffff" stroke-width="1.2"/><path d="M565 414 l8 -4 l5 6 l-7 4Z M575 412 l7 -1 l1 7 l-6 1Z" fill="#fff" opacity=".6"/><path d="M578 412 L588 384" stroke="${lit('#f4f7fa')}" stroke-width="3"/><path d="M564 402 L568 444" stroke="#fff" stroke-width="2" opacity=".55"/>`);
  const x = 636;
  s.push(`<ellipse cx="${x}" cy="453" rx="17" ry="3.4" fill="#000" opacity=".22"/><path d="M${x - 15} 453 Q${x} 446 ${x + 15} 453Z M${x - 2} 449 V438 H${x + 2} V449Z" fill="${lit('#dfe9f4')}"/><path d="M${x - 17} 400 H${x + 17} L${x + 5} 440 H${x - 5}Z" fill="${lit('#f7f0e6')}"/><path d="M${x - 14} 410 H${x + 14} L${x + 11.6} 418 H${x - 11.6}Z" fill="${lit('#7ab0e8')}"/><path d="M${x - 9.6} 425 H${x + 9.6} L${x + 7.4} 432 H${x - 7.4}Z" fill="${lit('#e8c03a')}"/><path d="M${x - 17} 400 H${x + 17} L${x + 5} 440 H${x - 5}Z" fill="none" stroke="#fff" stroke-width="1.4" opacity=".8"/>`);
  // 積んだクリームの塔と、環の焼き菓子
  [[15, 398, 8], [11, 388, 7.4], [7.5, 379, 6.4], [4.4, 371, 5.4]].forEach(([w, y, h]) => s.push(`<path d="M${x - w} ${y + 2} Q${x - w - 1.5} ${y - h * .6} ${x} ${y - h} Q${x + w + 1.5} ${y - h * .6} ${x + w} ${y + 2} Q${x} ${y + 6} ${x - w} ${y + 2}Z" fill="${lit('#fffaf0')}"/><path d="M${x + w * .2} ${y + 3.6} Q${x + w} ${y + 3} ${x + w} ${y - 1}" stroke="${lit('#d8ccb8')}" stroke-width="1.4" fill="none"/>`));
  s.push(`<ellipse cx="${x}" cy="391" rx="22" ry="4.6" fill="none" stroke="${lit('#d49a34')}" stroke-width="3.2"/><path d="M${x - 11} 388 Q${x} 378 ${x + 11} 388 Q${x} 393 ${x - 11} 388Z" fill="${lit('#fffaf0')}"/><ellipse cx="${x}" cy="377" rx="14" ry="3.2" fill="none" stroke="${lit('#e8b84a')}" stroke-width="2.6"/><path d="M${x - 6} 375 Q${x} 366 ${x + 6} 375 Q${x} 379 ${x - 6} 375Z" fill="${lit('#fffaf0')}"/><circle cx="${x}" cy="363" r="4" fill="${lit('#c8303a')}"/><path d="M${x} 359 q2 -5 6 -6" stroke="${lit('#4a7a3a')}" stroke-width="1.2" fill="none"/>`);
  return s.join('');
}
// 床：つづれ織の敷物と、革の丸い腰かけ
function tdFumFloorV2(lit){
  const s = [], u0 = -1.0, u1 = .62, z0 = 2.86, z1 = 3.5, Q = (a, b, c, d, f) => s.push(tdPoly([tdP(a, d), tdP(b, d), tdP(b, c), tdP(a, c)], `fill="${lit(f)}"`));
  Q(u0, u1, z0, z1, '#a8382c'); Q(u0 + .06, u1 - .06, z0 + .05, z1 - .05, '#efe0be'); Q(u0 + .085, u1 - .085, z0 + .07, z1 - .07, '#2f4f5e');
  const n = 5, zm = (z0 + z1) / 2;
  for(let i = 0; i < n; i++){ const c = u0 + .1 + (u1 - u0 - .2) * (i + .5) / n, w = .135; [[1, '#efe0be'], [.74, i % 2 ? '#c8752e' : '#a8382c'], [.36, '#efe0be']].forEach(([k, f]) => s.push(tdPoly([tdP(c - w * k, zm), tdP(c - w * k * .5, zm + .11 * k), tdP(c, zm + .22 * k), tdP(c + w * k * .5, zm + .11 * k), tdP(c + w * k, zm), tdP(c + w * k * .5, zm - .11 * k), tdP(c, zm - .22 * k), tdP(c - w * k * .5, zm - .11 * k)], `fill="${lit(f)}"`))); }
  let fr = ''; for(let i = 0; i <= 14; i++){ const z = z0 + (z1 - z0) * i / 14, a = tdP(u0, z), b = tdP(u1, z); fr += `M${tdPt(a)} l-8 1 M${tdPt(b)} l8 1 `; }
  s.push(`<path d="${fr}" stroke="${lit('#efe0be')}" stroke-width="1.5"/>`);
  // 腰かけ：八つはぎの革、上に星形の刺し縫い
  const x = 172, y = 566;
  s.push(`<ellipse cx="${x + 4}" cy="${y + 40}" rx="66" ry="9" fill="#000" opacity=".22"/><path d="M${x - 58} ${y} C${x - 70} ${y + 14} ${x - 64} ${y + 38} ${x - 44} ${y + 41} Q${x} ${y + 48} ${x + 44} ${y + 41} C${x + 64} ${y + 38} ${x + 70} ${y + 14} ${x + 58} ${y}Z" fill="url(#fu-pouf)"/><ellipse cx="${x}" cy="${y}" rx="59" ry="13" fill="${lit('#c86a40')}"/>`);
  let st = ''; for(let i = 0; i < 8; i++){ const a = i / 8 * 6.2832 + .2, c = Math.cos(a), t = Math.sin(a); st += `M${x} ${y} L${(x + c * 58).toFixed(1)} ${(y + t * 12.6).toFixed(1)} `; if(t > -.2) st += `Q${(x + c * 68).toFixed(1)} ${(y + 22 + t * 8).toFixed(1)} ${(x + c * 46).toFixed(1)} ${(y + 40 + t * 4).toFixed(1)} `; }
  s.push(`<path d="${st}" stroke="${lit('#f0d8b0')}" stroke-width="1.4" fill="none" stroke-dasharray="3 2"/><ellipse cx="${x}" cy="${y}" rx="24" ry="5.4" fill="none" stroke="${lit('#f0d8b0')}" stroke-width="1.4"/><ellipse cx="${x}" cy="${y}" rx="6" ry="1.8" fill="${lit('#8a3f22')}"/>`);
  return s.join('');
}

/* ---------- 雪犬（第2版） ---------- */
// 大きなサモエドのような犬（作者の指定、2026.12.22）。系統は毛布がとれる「毛織型」。
// 実物にならう：先の丸い厚い立ち耳、くさび形の顔、首まわりのたてがみ、黒い鼻と目のふち、口角の上がった口、背に巻き上げる羽根のような尾
function tdSnowDogV2(lit){
  const cx = 1076, base = 612, r = tdRand('snow-dog'), f = n => n.toFixed(1), s = [];
  const W = lit('#ffffff'), A = lit('#f3f5f6'), B = lit('#dfe6ed'), C = lit('#bccad8'), cream = lit('#f2e8d8'), ink = lit('#22242a');
  // 輪郭（なめらかな閉じた線）の上に、毛の束を並べる。毛先は外と下へ流れる
  const ring = (pts, step) => {
    const o = [], n = pts.length;
    for(let i = 0; i < n; i++){ const [p0, p1, p2, p3] = [pts[(i + n - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]], m = Math.max(2, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
      for(let k = 0; k < m; k++){ const t = k / m, g = j => .5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t); o.push([g(0), g(1)]); } }
    return o;
  };
  const fur = (pts, len, step, fill, o) => {
    const q = ring(pts, step), n = q.length, down = o && o.down != null ? o.down : .7; let d = `M${f(q[0][0])} ${f(q[0][1])}`;
    for(let i = 0; i < n; i++){ const a = q[i], b = q[(i + 1) % n], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1, nx = ty / l, ny = -tx / l, h = len * (.35 + r() * .5);
      const px = (a[0] * .45 + b[0] * .55) + nx * h, py = (a[1] * .45 + b[1] * .55) + ny * h + h * down, bl = Math.min(3, l * .22);
      d += ` Q${f(a[0] + nx * h * .8)} ${f(a[1] + ny * h * .7)} ${f(px - tx / l * bl)} ${f(py - ty / l * bl)} Q${f(px + tx / l * bl * .6)} ${f(py + ty / l * bl * .6 + bl * .5)} ${f(px + tx / l * bl)} ${f(py + ty / l * bl - bl * .3)} Q${f(b[0] + nx * h * .3)} ${f(b[1] + ny * h * .3)} ${f(b[0])} ${f(b[1])}`; }
    return `<path d="${d}Z" fill="${fill}"${o && o.a ? ' ' + o.a : ''}/>`;
  };
  // 内側の毛の流れ：中心から外へ、下へ垂れる細い束
  const flow = (n, pick, from, len, col, w, op) => { let d = ''; for(let i = 0; i < n; i++){ const [x, y] = pick(r), dx = x - from[0], dy = y - from[1] + 40, l = Math.hypot(dx, dy) || 1, k = len * (.6 + r() * .7), ux = dx / l, uy = dy / l; d += `M${f(x)} ${f(y)} q${f(ux * k * .6)} ${f(uy * k * .4)} ${f(ux * k * .8)} ${f(uy * k + k * .2)} `; } return `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="${op}"/>`; };
  const X = (...a) => a.map(([x, y]) => [cx + x, base + y]);
  s.push(`<ellipse cx="${cx}" cy="${base}" rx="124" ry="9" fill="#1c2c3c" opacity=".28"/>`);
  s.push(`<path d="M${cx - 60} ${base - 290} H${cx + 60} L${cx + 104} ${base - 160} L${cx + 124} ${base - 10} H${cx - 118} L${cx - 88} ${base - 160}Z" fill="#16324c" opacity=".42" filter="url(#rm-soft6)"/>`);
  // 尾：腰から立ち上がり、背の上へ巻く
  s.push(`<g class="rm-tail" style="transform-origin:${cx + 78}px ${base - 60}px">${fur(X([58, -50], [66, -120], [70, -168], [88, -196], [108, -182], [114, -140], [104, -84], [86, -44]), 18, 13, B, { down:-.15 })}${fur(X([68, -66], [76, -124], [80, -162], [92, -180], [102, -164], [104, -128], [94, -82]), 12, 12, W, { down:-.15 })}${flow(22, q => [cx + 78 + q() * 22, base - 80 - q() * 84], [cx + 60, base + 60], -16, C, 1.3, .7)}</g>`);
  // 胴：座った姿。肩より腰が広い
  s.push(`<g class="rm-breathe">${fur(X([-52, -196], [0, -206], [52, -196], [76, -140], [96, -74], [98, -26], [72, -6], [0, -4], [-72, -6], [-98, -26], [-96, -74], [-76, -140]), 17, 15, B)}${fur(X([-46, -190], [0, -200], [44, -192], [64, -138], [82, -76], [84, -34], [60, -14], [0, -10], [-64, -14], [-88, -34], [-86, -78], [-68, -140]), 13, 15, A)}</g>`);
  s.push(`<path d="M${cx + 38} ${base - 88} C${cx + 74} ${base - 86} ${cx + 88} ${base - 44} ${cx + 70} ${base - 14} M${cx - 40} ${base - 88} C${cx - 76} ${base - 86} ${cx - 90} ${base - 44} ${cx - 72} ${base - 14}" stroke="${C}" stroke-width="3" fill="none" opacity=".55" stroke-linecap="round"/>`);
  s.push(flow(34, q => { const k = q() < .5 ? -1 : 1; return [cx + k * (46 + q() * 38), base - 110 + q() * 84]; }, [cx, base - 230], 15, C, 1.3, .6));
  // 後ろ足の先
  [-1, 1].forEach(k => s.push(fur(X([k * 74 - 26, -10], [k * 74 - 16, -19], [k * 74 + 12, -19], [k * 74 + 24, -9], [k * 74 + 16, -1], [k * 74 - 18, -1]), 4, 6, A, { down:0 }) + `<path d="M${cx + k * 74 - 7} ${base - 11} v8 M${cx + k * 74 + 6} ${base - 11} v8" stroke="${C}" stroke-width="1.6" stroke-linecap="round"/>`));
  // 前足：太い2本。間に影
  s.push(`<path d="M${cx - 9} ${base - 100} L${cx + 9} ${base - 100} L${cx + 8} ${base - 4} H${cx - 8}Z" fill="${C}"/>`);
  [-1, 1].forEach(k => s.push(fur(X([k * 27 - 21, -116], [k * 27 + 21, -116], [k * 27 + 19, -50], [k * 27 + 18, -14], [k * 27 - 18, -14], [k * 27 - 19, -50]), 6, 8, k > 0 ? tdMix(A, B, .45) : A) + fur(X([k * 28 - 23, -9], [k * 28 - 14, -21], [k * 28 + 13, -21], [k * 28 + 23, -9], [k * 28 + 15, 1], [k * 28 - 16, 1]), 4, 6, W, { down:0 }) + `<path d="M${cx + k * 28 - 7} ${base - 11} v9 M${cx + k * 28 + 7} ${base - 11} v9" stroke="${C}" stroke-width="1.8" stroke-linecap="round"/>`));
  s.push(flow(16, q => { const k = q() < .5 ? -1 : 1; return [cx + k * 27 + (q() - .5) * 26, base - 92 + q() * 58]; }, [cx, base - 400], 12, C, 1.2, .55));
  // たてがみ：ほおから胸へ、二重に垂れる
  s.push(fur(X([-62, -258], [-30, -282], [30, -282], [62, -258], [74, -210], [66, -158], [36, -112], [0, -92], [-36, -112], [-66, -158], [-74, -210]), 20, 14, C, { a:'opacity=".75" transform="translate(2 5)"' }));
  s.push(fur(X([-62, -258], [-30, -282], [30, -282], [62, -258], [74, -210], [64, -160], [36, -116], [0, -96], [-36, -116], [-64, -160], [-74, -210]), 20, 14, W));
  s.push(flow(60, q => { const a = .1 * Math.PI + q() * .8 * Math.PI, d = 50 + q() * 58; return [cx + Math.cos(a) * d * .72, base - 226 + Math.sin(a) * d]; }, [cx, base - 262], 17, C, 1.4, .62));
  s.push(flow(26, q => { const a = .12 * Math.PI + q() * .76 * Math.PI, d = 50 + q() * 50; return [cx + Math.cos(a) * d * .7, base - 226 + Math.sin(a) * d]; }, [cx, base - 262], 15, cream, 2.2, .8));
  // 耳：厚みのある三角、先は丸い。内側はうすい桃色で、手前に毛がかかる
  [-1, 1].forEach(k => { const p = (x, y) => `${f(cx + k * x)} ${f(base + y)}`;
    s.push(`<path d="M${p(17, -272)} C${p(22, -290)} ${p(32, -304)} ${p(41, -307)} C${p(48, -308)} ${p(53, -298)} ${p(55, -282)} C${p(57, -268)} ${p(57, -258)} ${p(54, -248)}Z" fill="${A}" stroke="${C}" stroke-width="1.3"/><path d="M${p(28, -270)} C${p(31, -284)} ${p(37, -294)} ${p(42, -297)} C${p(47, -290)} ${p(49, -274)} ${p(48, -260)}Z" fill="${lit('#d9b3ac')}"/><path d="M${p(25, -264)} Q${p(30, -280)} ${p(34, -286)} Q${p(35, -274)} ${p(38, -280)} Q${p(38, -268)} ${p(43, -272)} Q${p(43, -260)} ${p(46, -254)}Z" fill="${W}"/>`); });
  // 顔
  s.push(fur(X([-46, -262], [-24, -280], [0, -276], [24, -280], [46, -262], [54, -234], [44, -208], [24, -192], [0, -188], [-24, -192], [-44, -208], [-54, -234]), 9, 11, W));
  s.push(`<path d="M${cx - 42} ${base - 232} Q${cx - 40} ${base - 212} ${cx - 27} ${base - 204} M${cx + 42} ${base - 232} Q${cx + 40} ${base - 212} ${cx + 27} ${base - 204}" stroke="${B}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`);
  // 目：黒くふちどられたアーモンド形
  [-1, 1].forEach(k => { const p = (x, y) => `${f(cx + k * x)} ${f(base + y)}`; s.push(`<path d="M${p(16, -239)} Q${p(18.5, -246.5)} ${p(24, -245.5)} Q${p(29, -244)} ${p(30.5, -237.5)} Q${p(23, -233)} ${p(16, -239)}Z" fill="${ink}" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="${f(cx + k * 23.2)}" cy="${base - 240.6}" r="4" fill="${lit('#4a2c1c')}"/><circle cx="${f(cx + k * 23.2)}" cy="${base - 240.6}" r="2.3" fill="#0c0b0b"/><circle cx="${f(cx + k * 23.2 - 1.3)}" cy="${base - 242.2}" r="1.5" fill="#ffffff"/><path d="M${p(17, -252)} Q${p(24, -255.5)} ${p(32, -248)}" stroke="${B}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`); });
  // 口：開いた口と舌、上がった口角。上に鼻づら
  s.push(`<path d="M${cx - 15} ${base - 205} Q${cx - 11} ${base - 192} ${cx} ${base - 191} Q${cx + 11} ${base - 192} ${cx + 15} ${base - 205} Q${cx} ${base - 201} ${cx - 15} ${base - 205}Z" fill="${lit('#2a1c20')}"/><path d="M${cx - 9} ${base - 200} Q${cx} ${base - 203} ${cx + 9} ${base - 200} Q${cx + 8} ${base - 190} ${cx} ${base - 189} Q${cx - 8} ${base - 190} ${cx - 9} ${base - 200}Z" fill="${lit('#d8707c')}"/><path d="M${cx} ${base - 199} v7" stroke="${lit('#b04e5c')}" stroke-width="1.2"/>`);
  s.push(`<path d="M${cx - 12} ${base - 236} Q${cx} ${base - 242} ${cx + 12} ${base - 236} C${cx + 18} ${base - 226} ${cx + 28} ${base - 220} ${cx + 26} ${base - 211} Q${cx + 14} ${base - 199} ${cx} ${base - 205} Q${cx - 14} ${base - 199} ${cx - 26} ${base - 211} C${cx - 28} ${base - 220} ${cx - 18} ${base - 226} ${cx - 12} ${base - 236}Z" fill="${W}"/><path d="M${cx - 28} ${base - 215} Q${cx - 25} ${base - 206} ${cx - 13} ${base - 203} Q${cx - 4} ${base - 202} ${cx} ${base - 207} Q${cx + 4} ${base - 202} ${cx + 13} ${base - 203} Q${cx + 25} ${base - 206} ${cx + 28} ${base - 215}" stroke="${ink}" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M${cx} ${base - 207} V${base - 214}" stroke="${ink}" stroke-width="1.8"/>`);
  s.push(`<path d="M${cx - 10} ${base - 224} Q${cx - 9} ${base - 230} ${cx} ${base - 230} Q${cx + 9} ${base - 230} ${cx + 10} ${base - 224} Q${cx + 8} ${base - 214} ${cx} ${base - 213} Q${cx - 8} ${base - 214} ${cx - 10} ${base - 224}Z" fill="${ink}"/><path d="M${cx - 5} ${base - 227.6} Q${cx} ${base - 229} ${cx + 4} ${base - 227.6}" stroke="#fff" stroke-width="1.6" fill="none" opacity=".55" stroke-linecap="round"/>`);
  s.push([[-17, -212], [-13, -209], [-20, -216], [17, -212], [13, -209], [20, -216]].map(([x, y]) => `<circle cx="${cx + x}" cy="${base + y}" r=".9" fill="${C}"/>`).join(''));
  return s.join('');
}

/* ---------- ベルネア・マイモック・オルガロンの室内（第2版） ---------- */
// ベルネアの共生体の棚。実物にならう：前開きのガラス槽は、下から水抜きの石・土・流木・植物の層になる。
// 乾いた砂の槽には水抜きの層がない。水と陸を分けた槽（パルダリウム）は下が水、上が陸
function tdBelHomeV2(lit0, L){
  const lit = c => tdMix(lit0(c), c, .6 * (1 - L));   // 槽の明かりは夜も点いている
  const s = [], r = tdRand('bel-home'), f = n => n.toFixed(1), wd = lit('#c9a878'), wD = lit('#94744a'), fr = lit('#3f5654'), frL = lit('#6f8a86'), N = 1 - L;
  // 棚：木の柱と段。各段のうしろは壁が見える
  s.push(`<rect x="918" y="58" width="12" height="464" fill="${wD}"/><rect x="1172" y="58" width="12" height="464" fill="${wD}"/><rect x="918" y="58" width="4" height="464" fill="${wd}"/><rect x="1172" y="58" width="4" height="464" fill="${wd}"/>`);
  [190, 338, 500].forEach(y => s.push(`<rect x="912" y="${y}" width="278" height="11" rx="1.5" fill="${wd}"/><rect x="912" y="${y + 8}" width="278" height="4" fill="${wD}"/><rect x="930" y="${y + 12}" width="242" height="9" fill="#000" opacity=".12"/>`));
  s.push(`<rect x="912" y="54" width="278" height="9" rx="1.5" fill="${wd}"/>`);
  // 槽：外枠、上の明かり、ガラス、名札（共生体の名前と、温度・湿度）
  let n = 0;
  const tank = (x, y, w, h, sky, art, name, door) => {
    const id = `bt-${n++}`; s.push(`<clipPath id="${id}"><rect x="${x + 4}" y="${y - h + 9}" width="${w - 8}" height="${h - 13}"/></clipPath><rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="2" fill="${fr}"/><g clip-path="url(#${id})"><rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${lit(sky[0])}"/><rect x="${x}" y="${y - h * .55}" width="${w}" height="${h * .55}" fill="${lit(sky[1])}" opacity=".7"/>${art}<path d="M${x + 6} ${y - h + 8} H${x + w - 6} L${x + w} ${y} H${x}Z" fill="#fff6d8" opacity="${(.1 + .16 * N).toFixed(2)}"/></g>`);
    s.push(`<rect x="${x}" y="${y - h}" width="${w}" height="8" rx="2" fill="${frL}"/><rect x="${x + 10}" y="${y - h + 7}" width="${w - 20}" height="2.6" fill="#fff8e0"/>${door ? `<path d="M${x + w / 2} ${y - h + 9} V${y - 4}" stroke="${fr}" stroke-width="2.4"/><circle cx="${x + w / 2 - 5}" cy="${y - h * .4}" r="1.8" fill="${lit('#d8e0dc')}"/><circle cx="${x + w / 2 + 5}" cy="${y - h * .4}" r="1.8" fill="${lit('#d8e0dc')}"/>` : ''}<path d="M${x + 9} ${y - 8} L${x + 9 + h * .3} ${y - h + 12} h7 L${x + 16} ${y - 8}Z" fill="#fff" opacity=".16"/>`);
    s.push(`<rect x="${x + w / 2 - 25}" y="${y - 1}" width="50" height="12" rx="1.5" fill="${lit('#f6f1e2')}"/><text x="${x + w / 2}" y="${y + 8}" text-anchor="middle" font-size="8" class="rm-t" fill="${lit('#3a4a44')}">${name}</text>`);
  };
  const leaf = (x, y, l, a, c) => `<path d="M${f(x)} ${f(y)} q${f(l * .3)} ${f(-l * .32)} ${f(l)} 0 q${f(-l * .7)} ${f(l * .32)} ${f(-l)} 0Z" fill="${lit(c)}" transform="rotate(${a} ${f(x)} ${f(y)})"/>`;
  const fern = (x, y, h, k, c) => { let g = ''; for(let i = 0; i < k; i++){ const a = -160 + 140 * i / (k - 1); g += leaf(x, y, h * (.75 + r() * .4), a, i % 2 ? c : tdMix(c, '#ffffff', .18)); } return g; };
  const pebble = (x, y, w, h, c) => { let g = ''; for(let a = x; a < x + w; a += 5) for(let b = y; b < y + h; b += 4) g += `<ellipse cx="${f(a + r() * 3)}" cy="${f(b + r() * 2)}" rx="3" ry="2.2" fill="${lit(tdMix(c, r() < .5 ? '#ffffff' : '#000000', r() * .2))}"/>`; return g; };
  // 上段左：乾いた砂の槽（岩とサボテン、日なたぼっこのトカゲ）
  { const x = 936, y = 188, w = 112, h = 104; let a = `<path d="M${x} ${y - 20} Q${x + 34} ${y - 34} ${x + 66} ${y - 22} T${x + w} ${y - 26} V${y} H${x}Z" fill="${lit('#d9ae70')}"/><path d="M${x} ${y - 11} H${x + w} V${y} H${x}Z" fill="${lit('#b9854c')}"/>`;
    a += `<path d="M${x + 44} ${y - 20} L${x + 48} ${y - 46} L${x + 66} ${y - 54} L${x + 98} ${y - 48} L${x + 106} ${y - 20}Z" fill="${lit('#a8765a')}"/><path d="M${x + 48} ${y - 46} L${x + 66} ${y - 54} L${x + 98} ${y - 48} L${x + 74} ${y - 42}Z" fill="${lit('#cf9e7c')}"/>`;
    a += `<path d="M${x + 20} ${y - 22} V${y - 66} M${x + 20} ${y - 40} H${x + 11} V${y - 54} M${x + 20} ${y - 46} H${x + 30} V${y - 58}" stroke="${lit('#5f8a50')}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${x + 18} ${y - 24} V${y - 66} M${x + 22} ${y - 24} V${y - 66}" stroke="${lit('#8fb878')}" stroke-width="1"/><circle cx="${x + 20}" cy="${y - 71}" r="3" fill="${lit('#e87a9a')}"/>`;
    a += `<path d="M${x + 100} ${y - 46} C${x + 112} ${y - 40} ${x + 108} ${y - 30} ${x + 96} ${y - 28} C${x + 106} ${y - 33} ${x + 106} ${y - 42} ${x + 92} ${y - 47} C${x + 84} ${y - 50} ${x + 72} ${y - 50} ${x + 66} ${y - 54} L${x + 58} ${y - 62} Q${x + 51} ${y - 65} ${x + 52} ${y - 59} L${x + 60} ${y - 52} C${x + 70} ${y - 45} ${x + 84} ${y - 43} ${x + 92} ${y - 43}Z" fill="${lit('#c8803e')}"/><path d="M${x + 68} ${y - 50} l-4 7 M${x + 86} ${y - 46} l3 7" stroke="${lit('#a8642c')}" stroke-width="2.6" stroke-linecap="round"/><circle cx="${x + 56}" cy="${y - 61}" r="1.2" fill="#1a1410"/><path d="M${x + 72} ${y - 49} l6 3 M${x + 80} ${y - 48} l5 2" stroke="${lit('#7a4420')}" stroke-width="1.4"/>`;
    tank(x, y, w, h, ['#f4e2bc', '#ecc98e'], a, 'スナ・29℃'); }
  // 上段右：水と陸の槽（流木、苔、小さな滝、カエル）
  { const x = 1054, y = 188, w = 112, h = 116; let a = `<rect x="${x}" y="${y - 32}" width="${w}" height="32" fill="${lit('#5aa8b0')}"/>${pebble(x, y - 8, w, 8, '#8a8474')}<path d="M${x + 48} ${y} C${x + 52} ${y - 24} ${x + 58} ${y - 42} ${x + 82} ${y - 46} H${x + w} V${y}Z" fill="${lit('#6a4e38')}"/><path d="M${x + 56} ${y - 38} C${x + 66} ${y - 50} ${x + 90} ${y - 52} ${x + w} ${y - 50} V${y - 42} C${x + 90} ${y - 44} ${x + 70} ${y - 42} ${x + 58} ${y - 32}Z" fill="${lit('#6fa24a')}"/>`;
    a += `<path d="M${x + 6} ${y - 14} C${x + 24} ${y - 34} ${x + 30} ${y - 62} ${x + 58} ${y - 70} C${x + 76} ${y - 76} ${x + 88} ${y - 90} ${x + 104} ${y - 92}" stroke="${lit('#7a5638')}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M${x + 34} ${y - 58} C${x + 30} ${y - 74} ${x + 22} ${y - 82} ${x + 16} ${y - 88}" stroke="${lit('#7a5638')}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    a += fern(x + 90, y - 48, 25, 9, '#4f9a4a') + fern(x + 70, y - 46, 17, 7, '#3f8648') + fern(x + 48, y - 70, 14, 6, '#6fb458') + `<path d="M${x + 82} ${y - 92} q-3 20 1 40 M${x + 96} ${y - 94} q5 16 0 34" stroke="${lit('#5a9a50')}" stroke-width="1.6" fill="none"/>`;
    // カエル
    a += `<path d="M${x + 24} ${y - 74} q-1 -10 8 -11 q3 -5 6 0 q9 1 8 11 q-4 5 -11 4 q-7 1 -11 -4Z" fill="${lit('#5fb83e')}"/><circle cx="${x + 31}" cy="${y - 85}" r="3" fill="${lit('#5fb83e')}"/><circle cx="${x + 40}" cy="${y - 85}" r="3" fill="${lit('#5fb83e')}"/><circle cx="${x + 31}" cy="${y - 85.4}" r="1.6" fill="#c8301e"/><circle cx="${x + 40}" cy="${y - 85.4}" r="1.6" fill="#c8301e"/><path d="M${x + 24} ${y - 72} l-4 3 M${x + 46} ${y - 72} l4 3" stroke="${lit('#e8883a')}" stroke-width="2" stroke-linecap="round"/><path d="M${x + 30} ${y - 78} q5.5 3 11 0" stroke="${lit('#2f6a24')}" stroke-width="1" fill="none"/>`;
    a += `<g class="rm-swim"><path d="M${x + 14} ${y - 20} q6 -5 13 0 l5 -4 v8 l-5 -4 q-7 5 -13 0Z" fill="${lit('#f08a3a')}"/></g>`;
    tank(x, y, w, h, ['#dcecc8', '#a8cfa0'], a, 'アマネ・24℃'); }
  // 中段：苔と木の枝の横長の槽。枝に鳥…ではなく、ヤモリとチョウの蛹。いちばん手をかけている槽
  { const x = 936, y = 336, w = 150, h = 110; let a = pebble(x, y - 11, w, 11, '#b07a58') + `<rect x="${x}" y="${y - 27}" width="${w}" height="16" fill="${lit('#4a3626')}"/><path d="M${x} ${y - 26} Q${x + 30} ${y - 40} ${x + 58} ${y - 28} T${x + 112} ${y - 32} T${x + w} ${y - 28} V${y - 22} H${x}Z" fill="${lit('#7aac48')}"/>`;
    a += `<path d="M${x - 4} ${y - 40} C${x + 30} ${y - 52} ${x + 44} ${y - 70} ${x + 74} ${y - 72} C${x + 104} ${y - 74} ${x + 120} ${y - 88} ${x + w + 4} ${y - 86}" stroke="${lit('#8a6444')}" stroke-width="8" fill="none"/><path d="M${x + 82} ${y - 72} C${x + 90} ${y - 56} ${x + 100} ${y - 44} ${x + 104} ${y - 26}" stroke="${lit('#7a563a')}" stroke-width="5" fill="none"/><path d="M${x + 10} ${y - 46} C${x + 34} ${y - 56} ${x + 46} ${y - 73} ${x + 74} ${y - 75}" stroke="${lit('#b08a64')}" stroke-width="1.6" fill="none"/>`;
    a += fern(x + 22, y - 30, 26, 9, '#4a9450') + fern(x + 126, y - 30, 30, 11, '#3f8a4c') + fern(x + 62, y - 28, 15, 7, '#8abf5a') + fern(x + 130, y - 88, 15, 6, '#62ac58');
    // 白い花と、休んでいるチョウ
    a += [[x + 47, y - 40], [x + 55, y - 45], [x + 40, y - 46]].map(([p, q]) => `<path d="M${p} ${q} v14" stroke="${lit('#5a9048')}" stroke-width="1.2"/><circle cx="${p}" cy="${q}" r="3.6" fill="${lit('#ffffff')}"/><circle cx="${p}" cy="${q}" r="1.3" fill="${lit('#f0c040')}"/>`).join('') + `<g transform="translate(${x + 112} ${y - 60})"><g class="rm-breathe"><path d="M0 0 C-12 -14 -19 -9 -15 0 C-19 3 -15 12 -1 4Z M0 0 C12 -14 19 -9 15 0 C19 3 15 12 1 4Z" fill="${lit('#3f8ad8')}"/><path d="M-15 0 C-19 3 -15 12 -1 4 M15 0 C19 3 15 12 1 4 M0 0 C-12 -14 -19 -9 -15 0 M0 0 C12 -14 19 -9 15 0" stroke="${lit('#16264a')}" stroke-width="1.6" fill="none"/><path d="M0 -4 V7" stroke="#141414" stroke-width="2"/></g></g>`;
    // ヤモリ
    a += `<path d="M${x + 66} ${y - 77} C${x + 58} ${y - 86} ${x + 48} ${y - 80} ${x + 42} ${y - 72} C${x + 36} ${y - 64} ${x + 26} ${y - 66} ${x + 24} ${y - 58}" stroke="${lit('#8ab84a')}" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="${x + 70}" cy="${y - 77}" rx="8" ry="5.4" fill="${lit('#8ab84a')}" transform="rotate(14 ${x + 70} ${y - 77})"/><circle cx="${x + 72}" cy="${y - 80}" r="2" fill="${lit('#f0d060')}"/><circle cx="${x + 72.4}" cy="${y - 80}" r="1" fill="#141414"/><path d="M${x + 60} ${y - 80} l-1 9 M${x + 47} ${y - 76} l4 8" stroke="${lit('#7aa83e')}" stroke-width="2.6" stroke-linecap="round"/>${[[57, 83], [51, 80], [44, 73]].map(([p, q]) => `<circle cx="${x + p}" cy="${y - q}" r="1.2" fill="${lit('#c86a3a')}"/>`).join('')}`;
    tank(x, y, w, h, ['#e6f2d4', '#b8d8a4'], a, 'ミドリ・26℃', true); }
  // 中段右：観察記録の綴じ帳（年ごとの背）と、双葉の鉢、種の瓶
  { const y = 338; [['#3f7a78', 11, 74], ['#8a5a3c', 10, 70], ['#d8c89a', 12, 78], ['#4f6a8a', 9, 66], ['#3f7a78', 11, 74]].reduce((x, [c, w, h], i) => { s.push(`<rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="1" fill="${lit(c)}"/><rect x="${x + 1.5}" y="${y - h + 9}" width="${w - 3}" height="16" fill="${lit('#f6f1e2')}"/><path d="M${x + 3} ${y - h + 14} h${w - 6} M${x + 3} ${y - h + 19} h${w - 7}" stroke="${lit('#5a5a50')}" stroke-width="1"/><rect x="${x}" y="${y - h}" width="1.6" height="${h}" fill="#fff" opacity=".25"/>`); return x + w + 1; }, 1094);
    s.push(`<path d="M1150 ${y} l-2 -20 h22 l-2 20Z" fill="${lit('#c47a50')}"/><rect x="1146" y="${y - 24}" width="26" height="6" rx="1.5" fill="${lit('#d89068')}"/>` + fern(1159, y - 24, 30, 9, '#4f9a50')); }
  // 下段：大きな水槽。砂、岩、水草、群れる魚、くらげ
  { const x = 936, y = 498, w = 230, h = 142; let a = `<path d="M${x} ${y - 14} Q${x + 60} ${y - 24} ${x + 120} ${y - 15} T${x + w} ${y - 20} V${y} H${x}Z" fill="${lit('#e2cf9e')}"/><path d="M${x} ${y - 6} Q${x + 80} ${y - 12} ${x + w} ${y - 7} V${y} H${x}Z" fill="${lit('#b9a272')}"/>`;
    a += `<path d="M${x + 118} ${y - 15} C${x + 116} ${y - 48} ${x + 132} ${y - 72} ${x + 152} ${y - 66} C${x + 164} ${y - 86} ${x + 188} ${y - 74} ${x + 188} ${y - 52} C${x + 204} ${y - 46} ${x + 208} ${y - 28} ${x + 206} ${y - 16}Z" fill="${lit('#6f7a80')}"/><path d="M${x + 124} ${y - 34} C${x + 126} ${y - 56} ${x + 138} ${y - 66} ${x + 151} ${y - 62} C${x + 164} ${y - 80} ${x + 180} ${y - 72} ${x + 184} ${y - 56} C${x + 166} ${y - 62} ${x + 142} ${y - 52} ${x + 124} ${y - 34}Z" fill="${lit('#97a3a6')}"/><path d="M${x + 146} ${y - 16} q12 -26 24 0Z" fill="${lit('#2a343a')}"/>`;
    // さんごと水草
    [[128, 40, '#e8788a'], [196, 34, '#e8a05a']].forEach(([p, q, c]) => { for(let i = -2; i <= 2; i++) a += `<path d="M${x + p} ${y - 16} Q${x + p + i * 3} ${y - 16 - q * .5} ${x + p + i * 7} ${f(y - 16 - q * (1 - Math.abs(i) * .14))}" stroke="${lit(c)}" stroke-width="4" fill="none" stroke-linecap="round"/>`; });
    for(let i = 0; i < 15; i++){ const p = x + 10 + i * 5.6 + r() * 3, q = 40 + r() * 62; a += `<path d="M${f(p)} ${y - 16} C${f(p - 7)} ${f(y - 16 - q * .3)} ${f(p + 7)} ${f(y - 16 - q * .65)} ${f(p + r() * 6 - 3)} ${f(y - 16 - q)}" stroke="${lit(['#4f9a58', '#3a8450', '#7ab85e', '#a8584a'][i % 4])}" stroke-width="${f(3 + r() * 1.6)}" fill="none" stroke-linecap="round"/>`; }
    const fish = (px, py, k, c, c2, dl) => `<g class="rm-swim" style="animation-delay:-${dl}s"><path d="M${px - 11 * k} ${py} Q${px - 2 * k} ${py - 8 * k} ${px + 7 * k} ${py - 1 * k} L${px + 14 * k} ${py - 6 * k} L${px + 12 * k} ${py} L${px + 14 * k} ${py + 6 * k} L${px + 7 * k} ${py + 1 * k} Q${px - 2 * k} ${py + 8 * k} ${px - 11 * k} ${py}Z" fill="${lit(c)}"/><path d="M${px - 3 * k} ${py - 5 * k} q3 5 0 10 M${px + 3 * k} ${py - 3.6 * k} q2 3.6 0 7.2" stroke="${lit(c2)}" stroke-width="${2 * k}" fill="none"/><circle cx="${px - 7 * k}" cy="${py - 1.4 * k}" r="${1.2 * k}" fill="#141414"/></g>`;
    a += fish(x + 92, y - 96, 1.15, '#f0863a', '#ffffff', 1) + fish(x + 118, y - 82, .95, '#f0863a', '#ffffff', 2.4) + fish(x + 62, y - 74, 1, '#f4d048', '#2a3a5a', 4) + fish(x + 176, y - 100, .9, '#4a8ae0', '#f4d048', 3);
    for(let i = 0; i < 9; i++) a += `<g class="rm-swim" style="animation-delay:-${(i % 3 + 5).toFixed(0)}s"><path d="M${f(x + 128 + (i % 5) * 11)} ${f(y - 116 + (i * 7) % 19)} q3.5 -2.4 7 0 l2.6 -2 v4 l-2.6 -2 q-3.5 2.4 -7 0Z" fill="${lit('#dff2f8')}"/></g>`;
    a += `<g class="rm-float"><path d="M${x + 202} ${y - 98} q0 -13 12 -13 q12 0 12 13 q-12 5 -24 0Z" fill="${lit('#d8c8f0')}" opacity=".8"/><path d="M${x + 206} ${y - 96} q-3 11 1 22 M${x + 212} ${y - 95} q3 13 -1 26 M${x + 218} ${y - 95} q-2 11 2 22 M${x + 223} ${y - 96} q3 8 0 16" stroke="${lit('#d8c8f0')}" stroke-width="1.3" fill="none" opacity=".7"/></g>`;
    for(let i = 0; i < 9; i++) a += `<circle cx="${f(x + 106 + Math.sin(i) * 3)}" cy="${f(y - 26 - i * 11)}" r="${f(1 + (i % 3) * .7)}" fill="none" stroke="#fff" stroke-width=".9" opacity=".7"/>`;
    a += `<path d="M${x} ${y - 128} q14 -3 29 0 t29 0 t29 0 t29 0 t29 0 t29 0 t29 0 t29 0" stroke="#fff" stroke-width="1.6" fill="none" opacity=".5"/>`;
    tank(x, y, w, h, ['#a6dcea', '#4f9fc4'], a, 'ナミ・25℃'); }
  return s.join('');
}
// 窓の左：止まり木の鳥（共生体）と、成長の記録
function tdBelWallV2(lit){
  const s = [], w = lit('#8a6a44');
  s.push('<g transform="translate(0 -66)">');
  s.push(`<path d="M4 330 L70 316 M58 300 L82 330 M30 326 l-10 -22" stroke="${w}" stroke-width="7" stroke-linecap="round"/><rect x="0" y="316" width="7" height="30" rx="2" fill="${lit('#6f8a86')}"/>`);
  // 長い尾の青い鳥
  s.push(`<g class="rm-breathe"><path d="M42 316 L30 396 L38 398 L46 340 L48 392 L55 390 L54 318Z" fill="${lit('#2f6aa0')}"/><path d="M34 316 C24 296 28 268 46 258 C50 246 66 244 70 256 C74 262 70 268 66 272 C68 292 62 312 50 320Z" fill="${lit('#3f8ac0')}"/><path d="M36 312 C30 296 34 280 46 272 C52 286 50 304 44 318Z" fill="${lit('#2a5a90')}"/><path d="M60 272 C66 288 60 306 51 316 C56 300 56 286 52 274Z" fill="${lit('#f0c86a')}"/><path d="M70 256 q9 1 9 7 q-5 0 -9 -1Z" fill="${lit('#3a3a3e')}"/><circle cx="63" cy="256" r="2.6" fill="#ffffff"/><circle cx="63.4" cy="256" r="1.5" fill="#141414"/><path d="M50 251 q-6 -9 -14 -9 q5 4 6 11 M54 248 q-3 -9 -10 -12 q3 6 3 13" fill="${lit('#2a5a90')}"/><path d="M46 318 l-2 7 M54 317 l0 7" stroke="${lit('#7a6a5a')}" stroke-width="2.6"/></g>`);
  s.push('</g><g transform="translate(8 -28) scale(.86)">');
  // 観察の記録：毎年の同じ葉のスケッチ
  s.push(`<rect x="8" y="84" width="72" height="120" fill="#000" opacity=".12" transform="translate(3 4)"/><rect x="8" y="84" width="72" height="120" fill="${lit('#fbf7ea')}"/><path d="M8 84 h72 v7 h-72Z" fill="${lit('#c9a878')}"/><path d="M8 197 h72 v7 h-72Z" fill="${lit('#c9a878')}"/>`);
  [[24, 118, 8], [48, 116, 12], [26, 156, 16], [56, 160, 21]].forEach(([x, y, q]) => s.push(`<path d="M${x} ${y + q} V${y - q * .2} M${x} ${y + q * .4} q${q * .8} -2 ${q * .9} ${-q * .7} q-${q * .8} 0 -${q * .9} ${q * .7} M${x} ${y + q * .1} q${-q * .8} -2 ${-q * .9} ${-q * .7} q${q * .8} 0 ${q * .9} ${q * .7}" stroke="${lit('#3f7a4a')}" stroke-width="1.3" fill="${lit('#8fc07a')}"/><path d="M${x - q * .7} ${y + q + 4} h${q * 1.4}" stroke="${lit('#8a8a7a')}" stroke-width="1"/>`));
  s.push('</g>');
  return s.join('');
}
// 机：小さなガラスの覆いの苗、開いた観察帳、ルーペ
function tdBelDeskV2(lit){
  const s = [];
  s.push(`<ellipse cx="560" cy="453" rx="34" ry="4" fill="#000" opacity=".2"/><path d="M528 452 L532 444 H588 L592 452Z" fill="${lit('#a8804e')}"/><path d="M536 444 Q560 432 584 444Z" fill="${lit('#6fa24a')}"/><path d="M560 440 C559 424 556 414 550 406 M560 432 C566 422 570 416 576 412" stroke="${lit('#4f8a44')}" stroke-width="2.2" fill="none"/><path d="M550 406 q-14 -5 -16 6 q10 4 16 -6Z M550 406 q0 -13 11 -13 q1 10 -11 13Z M576 412 q11 -4 9 7 q-9 1 -9 -7Z" fill="${lit('#6fb458')}"/><path d="M533 444 V404 C533 372 587 372 587 404 V444Z" fill="${lit('#e8f8f4')}" opacity=".26" stroke="${lit('#ffffff')}" stroke-width="1.6"/><circle cx="560" cy="376" r="4" fill="${lit('#c9a878')}"/><path d="M540 436 V406 Q541 392 550 386" stroke="#fff" stroke-width="2.6" fill="none" opacity=".6" stroke-linecap="round"/>`);
  s.push(`<path d="M618 455 L630 436 Q654 431 676 437 Q700 431 722 436 L728 455 Q702 450 673 456 Q646 450 618 455Z" fill="${lit('#fbf7ea')}"/><path d="M676 437 L673 456" stroke="${lit('#c8bfa4')}" stroke-width="1.4"/><path d="M637 440 q8 -2 16 0 M634 444 q9 -2 20 0 M631 448 q12 -2 24 0 M690 440 q12 -2 24 0 M690 451 q14 -2 28 0" stroke="${lit('#7a7a6c')}" stroke-width="1" fill="none"/><path d="M692 448 q6 -8 14 -3 q-6 6 -14 3Z" fill="${lit('#8fc07a')}" stroke="${lit('#3f7a4a')}" stroke-width=".8"/><path d="M660 451 L684 430" stroke="${lit('#d8803a')}" stroke-width="2.6" stroke-linecap="round"/><path d="M660 451 l3 -1 l-2 -2Z" fill="#2a2a2a"/>`);
  return s.join('');
}

// マイモックのホテルの一室。実物にならう：はがれて垂れた壁紙、しみ、ボタン留めの頭板のあるベッド、使いっぱなしの布
function tdMaiHotelV2(lit, L){
  const s = [], N = 1 - L, r = tdRand('mai-h'), f = n => n.toFixed(1), hb = lit('#a8406e'), hD = lit('#6a2448'), hL = lit('#cc6a92'), sh = lit('#f4e6ec'), sD = lit('#cdb0c0'), glow = (.35 + .5 * N).toFixed(2);
  // はがれた壁紙：下の漆喰が見え、めくれた紙が巻いて垂れる
  [[946, 60, 58, 104], [1120, 150, 60, 90]].forEach(([x, y, w, h]) => s.push(`<path d="M${x} ${y} q${w * .3} -7 ${w * .6} 3 l${w * .4} ${h * .22} q-6 ${h * .3} 3 ${h * .5} l-${w * .3} ${h * .28} q-${w * .4} 4 -${w * .62} -${h * .2} q5 -${h * .3} -${w * .08} -${h * .8}Z" fill="${lit('#b8a8a4')}"/><path d="M${x + 6} ${y + h * .3} q${w * .3} 5 ${w * .5} -3 M${x + 9} ${y + h * .6} q${w * .2} 5 ${w * .5} 1" stroke="${lit('#8f7f7e')}" stroke-width="1.4" fill="none" opacity=".7"/><path d="M${x + w * .1} ${y + h * .84} q${w * .3} 15 ${w * .6} 6 q4 13 -7 19 q-${w * .3} 5 -${w * .5} -9Z" fill="${lit('#ecd8e2')}"/><path d="M${x + w * .12} ${y + h * .86} q${w * .3} 13 ${w * .56} 6" stroke="${lit('#a88a9a')}" stroke-width="2" fill="none"/>`));
  // ネオンのしるし（唇ではなく、ただの月と星）。片方の管が切れかけている
  s.push(`<g><path d="M1060 88 a30 30 0 1 0 26 44 a24 24 0 1 1 -26 -44Z" fill="none" stroke="#ff4fb0" stroke-width="11" opacity="${(glow * .5).toFixed(2)}" filter="url(#rm-blur8)"/><path d="M1060 88 a30 30 0 1 0 26 44 a24 24 0 1 1 -26 -44Z" fill="none" stroke="#ff9fd6" stroke-width="4" stroke-linejoin="round"/><path d="M1060 88 a30 30 0 1 0 26 44 a24 24 0 1 1 -26 -44Z" fill="none" stroke="#fff0f8" stroke-width="1.5"/><g class="rm-flicker"><path d="M1104 84 l4 9 l10 1 l-7.5 6.5 l2.5 9.5 l-9 -5 l-9 5 l2.5 -9.5 l-7.5 -6.5 l10 -1Z" fill="none" stroke="#c88aff" stroke-width="3" stroke-linejoin="round"/></g><path d="M1040 142 q-6 40 14 60 M1104 112 q12 30 -6 60" stroke="${lit('#4a3040')}" stroke-width="1.4" fill="none"/></g>`);
  // 頭板：布張りのボタン留め、上は貝の形
  s.push(`<path d="M930 440 V286 Q930 262 952 260 Q964 236 992 242 Q1010 220 1038 230 Q1062 216 1086 230 Q1114 220 1132 242 Q1160 236 1172 260 Q1196 262 1196 286 V440Z" fill="${hD}"/><path d="M938 440 V290 Q938 270 958 268 Q970 246 996 251 Q1014 230 1040 239 Q1062 226 1084 239 Q1110 230 1128 251 Q1154 246 1166 268 Q1188 270 1188 290 V440Z" fill="${hb}"/>`);
  for(let j = 0; j < 4; j++) for(let i = 0; i < 6; i++){ const x = 962 + i * 40 + (j % 2) * 20, y = 288 + j * 32; if(x > 1176) continue; s.push(`<path d="M${x} ${y} l20 16 M${x} ${y} l-20 16" stroke="${hD}" stroke-width="1.8" opacity=".7"/><path d="M${x + 3} ${y - 5} q12 -6 24 2" stroke="${hL}" stroke-width="2.6" fill="none" opacity=".5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="2.8" fill="${hL}"/>`); }
  // ベッド：台、厚いマットレス、しわの寄った敷布、丸まった掛け布、へこんだ枕
  s.push(`<ellipse cx="1050" cy="566" rx="160" ry="9" fill="#000" opacity=".22"/><path d="M906 470 H1210 V548 H906Z" fill="${hD}"/><path d="M906 470 H1210 V478 H906Z" fill="${hb}"/><rect x="914" y="546" width="14" height="18" rx="3" fill="${lit('#3a2030')}"/><path d="M900 424 Q900 412 914 412 H1210 V484 H908 Q900 484 900 474Z" fill="${sD}"/><path d="M904 420 Q906 410 920 410 H1210 V452 Q1120 466 1040 455 Q960 466 904 450Z" fill="${sh}"/><path d="M904 462 Q960 470 1040 462 T1210 464" stroke="${lit('#b898aa')}" stroke-width="1.6" fill="none"/>`);
  [[968, 398, -5, '#f7ecf1'], [1058, 396, 4, '#efd2df']].forEach(([x, y, a, c]) => s.push(`<g transform="rotate(${a} ${x} ${y})"><path d="M${x - 46} ${y - 14} Q${x - 50} ${y - 25} ${x - 36} ${y - 25} Q${x} ${y - 16} ${x + 36} ${y - 26} Q${x + 50} ${y - 25} ${x + 46} ${y - 12} Q${x + 42} ${y} ${x + 47} ${y + 12} Q${x + 46} ${y + 20} ${x + 34} ${y + 19} Q${x} ${y + 14} ${x - 36} ${y + 20} Q${x - 48} ${y + 19} ${x - 46} ${y + 9} Q${x - 42} ${y} ${x - 46} ${y - 14}Z" fill="${lit(c)}"/><path d="M${x - 18} ${y - 8} Q${x} ${y + 4} ${x + 20} ${y - 9} M${x - 34} ${y + 10} q10 -7 16 -6 M${x + 34} ${y + 10} q-8 -7 -14 -6" stroke="${sD}" stroke-width="2" fill="none" stroke-linecap="round"/></g>`));
  s.push(`<path d="M1010 446 C1020 418 1052 408 1082 420 C1104 402 1146 404 1166 420 C1190 410 1210 418 1214 424 V540 C1180 556 1160 530 1132 544 C1104 556 1090 520 1064 526 C1034 530 1000 476 1010 446Z" fill="${lit('#d8709c')}"/><path d="M1022 450 C1046 428 1070 436 1086 452 M1082 420 C1096 440 1092 470 1078 498 M1166 420 C1146 440 1140 480 1150 520 M1110 436 C1124 460 1118 500 1106 526 M1190 430 C1180 460 1186 500 1178 534" stroke="${lit('#a0466e')}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".8"/><path d="M1034 436 q18 -14 36 -10 M1100 420 q24 -10 48 -4" stroke="${lit('#f2a4c4')}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>`);
  return s.join('');
}
// 窓の左の壁：非常口の図…は読めなくなったので、空の額と、部屋番号の札、しみ
function tdMaiWallV2(lit){
  return `<rect x="8" y="120" width="54" height="68" fill="${lit('#8a5a48')}" transform="rotate(-7 35 120)"/><rect x="15" y="128" width="40" height="52" fill="${lit('#cdb4bc')}" transform="rotate(-7 35 120)"/><path d="M18 172 l14 -20 l9 10 l7 -8 l9 13" stroke="${lit('#a88a98')}" stroke-width="2" fill="none" transform="rotate(-7 35 120)"/><circle cx="35" cy="112" r="2.6" fill="${lit('#5a4040')}"/><path d="M14 216 q12 30 4 90 M36 210 q-5 40 5 70 M54 230 q3 34 -4 56" stroke="${lit('#a07a8c')}" stroke-width="7" fill="none" opacity=".3" stroke-linecap="round"/>`;
}
// 机の上と床：配られる培養肉の盆、空の盆の山、飲みもの、脱いだままの服
function tdMaiDeskV2(lit){
  const s = [];
  const tray = (x, y, w) => `<path d="M${x} ${y} L${x + 6} ${y - 7} H${x + w - 6} L${x + w} ${y}Z" fill="${lit('#c4c0c8')}"/><path d="M${x} ${y} h${w} l-3 3 h-${w - 6}Z" fill="${lit('#8a8690')}"/>`;
  s.push(`<ellipse cx="568" cy="454" rx="52" ry="4" fill="#000" opacity=".2"/>` + tray(520, 450, 96) + `<path d="M530 445 q2 -13 18 -14 q17 -1 20 11 q-2 5 -19 5 q-17 0 -19 -2Z" fill="${lit('#b8484e')}"/><path d="M534 440 q8 -7 20 -6 M540 444 q10 -5 24 -3" stroke="${lit('#e89a9a')}" stroke-width="2" fill="none"/><rect x="576" y="432" width="26" height="12" rx="3" fill="${lit('#e8d8e0')}"/><path d="M578 434 q11 -6 22 0" fill="${lit('#f0b0cc')}"/>`);
  [0, 1, 2, 3].forEach(i => s.push(tray(640 + (i % 2) * 5, 451 - i * 7, 70)));
  s.push(`<path d="M664 422 L668 394 H688 L692 422Z" fill="${lit('#f0a0c8')}" opacity=".8"/><path d="M668 394 h20" stroke="${lit('#fff0f8')}" stroke-width="2.4"/><path d="M682 394 L692 374" stroke="${lit('#f8e8f0')}" stroke-width="2.6"/>`);
  return s.join('');
}
function tdMaiFloorV2(lit){
  const s = [], r = tdRand('mai-f');
  // 脱ぎすてた上着：袖と襟が見える
  s.push(`<ellipse cx="190" cy="608" rx="84" ry="7" fill="#000" opacity=".18"/><path d="M112 606 C116 588 142 580 160 584 L176 574 L196 582 C222 576 250 588 262 602 C246 612 226 604 214 610 C188 616 150 612 112 606Z" fill="${lit('#6a5a9a')}"/><path d="M160 584 L172 598 L184 586 L196 582 M172 598 L178 611 M214 588 C224 594 230 600 236 606 M134 590 C142 596 144 602 142 609" stroke="${lit('#46386e')}" stroke-width="2" fill="none"/>`);
  // 転がった瓶と缶、紙くず、食べおえた盆
  [[330, 596, 12, '#8ab8a8'], [742, 604, -20, '#c890b0'], [470, 610, 74, '#a8a0d0']].forEach(([x, y, a, c]) => s.push(`<g transform="rotate(${a} ${x} ${y})"><path d="M${x - 24} ${y - 7} H${x + 8} Q${x + 14} ${y - 7} ${x + 16} ${y - 3} H${x + 28} V${y + 3} H${x + 16} Q${x + 14} ${y + 7} ${x + 8} ${y + 7} H${x - 24}Z" fill="${lit(c)}" opacity=".85"/><rect x="${x - 16}" y="${y - 7}" width="17" height="14" fill="${lit('#f4ecf0')}" opacity=".8"/><path d="M${x - 22} ${y - 4} H${x + 8}" stroke="#fff" stroke-width="1.6" opacity=".5"/></g>`));
  s.push(`<path d="M560 604 L572 594 H640 L654 604Z" fill="${lit('#c4c0c8')}"/><path d="M560 604 h94 l-4 4 h-86Z" fill="${lit('#8a8690')}"/><path d="M582 600 q12 -7 26 -1 q-10 6 -26 1Z" fill="${lit('#a8444c')}"/>`);
  for(let i = 0; i < 7; i++){ const x = 280 + r() * 560, y = 586 + r() * 26, q = 6 + r() * 5; s.push(`<path d="M${(x - q).toFixed(1)} ${y.toFixed(1)} l${(q * .5).toFixed(1)} ${(-q * .9).toFixed(1)} l${(q * .8).toFixed(1)} ${(q * .2).toFixed(1)} l${(q * .6).toFixed(1)} ${(q * .5).toFixed(1)} l${(-q * .7).toFixed(1)} ${(q * .5).toFixed(1)}Z" fill="${lit('#f2e6ec')}"/><path d="M${(x - q * .5).toFixed(1)} ${(y - q * .5).toFixed(1)} l${(q * .6).toFixed(1)} ${(q * .4).toFixed(1)}" stroke="${lit('#c0a4b4')}" stroke-width="1"/>`); }
  return s.join('');
}
// マイモックの灯り：笠が傾いた、陶器の台の卓上灯
function tdMaiLampV2(on, lit){
  return `<ellipse cx="440" cy="453" rx="24" ry="4" fill="#000" opacity=".2"/><path d="M424 451 Q422 440 432 432 Q420 418 436 408 V398 H444 V408 Q460 418 448 432 Q458 440 456 451Z" fill="${lit('#e4a8c2')}"/><path d="M430 446 Q428 440 435 434 M431 424 Q428 416 437 411" stroke="#fff" stroke-width="2.2" fill="none" opacity=".5" stroke-linecap="round"/><g transform="rotate(9 440 398)"><path d="M408 402 L420 362 H460 L472 402Z" fill="${on ? '#ffc0dc' : lit('#ecc4d4')}"/><path d="M408 402 L420 362 M472 402 L460 362 M424 402 L430 362 M440 402 V362 M456 402 L450 362" stroke="${on ? '#f08ab8' : lit('#c890ac')}" stroke-width="1.2"/><path d="M406 403 q8 5 16 0 t16 0 t16 0 t18 0" stroke="${lit('#f6dce6')}" stroke-width="3.4" fill="none"/>${on ? '<ellipse cx="440" cy="403" rx="28" ry="4" fill="#fff2f8" class="rm-lamp-warm"/>' : ''}</g>`;
}

// オルガロンのアトリエ。実物にならう：
//   アップライトピアノ（上ぶた・譜面台・鍵盤ぶた・鍵盤の下の口棒・ひざ板・三つのペダル・土台の前脚）、
//   チェロ（渦巻き・指板・くびれ・f字孔・駒・緒止め・エンドピン）
function tdOrgAtelierV2(lit, L){
  const s = [], pn = lit('#3a2420'), pL = lit('#5c3a32'), pD = lit('#20120f'), br = lit('#d2a848'), iv = lit('#faf4e6');
  s.push(`<defs><linearGradient id="or-ce" x2="1"><stop offset="0" stop-color="${lit('#7a3818')}"/><stop offset=".35" stop-color="${lit('#d07a3a')}"/><stop offset=".7" stop-color="${lit('#b05a26')}"/><stop offset="1" stop-color="${lit('#6a2c12')}"/></linearGradient><linearGradient id="or-br" x2="0" y2="1"><stop offset="0" stop-color="${lit('#fbe6a4')}"/><stop offset=".5" stop-color="${lit('#d6a640')}"/><stop offset="1" stop-color="${lit('#8a6420')}"/></linearGradient></defs>`);
  // 壁の絵：海辺の光、線だけの人の群れ、まだ途中の一枚
  const frame = (x, y, w, h, c, a, k) => s.push(`<g transform="rotate(${k || 0} ${x + w / 2} ${y})"><rect x="${x + 4}" y="${y + 5}" width="${w}" height="${h}" fill="#000" opacity=".18"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${lit(c)}"/><path d="M${x} ${y} h${w} l-6 6 h-${w - 12}Z" fill="#fff" opacity=".25"/><clipPath id="or-f${x}"><rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${h - 12}"/></clipPath><g clip-path="url(#or-f${x})">${a}</g></g>`);
  { const x = 936, y = 48, w = 112, h = 86; let a = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${lit('#f4b88a')}"/>`; [['#f7d49a', 20], ['#f0a07a', 30], ['#c87a94', 38], ['#7a78b0', 46], ['#4a7ab0', 54], ['#2f5f94', 64], ['#3a86a0', 74]].forEach(([c, q], i) => { a += `<path d="M${x} ${y + q} q14 ${i % 2 ? -4 : 4} 28 0 t28 0 t28 0 t28 0 v30 h-112Z" fill="${lit(c)}"/>`; }); a += `<circle cx="${x + 70}" cy="${y + 34}" r="9" fill="${lit('#fff0c0')}"/>`; for(let i = 0; i < 7; i++) a += `<path d="M${x + 70 - 9 + i} ${y + 56 + i * 3.4} h${16 - i}" stroke="${lit('#ffe6a8')}" stroke-width="1.8"/>`; frame(x, y, w, h, '#b88a4a', a, -1); }
  { const x = 1064, y = 60, w = 56, h = 76; let a = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${lit('#f6f0e2')}"/>`; [[14, '#e3462e'], [27, '#222222'], [40, '#2e6fc0']].forEach(([q, c], i) => { a += `<path d="M${x + q} ${y + 68} C${x + q - 8} ${y + 50} ${x + q + 9} ${y + 46} ${x + q} ${y + 32} m0 -12 a5 5 0 1 0 .1 0 M${x + q - 9} ${y + 44 - i * 5} Q${x + q} ${y + 34} ${x + q + 10} ${y + 40 + i * 3}" stroke="${lit(c)}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`; }); frame(x, y, w, h, '#2a2628', a, 2); }
  { const x = 1132, y = 46, w = 52, h = 66; const a = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${lit('#fbf7ef')}"/><path d="M${x} ${y} H${x + 34} C${x + 26} ${y + 20} ${x + 38} ${y + 34} ${x + 18} ${y + 46} L${x} ${y + 54}Z" fill="${lit('#3a9a7a')}"/><path d="M${x} ${y + 22} C${x + 14} ${y + 14} ${x + 22} ${y + 30} ${x + 30} ${y + 20}" stroke="${lit('#e3b83a')}" stroke-width="5" fill="none"/><path d="M${x + 34} ${y + 8} L${x + 46} ${y + 58} M${x + 20} ${y + 48} L${x + 46} ${y + 30}" stroke="${lit('#b8b0a0')}" stroke-width=".9" stroke-dasharray="3 2"/>`; frame(x, y, w, h, '#d8cdb8', a); }
  // トランペット：朝顔、二本の管、三つのピストン、曲げ管
  s.push(`<g transform="translate(962 196) rotate(-7)"><circle cx="24" cy="-15" r="2.6" fill="${lit('#6a5a4a')}"/><circle cx="108" cy="-13" r="2.6" fill="${lit('#6a5a4a')}"/><path d="M-6 0 H98 C124 0 140 -8 150 -21 Q157 1 150 23 C140 10 124 6 98 5 H-6Z" fill="url(#or-br)"/><ellipse cx="151" cy="1" rx="4.5" ry="22.5" fill="${lit('#8a6420')}"/><ellipse cx="151.5" cy="1" rx="2.6" ry="20" fill="${lit('#f6dc90')}"/><path d="M-14 -4 L-6 0 V5 L-14 9Z" fill="url(#or-br)"/><path d="M88 5 C108 5 108 24 90 24 H34 C16 24 16 5 34 5" stroke="${lit('#d6a640')}" stroke-width="5" fill="none"/><path d="M88 3.5 C106 4 105 22 90 22.5 H34" stroke="#fff3c8" stroke-width="1.2" fill="none"/>${[44, 57, 70].map(x => `<rect x="${x}" y="-9" width="10" height="38" rx="2.5" fill="url(#or-br)"/><rect x="${x + 3.5}" y="-17" width="3" height="9" fill="${lit('#c8ccd0')}"/><ellipse cx="${x + 5}" cy="-17.5" rx="5" ry="2" fill="${lit('#f4ecd8')}"/>`).join('')}</g>`);
  // ピアノ
  const X = 966, W = 214;
  s.push(`<ellipse cx="${X + W / 2}" cy="526" rx="128" ry="7" fill="#000" opacity=".25"/><rect x="${X + 4}" y="282" width="${W - 8}" height="238" fill="${pn}"/><rect x="${X - 4}" y="274" width="${W + 8}" height="9" rx="2" fill="${pL}"/><rect x="${X - 4}" y="281" width="${W + 8}" height="3" fill="${pD}"/>`);
  // 上の前板：木目の鏡板と、開いた譜面台・楽譜
  s.push(`<rect x="${X + 14}" y="292" width="${W - 28}" height="92" fill="${pL}"/><rect x="${X + 14}" y="292" width="${W - 28}" height="92" fill="none" stroke="${pD}" stroke-width="2"/><path d="M${X + 24} 310 q40 -10 84 0 t84 -2 M${X + 24} 330 q46 -12 90 0 t76 0 M${X + 24} 352 q40 8 88 0 t78 2" stroke="${pD}" stroke-width="1.2" fill="none" opacity=".35"/>`);
  s.push(`<path d="M${X + 46} 384 H${X + 168} V379 H${X + 46}Z" fill="${br}"/><path d="M${X + 56} 379 L${X + 60} 322 Q${X + 84} 316 ${X + 107} 323 Q${X + 130} 316 ${X + 154} 322 L${X + 158} 379 Q${X + 132} 374 ${X + 107} 380 Q${X + 82} 374 ${X + 56} 379Z" fill="${iv}"/><path d="M${X + 107} 323 V380" stroke="${lit('#b8ae98')}" stroke-width="1.4"/>`);
  for(let j = 0; j < 4; j++) for(let i = 0; i < 2; i++){ const x = X + 63 + i * 50, y = 330 + j * 12; s.push(`<path d="M${x} ${y} h38 M${x} ${y + 2} h38 M${x} ${y + 4} h38 M${x} ${y + 6} h38" stroke="${lit('#8a8478')}" stroke-width=".5"/>${[4, 12, 19, 27, 34].map((q, k) => `<ellipse cx="${x + q}" cy="${y + 1 + (k * 3 + j) % 6}" rx="1.6" ry="1.2" fill="#1e1a18"/><path d="M${x + q + 1.5} ${y + 1 + (k * 3 + j) % 6} v-5.5" stroke="#1e1a18" stroke-width=".7"/>`).join('')}`); }
  // 鍵盤ぶた、鍵盤（白52・黒は2と3のまとまり）、口棒、腕木
  s.push(`<rect x="${X}" y="388" width="${W}" height="14" fill="${pD}"/><rect x="${X + 2}" y="389" width="${W - 4}" height="3" fill="#fff" opacity=".12"/><rect x="${X + 12}" y="400" width="${W - 24}" height="4" fill="${lit('#9a2a34')}"/><path d="M${X + 12} 404 H${X + W - 12} L${X + W - 8} 424 H${X + 8}Z" fill="${iv}"/>`);
  let wk = '', bk = ''; const nW = 36; for(let k = 1; k < nW; k++){ const a = X + 12 + (W - 24) * k / nW, b = X + 8 + (W - 16) * k / nW; wk += `M${a.toFixed(1)} 404 L${b.toFixed(1)} 424 `; if([0, 1, 3, 4, 5].includes((k + 6) % 7)) bk += `M${(a - 1.7).toFixed(1)} 404 h3.4 l.5 11 h-4.200Z `; }
  s.push(`<path d="${wk}" stroke="${lit('#a8a090')}" stroke-width=".7"/><path d="${bk}" fill="#161212"/><path d="M${X + 8} 424 H${X + W - 8} V427 H${X + 8}Z" fill="${lit('#c8bfa8')}"/><rect x="${X - 6}" y="427" width="${W + 12}" height="10" rx="2" fill="${pL}"/><path d="M${X - 6} 390 h16 v37 h-16Z M${X + W - 10} 390 h16 v37 h-16Z" fill="${pn}"/><path d="M${X - 6} 390 h16 v3 h-16Z M${X + W - 10} 390 h16 v3 h-16Z" fill="${pL}"/>`);
  // 前脚と土台、ひざ板、ペダル
  [X - 2, X + W - 12].forEach(x => s.push(`<path d="M${x} 437 h14 l-3 14 v44 l3 14 h-14 l3 -14 v-44Z" fill="${pL}"/><rect x="${x - 4}" y="509" width="22" height="13" rx="2" fill="${pD}"/>`));
  s.push(`<rect x="${X + 22}" y="446" width="${W - 44}" height="58" fill="${pL}" opacity=".7"/><rect x="${X + 22}" y="446" width="${W - 44}" height="58" fill="none" stroke="${pD}" stroke-width="2"/><rect x="${X + 4}" y="508" width="${W - 8}" height="13" fill="${pD}"/>`);
  [-15, 0, 15].forEach(q => s.push(`<path d="M${X + W / 2 + q - 3} 508 h6 l1.5 14 q-4.5 5 -9 0Z" fill="${br}"/>`));
  // ピアノの上：花瓶の花、メトロノーム
  s.push(`<path d="M1006 274 C996 264 998 250 1006 246 V240 H1022 V246 C1030 250 1032 264 1022 274Z" fill="${lit('#2e6fc0')}"/><path d="M1001 258 q13 6 26 0" stroke="${lit('#f4e8c8')}" stroke-width="2" fill="none"/>${[[-14, -26, '#e3462e'], [2, -38, '#f0b23a'], [15, -24, '#e87aa8'], [-4, -20, '#ffffff']].map(([a, b, c]) => `<path d="M1014 242 Q${1014 + a * .4} ${242 + b * .5} ${1014 + a} ${242 + b}" stroke="${lit('#4f8a4a')}" stroke-width="1.8" fill="none"/>${[0, 72, 144, 216, 288].map(t => `<ellipse cx="${1014 + a}" cy="${242 + b - 4.5}" rx="3" ry="4.5" fill="${lit(c)}" transform="rotate(${t} ${1014 + a} ${242 + b})"/>`).join('')}<circle cx="${1014 + a}" cy="${242 + b}" r="2.4" fill="${lit('#8a5a2a')}"/>`).join('')}`);
  s.push(`<path d="M1122 274 L1132 232 Q1138 226 1144 232 L1154 274Z" fill="${lit('#8a4a26')}"/><path d="M1129 268 L1135 238 H1141 L1147 268Z" fill="${lit('#f0e4c8')}"/><g class="rm-pendulum" style="transform-origin:1138px 268px"><path d="M1138 268 V230" stroke="${lit('#7a7a80')}" stroke-width="1.6"/><path d="M1134.5 246 h7 l-1.5 7 h-4Z" fill="${br}"/></g><rect x="1119" y="268" width="38" height="7" rx="1.5" fill="${lit('#6a3418')}"/>`);
  // チェロ：ピアノに立てかける
  s.push(`<g transform="translate(-24 0) rotate(-5 930 530)"><ellipse cx="930" cy="548" rx="34" ry="4" fill="#000" opacity=".2"/><path d="M930 526 V548" stroke="${lit('#b8bcc2')}" stroke-width="2.6"/>
    <path d="M930 388 C950 386 962 396 962 410 C962 424 952 428 952 440 C952 452 966 456 970 480 C974 510 956 530 930 530 C904 530 886 510 890 480 C894 456 908 452 908 440 C908 428 898 424 898 410 C898 396 910 386 930 388Z" fill="${lit('#5a2410')}"/>
    <path d="M930 391 C948 389 958 398 958 410 C958 422 948 427 948 440 C948 454 962 459 966 481 C969 508 953 526 930 526 C907 526 891 508 894 481 C898 459 912 454 912 440 C912 427 902 422 902 410 C902 398 912 389 930 391Z" fill="url(#or-ce)"/>
    <path d="M917 446 q-6 3 -4 11 t-4 13 M943 446 q6 3 4 11 t4 13" stroke="#2a100a" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M918 474 q12 -7 24 0 l-2 4 h-20Z" fill="${lit('#e0b880')}"/><path d="M924 496 h12 l3 24 h-18Z" fill="#241410"/><path d="M925 282 h10 l3 142 h-16Z" fill="#241410"/><path d="M924 268 h12 l-1 16 h-10Z" fill="${lit('#a85a2a')}"/>
    <path d="M930 268 C922 262 920 248 928 244 C936 241 940 250 934 253 C930 255 928 250 931 248" stroke="${lit('#a85a2a')}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M914 262 h10 M914 272 h10 M936 266 h10 M936 276 h10" stroke="#241410" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M927 282 L922 474 L926 498 M929 282 L927 473 L929 498 M931 282 L933 473 L931 498 M933 282 L938 474 L934 498" stroke="${lit('#e8e4da')}" stroke-width=".7" fill="none"/><path d="M906 404 q4 -8 12 -9 M900 486 q-2 14 6 24" stroke="#fff" stroke-width="2.4" fill="none" opacity=".35" stroke-linecap="round"/></g>`);
  return s.join('');
}
// オルガロンの画架。描きかけの運河の絵（下がき→下塗り→色、の途中）。前脚二本と後ろ脚、受け木
function tdOrgEaselV2(lit){
  const s = [], w = lit('#a07a4c'), wD = lit('#6e5030');
  s.push(`<ellipse cx="92" cy="613" rx="86" ry="5" fill="#000" opacity=".18"/><path d="M88 326 L108 604" stroke="${wD}" stroke-width="6"/><path d="M80 316 L30 612 M96 316 L150 612" stroke="${w}" stroke-width="8" stroke-linecap="round"/><path d="M78 320 L30 604" stroke="#fff" stroke-width="1.6" opacity=".25"/><rect x="83" y="300" width="10" height="36" fill="${w}"/><path d="M52 574 H130" stroke="${wD}" stroke-width="5"/>`);
  s.push(`<rect x="14" y="344" width="150" height="180" fill="#000" opacity=".15" transform="translate(4 4)"/><rect x="12" y="342" width="152" height="180" fill="${lit('#fcf8f0')}"/><path d="M164 342 l5 3 v178 l-5 -1Z" fill="${lit('#d4c8b0')}"/>`);
  // 絵：左上は色まで、右下は線だけ
  s.push(`<clipPath id="or-cv"><rect x="12" y="342" width="152" height="180"/></clipPath><g clip-path="url(#or-cv)"><path d="M12 342 H164 V384 C130 376 118 398 92 396 C60 394 40 410 12 408Z" fill="${lit('#8ec4e4')}"/><path d="M12 374 q30 -12 56 0 t60 -8" stroke="${lit('#f4fafc')}" stroke-width="9" fill="none" opacity=".8" stroke-linecap="round"/><path d="M12 398 L44 384 L64 392 V466 L12 490Z" fill="${lit('#e08a62')}"/><path d="M64 392 L84 398 V456 L64 466Z" fill="${lit('#f0c46a')}"/><path d="M12 412 L64 402 M12 440 L64 430" stroke="${lit('#a85a3a')}" stroke-width="2.4"/><path d="M20 422 v12 M32 419 v12 M46 416 v12 M22 450 v14 M36 446 v14 M50 441 v14" stroke="${lit('#4a3a5a')}" stroke-width="5"/><path d="M12 490 L84 456 L104 458 C96 480 70 500 60 522 H12Z" fill="${lit('#4a9ab0')}"/><path d="M24 496 q14 -6 28 -4 M40 510 q12 -5 22 -5" stroke="${lit('#dff0f2')}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`);
  s.push(`<path d="M104 458 L164 500 M98 398 L164 366 M98 398 V456 M118 390 V466 M140 380 V482 M98 420 L164 402 M98 438 L164 446 M106 404 v10 q4 -5 8 0 v-10 M126 398 v12 q5 -6 9 0 v-12 M76 470 q20 6 44 34 M60 522 q20 -34 44 -50" stroke="${lit('#8a8478')}" stroke-width="1.2" fill="none"/><path d="M84 380 V352 M80 384 h9 l-1 -20 l-3.5 -7 l-3.5 7Z" stroke="${lit('#6a6472')}" stroke-width="1.2" fill="none"/></g>`);
  s.push(`<rect x="6" y="521" width="164" height="9" rx="2" fill="${w}"/><rect x="6" y="527" width="164" height="4" fill="${wD}"/><path d="M118 520 L150 514" stroke="${lit('#c8a070')}" stroke-width="2.6"/><path d="M150 514 l9 -2.5 l-2 4Z" fill="${lit('#e3462e')}"/>`);
  // 床の道具：絵の具箱、しぼった管、木のパレット
  s.push(`<path d="M196 604 C190 588 214 576 240 578 C268 580 280 594 268 604 C258 612 246 602 236 606 C222 614 202 614 196 604Z" fill="${lit('#b88a58')}"/><ellipse cx="248" cy="598" rx="6" ry="3" fill="${lit('#5a4030')}"/>${[['#f4f0e6', 208, 598], ['#f0c23a', 214, 589], ['#e3462e', 226, 584], ['#b03a7a', 240, 583], ['#2e6fc0', 254, 586], ['#3a9a6a', 262, 593]].map(([c, x, y]) => `<path d="M${x - 5} ${y} q1 -4 5 -4 q6 -1 6 3 q-1 4 -6 3 q-5 1 -5 -2Z" fill="${lit(c)}"/>`).join('')}`);
  return s.join('');
}
// 机：バイオリンと弓、筆立て、絵の具の管
function tdOrgDeskV2(lit){
  const s = [];
  s.push(`<ellipse cx="592" cy="454" rx="70" ry="4" fill="#000" opacity=".2"/><g transform="translate(560 442) rotate(-84) scale(.74)"><path d="M0 -44 C13 -45 21 -38 21 -28 C21 -19 14 -16 14 -8 C14 0 24 3 26 18 C28 36 17 46 0 46 C-17 46 -28 36 -26 18 C-24 3 -14 0 -14 -8 C-14 -16 -21 -19 -21 -28 C-21 -38 -13 -45 0 -44Z" fill="${lit('#6a2c12')}"/><path d="M0 -41 C11 -42 18 -36 18 -28 C18 -20 11 -17 11 -8 C11 2 21 5 23 19 C24 34 15 43 0 43 C-15 43 -24 34 -23 19 C-21 5 -11 2 -11 -8 C-11 -17 -18 -20 -18 -28 C-18 -36 -11 -42 0 -41Z" fill="${lit('#c8702e')}"/><path d="M-9 -4 q-4 3 -3 9 t-3 9 M9 -4 q4 3 3 9 t3 9" stroke="#2a100a" stroke-width="1.8" fill="none"/><path d="M-3.5 -100 h7 l2 86 h-11Z M-4 22 h8 l2 19 h-12Z" fill="#241410"/><path d="M-8 10 q8 -5 16 0 v3 h-16Z" fill="${lit('#e8c690')}"/><path d="M0 -100 C-6 -104 -7 -115 0 -117 C6 -118 8 -110 3 -109" stroke="${lit('#a85a2a')}" stroke-width="4.5" fill="none"/><path d="M-10 -106 h7 M3 -101 h8" stroke="#241410" stroke-width="3" stroke-linecap="round"/><path d="M-1.5 -98 L-2 24 M1.5 -98 L2 24" stroke="${lit('#ece6d8')}" stroke-width=".8"/></g>`);
  s.push(`<path d="M520 456 L672 446" stroke="${lit('#7a3a1e')}" stroke-width="2.6" stroke-linecap="round"/><path d="M522 459 L668 449" stroke="${lit('#f4efe2')}" stroke-width="1.4"/><rect x="518" y="454" width="11" height="6" rx="1.5" fill="#241410" transform="rotate(-4 523 457)"/>`);
  // 筆立て（釉のかかった陶器）
  [['#d8b070', '#e3462e', -14, 50, 'r'], ['#5a3a24', '#2e6fc0', -6, 60, 'f'], ['#c89a5a', '#f0c23a', 3, 54, 'r'], ['#a83a2e', '#f4f0e6', 10, 46, 'f'], ['#2a2a2e', '#3a9a6a', 17, 56, 'r']].forEach(([h, c, a, l, k]) => s.push(`<g transform="rotate(${a} 694 440)"><path d="M694 440 V${440 - l}" stroke="${lit(h)}" stroke-width="3"/><rect x="692" y="${436 - l}" width="4" height="8" fill="${lit('#c4c8cc')}"/>${k === 'r' ? `<path d="M692 ${436 - l} q-1.5 -9 2 -14 q3.5 5 2 14Z" fill="${lit(c)}"/>` : `<rect x="691" y="${424 - l}" width="6" height="12" rx="1" fill="${lit(c)}"/>`}</g>`));
  s.push(`<path d="M678 420 H710 L707 453 H681Z" fill="${lit('#e8dcc4')}"/><path d="M678 420 H710 L709 430 q-5 7 -9 0 q-5 9 -10 0 q-6 6 -11 0Z" fill="${lit('#3a7a94')}"/><path d="M683 424 L685 449" stroke="#fff" stroke-width="2" opacity=".5"/>`);
  s.push(`<path d="M722 453 l3 -8 h22 l3 3 v2 l-3 3Z" fill="${lit('#d8dce0')}"/><rect x="729" y="445" width="11" height="8" fill="${lit('#b03a7a')}"/><path d="M750 449 h5 v3 h-5Z" fill="${lit('#3a3a3e')}"/>`);
  return s.join('');
}
// オルガロンの灯り：針金の骨に紙を張った、貝のような手作りの灯り
function tdOrgLampV2(on, lit){
  const c = on ? '#ffe6b0' : lit('#f8efe0'), e = on ? '#e8a860' : lit('#c8b490');
  return `<ellipse cx="440" cy="453" rx="26" ry="4" fill="#000" opacity=".2"/><path d="M420 452 Q424 444 440 444 Q456 444 460 452Z" fill="${lit('#3a2c2a')}"/><path d="M440 446 C438 430 446 420 440 406" stroke="${lit('#3a2c2a')}" stroke-width="3.4" fill="none"/><path d="M440 410 C408 408 404 372 424 356 C430 348 440 342 452 344 C446 350 448 354 456 356 C478 366 474 406 440 410Z" fill="${c}"/><path d="M440 410 C424 398 420 372 430 354 M440 410 C438 392 436 366 444 347 M440 410 C454 396 458 374 452 356 M412 382 Q440 392 469 380 M414 396 Q440 404 465 396" stroke="${e}" stroke-width="1.3" fill="none"/>${on ? '<ellipse cx="440" cy="384" rx="13" ry="17" fill="#fff8e4" class="rm-lamp-warm"/>' : ''}`;
}

/* ---------- 猫（第2版） ---------- */
// 実物の猫の形にならう：座った体は底の平らな卵形で、腿は皮膚に隠れて見えない。頭と体のあいだに短い首。
// 頭は体に比べて小さめ（大人の猫）。耳は根元が広く、頭の横の少し低い所から生える。腰は肩より高い。
// 顔は描かず、目だけで表す
function tdCatV2(x, y, k, o){
  const base = o.c, dk = o.d || tdMix(o.c, '#000000', .28);
  const f = o.flip ? -1 : 1, X = dx => (x + dx * k * f).toFixed(1), Y = dy => (y + dy * k).toFixed(1), P = (dx, dy) => `${X(dx)} ${Y(dy)}`;
  const eyeC = o.eye || '#c8a030', s = [];
  const eyes = (list, sleep) => list.map(([dx, dy]) => sleep
    ? `<path d="M${P(dx - 2.2, dy)} Q${P(dx, dy + 1.3)} ${P(dx + 2.2, dy)}" stroke="${tdMix(base, '#000', .55)}" stroke-width="${(.9 * k).toFixed(1)}" fill="none" stroke-linecap="round"/>`
    : `<path d="M${P(dx - 2.4, dy)} Q${P(dx, dy - 1.9)} ${P(dx + 2.4, dy)} Q${P(dx, dy + 1.9)} ${P(dx - 2.4, dy)}Z" fill="${eyeC}"/><ellipse cx="${X(dx)}" cy="${Y(dy)}" rx="${(.6 * k).toFixed(1)}" ry="${(1.6 * k).toFixed(1)}" fill="#141210"/>`).join('');
  const stripes = list => o.tabby ? list.map(([a, b, c, d]) => `<path d="M${P(a, b)} Q${P((a + c) / 2 + 1.5, (b + d) / 2)} ${P(c, d)}" stroke="${dk}" stroke-width="${(2 * k).toFixed(1)}" fill="none" stroke-linecap="round" opacity=".55"/>`).join('') : '';
  // 頭：横に少し広い丸。耳は根元を広く、頭の横寄りから
  const head = (hx, hy, r0, eyeList, sleep) => `<path d="M${P(hx - r0 * 1.02, hy - r0 * .1)} C${P(hx - r0 * 1.05, hy - r0 * .7)} ${P(hx - r0 * .95, hy - r0 * 1.1)} ${P(hx - r0 * .78, hy - r0 * 1.55)} L${P(hx - r0 * .2, hy - r0 * .92)} Q${P(hx, hy - r0 * .98)} ${P(hx + r0 * .2, hy - r0 * .92)} L${P(hx + r0 * .78, hy - r0 * 1.55)} C${P(hx + r0 * .95, hy - r0 * 1.1)} ${P(hx + r0 * 1.05, hy - r0 * .7)} ${P(hx + r0 * 1.02, hy - r0 * .1)} C${P(hx + r0 * .95, hy + r0 * .75)} ${P(hx - r0 * .95, hy + r0 * .75)} ${P(hx - r0 * 1.02, hy - r0 * .1)}Z" fill="${base}"/>` + stripes([[hx - 2.5, hy - r0 * .85, hx - 2, hy - r0 * .45], [hx + 2.5, hy - r0 * .85, hx + 2, hy - r0 * .45]]) + eyes(eyeList, sleep);
  const shadow = (rx) => `<ellipse cx="${x.toFixed(1)}" cy="${(y + .5).toFixed(1)}" rx="${(rx * k).toFixed(1)}" ry="${(2.4 * k).toFixed(1)}" fill="#000" opacity=".18"/>`;
  if(o.pose === 'sit'){
    // 横向き（右向き）に座る。首から胸、背中まで一続きの線。胸は少し前へ張り、腰がいちばん広い。前足はそろえて立てる
    s.push(shadow(19));
    const tail = o.wag ? `M${P(-14, -3)} C${P(-23, -1)} ${P(-29, -6)} ${P(-28, -14)} C${P(-27.5, -18)} ${P(-24, -18)} ${P(-24, -15)}` : `M${P(-15, -3)} C${P(-22, 0)} ${P(-12, 2.5)} ${P(0, 1)} C${P(5, .5)} ${P(8, 0)} ${P(9, -1.5)}`;
    const tl = `<g${o.wag ? ` class="rm-tail" style="transform-origin:${X(-14)}px ${Y(-3)}px"` : ''}><path d="${tail}" stroke="${tdMix(base, '#000', .16)}" stroke-width="${(5 * k).toFixed(1)}" fill="none" stroke-linecap="round"/><path d="${tail}" stroke="${base}" stroke-width="${(4 * k).toFixed(1)}" fill="none" stroke-linecap="round"/></g>`;
    if(o.wag) s.push(tl);
    s.push(`<path d="M${P(-16, 0)} C${P(-22, -9)} ${P(-19, -22)} ${P(-11, -29)} C${P(-5, -34)} ${P(-1, -37)} ${P(0, -44)} L${P(11.5, -43)} C${P(12, -37)} ${P(15, -32)} ${P(13.5, -23)} C${P(12.5, -16)} ${P(11.5, -9)} ${P(12, -3)} Q${P(15.5, -2.6)} ${P(15, 0)}Z" fill="${base}"/>`);
    // 胸のうらの影、もも、前足のすき間と指
    s.push(`<path d="M${P(1, -37)} C${P(5, -33)} ${P(10, -34)} ${P(12.2, -37.5)}" stroke="${dk}" stroke-width="${(1.6 * k).toFixed(1)}" fill="none" opacity=".35" stroke-linecap="round"/><path d="M${P(-9, -17)} C${P(0, -19)} ${P(5, -9)} ${P(2, -.5)} M${P(7.6, -16)} C${P(7, -10)} ${P(6.6, -5)} ${P(6.8, -.5)} M${P(-3, -.4)} Q${P(0, -3)} ${P(3.5, -.4)} M${P(9.8, -1.8)} v${(1.4 * k).toFixed(1)} M${P(12.4, -1.8)} v${(1.4 * k).toFixed(1)}" stroke="${dk}" stroke-width="${(1 * k).toFixed(1)}" fill="none" opacity=".5" stroke-linecap="round"/>`);
    s.push(stripes([[-11, -28, -5, -29], [-16, -21, -9, -22.5], [-18, -13, -12, -14]]));
    if(!o.wag) s.push(tl);
    s.push(head(6, -44, 7.5, [[3, -44], [9.2, -44]]));
  } else if(o.pose === 'loaf'){
    // 丸くなって眠る：頭をしっぽに埋める
    s.push(shadow(28));
    s.push(`<path d="M${P(-26, 0)} C${P(-28, -16)} ${P(-12, -23)} ${P(4, -22)} C${P(20, -21)} ${P(27, -12)} ${P(26, 0)}Z" fill="${base}"/>`);
    s.push(stripes([[-8, -22, -6, -14], [2, -22, 2, -14], [11, -20, 10, -13]]));
    s.push(head(16, -11, 7, [[13, -10], [19, -10]], true));
    s.push(`<path d="M${P(-24, -2)} C${P(-18, 3)} ${P(8, 3)} ${P(20, -1)}" stroke="${base}" stroke-width="${(5 * k).toFixed(1)}" fill="none" stroke-linecap="round"/><path d="M${P(-24, -2)} C${P(-18, 3)} ${P(8, 3)} ${P(20, -1)}" stroke="${dk}" stroke-width="${(.9 * k).toFixed(1)}" fill="none" opacity=".3"/>`);
  } else if(o.pose === 'walk'){
    // 歩く：腰が肩より少し高い。しっぽは上にゆるく曲げる
    s.push(`<path d="M${P(-18, -18)} C${P(-26, -22)} ${P(-30, -30)} ${P(-26, -40)}" stroke="${base}" stroke-width="${(3.6 * k).toFixed(1)}" fill="none" stroke-linecap="round"/>`);
    s.push(`<path d="M${P(-19, -12)} C${P(-20, -22)} ${P(-10, -24)} ${P(2, -22)} C${P(12, -21)} ${P(17, -20)} ${P(17, -11)} C${P(8, -7)} ${P(-10, -7)} ${P(-19, -12)}Z" fill="${base}"/>`);
    [[-15, 0, 1], [-10, -2, 0], [11, 0, 1], [15, -2, 0]].forEach(([dx, lift, front]) => s.push(`<path d="M${P(dx, -11)} L${P(dx + (front ? -1 : 2), lift)}" stroke="${front ? base : tdMix(base, '#000', .12)}" stroke-width="${(3.2 * k).toFixed(1)}" stroke-linecap="round"/>`));
    s.push(`<path d="M${P(13, -19)} L${P(19, -24)} L${P(22, -17)} L${P(16, -13)}Z" fill="${base}"/>`);
    s.push(stripes([[-10, -23, -9, -14], [-2, -23, -1, -14], [6, -22, 6, -14]]));
    s.push(head(23, -25, 6.5, [[22, -25], [26.5, -25]]));
  } else if(o.pose === 'peek'){
    s.push(head(0, -8, 9, [[-3.4, -8], [3.4, -8]]));
    s.push(`<ellipse cx="${X(-6)}" cy="${Y(4)}" rx="${(3.6 * k).toFixed(1)}" ry="${(2.4 * k).toFixed(1)}" fill="${base}"/><ellipse cx="${X(6)}" cy="${Y(4)}" rx="${(3.6 * k).toFixed(1)}" ry="${(2.4 * k).toFixed(1)}" fill="${base}"/>`);
  }
  return s.join('');
}

/* ---------- ユーレツェアの工房（第2版） ---------- */
// 実物にならう：時計職人の道具（色つきの頭のドライバー一式、ピンセット、ルーペ、ノギス）は壁の木の棚に。
// 部品は小さな引き出しがたくさんある棚に。ガラスの覆い（ベルジャー）の中に直し終えた機械。
// 柱時計は上に飾り屋根、ガラス戸の中に振り子と三つの錘
function tdYuWorkshopV2(lit, L, now){
  const s = [], wood = lit('#5a3e26'), woodL = lit('#7a5636'), woodD = lit('#3e2a18'), brass = lit('#b08a4a'), brassD = lit('#8a6a32'), steel = lit('#8a9096'), paper = lit('#f1e6cc');
  const tag = (x, y, name) => `<line x1="${x}" y1="${y}" x2="${x + 6}" y2="${y + 12}" stroke="${lit('#7a6a50')}" stroke-width=".8"/><rect x="${x + 2}" y="${y + 12}" width="30" height="12" rx="2" fill="${paper}" transform="rotate(8 ${x + 2} ${y + 12})"/><text x="${x + 5}" y="${y + 21}" class="rm-t rm-t-tag" fill="${lit('#5a4632')}" transform="rotate(8 ${x + 2} ${y + 12})">${name}</text>`;
  // 工具の棚（木の板に横木。ドライバーは横木の穴に挿す）
  // 壁から少し浮かせて付ける：後ろに影、濃い胡桃色の板に明るい縁
  s.push(`<rect x="938" y="80" width="232" height="140" rx="3" fill="#000" opacity=".22" filter="url(#rm-blur3)"/>`);
  s.push(`<rect x="934" y="74" width="232" height="140" rx="3" fill="${lit('#4e3424')}"/><rect x="934" y="74" width="232" height="140" rx="3" fill="none" stroke="${lit('#8a6040')}" stroke-width="5"/><rect x="934" y="74" width="232" height="3" fill="#fff" opacity=".15"/>`);
  for(let y = 86; y < 210; y += 14) s.push(`<path d="M940 ${y} L1160 ${y}" stroke="${lit('#3a2618')}" stroke-width="1" opacity=".6"/>`);
  s.push(`<rect x="944" y="112" width="104" height="8" rx="2" fill="${woodL}"/><rect x="944" y="118" width="104" height="3" fill="${woodD}"/>`);
  ['#c84a3a', '#e0a830', '#4a9a5a', '#3a6ab0', '#8a4ab0', '#2a2a2a', '#d8d8d8', '#c87a3a'].forEach((c, k) => { const x = 950 + k * 12.5; s.push(`<rect x="${x - 3}" y="94" width="6" height="12" rx="2" fill="${lit(c)}"/><rect x="${x - 3.5}" y="104" width="7" height="8" rx="1.5" fill="${steel}"/><rect x="${x - .8}" y="120" width="1.6" height="${22 + (k % 3) * 4}" fill="${steel}"/>`); });
  // ピンセットとノギス、小さな金槌、ルーペ
  [[1064, 0], [1074, 1]].forEach(([x, k]) => s.push(`<path d="M${x} 90 L${x - 3} 150 M${x} 90 L${x + 3} 150" stroke="${steel}" stroke-width="1.6" fill="none"/><circle cx="${x}" cy="88" r="2" fill="none" stroke="${steel}"/>`));
  s.push(`<rect x="1092" y="88" width="6" height="74" fill="${steel}"/><rect x="1098" y="88" width="20" height="5" fill="${steel}"/><rect x="1098" y="110" width="16" height="5" fill="${steel}"/><path d="M1094 96 l0 60" stroke="#333" stroke-width=".5" stroke-dasharray="2 2"/>`);
  s.push(`<rect x="1132" y="88" width="4" height="56" fill="${woodL}"/><rect x="1124" y="84" width="20" height="9" rx="2" fill="${steel}"/>`);
  s.push(`<path d="M1150 82 L1150 92" stroke="${wood}" stroke-width="2"/><circle cx="1150" cy="104" r="11" fill="${lit('#1e1e1e')}"/><circle cx="1150" cy="104" r="7" fill="${lit('#6a8a9a')}" opacity=".75"/><circle cx="1147" cy="101" r="2" fill="#fff" opacity=".5"/>`);
  s.push(`<rect x="944" y="160" width="100" height="44" rx="2" fill="${woodL}"/>${[0, 1, 2, 3].map(k => `<rect x="${950 + k * 24}" y="166" width="20" height="32" rx="1" fill="${lit('#c8b48a')}"/><circle cx="${960 + k * 24}" cy="190" r="1.6" fill="${brass}"/>`).join('')}`);
  s.push(tag(1100, 150, 'ヴェル'));
  // 部品棚（小さな引き出し、真鍮の札差しとつまみ）
  // 部品棚：赤みのあるマホガニー色で、腰板の茶色と分ける。壁と床に影
  s.push(`<rect x="932" y="254" width="128" height="270" fill="#000" opacity=".25" filter="url(#rm-blur3)"/><ellipse cx="990" cy="524" rx="72" ry="5" fill="#000" opacity=".28"/>`);
  s.push(`<rect x="926" y="250" width="128" height="272" fill="${lit('#3a1e14')}"/><rect x="930" y="254" width="120" height="264" fill="${lit('#6a3424')}"/><rect x="922" y="244" width="136" height="10" rx="2" fill="${lit('#8a4a32')}"/><rect x="922" y="244" width="136" height="2" fill="#fff" opacity=".2"/>`);
  for(let r2 = 0; r2 < 8; r2++) for(let c = 0; c < 3; c++){ const x = 934 + c * 39, y = 258 + r2 * 32; s.push(`<rect x="${x}" y="${y}" width="35" height="28" rx="1" fill="${lit('#8a4a34')}"/><rect x="${x}" y="${y}" width="35" height="2" fill="#fff" opacity=".1"/><rect x="${x + 8}" y="${y + 4}" width="19" height="8" fill="${brassD}"/><rect x="${x + 9.5}" y="${y + 5.5}" width="16" height="5" fill="${paper}"/><circle cx="${x + 17.5}" cy="${y + 19}" r="2.6" fill="${brass}"/><circle cx="${x + 17}" cy="${y + 18.4}" r=".8" fill="#fff" opacity=".5"/>`); }
  // ベルジャー（ガラスの覆い）の中の機械
  s.push(`<rect x="958" y="234" width="64" height="10" rx="2" fill="${woodD}"/><rect x="972" y="208" width="36" height="26" rx="2" fill="${brassD}"/>`);
  [[984, 220, 8], [998, 216, 6], [1000, 228, 4]].forEach(([x, y, rr]) => s.push(`<circle cx="${x}" cy="${y}" r="${rr}" fill="${brass}"/><circle cx="${x}" cy="${y}" r="1.4" fill="${lit('#c84a4a')}"/>`));
  s.push(`<path d="M962 234 L962 196 Q962 172 990 172 Q1018 172 1018 196 L1018 234" fill="#dfeef2" opacity=".22" stroke="#fff" stroke-opacity=".5"/><path d="M968 228 L968 198 Q968 182 980 178" stroke="#fff" stroke-width="2" fill="none" opacity=".55"/>`);
  s.push(tag(1040, 250, 'ノト'));
  // 柱時計（ロングケース）
  const nw = now || new Date(), hr = ((nw.getHours() % 12) + nw.getMinutes() / 60) / 12 * 6.283, mn = nw.getMinutes() / 60 * 6.283;
  const fx = 1115, fy = 290, fr = 24;
  s.push(`<ellipse cx="1115" cy="524" rx="54" ry="4" fill="#000" opacity=".25"/>`);
  s.push(`<rect x="1068" y="486" width="94" height="36" rx="2" fill="${woodD}"/><rect x="1064" y="516" width="102" height="8" rx="2" fill="${wood}"/>`);
  s.push(`<rect x="1080" y="330" width="70" height="158" fill="${wood}"/><rect x="1080" y="330" width="6" height="158" fill="#fff" opacity=".08"/>`);
  s.push(`<rect x="1074" y="252" width="82" height="80" fill="${woodL}"/><rect x="1070" y="326" width="90" height="8" rx="2" fill="${wood}"/>`);
  s.push(`<path d="M1068 252 L1068 244 Q1076 222 1098 226 L1115 212 L1132 226 Q1154 222 1162 244 L1162 252Z" fill="${wood}"/><circle cx="1115" cy="206" r="4" fill="${brass}"/><circle cx="1074" cy="242" r="3" fill="${brass}"/><circle cx="1156" cy="242" r="3" fill="${brass}"/>`);
  s.push(`<rect x="1086" y="262" width="58" height="58" rx="4" fill="${lit('#2a1e14')}"/><circle cx="${fx}" cy="${fy}" r="${fr}" fill="${lit('#f4ecd8')}" stroke="${brass}" stroke-width="3"/>`);
  for(let i = 0; i < 12; i++){ const a = i / 12 * 6.283; s.push(`<line x1="${(fx + Math.sin(a) * fr * .74).toFixed(1)}" y1="${(fy - Math.cos(a) * fr * .74).toFixed(1)}" x2="${(fx + Math.sin(a) * fr * .9).toFixed(1)}" y2="${(fy - Math.cos(a) * fr * .9).toFixed(1)}" stroke="#2a2418" stroke-width="${i % 3 ? .8 : 1.6}"/>`); }
  s.push(`<line x1="${fx}" y1="${fy}" x2="${(fx + Math.sin(hr) * fr * .5).toFixed(1)}" y2="${(fy - Math.cos(hr) * fr * .5).toFixed(1)}" stroke="#1a1a1a" stroke-width="2.2" stroke-linecap="round"/><line x1="${fx}" y1="${fy}" x2="${(fx + Math.sin(mn) * fr * .8).toFixed(1)}" y2="${(fy - Math.cos(mn) * fr * .8).toFixed(1)}" stroke="#1a1a1a" stroke-width="1.4" stroke-linecap="round"/><circle cx="${fx}" cy="${fy}" r="2" fill="${brass}"/>`);
  // ガラス戸の中：三つの錘と振り子
  s.push(`<rect x="1090" y="342" width="50" height="134" rx="3" fill="${lit('#1e140c')}"/>`);
  [1098, 1115, 1132].forEach((x, k) => s.push(`<line x1="${x}" y1="342" x2="${x}" y2="${372 + k * 10}" stroke="${brassD}" stroke-width="1"/><rect x="${x - 4}" y="${372 + k * 10}" width="8" height="26" rx="3" fill="${brass}"/><rect x="${x - 3}" y="${374 + k * 10}" width="2" height="22" fill="#fff" opacity=".35"/>`));
  s.push(`<g class="rm-pendulum" style="transform-origin:1115px 342px"><line x1="1115" y1="342" x2="1115" y2="452" stroke="${brass}" stroke-width="1.6"/><circle cx="1115" cy="458" r="10" fill="${brass}"/><circle cx="1112" cy="455" r="3" fill="#fff" opacity=".4"/></g>`);
  s.push(`<rect x="1090" y="342" width="50" height="134" rx="3" fill="none" stroke="${woodL}" stroke-width="3"/><path d="M1094 346 L1094 470" stroke="#fff" stroke-width="3" opacity=".1"/><circle cx="1137" cy="410" r="1.8" fill="${brass}"/>`);
  s.push(tag(1150, 300, 'オルン'));
  return s.join('');
}

/* ---------- ヲンヘードの台所（第2版） ---------- */
// 実物にならう：竹の蒸籠を重ねて湯気、甕（オンギ）とガラス瓶の漬物、にんにくの三つ編みと唐辛子の束、干し肉
function tdWonKitchenV2(lit, L){
  const s = [], wood = lit('#7a5434'), woodD = lit('#5a3a22');
  // 流し台（白いタイルの腰、木の天板）
  s.push(`<ellipse cx="1055" cy="524" rx="130" ry="6" fill="#000" opacity=".2"/>`);
  s.push(`<rect x="930" y="380" width="250" height="140" fill="${lit('#e8dcc4')}"/><rect x="926" y="370" width="258" height="12" rx="2" fill="${wood}"/><rect x="926" y="370" width="258" height="2" fill="#fff" opacity=".2"/>`);
  [[940, 396, 112, 112], [1060, 396, 112, 112]].forEach(([x, y, w, h]) => s.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${lit('#d8c4a2')}" stroke="${woodD}" stroke-width="2"/><rect x="${x + 8}" y="${y + 8}" width="${w - 16}" height="${h - 16}" rx="2" fill="none" stroke="${lit('#b89a72')}" stroke-width="1.5"/>`));
  s.push(`<rect x="1042" y="440" width="4" height="24" rx="2" fill="${lit('#9a7a50')}"/><rect x="1066" y="440" width="4" height="24" rx="2" fill="${lit('#9a7a50')}"/>`);
  // 蒸籠（竹の輪を重ね、ふたは網代）
  const bam = lit('#d2b07a'), bamD = lit('#a8844e');
  for(let k = 0; k < 3; k++){ const y = 352 - k * 18; s.push(`<rect x="990" y="${y}" width="84" height="18" rx="3" fill="${bam}"/><rect x="990" y="${y}" width="84" height="3" fill="${bamD}"/><path d="M992 ${y + 9} L1072 ${y + 9}" stroke="${bamD}" stroke-width="1" opacity=".6"/><rect x="1004" y="${y + 6}" width="4" height="8" fill="${bamD}" opacity=".5"/><rect x="1056" y="${y + 6}" width="4" height="8" fill="${bamD}" opacity=".5"/>`); }
  s.push(`<path d="M988 316 Q1032 300 1076 316 L1074 318 L990 318Z" fill="${bamD}"/><path d="M996 314 l70 0 M1004 310 l56 0" stroke="${lit('#8a6a3a')}" stroke-width="1" opacity=".6"/><rect x="984" y="368" width="96" height="4" fill="${lit('#6a6e74')}"/>`);
  [0, 1.3, 2.6].forEach((d, i) => s.push(`<g class="rm-steam-v2" style="animation-delay:-${d}s"><path d="M${1010 + i * 22} 300 q-8 -14 2 -26 q8 -12 -2 -26" stroke="#ffffff" stroke-width="5" fill="none" opacity=".4" stroke-linecap="round"/></g>`));
  // まな板と包丁、葱
  s.push(`<rect x="1094" y="362" width="72" height="8" rx="2" fill="${lit('#e2c898')}"/><path d="M1100 360 l40 0 l4 -4 l-44 0Z" fill="${lit('#c8ccd0')}"/><rect x="1144" y="354" width="18" height="5" rx="2" fill="${woodD}"/><path d="M940 368 L986 360" stroke="${lit('#6a9a3a')}" stroke-width="5" stroke-linecap="round"/><path d="M940 368 L956 366" stroke="#f2f2e8" stroke-width="5" stroke-linecap="round"/>`);
  // 棚：甕とガラスの漬物瓶
  s.push(`<rect x="930" y="262" width="250" height="9" fill="${wood}"/><rect x="930" y="271" width="250" height="3" fill="${woodD}"/>`);
  [948, 1158].forEach(x => s.push(`<path d="M${x} 274 l0 16 l14 -16Z" fill="${woodD}"/>`));
  // 甕（茶色の釉、胴がふくらみ、口が狭い）
  [[960, 44, '#6a3e22'], [1150, 38, '#7a4a2a']].forEach(([x, h, c]) => s.push(`<path d="M${x - 14} ${262 - h + 8} Q${x - 24} ${262 - h * .55} ${x - 12} 262 L${x + 12} 262 Q${x + 24} ${262 - h * .55} ${x + 14} ${262 - h + 8}Z" fill="${lit(c)}"/><path d="M${x - 16} ${262 - h + 2} Q${x} ${262 - h - 6} ${x + 16} ${262 - h + 2} L${x + 14} ${262 - h + 9} L${x - 14} ${262 - h + 9}Z" fill="${lit(tdMix(c, '#000', .25))}"/><path d="M${x - 10} ${262 - h * .7} Q${x - 14} ${262 - h * .4} ${x - 8} ${262 - 6}" stroke="#fff" stroke-width="2" fill="none" opacity=".2"/>`));
  // ガラス瓶：中に漬けた野菜が見える（胡瓜・人参・赤蕪・唐辛子）
  [[1000, 52, '#8aa83a', 'cuc'], [1042, 44, '#e08a3a', 'car'], [1082, 48, '#b2384a', 'rad'], [1120, 40, '#c8402a', 'chi']].forEach(([x, h, c, kind]) => {
    const yb = 262, yt = yb - h;
    s.push(`<rect x="${x - 15}" y="${yt}" width="30" height="${h}" rx="5" fill="${lit('#eef0e4')}" opacity=".35"/><rect x="${x - 13}" y="${yt + h * .25}" width="26" height="${h * .75 - 2}" rx="4" fill="${lit(tdMix(c, '#d8d0a0', .55))}" opacity=".7"/>`);
    for(let k = 0; k < 5; k++){ const px = x - 9 + (k * 7) % 18, py = yt + h * .35 + (k * 11) % (h * .55);
      s.push(kind === 'cuc' ? `<circle cx="${px}" cy="${py}" r="4" fill="${lit(c)}"/><circle cx="${px}" cy="${py}" r="2" fill="${lit('#d8e0a0')}"/>` : kind === 'car' ? `<rect x="${px - 2}" y="${py - 5}" width="4" height="10" rx="1.5" fill="${lit(c)}"/>` : kind === 'rad' ? `<circle cx="${px}" cy="${py}" r="4.5" fill="${lit(c)}"/>` : `<path d="M${px - 4} ${py} q4 -6 8 -2" stroke="${lit(c)}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`); }
    s.push(`<rect x="${x - 15}" y="${yt - 6}" width="30" height="8" rx="2" fill="${lit('#b8a888')}"/><rect x="${x - 11}" y="${yt + 4}" width="2.5" height="${h - 8}" fill="#fff" opacity=".45"/>`);
  });
  // 吊るした食材：にんにくの三つ編み、唐辛子の束、干し肉
  s.push(`<rect x="930" y="126" width="250" height="6" rx="3" fill="${wood}"/>`);
  let g = '';
  for(let k = 0; k < 6; k++){ const y = 142 + k * 9, x = 958 + (k % 2 ? 6 : -6); g += `<ellipse cx="${x}" cy="${y}" rx="8" ry="7" fill="${lit('#f2ead8')}"/><path d="M${x} ${y - 7} q-2 4 0 13" stroke="${lit('#d8c8a8')}" stroke-width="1" fill="none"/>`; }
  s.push(`<path d="M958 132 L958 192" stroke="${lit('#c8b48a')}" stroke-width="3"/>${g}`);
  let c = '';
  for(let k = 0; k < 9; k++){ const y = 140 + k * 6.5, sd = k % 2 ? 1 : -1; c += `<path d="M1010 ${y} q${sd * 10} 2 ${sd * 13} 10" stroke="${lit('#c8302a')}" stroke-width="4" fill="none" stroke-linecap="round"/>`; }
  s.push(`<path d="M1010 132 L1010 196" stroke="${lit('#c8b48a')}" stroke-width="1.5"/>${c}`);
  [[1060, 44], [1080, 50], [1100, 40]].forEach(([x, h]) => s.push(`<path d="M${x} 132 L${x} 140" stroke="${lit('#c8b48a')}" stroke-width="1.5"/><rect x="${x - 6}" y="140" width="12" height="${h}" rx="6" fill="${lit('#8a3a2a')}"/><path d="M${x - 3} 148 l0 ${h - 14}" stroke="${lit('#b25a40')}" stroke-width="1.5" opacity=".7"/>`));
  s.push(`<path d="M1130 132 L1130 142" stroke="${lit('#c8b48a')}" stroke-width="1.5"/><path d="M1116 142 L1144 142 L1140 176 Q1130 186 1120 176Z" fill="${lit('#e0c070')}"/><path d="M1120 152 l20 0 M1121 162 l18 0" stroke="${lit('#b89040')}" stroke-width="1" opacity=".7"/>`);
  // 「共に暖かく」の札
  s.push(`<line x1="1000" y1="70" x2="1020" y2="44" stroke="${wood}"/><line x1="1110" y1="70" x2="1090" y2="44" stroke="${wood}"/><rect x="990" y="70" width="130" height="40" rx="4" fill="${lit('#8a5a3a')}"/><rect x="996" y="76" width="118" height="28" rx="2" fill="${lit('#f3e6c8')}"/><text x="1055" y="96" text-anchor="middle" class="rm-t rm-t-sign" fill="${lit('#7a3a2a')}">共に暖かく</text>`);
  // 床：野菜の木箱と、大きな甕
  s.push(`<ellipse cx="880" cy="606" rx="50" ry="5" fill="#000" opacity=".22"/><rect x="838" y="566" width="86" height="40" fill="${lit('#b08a5a')}"/>${[572, 586, 598].map(y => `<rect x="838" y="${y}" width="86" height="2" fill="${lit('#8a6a40')}"/>`).join('')}<rect x="838" y="566" width="5" height="40" fill="${lit('#8a6a40')}"/><rect x="919" y="566" width="5" height="40" fill="${lit('#8a6a40')}"/>`);
  s.push(`<circle cx="856" cy="562" r="9" fill="${lit('#e3462e')}"/><circle cx="874" cy="564" r="8" fill="${lit('#e8a02e')}"/><ellipse cx="898" cy="562" rx="12" ry="7" fill="${lit('#7a3a8a')}"/><path d="M870 556 q-4 -12 -10 -14 M874 556 q2 -12 8 -16" stroke="${lit('#4a8a3a')}" stroke-width="2.5" fill="none"/>`);
  s.push(`<ellipse cx="802" cy="606" rx="30" ry="5" fill="#000" opacity=".22"/><path d="M786 560 Q764 580 780 606 L824 606 Q840 580 818 560Z" fill="${lit('#6a3e22')}"/><path d="M784 556 Q802 548 820 556 L818 564 L786 564Z" fill="${lit('#4e2c18')}"/><path d="M782 576 Q778 590 786 602" stroke="#fff" stroke-width="2.5" fill="none" opacity=".18"/>`);
  return s.join('');
}

/* ---------- ルハータの家（タスメニオ・第2版） ---------- */
// 送水パイプ：厚いガラスの管を金属のフランジ（ボルト留め）でつなぐ。中を水が流れ、泡がのぼる
// 漁網に包んだガラスの浮き玉、船箪笥ふうの低い棚と貝（ほら貝・ホタテ・タカラガイ）と珊瑚
function tdTasHomeV2(lit, L){
  const s = [], metal = lit('#8a969c'), metalD = lit('#5a646a'), water = tdMix('#5fc8d8', '#2a7f9a', 1 - L);
  const tube = (x, y, w, h, vert) => {
    s.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${(vert ? w : h) / 2}" fill="#dff6ff" opacity=".28"/>`);
    if(vert) s.push(`<rect x="${x + 4}" y="${y}" width="${w - 8}" height="${h}" fill="${water}" opacity=".45"/><rect x="${x + 3}" y="${y}" width="2.5" height="${h}" fill="#fff" opacity=".55"/><rect x="${x + w - 5}" y="${y}" width="1.5" height="${h}" fill="#fff" opacity=".3"/>`);
    else s.push(`<rect x="${x}" y="${y + 4}" width="${w}" height="${h - 8}" fill="${water}" opacity=".45"/><rect x="${x}" y="${y + 3}" width="${w}" height="2.5" fill="#fff" opacity=".55"/><g clip-path="url(#rm-pipeclip)"><rect class="rm-waterflow" x="${x - 200}" y="${y + 5}" width="${w + 400}" height="${h - 10}" fill="url(#rm-water)"/></g>`);
  };
  s.push(`<clipPath id="rm-pipeclip"><rect x="0" y="6" width="1170" height="30"/></clipPath>`);
  // 天井沿いの横管と、右の縦管
  tube(0, 8, 1170, 26, false);
  tube(1144, 20, 26, 504, true);
  // 曲がり（エルボ）
  s.push(`<path d="M1144 8 Q1170 8 1170 34 L1144 34Z" fill="#dff6ff" opacity=".3"/>`);
  // フランジ（つなぎ目）とボルト
  const flange = (x, y, vert) => {
    if(vert){ s.push(`<rect x="${x - 4}" y="${y}" width="34" height="10" rx="2" fill="${metal}"/><rect x="${x - 4}" y="${y + 7}" width="34" height="3" fill="${metalD}"/>`); [x, x + 13, x + 26].forEach(bx => s.push(`<circle cx="${bx}" cy="${y + 5}" r="1.6" fill="${metalD}"/>`)); }
    else { s.push(`<rect x="${x}" y="4" width="10" height="34" rx="2" fill="${metal}"/><rect x="${x + 7}" y="4" width="3" height="34" fill="${metalD}"/>`); [8, 21, 34].forEach(by => s.push(`<circle cx="${x + 5}" cy="${by}" r="1.6" fill="${metalD}"/>`)); }
  };
  [180, 470, 760, 1050].forEach(x => flange(x, 0, false));
  [170, 330, 480].forEach(y => flange(1144, y, true));
  // 壁に留める金具
  // 吊り金具：天井からの短い吊りボルトと、管を巻く帯
  [320, 620, 920].forEach(x => s.push(`<rect x="${x - 1.5}" y="0" width="3" height="8" fill="${metal}"/><rect x="${x - 4}" y="7" width="8" height="28" rx="2" fill="${metal}" opacity=".9"/><rect x="${x - 4}" y="7" width="2" height="28" fill="#fff" opacity=".3"/>`));
  // 床に入るところ
  s.push(`<rect x="1138" y="514" width="38" height="12" rx="2" fill="${metal}"/><rect x="1138" y="522" width="38" height="4" fill="${metalD}"/>`);
  // 泡
  for(let k = 0; k < 7; k++) s.push(`<circle class="rm-bubble" style="animation-delay:-${(k * .6).toFixed(1)}s" cx="${1155 + (k % 3) * 4}" cy="${500 - k * 62}" r="${(1.6 + (k % 3) * .8).toFixed(1)}" fill="#ffffff" opacity=".75"/>`);
  // 漁網に包んだガラスの浮き玉（緑・青・琥珀）
  const rope = lit('#b8a27a'), ropeD = lit('#8a7656');
  s.push(`<circle cx="948" cy="96" r="4" fill="${metalD}"/><circle cx="1118" cy="96" r="4" fill="${metalD}"/>`);
  s.push(`<path d="M948 96 Q1033 150 1118 96" stroke="${rope}" stroke-width="3" fill="none"/>`);
  let net = '';
  for(let i = 0; i <= 10; i++){ const x = 948 + i * 17; net += `M${x} ${96 + 54 * Math.sin(Math.PI * i / 10) * .55} l-10 70 M${x} ${96 + 54 * Math.sin(Math.PI * i / 10) * .55} l10 70 `; }
  s.push(`<path d="${net}" stroke="${ropeD}" stroke-width="1" fill="none" opacity=".7"/>`);
  [[985, 168, 22, '#4f9a78'], [1036, 182, 26, '#4a86b0'], [1088, 166, 20, '#c89a3a']].forEach(([x, y, rr, c]) => {
    s.push(`<circle cx="${x}" cy="${y}" r="${rr}" fill="${lit(c)}" opacity=".78"/><circle cx="${x}" cy="${y}" r="${rr}" fill="none" stroke="${lit(tdMix(c, '#000', .3))}" stroke-width="1.2" opacity=".6"/>`);
    s.push(`<ellipse cx="${x - rr * .38}" cy="${y - rr * .42}" rx="${rr * .3}" ry="${rr * .18}" fill="#fff" opacity="${(.4 + .4 * L).toFixed(2)}" transform="rotate(-35 ${x - rr * .38} ${y - rr * .42})"/>`);
    // 浮き玉を包む網目
    s.push(`<path d="M${x - rr} ${y} Q${x} ${y + rr * .5} ${x + rr} ${y} M${x - rr * .8} ${y - rr * .6} Q${x} ${y - rr * .2} ${x + rr * .8} ${y - rr * .6} M${x} ${y - rr} L${x} ${y + rr} M${x - rr * .6} ${y - rr * .8} Q${x - rr * .9} ${y} ${x - rr * .6} ${y + rr * .8} M${x + rr * .6} ${y - rr * .8} Q${x + rr * .9} ${y} ${x + rr * .6} ${y + rr * .8}" stroke="${rope}" stroke-width="1.2" fill="none"/>`);
  });
  // 低い棚（白っぽく塗った板、角がはげて木地が出る）
  const cab = lit('#dfe8e6'), cabD = lit('#b8c6c4'), wd = lit('#9a7e5c');
  s.push(`<ellipse cx="1035" cy="524" rx="104" ry="6" fill="#000" opacity=".2"/>`);
  s.push(`<rect x="940" y="404" width="190" height="116" fill="${cab}"/><rect x="934" y="396" width="202" height="12" rx="2" fill="${lit('#e8efed')}"/><rect x="934" y="404" width="202" height="4" fill="${cabD}"/>`);
  [[948, 418, 84, 42], [1038, 418, 84, 42], [948, 468, 174, 42]].forEach(([x, y, w, h]) => s.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${cabD}" stroke-width="2"/><rect x="${x + w / 2 - 10}" y="${y + h / 2 - 2}" width="20" height="4" rx="2" fill="${lit('#8a7a5a')}"/>`));
  s.push(`<path d="M934 400 l14 0 M1120 397 l14 0 M940 512 l0 8 M1130 470 l0 12" stroke="${wd}" stroke-width="2.5" opacity=".6"/>`);
  s.push(`<rect x="944" y="520" width="10" height="6" fill="${wd}"/><rect x="1116" y="520" width="10" height="6" fill="${wd}"/>`);
  // 貝と珊瑚
  // ほら貝（巻き貝）：螺塔がとがり、口が広い
  s.push(`<path d="M952 396 Q950 378 972 370 Q992 364 1006 378 L1022 372 L1012 386 Q1008 396 996 396Z" fill="${lit('#e8d2b6')}"/><path d="M1006 378 L1022 372 L1012 386" fill="${lit('#d8b896')}"/><path d="M958 392 Q972 380 994 384" stroke="${lit('#b8946e')}" stroke-width="1.4" fill="none"/><path d="M964 380 Q976 372 990 376 M972 372 Q982 368 992 372" stroke="${lit('#c4a07a')}" stroke-width="1" fill="none"/><path d="M996 396 Q990 386 998 380 Q1004 388 1004 396Z" fill="${lit('#f0b8a0')}"/>`);
  // ホタテ（扇形に放射状の筋）
  let rib = ''; for(let k = -4; k <= 4; k++) rib += `M1052 395 L${1052 + k * 4.2} ${374 + Math.abs(k) * 1.4} `;
  s.push(`<path d="M1032 377 Q1052 360 1072 377 Q1064 392 1052 396 Q1040 392 1032 377Z" fill="${lit('#f2c0a2')}"/><path d="${rib}" stroke="${lit('#d4906e')}" stroke-width="1" fill="none"/><path d="M1046 396 l12 0 l-2 -5 l-8 0Z" fill="${lit('#e0a888')}"/>`);
  // タカラガイ
  s.push(`<ellipse cx="1090" cy="389" rx="12" ry="8" fill="${lit('#e8dcc2')}"/><path d="M1080 391 Q1090 394 1100 391" stroke="${lit('#8a6a4a')}" stroke-width="1.6" fill="none"/>${[1083, 1088, 1093, 1098].map(x => `<circle cx="${x}" cy="${385 + (x % 3)}" r="1.2" fill="${lit('#b89870')}"/>`).join('')}`);
  // 枝珊瑚（白っぽい）
  s.push(`<path d="M1116 396 L1116 380 M1116 386 L1108 372 M1116 384 L1124 368 M1108 372 L1104 362 M1108 372 L1112 360 M1124 368 L1120 356 M1124 368 L1130 360" stroke="${lit('#f0e6dc')}" stroke-width="3.2" stroke-linecap="round" fill="none"/>`);
  return s.join('');
}

/* ---------- ジャロジー窓（タスメニオ） ---------- */
// 実物にならう：細長いガラス板（ルーバー）を左右のアルミの受け金具で挟み、レバーで角度を変えて開ける。
// 南の海辺の家でよく使う。上の段はジャロジー（少し開けて風を通す）、下は大きな引き違いのガラス戸
function tdJalousie(g, L, frame){
  const { WX, WY, WW, WH } = g, s = [];
  const top = WY, jh = 128, half = WX + WW / 2;
  // 上段：ガラスのルーバー（少し開いている。ガラス越しの景色はうっすら緑がかる）
  for(let y = top + 4; y < top + jh - 6; y += 15){
    s.push(`<path d="M${WX + 6} ${y} L${WX + WW - 6} ${y} L${WX + WW - 6} ${y + 11} L${WX + 6} ${y + 11}Z" fill="#cfeee6" opacity=".22"/>`);
    s.push(`<path d="M${WX + 6} ${y + 11} L${WX + WW - 6} ${y + 11}" stroke="#2c4a44" stroke-width="1.6" opacity=".45"/>`);
    s.push(`<path d="M${WX + 6} ${y + .5} L${WX + WW - 6} ${y + .5}" stroke="#ffffff" stroke-width="1" opacity="${(.35 + .3 * L).toFixed(2)}"/>`);
    // 左右と中央の受け金具（アルミ）
    [WX + 2, half - 4, WX + WW - 10].forEach(x => s.push(`<rect x="${x}" y="${y - 1}" width="8" height="13" rx="1" fill="${tdMix('#b8c2c6', '#2a3038', 1 - L * .9)}"/>`));
  }
  // 上段と下段を分ける横木
  s.push(`<rect x="${WX}" y="${top + jh - 4}" width="${WW}" height="10" fill="${frame}"/><rect x="${WX}" y="${top + jh - 4}" width="${WW}" height="2" fill="#fff" opacity=".2"/>`);
  // 下段：引き違いのガラス戸（中央の召し合わせ）
  s.push(`<rect x="${half - 5}" y="${top + jh}" width="10" height="${WH - jh}" fill="${frame}"/><rect x="${half - 5}" y="${top + jh}" width="2" height="${WH - jh}" fill="#fff" opacity=".2"/>`);
  s.push(`<rect x="${half - 14}" y="${top + jh + 110}" width="5" height="26" rx="2" fill="${tdMix('#c8ccc8', '#30343a', 1 - L * .9)}"/>`);
  // 上段の中央の縦框
  s.push(`<rect x="${half - 3}" y="${top}" width="6" height="${jh}" fill="${frame}" opacity=".95"/>`);
  // ルーバーを動かすレバー（右下）
  const lx = WX + WW - 16, ly = top + jh - 16;
  s.push(`<path d="M${lx} ${ly - 60} L${lx} ${ly}" stroke="${tdMix('#b8c2c6', '#2a3038', 1 - L * .9)}" stroke-width="3"/><path d="M${lx} ${ly} l-18 16" stroke="${tdMix('#9aa4a8', '#22262c', 1 - L * .9)}" stroke-width="4" stroke-linecap="round"/>`);
  return s.join('');
}

/* ---------- カーテン・障子 ---------- */
function tdCurtains(st, g, lit, dark, accent, woodDark){
  const { WX, WW } = g;
  const s = [];
  if(st.curtain){
    const c = lit(st.curtainColor || tdMix(accent, '#f0f2f5', .55)), cR = WX + WW + 50;
    s.push(`<path d="M${WX - 50} 40 L${WX + 10} 40 C${WX + 2} 160 ${WX + 16} 300 ${WX + 6} 446 L${WX - 50} 446Z" fill="${c}"/>`);
    s.push(`<path d="M${WX - 34} 40 C${WX - 30} 180 ${WX - 38} 300 ${WX - 28} 446" stroke="${dark(c, .18)}" stroke-width="3" fill="none"/>`);
    if(st.curtain === 'velvet'){
      // 黒のビロードに金の縁取りと房
      const v = lit('#1e1a1e'), gd = lit('#c9a24a');
      s.length = 0;
      s.push(`<path d="M${WX - 58} 36 L${WX + 14} 36 C${WX + 4} 160 ${WX + 20} 300 ${WX + 8} 450 L${WX - 58} 450Z" fill="${v}"/><path d="M${WX + 14} 36 C${WX + 4} 160 ${WX + 20} 300 ${WX + 8} 450" stroke="${gd}" stroke-width="3" fill="none"/>`);
      s.push(`<path d="M${cR - 64} 36 L${cR + 8} 36 L${cR + 8} 450 L${cR - 60} 450 C${cR - 70} 300 ${cR - 54} 160 ${cR - 64} 36Z" fill="${v}"/><path d="M${cR - 64} 36 C${cR - 54} 160 ${cR - 70} 300 ${cR - 60} 450" stroke="${gd}" stroke-width="3" fill="none"/>`);
      [[WX - 20, 250], [cR - 24, 250]].forEach(([x, y]) => s.push(`<path d="M${x - 30} ${y} Q${x} ${y + 14} ${x + 30} ${y}" stroke="${gd}" stroke-width="4" fill="none"/><path d="M${x + 26} ${y + 2} l-6 34 l12 0Z" fill="${gd}"/>`));
      s.push(`<path d="M${WX - 64} 30 L${WX + WW + 64} 30 L${WX + WW + 64} 62 Q${WX + WW / 2} 92 ${WX - 64} 62Z" fill="${v}"/><path d="M${WX - 64} 62 Q${WX + WW / 2} 92 ${WX + WW + 64} 62" stroke="${gd}" stroke-width="3" fill="none"/>`);
      return s.join('');
    }
    if(st.curtain === 'torn'){
      // 片側は外れて垂れ下がっている
      s.push(`<path d="M${cR - 60} 40 L${cR} 40 L${cR} 300 L${cR - 30} 360 L${cR - 44} 290 Z" fill="${c}"/>`);
    } else {
      s.push(`<path d="M${cR - 60} 40 L${cR} 40 L${cR} 446 L${cR - 56} 446 C${cR - 64} 300 ${cR - 50} 160 ${cR - 60} 40Z" fill="${c}"/>`);
      s.push(`<path d="M${cR - 18} 40 C${cR - 24} 180 ${cR - 14} 300 ${cR - 20} 446" stroke="${dark(c, .18)}" stroke-width="3" fill="none"/>`);
    }
    s.push(`<rect x="${WX - 64}" y="34" width="${WW + 128}" height="7" rx="3" fill="${woodDark}" ${st.curtain === 'torn' ? `transform="rotate(1.5 ${WX} 34)"` : ''}/>`);
  }
  if(st.window === 'shoji' && st.v2) s.push(tdHand(tdShojiV2(g, lit, dark), 'shoji', { amp:.15, inkW:.7, inkA:.4 }));
  else if(st.window === 'shoji'){
    const p = lit('#f4efe2'), fr = lit('#6e5238');
    [[WX - 78, 62], [WX + WW + 16, 62]].forEach(([x, w]) => {
      s.push(`<rect x="${x}" y="44" width="${w}" height="400" fill="${p}" stroke="${fr}" stroke-width="4"/>`);
      for(let yy = 94; yy < 444; yy += 50) s.push(`<line x1="${x}" y1="${yy}" x2="${x + w}" y2="${yy}" stroke="${fr}" stroke-width="1.5"/>`);
      s.push(`<line x1="${x + w / 2}" y1="44" x2="${x + w / 2}" y2="444" stroke="${fr}" stroke-width="1.5"/>`);
    });
  }
  return s.join('');
}

/* ---------- 時計 ---------- */
function tdClock(st, now, lit, dark, wall, accent){
  const hr = (now.getHours() % 12 + now.getMinutes() / 60) / 12 * Math.PI * 2;
  const mn = now.getMinutes() / 60 * Math.PI * 2;
  const CX = 836, CY = 62;
  if(st.clock === 'none') return '';
  if(st.v2 && st.clock === 'speaker') return tdGarSpeaker(lit, tdClock.info || { news:[] });
  if(st.v2 && st.clock !== 'digital'){ const own = tdClockNationV2(tdClock.id, now, lit, st.calendar === 'himekuri' ? 842 : 836); if(own) return own; }
  if(st.v2 && st.clock !== 'digital' && st.clock !== 'speaker') return tdClockV2(now, lit, dark, wall, accent, st.calendar === 'himekuri' ? 842 : 836);
  if(st.clock === 'digital'){
    const t = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    // 研究室の壁の表示板：薄い金属の枠、黒いガラス面に光る数字、秒の進みを示す細い線と状態の灯り
    const sec = now.getSeconds() / 60;
    return `<rect x="772" y="34" width="128" height="56" rx="6" fill="#c8d0da"/><rect x="776" y="38" width="120" height="48" rx="4" fill="#0a1220"/>`
      + `<text x="836" y="70" text-anchor="middle" class="rm-t rm-t-clock" fill="#7fe8ff" style="filter:drop-shadow(0 0 3px #4FDAE0)">${t}</text>`
      + `<rect x="784" y="78" width="104" height="2" rx="1" fill="#1e2c40"/><rect x="784" y="78" width="${(104 * sec).toFixed(1)}" height="2" rx="1" fill="#4FDAE0" opacity=".8"/>`
      + `<circle cx="886" cy="44" r="1.8" fill="#5fe07a" class="rm-blink"/><text x="784" y="47" class="rm-t rm-t-tag" fill="#5a7a96" style="font-size:7px">SERT / LOCAL</text>`;
  }
  const rim = dark(lit('#a8957a'), .25), r = 28;
  let s = `<circle cx="${CX}" cy="${CY}" r="${r}" fill="${tdMix(wall, '#ffffff', .5)}" stroke="${rim}" stroke-width="3"/>`;
  for(let i = 0; i < 12; i++){ const a = i / 12 * Math.PI * 2; s += `<line x1="${(CX + Math.sin(a) * r * .8).toFixed(1)}" y1="${(CY - Math.cos(a) * r * .8).toFixed(1)}" x2="${(CX + Math.sin(a) * r * .9).toFixed(1)}" y2="${(CY - Math.cos(a) * r * .9).toFixed(1)}" stroke="${rim}" stroke-width="${i % 3 ? 1 : 2}"/>`; }
  s += `<line x1="${CX}" y1="${CY}" x2="${(CX + Math.sin(hr) * 13).toFixed(1)}" y2="${(CY - Math.cos(hr) * 13).toFixed(1)}" stroke="#1a2233" stroke-width="3" stroke-linecap="round"/>`;
  s += `<line x1="${CX}" y1="${CY}" x2="${(CX + Math.sin(mn) * 20).toFixed(1)}" y2="${(CY - Math.cos(mn) * 20).toFixed(1)}" stroke="#1a2233" stroke-width="2" stroke-linecap="round"/><circle cx="${CX}" cy="${CY}" r="2.5" fill="${accent}"/>`;
  return s;
}

/* ---------- カレンダー ---------- */
function tdCalendar(st, now, info, lit, dark, wall, accent, L){
  if(st.v2 && st.calV2 === 'tally') return tdGarTally(lit, now, info);
  if(st.calendar === 'himekuri') return tdHand(tdHimekuri(now, info, lit, dark, accent, L), 'himekuri', { amp:.25 });
  if(st.v2 && ['paper', 'pinned', 'torn'].includes(st.calendar)) return tdHand(tdDayCalV2(st.calendar, now, info, lit, dark, accent, L), 'daycal', { amp:.25 });
  const ev = info.events[0];
  const line1 = ev ? tdShort(ev.name, 9) : '行事なし';
  const line2 = ev ? (info.events.length > 1 ? `ほか${info.events.length - 1}件` : ev.type)
                   : (info.next ? `次：${info.next.month}/${info.next.day} あと${info.next.days}日` : '');
  const digital = st.calendar === 'digital';
  const paperBase = st.calendar === 'pinned' ? '#d9d4c4' : (st.calendar === 'torn' ? '#eadde4' : '#f7f8fa');
  const bg = digital ? '#0f1a2c' : tdMix('#8b94a6', paperBase, .25 + .75 * Math.max(L, .35));
  const fg = digital ? '#e7ecf3' : '#1a2233';
  const head = digital ? '#1b2b45' : (st.calendar === 'pinned' ? '#5a1414' : accent);
  const X = 772, Y = 108, Wd = 128, Ht = 178;
  const tf = st.calendar === 'torn' ? ` transform="rotate(-5 ${X + Wd / 2} ${Y})"` : '';
  let extra = '';
  if(st.calendar === 'pinned') extra = `<circle cx="${X + Wd / 2}" cy="${Y + 6}" r="4" fill="#8a8f96"/>`;
  if(st.calendar === 'torn') extra = `<path d="M${X + Wd - 30} ${Y + Ht} L${X + Wd} ${Y + Ht - 36} L${X + Wd} ${Y + Ht}Z" fill="${wall}"/>`;
  return `
    <g class="rm-hot" data-target="rm-card-events" tabindex="0" role="button" aria-label="今日の行事：${ev ? ev.name : '行事なし'}"><g${tf}>
      ${digital ? `<rect x="${X - 4}" y="${Y - 4}" width="${Wd + 8}" height="${Ht + 8}" rx="6" fill="#c8d0da"/>` : ''}
      <rect x="${X}" y="${Y}" width="${Wd}" height="${Ht}" rx="${digital ? 4 : 3}" fill="${digital ? '#0a1220' : bg}" stroke="${digital ? 'none' : dark(wall, .15)}"/>
      ${digital ? `<rect x="${X + 8}" y="${Y + 30}" width="${Wd - 16}" height="1" fill="#4FDAE0" opacity=".6"/><text x="${X + 8}" y="${Y + 12}" class="rm-t rm-t-tag" fill="#5a7a96" style="font-size:7px">SCHEDULE</text>` : `<rect x="${X}" y="${Y}" width="${Wd}" height="32" rx="3" fill="${head}"/><rect x="${X}" y="${Y + 20}" width="${Wd}" height="12" fill="${head}"/>`}
      <text x="${X + Wd / 2}" y="${Y + 22}" text-anchor="middle" class="rm-t rm-t-month" fill="${digital ? '#4FDAE0' : tdContrast(head)}">${now.getMonth() + 1}月</text>
      <text x="${X + Wd / 2}" y="${Y + 98}" text-anchor="middle" class="rm-t rm-t-day" fill="${fg}">${now.getDate()}</text>
      <line x1="${X + 14}" y1="${Y + 118}" x2="${X + Wd - 14}" y2="${Y + 118}" stroke="${tdMix(fg, bg, .7)}"/>
      <text x="${X + Wd / 2}" y="${Y + 142}" text-anchor="middle" class="rm-t rm-t-ev" fill="${ev ? fg : tdMix(fg, bg, .4)}">${line1}</text>
      <text x="${X + Wd / 2}" y="${Y + 164}" text-anchor="middle" class="rm-t rm-t-sub" fill="${tdMix(fg, bg, .3)}">${line2}</text>
      ${ev ? `<circle cx="${X + Wd - 16}" cy="${Y + 80}" r="5" fill="${digital ? '#4FDAE0' : head}" class="rm-pulse-dot"/>` : ''}
      ${extra}
      <rect class="rm-hot-ring" x="${X}" y="${Y}" width="${Wd}" height="${Ht}" rx="3"/>
    </g></g>`;
}

/* ---------- 明かり ---------- */
function tdLampGlow(st, on, L){
  if(st.lamp === 'ceiling') return `<rect x="0" y="0" width="1200" height="300" fill="url(#rm-ceil)"/>`;
  if(st.lamp === 'hikaritake'){
    const k = Math.max(0, 1 - L / .5);
    return k ? `<circle cx="1000" cy="520" r="170" fill="url(#rm-hika)" opacity="${k.toFixed(2)}"/>` : '';
  }
  if(!on) return '';
  const op = st.lamp === 'bulb' ? .28 : 1 - L / .62;
  const grad = { bulb:'rm-warm', andon:'rm-warm', brass:'rm-warm', pendant:'rm-warm', pink:'rm-pinkglow' }[st.lamp] || 'rm-lamp';
  if(st.lamp === 'pendant') return `<ellipse cx="660" cy="420" rx="420" ry="220" fill="url(#rm-warm)" opacity="${Math.min(1, op * 1.2).toFixed(2)}"/>`;
  const cx = st.lamp === 'bulb' ? 620 : 452, cy = st.lamp === 'bulb' ? 330 : 380;
  return `<circle cx="${cx}" cy="${cy}" r="230" fill="url(#${grad})" opacity="${op.toFixed(2)}"/>`;
}

function tdLamp(st, on, lit, dark, L){
  switch(st.lamp){
    case 'pendant': {
      // 食卓の上の吊り灯り（電気の灯り。火は使わない）
      let p = '';
      [[470, 250], [650, 268]].forEach(([x, y]) => {
        p += `<line x1="${x}" y1="0" x2="${x}" y2="${y + 8}" stroke="${lit('#3a2a20')}" stroke-width="1.5"/><rect x="${x - 4}" y="${y + 3}" width="8" height="7" rx="2" fill="${lit('#3a2a20')}"/><path d="M${x - 26} ${y + 24} Q${x} ${y - 10} ${x + 26} ${y + 24}Z" fill="${lit('#b2483a')}"/><ellipse cx="${x}" cy="${y + 24}" rx="26" ry="5" fill="${on ? '#ffd38a' : lit('#e8c8a0')}"/>`;
        if(on) p += `<ellipse cx="${x}" cy="${y + 26}" rx="18" ry="6" fill="#fff1c9" class="rm-lamp-warm"/>`;
      });
      return p;
    }
    case 'ceiling':
      return `<rect x="300" y="0" width="600" height="8" fill="#eaf6ff" opacity=".9"/><rect x="300" y="8" width="600" height="2" fill="#4FDAE0" opacity=".6"/>`;
    case 'hikaritake':
      return `<path d="M420 452 L460 452 L455 440 L425 440Z" fill="${lit('#8a5a3a')}"/><path d="M432 440 q4 -14 12 -16" stroke="${lit('#4f8a4e')}" stroke-width="3" fill="none"/>`;
    case 'bulb':
      // 天井から下がる裸電球ひとつ
      return `<line x1="620" y1="0" x2="620" y2="300" stroke="#2a2e33" stroke-width="2"/><path d="M608 300 L632 300 L626 312 L614 312Z" fill="${lit('#3c4148')}"/><circle cx="620" cy="320" r="10" fill="#ffd38a" class="rm-lamp-warm rm-flicker"/>`;
    case 'andon':
      return `<rect x="404" y="370" width="58" height="80" rx="4" fill="${on ? '#fff3d6' : lit('#f1e9d6')}" stroke="${lit('#5a4632')}" stroke-width="3"/><line x1="433" y1="370" x2="433" y2="450" stroke="${lit('#5a4632')}" stroke-width="1.5"/><line x1="404" y1="410" x2="462" y2="410" stroke="${lit('#5a4632')}" stroke-width="1.5"/>${on ? '<rect x="408" y="374" width="50" height="72" fill="#ffd9a0" opacity=".35" class="rm-lamp-warm"/>' : ''}`;
    case 'pink':
      if(st.v2) return tdMaiLampV2(on, lit);
      return `<g transform="rotate(14 440 452)"><ellipse cx="440" cy="452" rx="22" ry="5" fill="${lit('#7a5a68')}"/><rect x="437" y="400" width="6" height="50" fill="${lit('#c9a7b8')}"/><path d="M412 400 L468 400 L456 370 L424 370Z" fill="${on ? '#ffb3d9' : lit('#e8c8d8')}"/></g>`;
    case 'paper': return tdOrgLampV2(on, lit);
    case 'icelamp': {
      // 氷の灯り：中をくり抜いた氷の塊に、電球色の明かりを入れたもの。木の受け皿に載せる
      const wd2 = lit('#8a6644');
      return `<ellipse cx="440" cy="452" rx="36" ry="5" fill="#000" opacity=".2"/><path d="M408 446 H472 L466 452 H414Z" fill="${wd2}"/>`
        + `<path d="M414 446 L411 408 Q413 398 424 397 L458 396 Q468 398 469 409 L466 446Z" fill="${lit('#b9def0')}" opacity=".95"/><path d="M414 446 L411 408 Q413 398 424 397 L458 396 Q468 398 469 409 L466 446Z" fill="#ffd894" opacity="${on ? .55 : .06}"/>`
        + `<path d="M426 444 Q421 420 432 409 Q440 403 449 409 Q459 420 454 444Z" fill="${on ? '#fff3d2' : lit('#dcf0fa')}"/>${on ? '<ellipse cx="440" cy="428" rx="6" ry="11" fill="#ffffff" class="rm-lamp-warm"/>' : ''}`
        + `<path d="M416 440 L414 412 M463 414 L461 436" stroke="#ffffff" stroke-width="2.2" opacity=".75" stroke-linecap="round"/><path d="M424 400 L431 408 L427 416 M458 402 L452 408" stroke="#ffffff" stroke-width="1" fill="none" opacity=".7"/><circle cx="419" cy="426" r="1.3" fill="#fff" opacity=".8"/><circle cx="462" cy="422" r="1" fill="#fff" opacity=".8"/>`;
    }
    case 'led': {
      // 白い薄型のLEDの卓上灯：円い台、細く弧を描く腕、平たい円盤の頭（下面が光る）
      const w = lit('#f4f6f8'), wd = lit('#c8d0d8');
      return `<ellipse cx="440" cy="451" rx="20" ry="4.5" fill="${wd}"/><ellipse cx="440" cy="449" rx="18" ry="3.5" fill="${w}"/>`
        + `<path d="M440 448 C438 410 452 372 486 366" stroke="${wd}" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M440 448 C438 410 452 372 486 366" stroke="${w}" stroke-width="3" fill="none" stroke-linecap="round"/>`
        + `<ellipse cx="500" cy="372" rx="22" ry="5" fill="${w}" transform="rotate(10 500 372)"/><ellipse cx="500" cy="375" rx="19" ry="3" fill="${on ? '#e8f8ff' : wd}" transform="rotate(10 500 375)"${on ? ' class="rm-lamp-on"' : ''}/>`;
    }
    case 'lantern': {
      // 船のランタンの形をした電気の灯り：真鍮の台と笠、ふくらんだガラスのほや、針金の囲い、つり手
      const br = lit('#a8803e'), brD = lit('#6e5226'), wire = lit('#5a4a30');
      const glass = on ? '#ffe2a8' : tdMix(lit('#e8eef0'), '#9ab0b8', .3);
      return `<ellipse cx="440" cy="452" rx="22" ry="4.5" fill="${brD}"/><path d="M420 450 L460 450 L456 440 L424 440Z" fill="${br}"/><rect x="424" y="438" width="32" height="3" fill="${lit('#c8a060')}"/>`
        + `<path d="M428 438 Q420 414 430 392 L450 392 Q460 414 452 438Z" fill="${glass}" opacity="${on ? 1 : .55}"/>`
        + (on ? `<ellipse cx="440" cy="416" rx="6" ry="9" fill="#fff6dc" class="rm-lamp-warm"/>` : `<path d="M440 430 L440 404" stroke="${lit('#7a6a50')}" stroke-width="1.5"/>`)
        + `<path d="M431 396 Q426 414 431 434" stroke="#fff" stroke-width="2" fill="none" opacity=".45"/>`
        + `<path d="M424 440 Q414 414 428 390 M456 440 Q466 414 452 390 M440 440 L440 438 M424 420 Q440 424 456 420" stroke="${wire}" stroke-width="1.4" fill="none"/>`
        + `<path d="M426 392 L454 392 L448 380 L432 380Z" fill="${br}"/><rect x="434" y="374" width="12" height="6" rx="1.5" fill="${brD}"/><path d="M432 376 Q440 358 448 376" stroke="${brD}" stroke-width="2" fill="none"/>`;
    }
    case 'brass':
      return `<ellipse cx="440" cy="452" rx="24" ry="5" fill="${lit('#7a5a2a')}"/><path d="M440 450 L440 396" stroke="${lit('#b08a4a')}" stroke-width="5"/><path d="M414 396 L466 396 L456 366 L424 366Z" fill="${lit('#3f6b4a')}"/><ellipse cx="440" cy="398" rx="20" ry="4" fill="${on ? '#ffe2a8' : lit('#c8b080')}"/>`;
    default:
      return `<ellipse cx="440" cy="452" rx="26" ry="5" fill="${dark(lit('#8a7a64'), .3)}"/>
        <path d="M440 450 L448 400 L470 372" stroke="${tdMix('#3a4152', '#9aa3b2', L)}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M454 360 L494 372 L478 394 Z" fill="${tdMix('#3a4152', '#cfd6df', L)}"/>
        <ellipse cx="483" cy="384" rx="9" ry="4" fill="${on ? '#7fe8ee' : tdMix('#4a5466', '#e2e8ef', L)}" class="${on ? 'rm-lamp-on' : ''}" transform="rotate(32 483 384)"/>`;
  }
}

/* ---------- 机の端末 ---------- */
/* 机の端末の画面：国ごとに白地／黒地を切り替える（色は各国の accentColor） */
const TD_SCREEN_THEME = {
  'belnea':'light', 'hubert':'light', 'larliafrus':'light', 'niporan':'light', 'orgaron':'light',
  'sertcity':'light', 'tasumenio':'light', 'wonhead':'light', 'yuretsuea':'light',
  'chiriludo-ailtsua':'dark', 'fumora-skypill':'dark', 'garhyura':'dark', 'kyuma':'dark',
  'maimok':'dark', 'sanrudo':'dark'
};
function tdLumi(c){ const [r, g, b] = tdHex(c); return (.299 * r + .587 * g + .114 * b) / 255; }

function tdTerminal(st, info, lit, L, id, accent){
  if(st.v2 && st.termV2 === 'none') return '';
  // lit は部屋の明るさで色を変える関数
  const body = tdMix('#1d2433', '#2c3546', L);
  const headline = info.news[0] ? info.news[0].title : '新しいニュースはありません';
  let screen;
  if(st.terminal === 'offline'){
    screen = `<rect x="700" y="362" width="170" height="66" rx="2" fill="#0b0f16"/><text x="785" y="392" text-anchor="middle" class="rm-t rm-t-mono" fill="#d06a5a">NO SIGNAL</text><text x="785" y="412" text-anchor="middle" class="rm-t rm-t-sub" fill="#7d838c">外部ネットワークなし</text>`;
  } else if(st.terminal === 'noise'){
    const r = tdRand('noise');
    let lines = '';
    for(let i = 0; i < 14; i++) lines += `<rect x="${(700 + r() * 140).toFixed(0)}" y="${(364 + r() * 62).toFixed(0)}" width="${(10 + r() * 40).toFixed(0)}" height="2" fill="#ffb3d9" opacity="${(.2 + r() * .5).toFixed(2)}"/>`;
    screen = `<rect x="700" y="362" width="170" height="66" rx="2" fill="#2a1a26"/>${lines}<text x="708" y="376" class="rm-t rm-t-mono" fill="#ffb3d9">WORLD NEWS ・ 受信不安定</text><g clip-path="url(#rm-screen)"><text x="868" y="402" class="rm-t rm-t-ticker" fill="#f3d7e5" opacity=".75">${headline}</text></g>`;
  } else {
    const light = (TD_SCREEN_THEME[id] || 'dark') === 'light';
    let ac = accent || '#1F6BFF';
    if(!light && tdLumi(ac) < .35) ac = tdMix(ac, '#ffffff', .45);   // 黒地で暗すぎる色は持ち上げる
    if(light && tdLumi(ac) > .7) ac = tdMix(ac, '#000000', .45);     // 白地で明るすぎる色は沈める
    const bg = light ? tdMix('#cfd6e0', '#f6f8fb', .55 + .45 * L) : tdMix('#07090d', '#10151d', L);
    const fg = light ? '#1b2330' : '#e7ecf3';
    const headFg = tdLumi(ac) > .55 ? '#10151d' : '#ffffff';
    const sub = light ? '#6b7686' : '#9aa7bc';
    screen = `<rect x="700" y="362" width="170" height="66" rx="2" fill="${bg}"/><rect x="700" y="362" width="170" height="14" rx="2" fill="${ac}"/><text x="708" y="372" class="rm-t rm-t-mono" fill="${headFg}">WORLD NEWS</text><g clip-path="url(#rm-screen)"><text x="868" y="398" class="rm-t rm-t-ticker" fill="${fg}">${headline}　　${info.news[1] ? info.news[1].title : ''}</text></g><rect x="708" y="410" width="${info.news.length ? 110 : 60}" height="3" rx="1.5" fill="${ac}" opacity=".8"/><rect x="708" y="417" width="74" height="3" rx="1.5" fill="${sub}" opacity=".45"/>`;
  }
  const fr = st.v2 && st.terminal !== 'offline' ? tdTermFrameV2(id, lit, L) : null;
  if(fr) return `<g transform="translate(52 0)"><g class="rm-hot" data-target="rm-card-news" tabindex="0" role="button" aria-label="端末：${headline}">${fr.b}${screen}${fr.f}<rect class="rm-hot-ring" x="688" y="350" width="194" height="90" rx="6"/></g></g>`;
  if(st.termFrame === 'wood'){
    // 木枠の端末（森の家に合わせて）：枠に木目、台も木
    const wd = lit('#6e4a2e'), wdL = lit('#8a6240');
    const r = tdRand('term-wood');
    let grain = '';
    for(let i = 0; i < 6; i++){ const y = 356 + r() * 78; grain += `M694 ${y.toFixed(1)} Q785 ${(y + (r() - .5) * 4).toFixed(1)} 876 ${(y + (r() - .5) * 3).toFixed(1)} `; }
    return `<g transform="translate(52 0)"><ellipse cx="785" cy="452" rx="74" ry="4" fill="#000" opacity=".22"/><g class="rm-hot" data-target="rm-card-news" tabindex="0" role="button" aria-label="端末：${headline}"><rect x="690" y="352" width="190" height="86" rx="6" fill="${wd}"/><path d="${grain}" stroke="${tdMix(wd, '#000000', .3)}" stroke-width=".8" fill="none" opacity=".6"/><rect x="690" y="352" width="190" height="3" rx="2" fill="${wdL}"/><rect x="697" y="359" width="176" height="72" rx="3" fill="${tdMix(wd, '#000000', .35)}"/>${screen}<rect x="760" y="438" width="50" height="10" rx="2" fill="${wd}"/><rect x="740" y="446" width="90" height="6" rx="3" fill="${wdL}"/><rect class="rm-hot-ring" x="690" y="352" width="190" height="86" rx="6"/></g></g>`;
  }
  return `<g transform="translate(52 0)"><ellipse cx="785" cy="452" rx="70" ry="4" fill="#000" opacity=".18"/><g class="rm-hot" data-target="rm-card-news" tabindex="0" role="button" aria-label="端末：${st.terminal === 'offline' ? '外部ネットワークなし' : headline}"><rect x="692" y="354" width="186" height="82" rx="5" fill="${body}"/>${screen}<rect x="692" y="354" width="186" height="5" rx="2" fill="#ffffff" opacity=".06"/><rect x="775" y="436" width="20" height="16" fill="${body}"/><rect class="rm-hot-ring" x="692" y="354" width="186" height="82" rx="5"/></g></g>`;
}

/* ---------- 部屋の右側：国ごとの家具 ---------- */
function tdFeature(st, id, lit, dark, accent, L, now){
  const s = [];
  const r = tdRand('feature:' + id);
  switch(st.feature){
    case 'kyumaHome': {
      if(st.v2){ s.push(tdKyuHomeV2(lit, L)); break; }
      // 復元住宅：天翼紋の拓本、発掘品の陳列棚（ガラス）、復元した蒸気機関の模型
      const wood = lit('#6b4f33'), paper = lit('#efe2c4');
      s.push(`<rect x="944" y="44" width="210" height="130" fill="${paper}" stroke="${wood}" stroke-width="5"/><rect x="954" y="54" width="190" height="110" fill="${lit('#2a2420')}" opacity=".85"/>`);
      // 天翼紋の拓本（作者の図案。2026.10.28）
      if(typeof tenyokuGroup === 'function'){
        s.push(`<rect x="962" y="60" width="174" height="98" fill="${lit('#3a3128')}" opacity=".55"/>`);
        s.push(tenyokuGroup(976, 62, 146, { stroke: lit('#eadab0'), sw: .9, attrs: 'opacity=".92"' }));
      }
      s.push(`<text x="1049" y="186" text-anchor="middle" class="rm-t rm-t-tag" fill="${lit('#5a4632')}">天翼紋 拓本</text>`);
      s.push(`<rect x="930" y="210" width="240" height="310" fill="${wood}"/><rect x="940" y="220" width="220" height="290" fill="${lit('#e9dcc0')}" opacity=".4"/>`);
      [300, 400].forEach(y => s.push(`<rect x="940" y="${y}" width="220" height="6" fill="${wood}"/>`));
      s.push(`<path d="M960 300 Q950 262 974 244 L994 244 Q1010 262 1000 300Z" fill="${lit('#b9774a')}"/><path d="M968 266 h24" stroke="${lit('#7a4a2a')}" stroke-width="2"/><rect x="1030" y="276" width="110" height="24" fill="${lit('#c8b28a')}"/><path d="M1044 276 l12 -18 l16 18" fill="${lit('#a99268')}"/>`);
      // 蒸気機関の模型
      s.push(`<rect x="960" y="372" width="70" height="28" rx="4" fill="${lit('#2a2a30')}"/><rect x="1010" y="356" width="12" height="18" fill="${lit('#2a2a30')}"/><circle cx="972" cy="400" r="6" fill="${lit('#b08a4a')}"/><circle cx="1000" cy="400" r="6" fill="${lit('#b08a4a')}"/><rect x="1052" y="356" width="80" height="44" fill="${lit('#d9c4a0')}"/><path d="M1060 380 q20 -12 40 0 t24 0" stroke="${lit('#7a5a3a')}" stroke-width="2" fill="none"/>`);
      s.push(`<path d="M960 500 l20 -54 l20 54Z" fill="${lit('#9a8a6a')}"/><rect x="1040" y="460" width="16" height="40" fill="${lit('#b08a4a')}"/><rect x="1070" y="470" width="70" height="30" rx="4" fill="${lit('#7a5a3a')}"/>`);
      s.push(`<rect x="940" y="220" width="220" height="290" fill="none" stroke="#ffffff" stroke-width="2" opacity=".35"/>`);
      break;
    }
    case 'chiriHome': {
      if(st.v2){ s.push(tdChiriHomeV2(lit, L)); break; }
      // 氷の棚の小さな氷彫刻と、雪犬の毛でつくった毛布
      s.push(`<rect x="930" y="128" width="240" height="8" fill="#ffffff" opacity=".7"/>`);
      [[960, 30], [1010, 44], [1070, 26], [1130, 36]].forEach(([x, h]) => s.push(`<path d="M${x - 10} 128 L${x - 4} ${128 - h * .6} L${x} ${128 - h} L${x + 4} ${128 - h * .6} L${x + 10} 128Z" fill="url(#rm-icein)" stroke="#ffffff" stroke-width="1"/>`));
      s.push(`<rect x="930" y="250" width="240" height="8" fill="#ffffff" opacity=".7"/><rect x="944" y="214" width="70" height="36" rx="8" fill="${lit('#f4f0e8')}"/><rect x="944" y="226" width="70" height="4" fill="${lit('#c9b8a0')}" opacity=".6"/><rect x="1024" y="222" width="60" height="28" rx="8" fill="${lit('#ece4d6')}"/>`);
      break;
    }
    case 'salon': {
      if(st.v2){ s.push(tdSanSalonV2(lit, L, now)); break; }
      // サンルド：役割の仮面の陳列ケース、市場の流れを映す壁の表示、チップと札
      const goldC = lit('#c9a24a'), black = lit('#1e1e22');
      // 市場の表示（価値を流し続ける）
      s.push(`<rect x="930" y="56" width="240" height="96" rx="3" fill="#121216" stroke="${goldC}" stroke-width="2"/>`);
      s.push(`<text x="942" y="74" class="rm-t rm-t-mono" fill="#e0b23a">VALUE FLOW ・ LARWOT</text>`);
      let pts = '', pts2 = '';
      const rr = tdRand('flow' + tdYmd(now));
      for(let i = 0; i <= 22; i++){ const x = 940 + i * 10; pts += `${x},${(118 - rr() * 30).toFixed(0)} `; pts2 += `${x},${(130 - rr() * 22).toFixed(0)} `; }
      s.push(`<polyline points="${pts}" fill="none" stroke="#e0b23a" stroke-width="1.6"/><polyline points="${pts2}" fill="none" stroke="#e8ecf2" stroke-width="1.4" opacity=".85"/>`);
      s.push(`<g clip-path="url(#rm-flowclip)"><text x="1170" y="146" class="rm-t rm-t-ticker-sm" fill="#e8ecf2">黄金 ▲0.42　白金 ▼0.08　信用指数 102.6　契約流量 ▲1.3　競売 ヴォルグレン 開場</text></g>`);
      // 仮面の陳列ケース（黄金・白金・天秤の黒）
      s.push(`<rect x="930" y="180" width="240" height="180" fill="${black}"/><rect x="938" y="188" width="224" height="164" fill="${lit('#2a2a30')}"/><rect x="938" y="188" width="224" height="164" fill="#ffffff" opacity=".05"/>`);
      [['#d4af37', 980], ['#2a2a2e', 1050], ['#e5e4e2', 1120]].forEach(([c, x], k) => {
        const y = 240;
        s.push(`<rect x="${x - 3}" y="${y + 50}" width="6" height="40" fill="${goldC}"/><rect x="${x - 16}" y="${y + 88}" width="32" height="6" fill="${goldC}"/>`);
        s.push(`<path d="M${x - 26} ${y} Q${x} ${y - 26} ${x + 26} ${y} Q${x + 26} ${y + 44} ${x} ${y + 60} Q${x - 26} ${y + 44} ${x - 26} ${y}Z" fill="${lit(c)}" stroke="${k === 1 ? goldC : tdMix(lit(c), '#000', .25)}" stroke-width="2"/>`);
        s.push(`<ellipse cx="${x - 10}" cy="${y + 16}" rx="7" ry="4" fill="${tdMix(lit(c), '#000', .6)}"/><ellipse cx="${x + 10}" cy="${y + 16}" rx="7" ry="4" fill="${tdMix(lit(c), '#000', .6)}"/>`);
        if(k === 0) s.push(`<path d="M${x - 26} ${y} l-10 -16 l14 6Z M${x + 26} ${y} l10 -16 l-14 6Z" fill="${lit(c)}"/>`);          // 道化師の黄金
        if(k === 2) s.push(`<path d="M${x - 14} ${y + 34} q14 8 28 0" stroke="${tdMix(lit(c), '#000', .4)}" stroke-width="1.5" fill="none"/>`); // 魔術師の白金
        if(k === 1) s.push(`<line x1="${x - 12}" y1="${y + 36}" x2="${x + 12}" y2="${y + 36}" stroke="${goldC}" stroke-width="1.2"/>`);       // 天秤の黒
      });
      // 下の飾り棚
      s.push(`<rect x="930" y="380" width="240" height="140" fill="${lit('#f4ecd8')}" stroke="${goldC}" stroke-width="3"/><rect x="930" y="380" width="240" height="8" fill="${goldC}"/><rect x="944" y="400" width="104" height="104" fill="none" stroke="${goldC}" stroke-width="1.5"/><rect x="1052" y="400" width="104" height="104" fill="none" stroke="${goldC}" stroke-width="1.5"/><circle cx="1050" cy="452" r="4" fill="${goldC}"/>`);
      break;
    }
    case 'atelier': {
      if(st.v2){ s.push(tdOrgAtelierV2(lit, L)); break; }
      // オルガロン：アップライトピアノ、立てかけたチェロ、壁のトランペット
      const piano = lit('#2a1a1a'), ivory = lit('#f6efe0');
      s.push(`<g transform="translate(14 0)"><rect x="960" y="300" width="210" height="220" rx="4" fill="${piano}"/><rect x="968" y="308" width="194" height="90" fill="${lit('#3a2422')}"/><rect x="954" y="398" width="222" height="16" fill="${piano}"/>`);
      for(let k = 0; k < 15; k++) s.push(`<rect x="${960 + k * 14}" y="414" width="13" height="18" fill="${ivory}"/>`);
      for(let k = 0; k < 15; k++) if([0, 1, 3, 4, 5].includes(k % 7)) s.push(`<rect x="${970 + k * 14}" y="414" width="7" height="11" fill="${piano}"/>`);
      s.push(`<rect x="970" y="440" width="190" height="72" fill="${lit('#3a2422')}"/><rect x="1000" y="520" width="8" height="8" fill="${lit('#c9a24a')}"/><rect x="1120" y="520" width="8" height="8" fill="${lit('#c9a24a')}"/></g>`);
      // ピアノの上の楽譜立てと花瓶
      s.push(`<rect x="1010" y="270" width="80" height="30" rx="2" fill="${lit('#fbf7ef')}" transform="rotate(-4 1050 285)"/><path d="M1130 300 L1150 300 L1146 276 L1134 276Z" fill="${lit('#2e7de3')}"/><circle cx="1140" cy="268" r="8" fill="${lit('#e3462e')}"/>`);
      // チェロ
      const wood = lit('#a0522d'), woodD = lit('#6a3418');
      s.push(`<g transform="translate(46 30) scale(.88) rotate(-6 925 520)"><path d="M925 520 C890 520 885 490 900 470 C885 455 890 430 910 422 C900 410 905 395 925 392 C945 395 950 410 940 422 C960 430 965 455 950 470 C965 490 960 520 925 520Z" fill="${wood}" stroke="${woodD}" stroke-width="2"/><path d="M913 450 q-4 10 0 20 M937 450 q4 10 0 20" stroke="${woodD}" stroke-width="2" fill="none"/><rect x="922" y="300" width="6" height="96" fill="${woodD}"/><path d="M925 300 q10 -6 6 -16 q-8 -4 -10 6" fill="${woodD}"/><line x1="923" y1="300" x2="923" y2="500" stroke="${lit('#e8e0d0')}" stroke-width=".6"/><line x1="927" y1="300" x2="927" y2="500" stroke="${lit('#e8e0d0')}" stroke-width=".6"/><rect x="914" y="486" width="22" height="5" fill="${woodD}"/></g>`);
      // 壁のトランペット
      const brass = lit('#d6a93a');
      s.push(`<g transform="translate(1000 170) rotate(-8)"><rect x="0" y="0" width="110" height="7" rx="3" fill="${brass}"/><path d="M110 -12 L150 -26 L150 32 L110 18Z" fill="${brass}"/><rect x="30" y="-14" width="6" height="14" fill="${brass}"/><rect x="44" y="-14" width="6" height="14" fill="${brass}"/><rect x="58" y="-14" width="6" height="14" fill="${brass}"/><path d="M10 7 q30 22 70 0" stroke="${brass}" stroke-width="5" fill="none"/></g>`);
      // 額の絵
      s.push(`<rect x="940" y="70" width="80" height="70" fill="${lit('#fbf7ef')}" stroke="${lit('#c9a24a')}" stroke-width="4"/><circle cx="970" cy="98" r="16" fill="${lit('#2e7de3')}" opacity=".85"/><path d="M944 136 l22 -26 l16 14 l14 -10 l20 22Z" fill="${lit('#3ab36a')}"/>`);
      s.push(`<rect x="1050" y="64" width="110" height="80" fill="${lit('#2b2b33')}" stroke="${lit('#c9a24a')}" stroke-width="4"/><path d="M1060 132 q24 -52 92 -54" stroke="${lit('#e3c22e')}" stroke-width="5" fill="none"/><circle cx="1130" cy="100" r="10" fill="${lit('#e3462e')}"/>`);
      break;
    }
    case 'hubertHome': {
      // 猫と共存する住宅設計：壁を渡る猫の通り道、壁の猫トンネル、キャットタワー、白い造り付け家具
      const white = lit('#f6f8fa'), edge = lit('#d8e0e6'), wood = lit('#d9c7a6');
      const c1 = lit('#8a8f98'), c2 = lit('#efe4d2'), c3 = lit('#c27a3a'), c4 = lit('#2e2f36');
      // 造り付けの白い収納（角を丸めた効率的な形）
      s.push(`<rect x="930" y="380" width="250" height="140" rx="18" fill="${white}" stroke="${edge}" stroke-width="2"/><rect x="944" y="396" width="104" height="110" rx="10" fill="${lit('#eef2f5')}"/><rect x="1062" y="396" width="104" height="110" rx="10" fill="${lit('#eef2f5')}"/><rect x="990" y="446" width="14" height="3" rx="1.5" fill="${edge}"/><rect x="1108" y="446" width="14" height="3" rx="1.5" fill="${edge}"/>`);
      // 収納の上で丸くなる猫
      if(st.v2) s.push(tdCatV2(1010, 380, 1.15, { pose:'loaf', c:c2, sleep:true, pink:'#e8b0a8' })); else s.push(`<ellipse cx="1010" cy="370" rx="34" ry="14" fill="${c2}"/><circle cx="984" cy="366" r="12" fill="${c2}"/><path d="M976 358 l3 -10 l6 8Z M987 356 l4 -9 l3 10Z" fill="${c2}"/><path d="M1042 374 q16 6 4 -10" stroke="${c2}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M978 368 q3 2 6 0" stroke="${lit('#8a7a6a')}" stroke-width="1.2" fill="none"/>`);
      // 壁に取り付けた階段状の足場
      [[1130, 330], [1080, 280], [1130, 230], [1080, 180], [1130, 130]].forEach(([x, y]) => s.push(`<rect x="${x}" y="${y}" width="56" height="10" rx="5" fill="${wood}"/><rect x="${x + 6}" y="${y + 10}" width="44" height="4" fill="#000" opacity=".08"/>`));
      // 足場の上の猫（しっぽが揺れる）
      if(st.v2) s.push(tdCatV2(1104, 280, 1.05, { pose:'sit', c:c3, tabby:true, eye:'#d8b030', wag:true, flip:true })); else s.push(`<path d="M1088 280 Q1084 246 1100 232 Q1118 246 1114 280Z" fill="${c3}"/><circle cx="1101" cy="226" r="12" fill="${c3}"/><path d="M1091 218 l2 -11 l7 7Z M1104 214 l7 -7 l2 11Z" fill="${c3}"/><circle cx="1097" cy="226" r="1.6" fill="#1a2233"/><circle cx="1106" cy="226" r="1.6" fill="#1a2233"/><path class="rm-tail" style="transform-origin:1114px 276px" d="M1114 276 q22 4 18 -26" stroke="${c3}" stroke-width="5" fill="none" stroke-linecap="round"/>`);
      // 壁の猫トンネルから顔を出す黒猫
      if(st.v2) s.push(`<circle cx="960" cy="230" r="30" fill="${lit('#e3e9ee')}" stroke="${edge}" stroke-width="3"/><circle cx="960" cy="232" r="22" fill="${lit('#3a3d44')}"/>` + tdCatV2(960, 240, 1.05, { pose:'peek', c:c4, eye:'#c8d040', pink:'#8a5a5a', l:lit('#4a4c54') })); else s.push(`<circle cx="960" cy="230" r="30" fill="${lit('#e3e9ee')}" stroke="${edge}" stroke-width="3"/><circle cx="960" cy="232" r="22" fill="${lit('#3a3d44')}"/><circle cx="960" cy="240" r="13" fill="${c4}"/><path d="M950 232 l2 -10 l6 7Z M963 229 l6 -7 l2 10Z" fill="${c4}"/><circle cx="955" cy="240" r="2" fill="#e8d26a"/><circle cx="965" cy="240" r="2" fill="#e8d26a"/>`);
      // 床：猫の食器と水
      s.push(`<ellipse cx="970" cy="560" rx="22" ry="7" fill="${lit('#7fb2d8')}"/><ellipse cx="970" cy="557" rx="16" ry="4" fill="${lit('#c27a3a')}"/><ellipse cx="1020" cy="560" rx="22" ry="7" fill="${lit('#7fb2d8')}"/><ellipse cx="1020" cy="557" rx="16" ry="4" fill="${lit('#bfe3f5')}"/>`);
      // 羽根と猫の紋（国のシンボル）
      s.push(`<circle cx="1040" cy="90" r="28" fill="${white}" stroke="${edge}" stroke-width="2"/><path d="M1032 108 C1026 90 1034 72 1048 66 C1050 80 1044 98 1032 108Z" fill="${lit('#b8c8d8')}"/><path d="M1032 108 L1046 70" stroke="${lit('#8aa0b8')}" stroke-width="1"/><path d="M1046 104 l2 -8 l4 5Z M1052 104 l3 -6 l2 7Z" fill="${lit('#6b6f78')}"/>`);
      break;
    }
    case 'workshop': {
      // 工匠の部屋：工具の壁、名前札、小さな引き出しの棚、振り子時計、修理中の機械
      if(st.v2){ s.push(tdYuWorkshopV2(lit, L, now)); break; }
      const wood = lit('#6b4f33'), woodL = lit('#8a6a45'), brass = lit('#b08a4a'), paper = lit('#f1e6cc');
      const tag = (x, y, name) => `<line x1="${x}" y1="${y}" x2="${x + 6}" y2="${y + 12}" stroke="${lit('#7a6a50')}" stroke-width=".8"/><rect x="${x + 2}" y="${y + 12}" width="30" height="12" rx="2" fill="${paper}" transform="rotate(8 ${x + 2} ${y + 12})"/><text x="${x + 5}" y="${y + 21}" class="rm-t rm-t-tag" fill="${lit('#5a4632')}" transform="rotate(8 ${x + 2} ${y + 12})">${name}</text>`;
      // 有孔ボードと工具
      s.push(`<rect x="930" y="70" width="240" height="150" rx="3" fill="${lit('#c9b48e')}" stroke="${wood}" stroke-width="3"/>`);
      for(let x = 942; x < 1166; x += 14) for(let y = 82; y < 214; y += 14) s.push(`<circle cx="${x}" cy="${y}" r="1.4" fill="${lit('#8a7350')}"/>`);
      const tool = lit('#6b7078');
      s.push(`<path d="M950 90 l6 0 l0 70 l-6 0Z M946 84 l14 0 l-2 8 l-10 0Z" fill="${tool}"/><path d="M976 88 l10 0 l-2 60 l-6 0Z" fill="${brass}"/><rect x="976" y="148" width="10" height="26" rx="3" fill="${lit('#b2483a')}"/>`);
      s.push(`<path d="M1004 90 q12 -4 12 10 l-4 4 l0 64 l-8 0 l0 -64 l-4 -4 q-6 -12 4 -10Z" fill="${tool}"/>`);
      s.push(`<rect x="1034" y="96" width="70" height="8" fill="${brass}"/><rect x="1040" y="104" width="4" height="30" fill="${brass}"/><rect x="1094" y="104" width="4" height="22" fill="${brass}"/>`);
      s.push(`<circle cx="1135" cy="120" r="16" fill="none" stroke="${tool}" stroke-width="4"/><rect x="1131" y="136" width="8" height="40" fill="${tool}"/>`);
      s.push(tag(1100, 150, 'ヴェル'));
      // 小さな引き出しがたくさんある部品棚
      s.push(`<rect x="930" y="250" width="120" height="270" fill="${wood}"/>`);
      for(let r2 = 0; r2 < 8; r2++) for(let c = 0; c < 3; c++){ const x = 936 + c * 38, y = 256 + r2 * 32; s.push(`<rect x="${x}" y="${y}" width="34" height="28" fill="${woodL}"/><circle cx="${x + 17}" cy="${y + 16}" r="2.4" fill="${brass}"/><rect x="${x + 9}" y="${y + 4}" width="16" height="6" fill="${paper}" opacity=".85"/>`); }
      s.push(tag(1040, 250, 'ノト'));
      // 振り子時計
      const face = (x, y, rr) => { const hr = ((now.getHours() % 12) + now.getMinutes() / 60) / 12 * 6.283, mn = now.getMinutes() / 60 * 6.283; return `<circle cx="${x}" cy="${y}" r="${rr}" fill="${lit('#f6efe0')}" stroke="${brass}" stroke-width="3"/><line x1="${x}" y1="${y}" x2="${(x + Math.sin(hr) * rr * .5).toFixed(1)}" y2="${(y - Math.cos(hr) * rr * .5).toFixed(1)}" stroke="#1a2233" stroke-width="2.2"/><line x1="${x}" y1="${y}" x2="${(x + Math.sin(mn) * rr * .75).toFixed(1)}" y2="${(y - Math.cos(mn) * rr * .75).toFixed(1)}" stroke="#1a2233" stroke-width="1.5"/>`; };
      s.push(`<path d="M1070 250 L1160 250 L1160 520 L1070 520Z" fill="${wood}"/><path d="M1064 250 L1115 222 L1166 250Z" fill="${woodL}"/>${face(1115, 290, 28)}<rect x="1084" y="330" width="62" height="170" rx="3" fill="${lit('#3a2a1c')}" opacity=".55"/><g class="rm-pendulum" style="transform-origin:1115px 330px"><line x1="1115" y1="330" x2="1115" y2="470" stroke="${brass}" stroke-width="2"/><circle cx="1115" cy="478" r="13" fill="${brass}"/></g>`);
      s.push(tag(1150, 300, 'オルン'));
      break;
    }
    case 'dining': {
      // 台所：調味料と発酵の瓶、吊るした食材、野菜の箱、「共に暖かく」の札
      if(st.v2){ s.push(tdWonKitchenV2(lit, L)); break; }
      const wood = lit('#7a5434'), tile = lit('#e9dcc4');
      s.push(`<rect x="930" y="380" width="250" height="140" fill="${lit('#e9d9bd')}" stroke="${wood}" stroke-width="3"/><rect x="930" y="372" width="250" height="10" fill="${wood}"/><rect x="940" y="400" width="110" height="100" fill="${lit('#e2d0b0')}" stroke="${wood}"/><rect x="1060" y="400" width="110" height="100" fill="${lit('#e2d0b0')}" stroke="${wood}"/><circle cx="1040" cy="450" r="3" fill="${wood}"/><circle cx="1070" cy="450" r="3" fill="${wood}"/>`);
      s.push(`<path d="M1000 372 L1064 372 L1058 338 L1006 338Z" fill="${lit('#55595f')}"/><rect x="996" y="334" width="72" height="6" rx="3" fill="${lit('#6a6e74')}"/><path d="M1016 330 q5 -14 0 -26 M1040 330 q5 -14 0 -26" stroke="#ffffff" stroke-width="2.5" fill="none" opacity=".5" class="rm-steam"/>`);
      s.push(`<rect x="1110" y="346" width="40" height="26" fill="${lit('#c9b48e')}"/><path d="M1114 346 l6 -14 l6 14 M1128 346 l6 -12 l6 12" fill="${lit('#7a9a3a')}"/>`);
      s.push(`<rect x="930" y="240" width="250" height="8" fill="${wood}"/><rect x="930" y="150" width="250" height="8" fill="${wood}"/>`);
      for(let k = 0; k < 6; k++){ const x = 940 + k * 40, h = 46 + r() * 30, col = ['#c97b3a', '#9fb34a', '#d6b25a', '#b2483a', '#7a8f3a', '#e0a050'][k]; s.push(`<rect x="${x}" y="${240 - h}" width="30" height="${h}" rx="7" fill="${lit('#e9e4d8')}" opacity=".88"/><rect x="${x + 3}" y="${240 - h * .7}" width="24" height="${h * .7 - 3}" rx="5" fill="${lit(col)}"/><rect x="${x + 4}" y="${240 - h - 7}" width="22" height="8" fill="${wood}"/><rect x="${x + 6}" y="${240 - h * .45}" width="18" height="8" fill="${lit('#f6efe0')}" opacity=".9"/>`); }
      for(let k = 0; k < 9; k++){ const x = 940 + k * 27; s.push(`<rect x="${x}" y="${150 - 22}" width="14" height="22" rx="3" fill="${lit(['#b2483a', '#d6b25a', '#7a8f3a', '#8a5a3a', '#c97b3a'][k % 5])}"/>`); }
      for(let k = 0; k < 7; k++){ const x = 944 + k * 34, c = ['#c9a24a', '#b2483a', '#8a9a3a', '#e0c060', '#a05a3a', '#7a8a3a', '#d6b25a'][k]; s.push(`<line x1="${x}" y1="158" x2="${x}" y2="${170 + (k % 3) * 5}" stroke="${wood}"/><ellipse cx="${x}" cy="${186 + (k % 3) * 5}" rx="8" ry="${15 + (k % 2) * 5}" fill="${lit(c)}"/>`); }
      // 「共に暖かく」の札
      s.push(`<rect x="990" y="70" width="130" height="40" rx="4" fill="${lit('#8a5a3a')}"/><rect x="996" y="76" width="118" height="28" rx="2" fill="${lit('#f3e6c8')}"/><text x="1055" y="96" text-anchor="middle" class="rm-t rm-t-sign" fill="${lit('#7a3a2a')}">共に暖かく</text><line x1="1000" y1="70" x2="1020" y2="44" stroke="${wood}"/><line x1="1110" y1="70" x2="1090" y2="44" stroke="${wood}"/>`);
      // 床：野菜の箱と発酵の甕
      s.push(`<rect x="840" y="560" width="80" height="44" fill="${lit('#a8845a')}"/><path d="M846 560 q10 -16 20 0 q10 -16 20 0 q10 -16 20 0 q8 -12 12 0" fill="${lit('#6a9a3a')}"/><circle cx="870" cy="558" r="7" fill="${lit('#e3462e')}"/><circle cx="896" cy="560" r="6" fill="${lit('#e3a02e')}"/>`);
      s.push(`<path d="M780 604 Q768 572 786 560 L818 560 Q836 572 824 604Z" fill="${lit('#7a4a2a')}"/><rect x="786" y="552" width="32" height="8" rx="3" fill="${lit('#5a3a20')}"/>`);
      break;
    }
    case 'tokonoma': {
      if(st.v2) return tdHand(tdTokonomaV2(lit, dark, L, now), 'toko', { amp:.25 });
      // 床の間：龍の掛け軸と生け花
      s.push(`<rect x="920" y="40" width="250" height="480" fill="${dark(lit('#ece6d8'), .08)}"/><rect x="914" y="34" width="262" height="10" fill="${lit('#6e5238')}"/><rect x="914" y="36" width="10" height="484" fill="${lit('#6e5238')}"/>`);
      s.push(`<rect x="1008" y="70" width="70" height="6" fill="${lit('#5a4632')}"/><rect x="1012" y="76" width="62" height="300" fill="${lit('#efe6cf')}"/><rect x="1006" y="376" width="74" height="8" rx="3" fill="${lit('#5a4632')}"/>`);
      s.push(`<path d="M1043 110 C1018 140 1068 170 1043 205 S1016 260 1046 295 S1066 335 1038 360" stroke="${lit('#2b3240')}" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="1043" cy="110" r="9" fill="${lit('#2b3240')}"/><circle cx="1048" cy="107" r="2" fill="${lit('#b71c1c')}"/>`);
      s.push(`<rect x="924" y="470" width="246" height="50" fill="${lit('#8a6a45')}"/><path d="M1110 470 L1140 470 L1136 440 L1114 440Z" fill="${lit('#3d4a5a')}"/><path d="M1125 440 c-8 -30 -20 -44 -34 -54 M1125 440 c4 -34 14 -50 26 -62 M1125 440 c0 -24 2 -40 -2 -60" stroke="${lit('#4f7a4a')}" stroke-width="3" fill="none"/><circle cx="1091" cy="386" r="5" fill="${lit('#e88aa8')}"/><circle cx="1151" cy="378" r="4" fill="${lit('#f0f0f0')}"/>`);
      break;
    }
    case 'server': {
      s.push(`<rect x="930" y="54" width="200" height="466" fill="${lit('#9aa6b5')}"/><rect x="938" y="62" width="184" height="450" fill="#141c2b"/>`);
      for(let y = 70; y < 506; y += 14){
        s.push(`<rect x="944" y="${y}" width="172" height="10" rx="1" fill="#22304a"/>`);
        for(let k = 0; k < 6; k++) s.push(`<circle cx="${954 + k * 8}" cy="${y + 5}" r="1.6" fill="${r() < .7 ? '#4FDAE0' : '#7cf0a0'}" class="${r() < .3 ? 'rm-twinkle' : ''}"/>`);
      }
      break;
    }
    case 'cats': {
      // キャットタワーと猫たち
      const c = lit('#c9b493'), p = lit('#e3d8c4'), cat1 = lit('#6b6f78'), cat2 = lit('#e8dcc8'), cat3 = lit('#c27a3a');
      s.push(`<rect x="996" y="150" width="14" height="370" fill="${c}"/><rect x="1086" y="300" width="14" height="220" fill="${c}"/><rect x="950" y="140" width="110" height="14" rx="5" fill="${p}"/><rect x="1040" y="290" width="110" height="14" rx="5" fill="${p}"/><rect x="940" y="420" width="90" height="14" rx="5" fill="${p}"/><rect x="930" y="506" width="230" height="16" rx="5" fill="${p}"/>`);
      s.push(`<ellipse cx="1092" cy="236" rx="40" ry="34" fill="${p}"/><ellipse cx="1092" cy="240" rx="26" ry="22" fill="${dark(p, .25)}"/>`);
      // 寝ている猫・座っている猫・のびている猫
      s.push(`<ellipse cx="1000" cy="130" rx="30" ry="13" fill="${cat2}"/><circle cx="976" cy="126" r="11" fill="${cat2}"/><path d="M968 118 l3 -9 l5 7Z M978 116 l4 -8 l3 9Z" fill="${cat2}"/><path d="M1028 134 q14 6 4 -8" stroke="${cat2}" stroke-width="5" fill="none" stroke-linecap="round"/>`);
      s.push(`<path d="M1080 290 Q1076 254 1092 240 Q1110 254 1106 290Z" fill="${cat3}"/><circle cx="1093" cy="234" r="12" fill="${cat3}"/><path d="M1083 226 l2 -11 l7 7Z M1096 222 l7 -7 l2 11Z" fill="${cat3}"/><circle cx="1089" cy="234" r="1.6" fill="#1a2233"/><circle cx="1098" cy="234" r="1.6" fill="#1a2233"/><path class="rm-tail" style="transform-origin:1106px 284px" d="M1106 284 q24 -4 20 -30" stroke="${cat3}" stroke-width="5" fill="none" stroke-linecap="round"/>`);
      s.push(`<path d="M960 520 Q980 498 1030 500 Q1070 502 1080 520Z" fill="${cat1}"/><circle cx="952" cy="510" r="11" fill="${cat1}"/><path d="M944 502 l2 -9 l6 6Z M954 499 l5 -7 l2 9Z" fill="${cat1}"/>`);
      break;
    }
    case 'greenery': {
      // 鉢植えと吊るした薬草、種子の器
      if(st.v2){ s.push(tdHerbShelvesV2(lit)); } else {
      // 鉢植えと吊るした薬草、種子の器
      s.push(`<rect x="930" y="300" width="230" height="10" fill="${lit('#6a4e2f')}"/><rect x="930" y="200" width="230" height="10" fill="${lit('#6a4e2f')}"/>`);
      for(let k = 0; k < 4; k++){ const x = 944 + k * 54; s.push(`<path d="M${x} 300 L${x + 34} 300 L${x + 30} 276 L${x + 4} 276Z" fill="${lit('#8a5a3a')}"/><path d="M${x + 17} 276 c-12 -14 -18 -30 -12 -44 M${x + 17} 276 c10 -18 22 -24 30 -26 M${x + 17} 276 c0 -20 4 -34 8 -46" stroke="${lit('#3f8a4e')}" stroke-width="4" fill="none" stroke-linecap="round"/>`); }
      for(let k = 0; k < 5; k++){ const x = 946 + k * 44, h = 22 + (k % 3) * 6; s.push(`<rect x="${x}" y="${200 - h}" width="26" height="${h}" rx="5" fill="${lit('#e9e4d8')}" opacity=".85"/><rect x="${x + 3}" y="${200 - h * .6}" width="20" height="${h * .6 - 2}" rx="3" fill="${lit(['#c9a24a', '#8a5a3a', '#6a8a3a', '#b2483a', '#d6b25a'][k])}"/>`); }
      s.push(`<rect x="930" y="70" width="230" height="4" fill="${lit('#6a4e2f')}"/>`);
      for(let k = 0; k < 6; k++){ const x = 946 + k * 38; s.push(`<line x1="${x}" y1="74" x2="${x}" y2="96" stroke="${lit('#6a4e2f')}"/><path d="M${x - 10} 96 Q${x} 140 ${x + 10} 96Z" fill="${lit(k % 2 ? '#5f8a4a' : '#7a9a5a')}"/>`); }
      }
      if(st.v2){
        // 大きな葉の鉢植え（ユーザーさん作の素材）と素焼きの鉢
        // 鉢は壁から少し離して床に置く（底が床の線より手前）。床に影
        s.push(`<ellipse cx="1108" cy="537" rx="56" ry="7" fill="#000" opacity=".28"/>`);
        // 鉢の口の内側（土）を先に描き、株元を土に差し込む（宙に浮かないように）
        s.push(`<ellipse cx="1105" cy="463" rx="40" ry="6" fill="${lit('#7e4c30')}"/><ellipse cx="1105" cy="464" rx="35" ry="4.5" fill="${lit('#3a2a1e')}"/>`);
        s.push(tdPlant('leafplant', 1102, 500, 205));
        s.push(`<path d="M1062 534 L1148 534 L1140 466 L1070 466Z" fill="${lit('#9a5f3c')}"/><path d="M1064 463 Q1105 474 1146 463 L1146 470 Q1105 481 1064 470Z" fill="${lit('#a86a44')}"/><path d="M1072 476 L1074 526" stroke="#fff" stroke-width="3" opacity=".15"/><path d="M1068 476 Q1105 486 1142 476" stroke="#000" stroke-width="3" fill="none" opacity=".15"/>`);
      } else {
      s.push(`<path d="M1060 520 L1150 520 L1140 440 L1070 440Z" fill="${lit('#8a5a3a')}"/>`);
      [[-60, 200], [-20, 260], [20, 230], [50, 190]].forEach(([dx, len]) => s.push(`<path d="M1105 440 q${dx} ${-len * .5} ${dx * 1.3} ${-len}" stroke="${lit('#2f6b3a')}" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="${1105 + dx * 1.3}" cy="${440 - len}" rx="22" ry="9" fill="${lit('#3f8a4e')}" transform="rotate(${dx} ${1105 + dx * 1.3} ${440 - len})"/>`));
      }
      // ヒカリタケ
      if(st.v2){
        // ヒカリタケは倒木や朽木に生える：床に置いた朽木の一片から生えている
        // 机の脚と重ならないよう、窓の手前（左の床）に置く。手前なので少し大きく
        s.push(`<g transform="translate(-1045 -91) scale(1.25)">`);
        s.push(`<ellipse cx="992" cy="544" rx="62" ry="6" fill="#000" opacity=".28"/>`);
        s.push(`<path d="M932 540 Q930 524 944 522 L1040 520 Q1054 522 1052 536 Q1050 544 1038 544 L946 545 Q934 545 932 540Z" fill="${lit('#5a4530')}"/><ellipse cx="1044" cy="532" rx="9" ry="11" fill="${lit('#7a6044')}"/><ellipse cx="1044" cy="532" rx="5" ry="6.5" fill="${lit('#5a4530')}"/><path d="M946 528 L1030 526 M950 536 L1024 535" stroke="${lit('#3e2f22')}" stroke-width="1.2" opacity=".6"/>`);
        [[952, 522], [968, 518], [986, 521], [1004, 517], [1020, 520]].forEach(([x, y], i) => s.push(`<rect x="${x - 1.5}" y="${y}" width="3" height="${7 - i % 2 * 2}" fill="${lit('#d8e2e6')}"/><ellipse cx="${x}" cy="${y}" rx="${6 - i % 2}" ry="3.4" fill="${tdMix(lit('#c8d8e0'), '#8fd8ff', Math.max(.15, 1 - L / .5))}"/>`));
        s.push('</g>');
      } else {
      [[960, 512], [980, 504], [1000, 514], [1022, 506]].forEach(([x, y], i) => s.push(`<rect x="${x - 2}" y="${y}" width="4" height="${14 - i}" fill="${lit('#d8e8d0')}"/><ellipse cx="${x}" cy="${y}" rx="8" ry="4.5" fill="${tdMix(lit('#c8d8e0'), '#8fd8ff', Math.max(.15, 1 - L / .5))}"/>`));
      }
      break;
    }
    case 'clockwall': {
      const brass = lit('#b08a4a'), wood = lit('#6b4f33');
      const face = (x, y, rr, c) => { const hr = (now.getHours() % 12) / 12 * 6.283 + rr, mn = now.getMinutes() / 60 * 6.283; return `<circle cx="${x}" cy="${y}" r="${rr}" fill="${lit('#f6efe0')}" stroke="${c}" stroke-width="${Math.max(2, rr / 8)}"/><line x1="${x}" y1="${y}" x2="${(x + Math.sin(hr) * rr * .5).toFixed(1)}" y2="${(y - Math.cos(hr) * rr * .5).toFixed(1)}" stroke="#1a2233" stroke-width="2"/><line x1="${x}" y1="${y}" x2="${(x + Math.sin(mn) * rr * .75).toFixed(1)}" y2="${(y - Math.cos(mn) * rr * .75).toFixed(1)}" stroke="#1a2233" stroke-width="1.4"/>`; };
      [[960, 90, 24, brass], [1030, 70, 16, wood], [1100, 110, 30, brass], [990, 180, 18, wood], [1060, 200, 22, brass], [1140, 210, 14, wood], [950, 260, 14, brass]].forEach(([x, y, rr, c]) => s.push(face(x, y, rr, c)));
      // 振り子時計
      s.push(`<rect x="1060" y="270" width="80" height="250" rx="6" fill="${wood}"/><circle cx="1100" cy="310" r="26" fill="${lit('#f6efe0')}"/>${face(1100, 310, 24, brass)}<g class="rm-pendulum" style="transform-origin:1100px 344px"><line x1="1100" y1="344" x2="1100" y2="470" stroke="${brass}" stroke-width="2"/><circle cx="1100" cy="476" r="12" fill="${brass}"/></g>`);
      s.push(`<rect x="930" y="330" width="110" height="190" fill="${lit('#e4dccb')}" stroke="${wood}" stroke-width="3"/>`);
      for(let k = 0; k < 4; k++) s.push(`<circle cx="${950 + k * 24}" cy="360" r="8" fill="none" stroke="${brass}" stroke-width="2.5"/><rect x="${942 + k * 24}" y="400" width="14" height="40" fill="${lit(['#6b7078', '#b08a4a', '#8a6a45', '#6b7078'][k])}"/>`);
      break;
    }
    case 'meatrack': {
      // 干し肉の竿。ほかには何もない
      if(st.v2){ s.push(tdGarRoomV2(lit, L)); break; }
      const pole = lit('#3c4148');
      s.push(`<rect x="930" y="120" width="230" height="8" fill="${pole}"/><rect x="940" y="128" width="6" height="392" fill="${pole}"/><rect x="1144" y="128" width="6" height="392" fill="${pole}"/>`);
      for(let k = 0; k < 7; k++){
        const x = 966 + k * 26, h = 70 + r() * 70;
        s.push(`<path d="M${x} 128 l0 10" stroke="${lit('#8a8f96')}" stroke-width="2"/><path d="M${x - 9} 138 Q${x - 12} ${138 + h * .6} ${x - 4} ${138 + h} L${x + 6} ${138 + h} Q${x + 12} ${138 + h * .5} ${x + 9} 138Z" fill="${lit(r() < .5 ? '#6a2a24' : '#7a3a2a')}"/><path d="M${x - 2} 150 L${x} ${130 + h}" stroke="${lit('#e8d0c0')}" stroke-width="1" opacity=".35"/>`);
      }
      s.push(`<rect x="950" y="470" width="80" height="50" fill="${lit('#5c5348')}"/><path d="M950 470 L1030 520 M1030 470 L950 520" stroke="${dark(lit('#5c5348'), .3)}" stroke-width="3"/>`);
      break;
    }
    case 'hotelbed': {
      if(st.v2){ s.push(tdMaiHotelV2(lit, L)); break; }
      // 乱れたままのベッド、床に散らかった物、動き続ける掃除ロボット
      const sheet = lit('#efe2ea'), frameC = lit('#6a4a5a');
      s.push(`<rect x="900" y="300" width="20" height="220" fill="${frameC}"/><rect x="900" y="300" width="300" height="20" fill="${frameC}" opacity=".0"/>`);
      s.push(`<rect x="900" y="420" width="300" height="70" fill="${frameC}"/><path d="M920 420 Q980 380 1060 404 Q1140 380 1200 410 L1200 440 L920 440Z" fill="${sheet}"/><path d="M960 432 Q1020 396 1080 430 Q1130 450 1180 420" stroke="${dark(sheet, .15)}" stroke-width="3" fill="none"/><ellipse cx="960" cy="408" rx="34" ry="14" fill="${lit('#f6eef2')}" transform="rotate(-12 960 408)"/><path d="M1100 440 Q1140 470 1110 520 L1060 520 Q1080 480 1060 440Z" fill="${sheet}"/>`);
      s.push(`<rect x="1120" y="250" width="70" height="40" rx="3" fill="${lit('#2a1a26')}"/><rect x="1124" y="254" width="62" height="32" fill="#ff3fb0" opacity=".35"/>`);
      break;
    }
    case 'atelier_old': {
      s.push(`<rect x="940" y="70" width="90" height="110" fill="${lit('#fbf7ef')}" stroke="${lit('#c9a24a')}" stroke-width="5"/><circle cx="985" cy="115" r="22" fill="${lit('#2e7de3')}" opacity=".8"/><path d="M944 176 l26 -32 l18 18 l14 -10 l24 24Z" fill="${lit('#3ab36a')}"/>`);
      s.push(`<rect x="1050" y="90" width="100" height="70" fill="${lit('#2b2b33')}" stroke="${lit('#c9a24a')}" stroke-width="4"/><path d="M1060 150 q24 -40 80 -46" stroke="${lit('#e3c22e')}" stroke-width="4" fill="none"/>`);
      const w = lit('#8a6a45');
      s.push(`<line x1="980" y1="520" x2="1030" y2="250" stroke="${w}" stroke-width="7"/><line x1="1120" y1="520" x2="1070" y2="250" stroke="${w}" stroke-width="7"/><line x1="1050" y1="250" x2="1056" y2="522" stroke="${w}" stroke-width="5"/>`);
      s.push(`<rect x="980" y="270" width="150" height="170" fill="${lit('#fbf7ef')}" stroke="${lit('#d8cdb8')}" stroke-width="2"/><path d="M994 400 q36 -80 76 -44 q24 16 50 -30" stroke="${lit('#e3462e')}" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="1100" cy="310" r="16" fill="${lit('#e3c22e')}" opacity=".8"/><rect x="984" y="442" width="142" height="9" fill="${w}"/>`);
      s.push(`<rect x="1150" y="460" width="40" height="60" fill="${lit('#e6ddcf')}"/>`);
      ['#e3462e', '#2e7de3', '#e3c22e', '#3ab36a'].forEach((c, k) => s.push(`<rect x="${1154 + k * 9}" y="${430 - k * 4}" width="5" height="${34 + k * 4}" rx="2" fill="${lit(c)}"/>`));
      break;
    }
    case 'cabinet': {
      // 発掘品の陳列棚（ガラス）
      const wood = lit('#6b4f33');
      s.push(`<rect x="930" y="90" width="230" height="430" fill="${wood}"/><rect x="940" y="100" width="210" height="400" fill="${lit('#e9dcc0')}" opacity=".45"/>`);
      [200, 300, 400].forEach(y => s.push(`<rect x="940" y="${y}" width="210" height="6" fill="${wood}"/>`));
      s.push(`<path d="M960 200 Q950 160 975 140 L995 140 Q1010 160 1000 200Z" fill="${lit('#b9774a')}"/><rect x="1030" y="176" width="100" height="24" fill="${lit('#c8b28a')}"/><path d="M1040 176 l14 -20 l18 20" fill="${lit('#a99268')}"/>`);
      s.push(`<circle cx="990" cy="270" r="22" fill="none" stroke="${lit('#9a7a4a')}" stroke-width="6"/><rect x="1050" y="250" width="80" height="50" fill="${lit('#d9c4a0')}"/><path d="M1060 270 q20 -12 40 0 t20 0" stroke="${lit('#7a5a3a')}" stroke-width="2" fill="none"/>`);
      s.push(`<path d="M960 400 l20 -50 l20 50Z" fill="${lit('#9a8a6a')}"/><rect x="1040" y="360" width="16" height="40" fill="${lit('#b08a4a')}"/><rect x="1070" y="370" width="60" height="30" rx="4" fill="${lit('#7a5a3a')}"/>`);
      s.push(`<rect x="940" y="100" width="210" height="400" fill="none" stroke="#ffffff" stroke-width="2" opacity=".35"/>`);
      break;
    }
    case 'masks': {
      // 役割を示す仮面（黄金・白金・天秤の黒）と、金の調度
      [['#d4af37', 960, 110], ['#e5e4e2', 1050, 110], ['#2a2a2e', 1140, 110], ['#d4af37', 1005, 230], ['#e5e4e2', 1095, 230]].forEach(([c, x, y]) => {
        s.push(`<path d="M${x - 30} ${y} Q${x} ${y - 30} ${x + 30} ${y} Q${x + 30} ${y + 52} ${x} ${y + 72} Q${x - 30} ${y + 52} ${x - 30} ${y}Z" fill="${lit(c)}" stroke="${dark(lit(c), .25)}" stroke-width="2"/>`);
        s.push(`<ellipse cx="${x - 12}" cy="${y + 20}" rx="8" ry="4.5" fill="${dark(lit(c), .6)}"/><ellipse cx="${x + 12}" cy="${y + 20}" rx="8" ry="4.5" fill="${dark(lit(c), .6)}"/>`);
      });
      s.push(`<rect x="940" y="420" width="220" height="100" fill="${lit('#f4ecd8')}" stroke="${lit('#c6a24a')}" stroke-width="4"/><rect x="940" y="420" width="220" height="10" fill="${lit('#c6a24a')}"/><circle cx="1050" cy="470" r="14" fill="none" stroke="${lit('#c6a24a')}" stroke-width="3"/>`);
      break;
    }
    case 'terrarium': {
      if(st.v2){ s.push(tdBelHomeV2(lit, L)); break; }
      const glass = lit('#bfe3da');
      [[930, 80, 230, 120], [930, 220, 110, 130], [1050, 220, 110, 130], [930, 370, 230, 150]].forEach(([x, y, w, h], k) => {
        s.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${glass}" opacity=".5" stroke="${lit('#e3f2ee')}" stroke-width="3"/>`);
        for(let i = 0; i < 4; i++) s.push(`<path d="M${x + 20 + i * w / 4} ${y + h} q${(r() - .5) * 20} ${-h * .4} 0 ${-h * .7}" stroke="${lit(k === 1 ? '#7a9a3a' : '#3f8a5e')}" stroke-width="4" fill="none"/>`);
        s.push(`<rect x="${x}" y="${y + h - 10}" width="${w}" height="10" fill="${lit(k === 3 ? '#5aa3a0' : '#8a6a45')}" opacity=".8"/>`);
      });
      s.push(`<ellipse class="rm-swim" cx="1040" cy="450" rx="12" ry="6" fill="${lit('#e88f5a')}"/><ellipse class="rm-swim" style="animation-delay:-3s" cx="1000" cy="480" rx="8" ry="4" fill="${lit('#5aa3e8')}"/>`);
      s.push(`<path d="M960 330 q10 -8 22 -2 q8 4 16 0" stroke="${lit('#6a8a3a')}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="1000" cy="326" r="3" fill="${lit('#2a3a2a')}"/>`);
      s.push(`<path d="M1080 330 l10 -16 l10 16Z" fill="${lit('#c9a24a')}"/>`);
      break;
    }
    case 'kitchen': {
      const wood = lit('#7a5434');
      s.push(`<rect x="920" y="380" width="260" height="140" fill="${lit('#e9d9bd')}" stroke="${wood}" stroke-width="3"/><rect x="920" y="372" width="260" height="10" fill="${wood}"/><rect x="930" y="400" width="110" height="100" fill="${dark(lit('#e9d9bd'), .06)}" stroke="${wood}"/><rect x="1060" y="400" width="110" height="100" fill="${dark(lit('#e9d9bd'), .06)}" stroke="${wood}"/>`);
      s.push(`<rect x="920" y="220" width="260" height="8" fill="${wood}"/><rect x="920" y="120" width="260" height="8" fill="${wood}"/>`);
      for(let k = 0; k < 6; k++){ const x = 930 + k * 42, h = 50 + r() * 30, col = ['#c97b3a', '#9fb34a', '#d6b25a', '#b2483a', '#7a8f3a', '#e0a050'][k]; s.push(`<rect x="${x}" y="${220 - h}" width="32" height="${h}" rx="7" fill="${lit('#e9e4d8')}" opacity=".85"/><rect x="${x + 3}" y="${220 - h * .7}" width="26" height="${h * .7 - 3}" rx="5" fill="${lit(col)}"/><rect x="${x + 4}" y="${220 - h - 7}" width="24" height="8" fill="${wood}"/>`); }
      for(let k = 0; k < 7; k++){ const x = 940 + k * 34, c = ['#c9a24a', '#b2483a', '#8a9a3a', '#e0c060', '#a05a3a', '#7a8a3a', '#d6b25a'][k]; s.push(`<line x1="${x}" y1="128" x2="${x}" y2="${142 + (k % 3) * 6}" stroke="${wood}"/><ellipse cx="${x}" cy="${160 + (k % 3) * 6}" rx="8" ry="${16 + (k % 2) * 6}" fill="${lit(c)}"/>`); }
      s.push(`<path d="M1000 372 L1060 372 L1054 340 L1006 340Z" fill="${lit('#55595f')}"/><path d="M1016 336 q5 -14 0 -26 M1040 336 q5 -14 0 -26" stroke="#ffffff" stroke-width="2.5" fill="none" opacity=".5" class="rm-steam"/>`);
      break;
    }
    case 'icecorner': {
      // 氷彫刻と、氷のブロックの棚
      const ice = lit('#f4fbff');
      s.push(`<rect x="940" y="420" width="220" height="100" fill="${lit('#cfe1ec')}"/><rect x="940" y="420" width="220" height="2" fill="#ffffff" opacity=".6"/>`);
      s.push(`<path d="M990 420 L1000 330 L1030 290 L1050 250 L1060 300 L1090 330 L1100 420Z" fill="${ice}" opacity=".9" stroke="#ffffff" stroke-width="2"/><path d="M1030 290 L1050 250 L1070 260 L1060 300Z" fill="${lit('#dcefff')}"/>`);
      s.push(`<path d="M1120 420 L1124 370 Q1140 330 1156 370 L1160 420Z" fill="${lit('#eaf6fd')}" opacity=".9" stroke="#ffffff"/>`);
      s.push(`<rect x="940" y="120" width="220" height="6" fill="#ffffff" opacity=".6"/><path d="M960 120 l10 -30 l10 30Z M1010 120 l6 -20 l6 20Z" fill="${ice}" opacity=".85"/>`);
      break;
    }
    case 'waterpipe': {
      // ルハータの高床の家：透明な送水パイプと、貝の飾り
      if(st.v2){ s.push(tdTasHomeV2(lit, L)); break; }
      s.push(`<rect x="0" y="12" width="1200" height="20" rx="10" fill="#cfefff" opacity=".35" stroke="#ffffff" stroke-opacity=".6"/><rect x="0" y="16" width="1200" height="12" rx="6" fill="url(#rm-water)" class="rm-waterflow"/>`);
      s.push(`<rect x="1150" y="12" width="20" height="508" rx="10" fill="#cfefff" opacity=".35" stroke="#ffffff" stroke-opacity=".6"/><rect x="1154" y="20" width="12" height="500" fill="#7fe8ff" opacity=".35" class="rm-bubble"/>`);
      for(let k = 0; k < 6; k++) s.push(`<circle class="rm-bubble" style="animation-delay:-${k * .9}s" cx="1160" cy="${480 - k * 70}" r="2.5" fill="#ffffff" opacity=".7"/>`);
      s.push(`<rect x="940" y="400" width="190" height="120" fill="${lit('#c9b08a')}" stroke="${lit('#2f5f78')}" stroke-width="3"/><rect x="940" y="392" width="190" height="10" fill="${lit('#2f5f78')}"/>`);
      s.push(`<path d="M960 392 Q974 360 1004 366 Q1024 372 1016 392Z" fill="${lit('#f0d6c0')}"/><path d="M1040 392 l8 -40 l8 22 l8 -30 l8 30 l8 -18 l6 36Z" fill="${lit('#e88a7a')}"/><path d="M1094 392 Q1086 368 1106 360 Q1124 368 1118 392Z" fill="${lit('#f4e2cc')}"/>`);
      s.push(`<path d="M940 90 Q1040 140 1130 90" stroke="${lit('#c9b08a')}" stroke-width="2" fill="none"/><path d="M960 100 L980 160 M1000 112 L1010 170 M1040 116 L1040 176 M1080 112 L1070 170 M1110 100 L1096 160 M950 140 Q1040 190 1120 140" stroke="${lit('#c9b08a')}" stroke-width="1.4" fill="none" opacity=".8"/>`);
      break;
    }
    case 'lounge': {
      if(st.v2){ s.push(tdFumLoungeV2(lit, L, now)); break; }
      // 多文化が混ざったソファと、空景ドリンク
      const sofa = lit('#9aa8c8');
      s.push(`<rect x="930" y="420" width="250" height="70" rx="14" fill="${sofa}"/><rect x="930" y="380" width="250" height="56" rx="14" fill="${dark(sofa, .08)}"/><rect x="936" y="486" width="10" height="30" fill="${dark(sofa, .3)}"/><rect x="1164" y="486" width="10" height="30" fill="${dark(sofa, .3)}"/>`);
      [['#e3462e', 960], ['#e3c22e', 1010], ['#3ab36a', 1060], ['#9b4ad6', 1110], ['#2e7de3', 1150]].forEach(([c, x], k) => s.push(`<rect x="${x - 20}" y="${386 + (k % 2) * 6}" width="40" height="36" rx="8" fill="${lit(c)}" transform="rotate(${(k - 2) * 6} ${x} 404)"/><path d="M${x - 14} ${398 + (k % 2) * 6} h28 M${x - 14} ${408 + (k % 2) * 6} h28" stroke="#ffffff" stroke-width="1.5" opacity=".5" transform="rotate(${(k - 2) * 6} ${x} 404)"/>`));
      s.push(`<rect x="950" y="150" width="200" height="120" rx="60" fill="none" stroke="${lit('#e0c21a')}" stroke-width="5" opacity=".7"/><circle cx="1050" cy="210" r="14" fill="${lit('#e0c21a')}" opacity=".6"/>`);
      break;
    }
    default: {
      s.push(`<path d="M1040 520 L1120 520 L1110 450 L1050 450Z" fill="${lit('#6b5a4a')}"/>`);
      [[-50, 180], [-10, 240], [30, 200]].forEach(([dx, len]) => s.push(`<path d="M1080 450 q${dx} ${-len * .5} ${dx * 1.3} ${-len}" stroke="${lit('#2f7550')}" stroke-width="5" fill="none"/><ellipse cx="${1080 + dx * 1.3}" cy="${450 - len}" rx="18" ry="8" fill="${lit('#3f8a5e')}"/>`));
    }
  }
  const shift = { tokonoma:28, hotelbed:st.v2 ? 0 : 30, kitchen:20 }[st.feature] || 0;
  return shift ? `<g transform="translate(${shift} 0)">${s.join('')}</g>` : s.join('');
}

/* ---------- 壁の小物（窓の左側） ---------- */
function tdWallProps(st, id, lit, dark, accent, L){
  const s = [];
  const has = p => st.props.includes(p);
  if(has('catwalk')){
    // 天井近くを渡る猫の通り道と、そこを歩く猫
    s.push(`<rect x="0" y="22" width="1200" height="9" rx="4" fill="${lit('#d9c7a6')}"/><rect x="0" y="31" width="1200" height="3" fill="#000" opacity=".06"/>`);
    for(let x = 60; x < 1200; x += 180) s.push(`<rect x="${x}" y="31" width="6" height="12" fill="${lit('#c9b493')}"/>`);
    if(st.v2) s.push(`<g class="rm-catwalk">${tdCatV2(20, 22, .75, { pose:'walk', c:lit('#5a5d66'), tabby:true })}</g>`);
    else {
    const c = lit('#5a5d66');
    s.push(`<g class="rm-catwalk"><path d="M0 22 Q-2 6 14 4 L40 4 Q50 4 50 14 L50 22Z" fill="${c}"/><circle cx="54" cy="6" r="8" fill="${c}"/><path d="M50 0 l2 -8 l5 6Z M57 -1 l5 -6 l1 8Z" fill="${c}"/><path d="M0 10 q-16 -4 -18 -16" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="6" y="18" width="4" height="6" fill="${c}"/><rect x="38" y="18" width="4" height="6" fill="${c}"/></g>`);
    }
  }
  if(has('smallclocks') && st.v2){
    // 窓の左の細い壁：レギュレーター（細長い振り子の掛け時計）と、真鍮の丸い時計
    const nw = new Date(), brass = lit('#b08a4a'), wd = lit('#5a3e26'), wdL = lit('#7a5636');
    const hands = (x, y, rr) => { const hr = ((nw.getHours() % 12) + nw.getMinutes() / 60) / 12 * 6.283, mn = nw.getMinutes() / 60 * 6.283; return `<line x1="${x}" y1="${y}" x2="${(x + Math.sin(hr) * rr * .5).toFixed(1)}" y2="${(y - Math.cos(hr) * rr * .5).toFixed(1)}" stroke="#1a1a1a" stroke-width="1.6" stroke-linecap="round"/><line x1="${x}" y1="${y}" x2="${(x + Math.sin(mn) * rr * .78).toFixed(1)}" y2="${(y - Math.cos(mn) * rr * .78).toFixed(1)}" stroke="#1a1a1a" stroke-width="1" stroke-linecap="round"/>`; };
    s.push(`<rect x="8" y="66" width="34" height="170" rx="3" fill="${wd}"/><path d="M6 66 Q25 50 44 66Z" fill="${wdL}"/><circle cx="25" cy="88" r="13" fill="${lit('#f6efe0')}" stroke="${brass}" stroke-width="2"/>${hands(25, 88, 13)}`);
    s.push(`<rect x="13" y="108" width="24" height="112" rx="2" fill="${lit('#2a1e14')}"/><g class="rm-pendulum" style="transform-origin:25px 110px"><line x1="25" y1="110" x2="25" y2="196" stroke="${brass}" stroke-width="1.2"/><circle cx="25" cy="200" r="7" fill="${brass}"/><circle cx="23" cy="198" r="2" fill="#fff" opacity=".4"/></g><rect x="13" y="108" width="6" height="112" fill="#fff" opacity=".1"/><rect x="6" y="234" width="38" height="6" rx="2" fill="${wdL}"/>`);
    s.push(`<circle cx="25" cy="282" r="15" fill="${brass}"/><circle cx="25" cy="282" r="12" fill="${lit('#f2ead8')}"/>${hands(25, 282, 12)}<circle cx="21" cy="278" r="3" fill="#fff" opacity=".35"/>`);
  }
  else if(has('smallclocks')){
    const brass = lit('#b08a4a');
    [[24, 100, 16], [22, 160, 11], [26, 210, 14]].forEach(([x, y, rr]) => {
      const mn = (now => now)(0);
      s.push(`<circle cx="${x}" cy="${y}" r="${rr}" fill="${lit('#f6efe0')}" stroke="${brass}" stroke-width="2.5"/><line x1="${x}" y1="${y}" x2="${x + rr * .4}" y2="${y - rr * .5}" stroke="#1a2233" stroke-width="1.5"/><line x1="${x}" y1="${y}" x2="${x}" y2="${y - rr * .75}" stroke="#1a2233" stroke-width="1.2"/>`);
    });
  }
  if(has('notes') && st.v2) s.push(tdBelWallV2(lit));
  if(has('clutter') && st.v2) s.push(tdMaiWallV2(lit));
  if(has('gear') && st.v2) s.push(tdKyuWallV2(lit));
  else if(has('gear')){
    const c = lit('#9a7a4a');
    let teeth = '';
    for(let i = 0; i < 12; i++) teeth += `<rect x="-6" y="-48" width="12" height="12" fill="${c}" transform="rotate(${i * 30})"/>`;
    s.push(`<g transform="translate(22 120)"><g class="rm-gear">${teeth}<circle r="40" fill="${c}"/><circle r="13" fill="${lit('#dcc6a0')}"/></g></g>`);
  }
  if(has('map') && !st.v2) s.push(`<rect x="6" y="210" width="34" height="70" fill="${lit('#e8d6ac')}" stroke="${lit('#7a5a3a')}" stroke-width="2"/><path d="M10 230 q8 -6 14 2 t12 -4 M10 252 q10 6 16 -4" stroke="${lit('#7a5a3a')}" stroke-width="1.5" fill="none"/>`);
  if(has('datapanel')){
    s.push(`<rect x="6" y="70" width="36" height="300" rx="3" fill="#0f1a2c"/>`);
    for(let y = 84; y < 360; y += 12) s.push(`<rect x="12" y="${y}" width="${6 + (y * 7 % 22)}" height="3" fill="#4FDAE0" opacity="${(.3 + (y % 5) / 10).toFixed(2)}"/>`);
  }
  if(has('pipes') && st.v2) s.push(tdGarPipesV2(lit));
  else if(has('pipes')){
    const p = lit('#4f545b'), p2 = lit('#62686f');
    s.push(`<rect x="8" y="0" width="16" height="520" fill="${p}"/><rect x="30" y="0" width="10" height="520" fill="${p2}"/><rect x="4" y="120" width="24" height="10" fill="${dark(p, .3)}"/><rect x="26" y="300" width="18" height="10" fill="${dark(p, .3)}"/>`);
    s.push(`<rect x="0" y="18" width="1200" height="14" fill="${p}"/><circle cx="34" cy="200" r="14" fill="${lit('#e9e4d8')}" stroke="${dark(p, .3)}" stroke-width="3"/><line x1="34" y1="200" x2="41" y2="191" stroke="#b03a2e" stroke-width="2"/>`);
  }
  if(has('frames')) s.push(`<rect x="6" y="90" width="36" height="46" fill="${lit('#fbf7ef')}" stroke="${lit('#c9a24a')}" stroke-width="3"/><circle cx="24" cy="110" r="8" fill="${lit('#2e7de3')}" opacity=".8"/>`);
  if(has('feather')) s.push(`<path d="M24 110 C40 140 40 190 24 230 C16 190 16 140 24 110Z" fill="${lit('#f4f6f8')}" stroke="${lit('#b8c2cf')}" stroke-width="1.5"/><line x1="24" y1="112" x2="24" y2="250" stroke="${lit('#8a96a8')}" stroke-width="1.5"/>`);
  if(has('gauge') && st.v2) s.push(tdFumGaugeV2(lit));
  else if(has('gauge')) s.push(`<circle cx="30" cy="120" r="22" fill="${lit('#ffffff')}" stroke="${lit('#b8c4d6')}" stroke-width="3"/><path d="M16 128 A16 16 0 0 1 44 128" stroke="${lit('#4f86c6')}" stroke-width="3" fill="none"/><line x1="30" y1="126" x2="39" y2="113" stroke="#1a2233" stroke-width="2"/>`);
  if(has('vines')){
    if(st.v2){
      // 壁の上の細い枝から、つるが垂れ下がる（ユーザーさん作の素材）
      // 壁に打った2つの金具で、細い枝を渡している
      [[24, 20], [136, 23]].forEach(([x, y]) => s.push(`<rect x="${x - 3}" y="${y - 2}" width="6" height="10" rx="1.5" fill="${lit('#8a7350')}"/><path d="M${x} ${y + 8} q0 5 -4 5" stroke="${lit('#6a5638')}" stroke-width="2" fill="none"/>`));
      s.push(`<path d="M-4 30 C40 26 90 34 150 30" stroke="${lit('#5a4430')}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`);
      [['vine1', 40, 175], ['vine3', 82, 120], ['vine2', 118, 150]].forEach(([n, x, h]) => s.push(tdPlant(n, x, 29 + h, h)));
    } else {
    s.push(`<path d="M0 10 C40 40 20 90 60 120 S120 150 150 200" stroke="${lit('#3f7a46')}" stroke-width="5" fill="none"/>`);
    for(let i = 0; i < 9; i++){ const x = 10 + i * 16, y = 30 + i * 18; s.push(`<ellipse cx="${x}" cy="${y}" rx="8" ry="4" fill="${lit(i % 2 ? '#4f9a58' : '#3f8a4e')}" transform="rotate(${30 + i * 10} ${x} ${y})"/>`); }
    }
  }
  return s.join('');
}

/* ---------- 薬草の棚（ラリアフルス・第2版） ---------- */
// 実物にならう：薬草は麻ひもで束ねて逆さに吊るして干す（ローズマリー・セージ・ラベンダー・タイム・ミント・カモミール）。
// 種子や乾いた葉はコルク栓のガラス瓶に。苗は縁のある素焼きの鉢に。
// 棚板は目の高さ（y≒300）より上なら下から見上げるので裏が見える。受け金具と壁への影をつける
function tdHerbShelvesV2(lit){
  const r = tdRand('herb-shelf');
  const s = [];
  const wd = lit('#6a4e2f'), wdD = tdMix(wd, '#000000', .35), iron = lit('#3a3633');
  const shelf = (y, under) => {
    s.push(`<rect x="934" y="${y + 6}" width="226" height="16" fill="#000" opacity=".12" filter="url(#rm-blur3)"/>`);
    [952, 1140].forEach(x => s.push(`<path d="M${x} ${y + 8} L${x} ${y + 30} L${x + 3} ${y + 30} L${x + 3} ${y + 11} L${x + 22} ${y + 11} L${x + 22} ${y + 8}Z" fill="${iron}"/><circle cx="${x + 1.5}" cy="${y + 24}" r="1.3" fill="${lit('#6a6560')}"/>`));
    s.push(`<rect x="930" y="${y}" width="230" height="9" fill="${wd}"/><rect x="930" y="${y}" width="230" height="1.5" fill="#fff" opacity=".18"/>`);
    if(under) s.push(`<rect x="932" y="${y + 9}" width="226" height="3" fill="${wdD}"/>`);
  };
  // 吊るした薬草の束
  s.push(`<rect x="930" y="66" width="230" height="5" rx="2.5" fill="${wd}"/><rect x="930" y="66" width="230" height="1.2" fill="#fff" opacity=".2"/>`);
  [[934, 62], [1152, 62]].forEach(([x, y]) => s.push(`<rect x="${x}" y="${y}" width="8" height="14" rx="2" fill="${iron}"/>`));
  const herbs = [
    { kind:'rosemary', c:'#4f6a4a' }, { kind:'sage', c:'#8a9a7e' }, { kind:'lavender', c:'#6a7a5a', tip:'#8a72b0' },
    { kind:'thyme', c:'#5a6a46' }, { kind:'mint', c:'#5f8a4e' }, { kind:'chamomile', c:'#6a8050', tip:'#f2efe2' }
  ];
  herbs.forEach((hb, i) => {
    const x = 950 + i * 37, ty = 96, len = 48 + r() * 18;
    s.push(`<path d="M${x - 4} 71 Q${x} 82 ${x + 4} 71" stroke="${lit('#b49a6a')}" stroke-width="1.2" fill="none"/><path d="M${x} 78 L${x} ${ty}" stroke="${lit('#b49a6a')}" stroke-width="1.2"/>`);
    const stems = [];
    for(let k = 0; k < 7; k++){ const a = Math.PI / 2 + (k - 3) * .11 + (r() - .5) * .08; stems.push([x + Math.cos(a) * len, ty + Math.sin(a) * len, a]); }
    stems.forEach(([ex, ey]) => s.push(`<path d="M${x} ${ty} Q${(x + ex) / 2 + (r() - .5) * 4} ${(ty + ey) / 2} ${ex.toFixed(1)} ${ey.toFixed(1)}" stroke="${lit('#6a5a3a')}" stroke-width=".9" fill="none"/>`));
    const leafC = lit(hb.c), leafL = lit(tdMix(hb.c, '#ffffff', .25));
    stems.forEach(([ex, ey, a]) => {
      for(let t = .25; t <= 1; t += hb.kind === 'thyme' ? .09 : .14){
        const px = x + (ex - x) * t, py = ty + (ey - ty) * t, side = (Math.round(t * 20) % 2 ? 1 : -1);
        if(hb.kind === 'rosemary') s.push(`<path d="M${px.toFixed(1)} ${py.toFixed(1)} l${(side * 5).toFixed(1)} ${(-1.5).toFixed(1)}" stroke="${leafC}" stroke-width="1.4" stroke-linecap="round"/>`);
        else if(hb.kind === 'sage' || hb.kind === 'mint') s.push(`<ellipse cx="${(px + side * 3.5).toFixed(1)}" cy="${py.toFixed(1)}" rx="${hb.kind === 'sage' ? 4.2 : 3.6}" ry="2" fill="${side > 0 ? leafC : leafL}" transform="rotate(${(side * 30 + 90 - a * 57).toFixed(0)} ${(px + side * 3.5).toFixed(1)} ${py.toFixed(1)})"/>`);
        else if(hb.kind === 'thyme') s.push(`<circle cx="${(px + side * 2).toFixed(1)}" cy="${py.toFixed(1)}" r="1.4" fill="${leafC}"/>`);
        else s.push(`<path d="M${px.toFixed(1)} ${py.toFixed(1)} l${(side * 3.5).toFixed(1)} -1" stroke="${leafC}" stroke-width="1.1" stroke-linecap="round"/>`);
      }
      if(hb.tip){
        if(hb.kind === 'lavender') s.push(`<path d="M${ex.toFixed(1)} ${(ey - 10).toFixed(1)} L${ex.toFixed(1)} ${(ey + 1).toFixed(1)}" stroke="${lit(hb.tip)}" stroke-width="3" stroke-linecap="round"/>`);
        else s.push(`<circle cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="3" fill="${lit(hb.tip)}"/><circle cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="1.3" fill="${lit('#e2b84a')}"/>`);
      }
    });
    s.push(`<rect x="${x - 3}" y="${ty - 3}" width="6" height="5" rx="1.5" fill="${lit('#b49a6a')}"/>`);
  });
  // 上の棚：コルク栓のガラス瓶（種子・乾いた葉）
  shelf(200, true);
  [['#c9a24a', 30, 'dots'], ['#8a5a3a', 24, 'leaf'], ['#6a8a3a', 34, 'leaf'], ['#b2483a', 26, 'dots'], ['#d6b25a', 30, 'dots']].forEach(([c, h, tex], k) => {
    const x = 944 + k * 43, w = 28, yb = 200, yt = yb - h;
    const glass = lit('#e8f0ee'), cont = lit(c);
    s.push(`<ellipse cx="${x + w / 2}" cy="${yb}" rx="${w / 2}" ry="2" fill="#000" opacity=".25"/>`);
    s.push(`<path d="M${x} ${yb - 3} L${x} ${yt + 8} Q${x} ${yt + 4} ${x + 4} ${yt + 4} L${x + w - 4} ${yt + 4} Q${x + w} ${yt + 4} ${x + w} ${yt + 8} L${x + w} ${yb - 3} Q${x + w} ${yb} ${x + w - 3} ${yb} L${x + 3} ${yb} Q${x} ${yb} ${x} ${yb - 3}Z" fill="${glass}" opacity=".35"/>`);
    const fy = yt + h * .38;
    s.push(`<path d="M${x + 1.5} ${fy} L${x + w - 1.5} ${fy} L${x + w - 1.5} ${yb - 3} Q${x + w - 1.5} ${yb - 1.5} ${x + w - 4} ${yb - 1.5} L${x + 4} ${yb - 1.5} Q${x + 1.5} ${yb - 1.5} ${x + 1.5} ${yb - 3}Z" fill="${cont}"/>`);
    let t = ''; for(let i = 0; i < 14; i++){ const px = x + 3 + r() * (w - 6), py = fy + 2 + r() * (yb - fy - 5); t += tex === 'dots' ? `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r=".8" fill="${tdMix(cont, '#000000', .3)}"/>` : `<path d="M${px.toFixed(1)} ${py.toFixed(1)} l3 -1" stroke="${tdMix(cont, '#000000', .3)}" stroke-width="1"/>`; }
    s.push(t);
    s.push(`<rect x="${x + 3}" y="${yt + 7}" width="2.5" height="${h - 11}" fill="#fff" opacity=".45"/>`);
    s.push(`<rect x="${x + 4}" y="${yt - 3}" width="${w - 8}" height="8" rx="1.5" fill="${lit('#b8935e')}"/><rect x="${x + 4}" y="${yt - 3}" width="${w - 8}" height="1.5" fill="#fff" opacity=".25"/>`);
    s.push(`<rect x="${x + 2}" y="${yt + 5}" width="${w - 4}" height="2" fill="${lit('#b49a6a')}"/>`);
    s.push(`<rect x="${x + 5}" y="${fy + 3}" width="${w - 10}" height="9" fill="${lit('#efe6d0')}"/><path d="M${x + 8} ${fy + 7.5} h${w - 16}" stroke="${lit('#7a6a50')}" stroke-width=".8"/>`);
  });
  // 下の棚（目の高さ）：素焼きの鉢の苗
  shelf(300, false);
  for(let k = 0; k < 4; k++){
    const x = 944 + k * 54, pw = 34, yb = 300, yt = 274;
    const ph2 = 46 + (k % 2) * 8;
    s.push(`<ellipse cx="${x + pw / 2}" cy="${yt + 1.5}" rx="${pw / 2 - 1}" ry="3" fill="${lit('#3a2a1e')}"/>`);
    s.push(tdPlant('leafplant', x + pw / 2 - 1, yt + ph2 * .17, ph2));
    s.push(`<path d="M${x + 3} ${yt + 5} L${x + pw - 3} ${yt + 5} L${x + pw - 6} ${yb} L${x + 6} ${yb}Z" fill="${lit('#a8653e')}"/><path d="M${x} ${yt} Q${x + pw / 2} ${yt + 4} ${x + pw} ${yt} L${x + pw} ${yt + 7} Q${x + pw / 2} ${yt + 11} ${x} ${yt + 7}Z" fill="${lit('#b8754a')}"/><path d="M${x + 8} ${yt + 9} L${x + 9} ${yb - 3}" stroke="#fff" stroke-width="2" opacity=".18"/><path d="M${x + pw - 9} ${yt + 9} L${x + pw - 10} ${yb - 3}" stroke="#000" stroke-width="3" opacity=".12"/>`);
  }
  return s.join('');
}

/* ---------- 机の上の小物 ---------- */
function tdDeskProps(st, id, lit, dark, accent, L){
  const s = [];
  const has = p => st.props.includes(p);
  if(has('tea')) s.push(`<path d="M560 438 L584 438 L581 452 L563 452Z" fill="${lit('#5a6a4a')}"/><path d="M566 432 q4 -8 0 -14 M576 432 q4 -8 0 -14" stroke="${lit('#d8dde4')}" stroke-width="1.5" fill="none" opacity=".6" class="rm-steam"/>`);
  if(has('scale') && st.v2) s.push(tdSanDeskV2(lit));
  else if(has('scale')){
    const g = lit('#c6a24a');
    s.push(`<rect x="588" y="400" width="4" height="52" fill="${g}"/><rect x="570" y="448" width="40" height="5" fill="${g}"/><line x1="556" y1="404" x2="624" y2="404" stroke="${g}" stroke-width="3"/><path d="M546 430 L566 430 L556 404Z" fill="none" stroke="${g}" stroke-width="1.5"/><path d="M614 430 L634 430 L624 404Z" fill="none" stroke="${g}" stroke-width="1.5"/><path d="M544 430 q12 10 24 0" fill="${g}"/><path d="M612 430 q12 10 24 0" fill="${lit('#e5e4e2')}"/>`);
  }
  if(has('pot') && st.v2){
    // 土鍋（伊賀焼のような黒褐色の釉、縁は飴色）を卓上の加熱板（IH）に載せる。火は使わない
    const ih = lit('#26282c'), body = lit('#4a3226'), bodyL = lit('#6e4a34'), rim = lit('#a8743e'), lid = lit('#3e2a20');
    s.push(`<ellipse cx="580" cy="454" rx="78" ry="6" fill="#000" opacity=".25"/><rect x="506" y="442" width="148" height="10" rx="4" fill="${ih}"/><rect x="506" y="442" width="148" height="2" rx="1" fill="#fff" opacity=".15"/><circle cx="636" cy="447" r="1.6" fill="${L < .5 ? '#ff9a5a' : lit('#c84a2a')}"/><rect x="616" y="446" width="12" height="2" rx="1" fill="${lit('#5a5e64')}"/>`);
    s.push(`<path d="M520 420 Q518 444 548 444 L612 444 Q642 444 640 420Z" fill="${body}"/><path d="M528 424 Q530 440 552 441" stroke="${bodyL}" stroke-width="4" fill="none" opacity=".6"/>`);
    s.push(`<path d="M510 418 Q508 412 518 412 L522 420 Z M650 418 Q652 412 642 412 L638 420Z" fill="${body}"/>`);
    s.push(`<rect x="516" y="414" width="128" height="8" rx="4" fill="${rim}"/><path d="M522 414 Q580 368 638 414Z" fill="${lid}"/><path d="M534 410 Q560 388 590 386" stroke="#fff" stroke-width="2.5" fill="none" opacity=".2"/><path d="M536 412 Q580 404 624 412" stroke="${rim}" stroke-width="1.4" fill="none" opacity=".7"/>`);
    s.push(`<ellipse cx="580" cy="388" rx="10" ry="4" fill="${rim}"/><rect x="574" y="380" width="12" height="8" rx="3" fill="${lid}"/><circle cx="604" cy="394" r="2" fill="#1a120e"/>`);
    s.push(`<g class="rm-steam-v2"><path d="M604 390 q-8 -14 2 -26 q8 -12 -2 -24" stroke="#ffffff" stroke-width="4" fill="none" opacity=".45" stroke-linecap="round"/></g><g class="rm-steam-v2" style="animation-delay:-1.4s"><path d="M590 384 q-6 -12 2 -22 q6 -10 -2 -20" stroke="#ffffff" stroke-width="3" fill="none" opacity=".35" stroke-linecap="round"/></g>`);
  }
  else if(has('pot')){
    s.push(`<ellipse cx="580" cy="452" rx="62" ry="8" fill="${dark(lit('#3a3a3a'), .2)}"/><path d="M522 410 L638 410 L630 450 L530 450Z" fill="${lit('#3f4248')}"/><rect x="514" y="406" width="132" height="8" rx="4" fill="${lit('#55595f')}"/><rect x="504" y="416" width="16" height="6" rx="3" fill="${lit('#55595f')}"/><rect x="640" y="416" width="16" height="6" rx="3" fill="${lit('#55595f')}"/>`);
    s.push(`<path d="M550 400 q6 -14 0 -26 M580 398 q6 -16 0 -30 M610 400 q6 -14 0 -26" stroke="#ffffff" stroke-width="3" fill="none" opacity=".55" stroke-linecap="round" class="rm-steam"/><ellipse cx="410" cy="448" rx="22" ry="6" fill="${lit('#f3ead9')}"/>`);
  }
  if(has('ship') && st.v2){
    // 帆船の模型（二本マストのスクーナー）：台座に載せ、船体は板張り、帆は少しふくらむ
    const hull = lit('#5a3e28'), hullL = lit('#7a5636'), sail = lit('#f2eee2'), sailS = lit('#ddd6c4'), mast = lit('#4a3624');
    s.push(`<rect x="566" y="446" width="64" height="6" rx="2" fill="${lit('#3e2e20')}"/><rect x="580" y="438" width="4" height="9" fill="${lit('#3e2e20')}"/><rect x="612" y="438" width="4" height="9" fill="${lit('#3e2e20')}"/>`);
    s.push(`<path d="M552 424 L644 424 Q640 436 626 440 L572 440 Q556 436 552 424Z" fill="${hull}"/><path d="M552 424 L644 424 L642 428 L554 428Z" fill="${hullL}"/><path d="M558 432 Q598 436 638 432" stroke="${lit('#3a2818')}" stroke-width=".8" fill="none"/><path d="M556 428 Q598 431 640 428" stroke="${lit('#c8a060')}" stroke-width="1.2" fill="none"/>`);
    s.push(`<path d="M644 424 L664 416" stroke="${mast}" stroke-width="1.6"/>`);
    s.push(`<line x1="584" y1="424" x2="584" y2="366" stroke="${mast}" stroke-width="2"/><line x1="614" y1="424" x2="614" y2="356" stroke="${mast}" stroke-width="2"/>`);
    s.push(`<path d="M586 370 Q600 390 590 420 L612 420 L612 364Z" fill="${sail}"/><path d="M616 360 Q632 384 622 420 L642 420 Q646 392 616 360Z" fill="${sailS}"/><path d="M582 376 Q574 396 580 420 L560 420 Q566 396 582 376Z" fill="${sail}"/>`);
    s.push(`<path d="M614 356 L664 416 M584 366 L556 424" stroke="${mast}" stroke-width=".6" opacity=".7"/><path d="M613 354 l8 3 l-8 3Z" fill="${lit('#2f5f78')}"/>`);
  }
  else if(has('ship')) s.push(`<path d="M548 440 L640 440 L628 452 L560 452Z" fill="${lit('#6b4f33')}"/><line x1="594" y1="440" x2="594" y2="386" stroke="${lit('#5a4632')}" stroke-width="2"/><path d="M596 390 L630 432 L596 432Z" fill="${lit('#f4f1e8')}"/><path d="M592 396 L566 432 L592 432Z" fill="${lit('#e8e2d2')}"/>`);
  if(has('notes') && st.v2) s.push(tdBelDeskV2(lit));
  else if(has('notes')) s.push(`<rect x="540" y="412" width="100" height="40" rx="3" fill="${lit('#bfe3da')}" opacity=".6" stroke="${lit('#e3f2ee')}" stroke-width="2"/><path d="M552 452 q4 -20 0 -32 M600 452 q-4 -16 2 -28" stroke="${lit('#3f8a5e')}" stroke-width="3" fill="none"/><ellipse class="rm-swim" cx="584" cy="432" rx="6" ry="3.5" fill="${lit('#e8b45a')}"/>`);
  if(has('lens')) s.push(`<circle cx="580" cy="440" r="11" fill="none" stroke="${lit('#b08a4a')}" stroke-width="3"/><line x1="588" y1="448" x2="604" y2="452" stroke="${lit('#6b4f33')}" stroke-width="4"/><path d="M620 452 Q612 430 630 422 L646 422 Q660 430 652 452Z" fill="${lit('#b9774a')}"/>`);
  if(has('parts')){
    for(let k = 0; k < 4; k++) s.push(`<circle cx="${560 + k * 22}" cy="440" r="${5 + k % 2 * 3}" fill="none" stroke="${lit('#b08a4a')}" stroke-width="2"/>`);
    s.push(`<rect x="640" y="436" width="20" height="8" fill="${lit('#6b7078')}"/>`);
  }
  if(has('repair') && st.v2){
    // 修理中の置き時計（裏ぶたを外して、中の機械が見える）と、開いた懐中時計、ルーペとピンセット
    const brass = lit('#b08a4a'), brassD = lit('#8a6a32'), wood = lit('#5a3a22'), woodL = lit('#7a5232');
    // 置き時計（ナポレオンハット型の木の箱）
    s.push(`<ellipse cx="595" cy="452" rx="62" ry="4" fill="#000" opacity=".22"/><rect x="540" y="438" width="110" height="12" rx="2" fill="${wood}"/><path d="M546 438 L546 412 Q546 388 570 384 Q595 368 620 384 Q644 388 644 412 L644 438Z" fill="${woodL}"/><path d="M552 436 L552 414 Q552 394 572 390 Q595 376 618 390 Q638 394 638 414 L638 436Z" fill="${lit('#2a1e14')}"/>`);
    // 中の機械：真鍮の地板と歯車
    s.push(`<rect x="562" y="394" width="66" height="40" rx="4" fill="${brassD}"/>`);
    [[580, 412, 13, 'rm-gear-sm'], [604, 406, 9, 'rm-gear-rev'], [614, 424, 7, 'rm-gear-sm'], [588, 428, 6, 'rm-gear-rev']].forEach(([x, y, rr, cls]) => { let t = ''; const n = Math.round(rr * 1.6); for(let i = 0; i < n; i++) t += `<rect x="${x - 1}" y="${y - rr - 2}" width="2" height="3" fill="${brass}" transform="rotate(${(i * 360 / n).toFixed(1)} ${x} ${y})"/>`; s.push(`<g class="${cls}" style="transform-origin:${x}px ${y}px">${t}<circle cx="${x}" cy="${y}" r="${rr}" fill="${brass}"/><circle cx="${x}" cy="${y}" r="${rr * .7}" fill="none" stroke="${brassD}" stroke-width="1"/>${[0, 1, 2, 3].map(k => `<line x1="${x}" y1="${y}" x2="${(x + Math.cos(k * 1.57) * rr * .7).toFixed(1)}" y2="${(y + Math.sin(k * 1.57) * rr * .7).toFixed(1)}" stroke="${brassD}" stroke-width="1.2"/>`).join('')}<circle cx="${x}" cy="${y}" r="1.6" fill="${lit('#c84a4a')}"/></g>`); });
    s.push(`<g class="rm-pendulum" style="transform-origin:595px 430px"><line x1="595" y1="430" x2="595" y2="436" stroke="${brass}" stroke-width="1"/></g>`);
    // 名前札
    s.push(`<line x1="644" y1="400" x2="656" y2="420" stroke="${lit('#7a6a50')}" stroke-width=".8"/><rect x="650" y="420" width="34" height="13" rx="2" fill="${lit('#f1e6cc')}" transform="rotate(10 650 420)"/><text x="654" y="430" class="rm-t rm-t-tag" fill="${lit('#5a4632')}" transform="rotate(10 650 420)">ミルカ</text>`);
    // 開いた懐中時計とルーペ、ピンセット
    s.push(`<ellipse cx="514" cy="448" rx="14" ry="4" fill="${brass}"/><ellipse cx="514" cy="447" rx="11" ry="3" fill="${lit('#f2ead8')}"/><path d="M500 446 Q506 434 514 433 Q522 434 528 446" fill="${brassD}"/><circle cx="514" cy="431" r="2" fill="${brass}"/>`);
    s.push(`<path d="M694 451 L734 444" stroke="${lit('#9aa0a6')}" stroke-width="1.4"/><path d="M694 452 L734 447" stroke="${lit('#7a8086')}" stroke-width="1.4"/><ellipse cx="676" cy="446" rx="9" ry="6" fill="${lit('#1e1e1e')}"/><ellipse cx="676" cy="444" rx="6" ry="3" fill="${lit('#6a8a9a')}" opacity=".7"/>`);
  }
  else if(has('repair')){
    // 修理中の古い機械：ふたを開けて歯車が見えている。名前札つき
    const brass = lit('#b08a4a'), wood = lit('#6b4f33');
    s.push(`<rect x="540" y="400" width="110" height="48" rx="4" fill="${wood}"/><rect x="546" y="406" width="98" height="36" rx="2" fill="${lit('#3a2a1c')}"/><path d="M540 400 L560 370 L670 370 L650 400Z" fill="${lit('#8a6a45')}"/>`);
    [[566, 424, 12], [590, 418, 8], [612, 428, 10], [632, 420, 6]].forEach(([x, y, rr], k) => { let t = ''; for(let i = 0; i < 8; i++) t += `<rect x="${x - 1.5}" y="${y - rr - 3}" width="3" height="4" fill="${brass}" transform="rotate(${i * 45} ${x} ${y})"/>`; s.push(`<g class="${k % 2 ? 'rm-gear-rev' : 'rm-gear-sm'}" style="transform-origin:${x}px ${y}px">${t}<circle cx="${x}" cy="${y}" r="${rr}" fill="${brass}"/><circle cx="${x}" cy="${y}" r="${rr * .35}" fill="${lit('#3a2a1c')}"/></g>`); });
    s.push(`<line x1="650" y1="404" x2="662" y2="424" stroke="${lit('#7a6a50')}" stroke-width=".8"/><rect x="656" y="424" width="34" height="13" rx="2" fill="${lit('#f1e6cc')}" transform="rotate(10 656 424)"/><text x="660" y="434" class="rm-t rm-t-tag" fill="${lit('#5a4632')}" transform="rotate(10 656 424)">ミルカ</text>`);
    s.push(`<path d="M520 452 l14 -4 l3 4Z" fill="${lit('#6b7078')}"/><circle cx="694" cy="446" r="4" fill="none" stroke="${brass}" stroke-width="1.5"/>`);
  }
  if(has('bowls') && st.v2){
    // 温かいご飯：湯気の立つ白飯の茶碗、汁椀、小皿のおかず。箸は箸置きに載せて机の上に寝かせる
    const glaze = lit('#e8dcc4'), glazeD = lit('#c8b496'), urushi = lit('#6a1e18'), urushiL = lit('#9a3a2a');
    // 茶碗と白飯
    s.push(`<ellipse cx="690" cy="452" rx="20" ry="3" fill="#000" opacity=".2"/><path d="M670 432 Q672 452 690 452 Q708 452 710 432Z" fill="${glaze}"/><path d="M672 438 Q690 444 708 438" stroke="${lit('#4a6a8a')}" stroke-width="1.5" fill="none" opacity=".7"/><rect x="683" y="450" width="14" height="3" rx="1" fill="${glazeD}"/>`);
    s.push(`<path d="M670 432 Q676 420 690 419 Q704 420 710 432Z" fill="${lit('#fbf8f0')}"/>${[[680, 428], [688, 423], [697, 427], [692, 430], [684, 425], [702, 430]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2" ry="1" fill="${lit('#e8e2d4')}"/>`).join('')}`);
    // 汁椀（朱の漆）
    s.push(`<ellipse cx="730" cy="452" rx="16" ry="2.5" fill="#000" opacity=".2"/><path d="M714 436 Q716 452 730 452 Q744 452 746 436Z" fill="${urushi}"/><ellipse cx="730" cy="436" rx="16" ry="3.5" fill="${lit('#b0703a')}"/><ellipse cx="727" cy="435.5" rx="5" ry="1.4" fill="${lit('#e8d8a0')}"/><path d="M716 440 Q720 448 728 450" stroke="${urushiL}" stroke-width="1.5" fill="none" opacity=".6"/>`);
    // 湯気
    [[688, 0], [730, 1.2]].forEach(([x, d]) => s.push(`<g class="rm-steam-v2" style="animation-delay:-${d}s"><path d="M${x} 416 q-5 -9 1 -17 q5 -8 -1 -16" stroke="#ffffff" stroke-width="2.5" fill="none" opacity=".45" stroke-linecap="round"/></g>`));
    // 箸置きと箸（机の上に寝かせる）
    s.push(`<ellipse cx="702" cy="456" rx="5" ry="2" fill="${lit('#d8d0c0')}"/><path d="M668 457 L736 452" stroke="${lit('#4a2a1a')}" stroke-width="2" stroke-linecap="round"/><path d="M668 459 L736 455" stroke="${lit('#5a3422')}" stroke-width="2" stroke-linecap="round"/>`);
    // 小皿のおかず（煮物）を鍋の左に
    s.push(`<ellipse cx="486" cy="450" rx="18" ry="4" fill="${glaze}"/><ellipse cx="486" cy="449" rx="13" ry="2.6" fill="${glazeD}"/><circle cx="481" cy="446" r="3.5" fill="${lit('#c87a3a')}"/><circle cx="489" cy="445" r="3" fill="${lit('#a85a2a')}"/><path d="M490 447 l6 -4" stroke="${lit('#5a8a3a')}" stroke-width="2"/>`);
  }
  else if(has('bowls')){
    // 取り皿と箸、湯のみ
    [[440, 0], [740, 0]].forEach(([x]) => s.push(`<ellipse cx="${x}" cy="448" rx="24" ry="6" fill="${lit('#f3ead9')}"/><path d="M${x - 18} 446 Q${x} 462 ${x + 18} 446Z" fill="${lit('#e9dcc4')}"/><line x1="${x + 14}" y1="440" x2="${x + 40}" y2="446" stroke="${lit('#7a5434')}" stroke-width="2"/><line x1="${x + 16}" y1="437" x2="${x + 42}" y2="443" stroke="${lit('#7a5434')}" stroke-width="2"/>`));
    s.push(`<path d="M686 436 L702 436 L700 452 L688 452Z" fill="${lit('#c97b3a')}"/>`);
  }
  if(has('catdesk') && st.v2){
    // 机の上で端末を見ている猫（クリーム色）
    s.push(tdCatV2(670, 452, 1, { pose:'sit', c:lit('#ece2d0'), d:lit('#c8b496'), eye:'#7ab0d8', wag:true }));
  }
  else if(has('catdesk')){
    // 机の上で端末を見ている猫
    const c = lit('#e9e2d6');
    s.push(`<path d="M660 452 Q654 420 670 408 Q688 420 684 452Z" fill="${c}"/><circle cx="671" cy="402" r="11" fill="${c}"/><path d="M662 396 l2 -10 l6 6Z M674 392 l6 -6 l2 10Z" fill="${c}"/><path d="M684 448 q20 2 16 -22" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round" class="rm-tail" style="transform-origin:684px 448px"/>`);
  }
  if(has('chips') && !st.v2){
    // 黄金と白金のチップ
    [[560, '#d4af37'], [584, '#e5e4e2'], [608, '#d4af37']].forEach(([x, c], k) => { for(let i = 0; i < 5 + k; i++) s.push(`<ellipse cx="${x}" cy="${448 - i * 4}" rx="10" ry="3.2" fill="${lit(c)}" stroke="${tdMix(lit(c), '#000', .3)}" stroke-width=".8"/>`); });
  }
  if(has('cards') && !st.v2){
    [[-20, '#f6f2ea'], [-8, '#f6f2ea'], [4, '#f6f2ea']].forEach(([rot, c]) => s.push(`<rect x="640" y="430" width="18" height="24" rx="2" fill="${lit(c)}" stroke="${lit('#c9a24a')}" stroke-width="1" transform="rotate(${rot} 649 452)"/>`));
  }
  if(has('violin') && st.v2) s.push(tdOrgDeskV2(lit));
  else if(has('violin')){
    const w = lit('#b0602d'), d = lit('#6a3418');
    s.push(`<g transform="rotate(-18 600 440)"><path d="M600 452 C584 452 582 438 590 430 C582 424 586 412 596 410 C592 404 596 398 604 398 C612 398 616 404 612 410 C622 412 626 424 618 430 C626 438 624 452 608 452Z" fill="${w}" stroke="${d}" stroke-width="1.2"/><rect x="602" y="356" width="4" height="44" fill="${d}"/><path d="M604 356 q6 -4 4 -10 q-6 -2 -6 4" fill="${d}"/></g><line x1="540" y1="430" x2="660" y2="414" stroke="${lit('#3a2a20')}" stroke-width="1.5"/>`);
  }
  if(has('brushes') && !st.v2){
    s.push(`<path d="M680 452 L700 452 L698 426 L682 426Z" fill="${lit('#e9e4d8')}"/>`);
    ['#e3462e', '#2e7de3', '#e3c22e', '#141414'].forEach((c, k) => s.push(`<line x1="${684 + k * 4}" y1="428" x2="${680 + k * 6}" y2="${396 - k * 3}" stroke="${lit('#8a6a45')}" stroke-width="2"/><circle cx="${680 + k * 6}" cy="${394 - k * 3}" r="2.4" fill="${lit(c)}"/>`));
  }
  if(has('digtools')){
    // 発掘道具：刷毛とこて、記録用の方眼の板
    s.push(`<rect x="660" y="440" width="44" height="12" fill="${lit('#f0e6d0')}" transform="rotate(-4 682 446)"/><path d="M662 440 h40 M662 446 h40 M672 438 v12 M684 438 v12 M696 438 v12" stroke="${lit('#b8a888')}" stroke-width=".6"/>`);
    s.push(`<rect x="520" y="444" width="30" height="5" rx="2" fill="${lit('#8a6a45')}"/><path d="M550 441 l10 0 l2 11 l-12 0Z" fill="${lit('#c9a07a')}"/><path d="M500 452 l14 -10 l4 4 l-16 8Z" fill="${lit('#8a8f96')}"/><rect x="514" y="438" width="10" height="4" rx="2" fill="${lit('#6b4f33')}" transform="rotate(-35 519 440)"/>`);
  }
  if(has('skydrink') && st.v2) s.push(tdFumDeskV2(lit));
  else if(has('skydrink')) s.push(`<path d="M590 410 L614 410 L610 452 L594 452Z" fill="url(#rm-sky)" stroke="#ffffff" stroke-width="1.5" opacity=".9"/><circle cx="602" cy="420" r="3" fill="#ffe066"/>`);
  if(has('clutter') && st.v2) s.push(tdMaiDeskV2(lit));
  else if(has('clutter')){
    // 机の上も散らかっている
    s.push(`<rect x="520" y="440" width="26" height="12" fill="${lit('#c9a7b8')}" transform="rotate(-12 533 446)"/><path d="M570 452 L576 420 L586 420 L590 452Z" fill="${lit('#e8c8d8')}" opacity=".7"/><path d="M610 452 l30 -4 l-4 4Z" fill="${lit('#8a7480')}"/><ellipse cx="660" cy="450" rx="10" ry="3" fill="${lit('#7a5a68')}"/>`);
  }
  return s.join('');
}

/* ---------- 床・窓辺 ---------- */
function tdFloorProps(st, id, lit, dark, accent, L, h, g){
  const s = [];
  const has = p => st.props.includes(p);
  const WX = g.WX;
  if(has('plant')) s.push(`<path d="M${WX + 30} 432 L${WX + 56} 432 L${WX + 52} 452 L${WX + 34} 452Z" fill="${lit('#6b5a4a')}"/><path d="M${WX + 43} 432 C${WX + 30} 410 ${WX + 20} 404 ${WX + 16} 396 M${WX + 43} 432 C${WX + 48} 410 ${WX + 58} 402 ${WX + 68} 398 M${WX + 43} 432 C${WX + 42} 414 ${WX + 40} 404 ${WX + 43} 392" stroke="${lit('#4f8a5c')}" stroke-width="4" stroke-linecap="round" fill="none"/>`);
  if(has('cat') && st.v2){
    // 窓辺の灰色の猫：夜は丸くなって眠り、昼は外を見ている
    const c = lit('#8a8f98');
    s.push(h >= 21 || h < 6 ? tdCatV2(WX + (g.catX || 90), 437, 1.05, { pose:'loaf', c, sleep:true, tabby:true }) : tdCatV2(WX + (g.catX || 88), 437, 1.1, { pose:'sit', c, tabby:true, eye:'#c8c040', flip:true }));
  }
  else if(has('cat')){
    const c = lit('#8a8f98');
    if(h >= 21 || h < 6) s.push(`<ellipse cx="${WX + 90}" cy="434" rx="30" ry="14" fill="${c}"/><circle cx="${WX + 66}" cy="430" r="11" fill="${c}"/><path d="M${WX + 58} 422 l3 -9 l5 7Z M${WX + 68} 420 l4 -8 l3 9Z" fill="${c}"/><path d="M${WX + 118} 438 q14 6 4 -8" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>`);
    else s.push(`<path d="M${WX + 74} 446 Q${WX + 70} 410 ${WX + 86} 396 Q${WX + 104} 410 ${WX + 100} 446Z" fill="${c}"/><circle cx="${WX + 87}" cy="390" r="12" fill="${c}"/><path d="M${WX + 77} 382 l2 -11 l7 7Z M${WX + 90} 378 l7 -7 l2 11Z" fill="${c}"/><path class="rm-tail" style="transform-origin:${WX + 100}px 440px" d="M${WX + 100} 440 q24 -4 20 -30" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  }
  if(has('dog') && !st.v2){
    // 雪犬：とても大きく、毛の塊のよう。顔まわりの毛が目にかかっている。部屋の右側に座っている
    const cx = 1078, base = 612;
    const fur = 'url(#rm-dogfur)', furW = lit('#ffffff'), furS = lit('#d6dfe8'), line = lit('#c3cfdb'), ear = lit('#ece4d8');
    const scallop = (x0, y0, rx, ry, n, amp, a0) => {
      a0 = a0 || 0; let d = '';
      for(let i = 0; i <= n; i++){
        const a = a0 + i / n * Math.PI * 2, x = x0 + Math.cos(a) * rx, y = y0 + Math.sin(a) * ry;
        if(i === 0){ d = `M${x.toFixed(1)} ${y.toFixed(1)}`; continue; }
        const am = a0 + (i - .5) / n * Math.PI * 2;
        d += ` Q${(x0 + Math.cos(am) * (rx + amp)).toFixed(1)} ${(y0 + Math.sin(am) * (ry + amp)).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
      }
      return d + 'Z';
    };
    s.push(`<ellipse cx="${cx}" cy="${base}" rx="130" ry="10" fill="#2a3a4a" opacity=".2"/>`);
    // しっぽ
    s.push(`<g class="rm-tail" style="transform-origin:${cx + 70}px ${base - 40}px"><path d="${scallop(cx + 104, base - 96, 30, 50, 12, 7, .3)}" fill="${furS}"/><path d="${scallop(cx + 100, base - 100, 25, 44, 12, 6, .3)}" fill="${fur}"/></g>`);
    // 胴体（呼吸でわずかにふくらむ）
    s.push(`<g class="rm-breathe"><path d="${scallop(cx, base - 84, 108, 88, 24, 9)}" fill="${furS}"/><path d="${scallop(cx - 3, base - 88, 102, 82, 24, 8)}" fill="${fur}"/></g>`);
    // 首まわりの毛（胸）
    s.push(`<path d="${scallop(cx, base - 150, 74, 58, 18, 8)}" fill="${furW}"/>`);
    [[-30, -150], [0, -134], [30, -150], [-14, -116], [16, -116]].forEach(([dx, dy]) => s.push(`<path d="M${cx + dx - 8} ${base + dy} q8 10 16 0" stroke="${line}" stroke-width="1.6" fill="none"/>`));
    // 前足
    [-30, 30].forEach(dx => {
      s.push(`<rect x="${cx + dx - 18}" y="${base - 110}" width="36" height="104" rx="18" fill="${fur}"/>`);
      s.push(`<path d="${scallop(cx + dx, base - 8, 22, 10, 8, 4, Math.PI)}" fill="${furW}"/><path d="M${cx + dx - 7} ${base - 10} l0 6 M${cx + dx + 7} ${base - 10} l0 6" stroke="${line}" stroke-width="1.4"/>`);
    });
    // 垂れ耳
    s.push(`<path d="${scallop(cx - 58, base - 214, 20, 36, 10, 5, .4)}" fill="${ear}"/><path d="${scallop(cx + 58, base - 214, 20, 36, 10, 5, -.4)}" fill="${ear}"/>`);
    // 頭
    s.push(`<path d="${scallop(cx, base - 228, 62, 56, 20, 7)}" fill="${fur}"/>`);
    // 目（前髪に半分かくれている）
    [-22, 22].forEach(dx => s.push(`<ellipse cx="${cx + dx}" cy="${base - 228}" rx="6" ry="6.5" fill="#1f2630"/><circle cx="${cx + dx - 1.5}" cy="${base - 230}" r="1.8" fill="#ffffff"/>`));
    s.push(`<path d="M${cx - 50} ${base - 236} Q${cx - 34} ${base - 252} ${cx - 18} ${base - 236} Q${cx} ${base - 254} ${cx + 18} ${base - 236} Q${cx + 34} ${base - 252} ${cx + 50} ${base - 236} Q${cx + 40} ${base - 262} ${cx} ${base - 270} Q${cx - 40} ${base - 262} ${cx - 50} ${base - 236}Z" fill="${furW}"/>`);
    // マズルと鼻、口
    s.push(`<ellipse cx="${cx}" cy="${base - 202}" rx="30" ry="21" fill="${furW}"/>`);
    s.push(`<path d="M${cx - 9} ${base - 212} Q${cx} ${base - 217} ${cx + 9} ${base - 212} Q${cx + 8} ${base - 202} ${cx} ${base - 200} Q${cx - 8} ${base - 202} ${cx - 9} ${base - 212}Z" fill="#1f2630"/><ellipse cx="${cx - 3}" cy="${base - 211}" rx="2.6" ry="1.4" fill="#ffffff" opacity=".5"/>`);
    s.push(`<path d="M${cx} ${base - 200} l0 5 M${cx - 10} ${base - 192} q5 4 10 -1 q5 5 10 1" stroke="#5a6676" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M${cx - 4} ${base - 191} q4 7 8 0Z" fill="${lit('#e88a9a')}"/>`);
  }
  if(has('easel') && st.v2) s.push(tdOrgEaselV2(lit));
  else if(has('easel')){
    // 描きかけの大きなキャンバス（未完の創造）。絵の具が床まで垂れている
    const w = lit('#8a6a45');
    s.push(`<line x1="30" y1="612" x2="72" y2="320" stroke="${w}" stroke-width="7"/><line x1="140" y1="612" x2="98" y2="320" stroke="${w}" stroke-width="7"/><line x1="85" y1="320" x2="96" y2="614" stroke="${w}" stroke-width="5"/>`);
    s.push(`<rect x="14" y="340" width="150" height="180" fill="${lit('#fbf7ef')}" stroke="${lit('#d8cdb8')}" stroke-width="2"/>`);
    s.push(`<path d="M24 470 q30 -90 70 -50 q24 20 56 -40" stroke="${lit('#2e7de3')}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M30 380 q40 30 110 -10" stroke="${lit('#e3462e')}" stroke-width="5" fill="none" opacity=".9"/><circle cx="128" cy="372" r="16" fill="${lit('#e3c22e')}" opacity=".85"/><path d="M40 500 l20 -40 l14 30 l22 -50 l18 60" stroke="${lit('#141414')}" stroke-width="3" fill="none"/>`);
    s.push(`<path d="M60 520 l0 30 q0 6 4 6 q4 0 4 -6 l0 -30Z M118 520 l0 54 q0 6 4 6 q4 0 4 -6 l0 -54Z" fill="${lit('#2e7de3')}"/><rect x="14" y="520" width="150" height="10" fill="${w}"/>`);
    // パレット
    s.push(`<ellipse cx="220" cy="600" rx="40" ry="12" fill="${lit('#c9a07a')}"/>`);
    ['#e3462e', '#2e7de3', '#e3c22e', '#3ab36a', '#141414'].forEach((c, k) => s.push(`<circle cx="${196 + k * 12}" cy="${597 + (k % 2) * 4}" r="4" fill="${lit(c)}"/>`));
  }
  if(has('hatch') && st.v2) s.push(tdChiriHatchV2(lit));
  else if(has('hatch')) s.push(`<rect x="520" y="566" width="120" height="40" rx="3" fill="${lit('#b9cfdd')}" stroke="${lit('#8aa3b8')}" stroke-width="3"/><rect x="570" y="582" width="20" height="6" rx="3" fill="${lit('#6b7f92')}"/>`);
  if(has('clutter') && st.v2) s.push(tdMaiFloorV2(lit));
  else if(has('clutter')){
    // 床に散らかった物：空き瓶、箱、脱いだままの服、食べかけの培養肉のトレー
    const r = tdRand('clutter');
    s.push(`<path d="M120 600 Q160 570 220 590 Q250 600 230 612 L130 614Z" fill="${lit('#8a5a7a')}"/><path d="M700 590 L760 584 L766 604 L706 610Z" fill="${lit('#d8c8b8')}"/><rect x="820" y="560" width="50" height="40" fill="${lit('#b8a090')}" transform="rotate(8 845 580)"/>`);
    for(let i = 0; i < 6; i++){ const x = 260 + r() * 520, y = 570 + r() * 40; s.push(`<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="8" height="22" rx="3" fill="${lit(r() < .5 ? '#c9a7b8' : '#9ab8a8')}" opacity=".8" transform="rotate(${(70 + r() * 40).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`); }
    s.push(`<ellipse cx="560" cy="600" rx="30" ry="8" fill="${lit('#e8e0e4')}"/><ellipse cx="556" cy="598" rx="14" ry="4" fill="${lit('#b2483a')}"/>`);
  }
  if(has('skydrink') && st.v2) s.push(tdFumFloorV2(lit));
  if(has('costume') && st.v2) s.push(tdKyuCoatV2(lit));
  else if(has('costume')){
    // 歴史衣装（日常的に着る復元の上着）を掛けたトルソー
    const c = lit('#7a3a2a'), g = lit('#c9a24a');
    s.push(`<line x1="70" y1="612" x2="70" y2="520" stroke="${lit('#5a4632')}" stroke-width="4"/><path d="M40 612 L100 612" stroke="${lit('#5a4632')}" stroke-width="4"/>`);
    s.push(`<path d="M40 380 Q70 366 100 380 L108 520 Q70 532 32 520Z" fill="${c}"/><path d="M70 372 L70 520" stroke="${g}" stroke-width="2"/>${[400, 430, 460, 490].map(y => `<circle cx="70" cy="${y}" r="2.6" fill="${g}"/>`).join('')}<path d="M40 380 L24 470 L36 474 L48 400" fill="${c}"/><path d="M100 380 L116 470 L104 474 L92 400" fill="${c}"/><ellipse cx="70" cy="368" rx="14" ry="6" fill="${lit('#e9dcc0')}"/>`);
  }
  if(has('chairs') && st.v2){
    // はしご型の背もたれの木の椅子、座面は籐を編んだもの
    const w = lit('#6a4428'), wL = lit('#8a5e3a'), seat = lit('#c8a066');
    [430, 620].forEach(x => {
      s.push(`<rect x="${x - 32}" y="400" width="8" height="210" rx="3" fill="${w}"/><rect x="${x + 24}" y="400" width="8" height="210" rx="3" fill="${w}"/><circle cx="${x - 28}" cy="398" r="5" fill="${wL}"/><circle cx="${x + 28}" cy="398" r="5" fill="${wL}"/>`);
      [414, 432, 450].forEach(y => s.push(`<path d="M${x - 26} ${y} Q${x} ${y + 5} ${x + 26} ${y}" stroke="${w}" stroke-width="7" fill="none"/><path d="M${x - 26} ${y - 2} Q${x} ${y + 3} ${x + 26} ${y - 2}" stroke="#fff" stroke-width="1" fill="none" opacity=".15"/>`));
      s.push(`<path d="M${x - 38} 474 L${x + 38} 474 L${x + 34} 488 L${x - 34} 488Z" fill="${seat}"/>`);
      let weave = ''; for(let k = -32; k < 34; k += 6) weave += `M${x + k} 475 l2 12 `;
      s.push(`<path d="${weave}" stroke="${lit('#9a7448')}" stroke-width="1" opacity=".7"/><rect x="${x - 38}" y="486" width="76" height="5" rx="2" fill="${w}"/><rect x="${x - 30}" y="560" width="60" height="5" fill="${w}" opacity=".9"/>`);
    });
  }
  else if(has('chairs')){
    // 食卓のまわりの椅子（いつでも誰かが座れるように）
    const w = lit('#6a4428');
    [430, 620].forEach(x => s.push(`<rect x="${x - 34}" y="470" width="68" height="10" rx="3" fill="${w}"/><rect x="${x - 30}" y="420" width="8" height="190" rx="3" fill="${w}"/><rect x="${x + 22}" y="420" width="8" height="190" rx="3" fill="${w}"/><rect x="${x - 30}" y="430" width="60" height="8" rx="3" fill="${w}"/><rect x="${x - 30}" y="452" width="60" height="6" rx="3" fill="${w}"/>`));
  }
  if(has('robot')){
    // 管理者がいなくても動き続ける掃除ロボット
    s.push(`<g class="rm-roam"><ellipse cx="420" cy="602" rx="34" ry="10" fill="${lit('#3a3a44')}"/><rect x="390" y="586" width="60" height="16" rx="8" fill="${lit('#8a8f98')}"/><circle cx="430" cy="592" r="3" fill="#ff3fb0" class="rm-twinkle"/></g>`);
  }
  return s.join('');
}

// 背景色に対して読みやすい文字色
function tdContrast(hex){
  const [r, g, b] = tdHex(hex);
  return (r * .299 + g * .587 + b * .114) > 150 ? '#1a2233' : '#ffffff';
}

