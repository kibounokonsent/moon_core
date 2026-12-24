/* =====================================================================
   MOON CORE サウンド
   - 音声ファイルは使わず、Web Audio API でその場で合成する（軽い・差し替え不要）
   - 効果音：タップ、資料を開く、カテゴリー移動、地図で国を選ぶ、閉じる
   - 環境音：ページや国ごとに切り替わる（森の風、遠い海、雪、空、時計…）
   - ヘッダーのスピーカーボタンから「効果音」「環境音」を個別にオン／オフ
   - ブラウザの決まりで、最初のタップ／クリックまでは音が出ない
   ===================================================================== */
(function(){
  const KEY = 'moonCoreSound';
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- 設定（既定：効果音オン・環境音オン） ----
  let prefs = { sfx:true, amb:true, bgm:null, vol:.7 };
  try { Object.assign(prefs, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch(e){}
  if(prefs.bgm === null) prefs.bgm = prefs.amb;   // 前からの設定を引き継ぐ
  function savePrefs(){ try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch(e){} }

  let ctx = null, master, sfxBus, ambBus, bgmBus, comp, noiseWhite, noisePink, noiseBrown;
  let unlocked = false;

  /* ---------------- 下準備 ---------------- */
  function makeNoise(kind){
    const len = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0,last=0;
    for(let i = 0; i < len; i++){
      const w = Math.random() * 2 - 1;
      if(kind === 'white'){ d[i] = w * .5; }
      else if(kind === 'pink'){
        b0=.99886*b0+w*.0555179; b1=.99332*b1+w*.0750759; b2=.969*b2+w*.153852;
        b3=.8665*b3+w*.3104856; b4=.55*b4+w*.5329522; b5=-.7616*b5-w*.016898;
        d[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.11; b6=w*.115926;
      } else { last = (last + .02 * w) / 1.02; d[i] = last * 3.2; }
    }
    return buf;
  }

  function makeHall(){
    const len = Math.floor(ctx.sampleRate * 2.2), buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for(let c = 0; c < 2; c++){ const d = buf.getChannelData(c); let lp = 0; for(let i = 0; i < len; i++){ const k = i / len; lp += (Math.random() * 2 - 1 - lp) * (.5 - k * .38); d[i] = lp * Math.pow(1 - k, 3.2) * (i < 900 ? i / 900 : 1); } }
    return buf;
  }

  function init(){
    if(ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if(!AC) return false;
    ctx = new AC();
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 3;
    master = ctx.createGain(); master.gain.value = prefs.vol;
    sfxBus = ctx.createGain(); sfxBus.gain.value = prefs.sfx ? .9 : 0;
    ambBus = ctx.createGain(); ambBus.gain.value = prefs.amb ? .8 : 0;
    bgmBus = ctx.createGain(); bgmBus.gain.value = prefs.bgm ? 1 : 0;
    const hall = ctx.createConvolver(), wet = ctx.createGain(); hall.buffer = makeHall(); wet.gain.value = .5;   // 部屋の響き（BGMだけ）
    bgmBus.connect(master); bgmBus.connect(hall); hall.connect(wet); wet.connect(master);
    sfxBus.connect(master); ambBus.connect(master); master.connect(comp); comp.connect(ctx.destination);
    noiseWhite = makeNoise('white'); noisePink = makeNoise('pink'); noiseBrown = makeNoise('brown');
    return true;
  }

  function unlock(){
    if(!init()) return;
    if(ctx.state === 'suspended') ctx.resume();
    if(!unlocked){ unlocked = true; updateAmbience(true); }
  }
  ['pointerdown','keydown','touchend'].forEach(ev =>
    window.addEventListener(ev, unlock, { capture:true, passive:true }));

  document.addEventListener('visibilitychange', () => {
    if(!ctx) return;
    if(document.hidden) ctx.suspend(); else if(unlocked) ctx.resume();
  });

  /* ---------------- 部品 ---------------- */
  const now = () => ctx.currentTime;
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

  // 柔らかい単音（ガラスのような明るい音）
  function tone(freq, t, dur, vol, type, bus, opts){
    if(freq > 15000) return; opts = opts || {};
    const o = ctx.createOscillator(); o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if(opts.glide) o.frequency.exponentialRampToValueAtTime(opts.glide, t + dur * .6);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + (opts.attack || .006));
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    let node = o;
    if(opts.pan !== undefined && ctx.createStereoPanner){
      const p = ctx.createStereoPanner(); p.pan.value = opts.pan; o.connect(p); node = p;
    }
    node.connect(g); g.connect(bus || sfxBus);
    o.start(t); o.stop(t + dur + .05);
    return g;
  }

  // ノイズの一吹き（シュッという音）
  function whoosh(t, dur, vol, from, to, bus){
    const s = ctx.createBufferSource(); s.buffer = noiseWhite;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.4;
    f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .35);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(bus || sfxBus);
    s.start(t, Math.random() * 3); s.stop(t + dur + .05);
  }

  // 短い残響（エコー）付きの出口
  function echoBus(time, fb, wet){
    const inG = ctx.createGain();
    const d = ctx.createDelay(1); d.delayTime.value = time;
    const f = ctx.createGain(); f.gain.value = fb;
    const w = ctx.createGain(); w.gain.value = wet;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5000;
    inG.connect(sfxBus); inG.connect(d); d.connect(lp); lp.connect(f); f.connect(d); lp.connect(w); w.connect(sfxBus);
    setTimeout(() => { try { inG.disconnect(); d.disconnect(); } catch(e){} }, 4000);
    return inG;
  }

  /* ---------------- 効果音 ---------------- */
  let lastTap = 0, lastHover = 0;
  const SFX = {
    tap(){
      const t = now(); if(t - lastTap < .04) return; lastTap = t;
      tone(1568, t, .09, .11, 'sine', null, { glide:2093 });
      tone(3136, t, .05, .025, 'sine');
    },
    hover(){ // 触れたとき：ごく小さな2音の光
      const t = now(); if(t - lastHover < .06) return; lastHover = t;
      tone(2637, t, .07, .036, 'sine');
      tone(3951, t + .018, .06, .018, 'sine');
    },
    hoverMap(){ // 地図の国に触れたとき：少し低い柔らかな音
      const t = now(); if(t - lastHover < .06) return; lastHover = t;
      tone(1318, t, .14, .042, 'sine', null, { glide:1568 });
    },
    open(){ // 資料が開く：上昇するガラスのアルペジオ＋シュッ
      const t = now() + .01;
      const out = echoBus(.16, .32, .35);
      [72, 76, 79, 84, 88].forEach((m, i) =>
        tone(mtof(m), t + i * .055, .55 - i * .04, .07, i % 2 ? 'triangle' : 'sine', out, { pan:(i - 2) * .2 }));
      whoosh(t, .45, .05, 600, 5200);
    },
    page(){ // カテゴリー・一覧への移動：軽い2音
      const t = now() + .01;
      const out = echoBus(.12, .2, .25);
      tone(mtof(79), t, .22, .06, 'sine', out);
      tone(mtof(86), t + .06, .3, .05, 'triangle', out);
      whoosh(t, .3, .025, 900, 3800);
    },
    back(){
      const t = now() + .01;
      tone(mtof(84), t, .14, .05, 'sine');
      tone(mtof(79), t + .06, .2, .045, 'sine');
    },
    select(i){ // 地図で国を選ぶ：国ごとに音程が変わる
      const scale = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96, 98, 100, 103, 105];
      const m = scale[(i || 0) % scale.length];
      const t = now() + .01;
      const out = echoBus(.18, .3, .4);
      tone(mtof(m), t, .7, .08, 'sine', out);
      tone(mtof(m + 7), t + .04, .55, .035, 'triangle', out);
      tone(mtof(m + 12), t + .08, .4, .02, 'sine', out);
    },
    haloOn(){ // Haloをつける：左右の耳元で小さく留まり、音が開ける
      const t = now() + .01;
      click(t + .4, sfxBus, .16, 2400, 3, .05, -.8); click(t + .46, sfxBus, .16, 2100, 3, .05, .8);
      const out = echoBus(.19, .3, .4);
      tone(mtof(62), t + .55, 1.1, .05, 'triangle', out, { glide:mtof(74) });
      [74, 81, 86].forEach((m, i) => tone(mtof(m), t + 1.1 + i * .09, .7, .045, 'sine', out, { pan:(i - 1) * .5 }));
      whoosh(t + 1.05, .9, .03, 500, 4200);
    },
    haloOff(){ // 外す：音が閉じ、留め具がほどける
      const t = now() + .01;
      [86, 81, 74].forEach((m, i) => tone(mtof(m), t + i * .08, .28, .04, 'sine'));
      whoosh(t, .5, .025, 3200, 420);
      click(t + .72, sfxBus, .13, 1700, 3, .05, -.8); click(t + .76, sfxBus, .13, 1900, 3, .05, .8);
    },
    warp(){ // 転送：低い響きがふくらんで、遠くへ抜ける
      const t = now() + .01, out = echoBus(.27, .42, .5);
      tone(mtof(38), t, 2.6, .05, 'sine', out, { attack:.7, glide:mtof(45) }); tone(mtof(57), t + .3, 2.2, .018, 'triangle', out, { attack:.8, glide:mtof(69) });
      whoosh(t + .2, 2.2, .032, 180, 2600);
    },
    toggleOn(){
      const t = now() + .01;
      tone(mtof(76), t, .15, .06, 'sine'); tone(mtof(83), t + .07, .25, .06, 'sine');
    }
  };

  function play(name, arg){
    if(!ctx || !unlocked || !prefs.sfx) return;
    try { SFX[name] && SFX[name](arg); } catch(e){}
  }

  /* ---------------- 環境音 ---------------- */
  // 各環境音は { out:GainNode, stop() } を返す。out はフェードイン／アウトに使う。
  function loopNoise(buf){
    const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true;
    s.start(now(), Math.random() * 3);
    return s;
  }
  function lfo(rate, depth, target, type){
    const o = ctx.createOscillator(); o.type = type || 'sine'; o.frequency.value = rate;
    const g = ctx.createGain(); g.gain.value = depth;
    o.connect(g); g.connect(target); o.start();
    return o;
  }
  function wind(out, opts){ // 風：ピンクノイズを帯域で絞り、ゆっくり強弱
    const s = loopNoise(opts.brown ? noiseBrown : noisePink);
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass';
    bp.frequency.value = opts.freq || 700; bp.Q.value = opts.q || .7;
    const g = ctx.createGain(); g.gain.value = opts.vol || .3;
    s.connect(bp); bp.connect(g); g.connect(out);
    return [s,
      lfo(opts.rate || .07, (opts.freq || 700) * (opts.sweep || .45), bp.frequency),
      lfo((opts.rate || .07) * 1.7, (opts.vol || .3) * .55, g.gain)];
  }
  function every(minS, maxS, fn, timers){
    let alive = true;
    (function next(){
      const id = setTimeout(() => { if(!alive) return; try { fn(); } catch(e){} next(); }, (minS + Math.random() * (maxS - minS)) * 1000);
      timers.push(id);
    })();
    return () => { alive = false; };
  }

  /* ---- 情景音の部品 ---- */
  // 金属・ガラスの打音（非整数倍音で「カン」「チン」）
  function hit(t, freq, out, vol, decay, ratios, pan){
    (ratios || [1, 2.76, 5.4]).forEach((r, i) => {
      tone(freq * r, t, decay / (1 + i * .6), vol / (1 + i * 1.3), 'sine', out, { attack:.001, pan });
    });
  }
  // 短いノイズの粒（カチッ、コツッ、ザッ）
  function click(t, out, vol, hz, q, dur, pan){
    const s = ctx.createBufferSource(); s.buffer = noiseWhite;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = q || 2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    let node = g;
    if(pan !== undefined && ctx.createStereoPanner){ const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); node = p; }
    s.connect(f); f.connect(g); node.connect(out);
    s.start(t, Math.random() * 3); s.stop(t + dur + .02);
  }
  // 鳴りっぱなしのノイズ床
  function bed(out, buf, type, hz, q, vol){
    const s = loopNoise(buf);
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = hz; f.Q.value = q;
    const g = ctx.createGain(); g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(out);
    return { nodes:[s], f, g };
  }
  // 遠くの人のざわめき（声に聞こえる揺れは付けない。やわらかい雑音が、ゆっくり大きくなったり小さくなったりするだけ）
  function murmur(out, vol){
    const b = bed(out, noisePink, 'bandpass', 480, .45, vol * .8);
    return [...b.nodes, lfo(.06, vol * .3, b.g.gain), lfo(.037, 90, b.f.frequency)];
  }
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];

  /* ---- BGM（曲は bgm.js） ---- */
  const BGM_TRIM = { space:1.1, larliafrus:1.17, home:1.16, belnea:1.32, tasumenio:1.38, 'chiriludo-ailtsua':1.11, garhyura:2.04, 'fumora-skypill':1.29, maimok:1.17, kyuma:1.51, orgaron:1.74, sertcity:1.01, niporan:1.19, hubert:1.15, yuretsuea:1.43, sanrudo:1.55, history:1.3, ancient:0.99, wonhead:1.46, life:1.41, mutant:1.0, law:1.3, work:1.14, substance:1.12, world:1.25, nation:1.2, org:1.25, glossary:1.2, creature:1.1 };   // 曲ごとの大きさをそろえる（測った値から）
  function startMusic(key){
    const out = ctx.createGain(); out.gain.value = 0; out.connect(bgmBus);
    const m = window.MCBgm && MCBgm.create(ctx, out, key);
    out.gain.linearRampToValueAtTime(BGM_TRIM[key] || 1, now() + 1.6);
    return { key, stop(){ const t = now(); out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(out.gain.value, t); out.gain.linearRampToValueAtTime(0, t + 1.8); if(m) m.stop(); setTimeout(() => { try { out.disconnect(); } catch(e){} }, 2800); } };
  }
  function stopLayer(out, nodes, T){
    T.stops.forEach(f => f()); T.timers.forEach(clearTimeout);
    const t = now();
    out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(out.gain.value, t);
    out.gain.linearRampToValueAtTime(0, t + 1.6);
    setTimeout(() => { nodes.forEach(n => { try { n.stop && n.stop(); } catch(e){} }); try { out.disconnect(); } catch(e){} }, 1900);
  }

  /* ---- ページごとの情景音（背景の上に重なる） ---- */
  const SCENE = {
    // 森：やさしい風、葉ずれ、小鳥
    forest(out, T){
      const n = wind(out, { freq:650, q:.6, vol:.26, rate:.06 });
      const l = bed(out, noiseWhite, 'bandpass', 5200, .9, .02);
      n.push(...l.nodes, lfo(.11, .016, l.g.gain), lfo(.37, .007, l.g.gain));
      T.stops.push(every(3.5, 9, () => {
        const t = now(), base = rnd(2600, 4000), pan = rnd(-.7, .7), k = 2 + Math.floor(Math.random() * 3);
        for(let i = 0; i < k; i++) tone(base * rnd(1, 1.15), t + i * .11, .09, .022, 'sine', out, { glide:base * 1.35, pan, attack:.01 });
      }, T.timers));
      return n;
    },
    // 海：遠くで寄せては返す波
    sea(out, T){
      const a = bed(out, noiseBrown, 'lowpass', 520, .4, .3);
      const b = bed(out, noisePink, 'bandpass', 1800, .6, .03);
      return [...a.nodes, ...b.nodes, lfo(.11, .24, a.g.gain), lfo(.11, 260, a.f.frequency), lfo(.11, .026, b.g.gain)];
    },
    // 氷：澄んだ氷の粒、ときどき小さくきしむ（チリルド）
    ice(out, T){
      const a = bed(out, noiseWhite, 'highpass', 6000, .5, .006);
      T.stops.push(every(.6, 2, () => {
        const t = now(), k = 1 + Math.floor(Math.random() * 4), base = mtof(pick([88, 91, 93, 95, 98, 100, 103]));
        for(let i = 0; i < k; i++) hit(t + i * rnd(.05, .14), base * pick([1, 1.5, 2, 1.25]), out, .02, rnd(1.2, 2.4), [1, 2.4, 4.1], rnd(-.8, .8));
      }, T.timers));
      T.stops.push(every(7, 15, () => click(now(), out, .05, 3200, 6, .08, rnd(-.5, .5)), T.timers));
      return a.nodes;
    },
    // 空：高空の風が流れ、ときどき何かが遠くを横切る（フーモラ）
    sky(out, T){
      const n = wind(out, { freq:1300, q:.5, vol:.12, rate:.08 });
      T.stops.push(every(5, 11, () => whoosh(now(), rnd(2.5, 4), .05, 400, 2600, out), T.timers));
      T.stops.push(every(4, 8, () => {
        const m = pick([81, 85, 88, 93]);
        tone(mtof(m), now(), 3, .012, 'sine', out, { attack:.8, pan:rnd(-.8, .8) });
      }, T.timers));
      return n;
    },
    // 吹雪：うなる風、雪の粒、口笛のような高い風（ガルヒューラ）
    blizzard(out, T){
      const n = wind(out, { freq:420, q:1.6, vol:.36, rate:.11, sweep:.55, brown:true })
        .concat(wind(out, { freq:1400, q:5, vol:.06, rate:.17, sweep:.4 }));
      const s = bed(out, noiseWhite, 'highpass', 4500, .4, .03);
      n.push(...s.nodes, lfo(.23, .025, s.g.gain));
      T.stops.push(every(4, 9, () => whoosh(now(), rnd(1.5, 2.8), .12, 300, 1600, out), T.timers));
      return n;
    },
    // 霧：くぐもった空気がゆっくり動き、しずくが落ちる（マイモック）
    mist(out, T){
      const a = bed(out, noiseBrown, 'lowpass', 380, .3, .2);
      const n = [...a.nodes, lfo(.03, 120, a.f.frequency), lfo(.05, .08, a.g.gain)];
      T.stops.push(every(2.5, 6, () => tone(rnd(900, 1500), now(), .25, .03, 'sine', out, { glide:rnd(400, 600), pan:rnd(-.7, .7) }), T.timers));
      T.stops.push(every(6, 12, () => tone(mtof(pick([66, 69, 73])), now(), 4, .02, 'sine', out, { attack:1.2, glide:mtof(64) }), T.timers));
      return n;
    },
    // 工房：大小の時計、細かい槌、やすり（ユーレツェア）
    workshop(out, T){
      let k = 0;
      T.stops.push(every(.5, .5, () => {
        const t = now(); click(t, out, .1, k % 2 ? 3600 : 3000, 8, .03, .35); k++;
        if(k % 2 === 0) click(t + .25, out, .06, 1500, 6, .05, -.4); // 大きな振り子時計
      }, T.timers));
      T.stops.push(every(2, 5, () => { // 小さな槌
        const t = now(), n = 2 + Math.floor(Math.random() * 3), f = rnd(1700, 2600), pan = rnd(-.6, .6);
        for(let i = 0; i < n; i++) hit(t + i * rnd(.14, .22), f, out, .05, .25, [1, 2.76, 5.4], pan);
      }, T.timers));
      T.stops.push(every(6, 12, () => { // やすり
        const t = now();
        for(let i = 0; i < 4; i++) click(t + i * .2, out, .05, 4200, 1.2, .16, .5);
      }, T.timers));
      return [];
    },
    // 歯車：途切れないラチェットと、大きな歯車の噛み合う音（キューマ）
    gears(out, T){
      const h = ctx.createOscillator(); h.type = 'triangle'; h.frequency.value = 62;
      const hg = ctx.createGain(); hg.gain.value = .03; h.connect(hg); hg.connect(out); h.start();
      let beat = 0;
      T.stops.push(every(.6, .6, () => {
        const t = now() + .02;
        for(let i = 0; i < 6; i++) click(t + i * .1, out, i % 3 ? .05 : .08, i % 3 ? 2400 : 1700, 5, .03, -.3);
        if(beat++ % 2 === 0){ hit(t + .3, 190, out, .07, .5, [1, 2.1, 3.9], .3); click(t + .3, out, .1, 600, 2, .08, .3); }
      }, T.timers));
      T.stops.push(every(5, 10, () => { // 鎖が送られる音
        const t = now();
        for(let i = 0; i < 8; i++) click(t + i * .06, out, .035, rnd(3000, 4500), 4, .02, .6);
      }, T.timers));
      return [h, lfo(.3, .015, hg.gain)];
    },
    // 街：遠い車の流れ、人の気配、横断歩道のメロディ（ニポラン）
    city(out, T){
      const a = bed(out, noiseBrown, 'lowpass', 300, .5, .22);
      const n = [...a.nodes, lfo(.07, .06, a.g.gain)].concat(murmur(out, .05));
      T.stops.push(every(3, 7, () => whoosh(now(), rnd(2, 3.5), .05, 250, 900, out), T.timers));
      T.stops.push(every(14, 24, () => { // 横断歩道の誘導音（遠く）
        const t = now(), o = echoBusTo(out, .2, .3, .4);
        for(let i = 0; i < 6; i++){ tone(mtof(i % 2 ? 88 : 91), t + i * .45, .2, .012, 'sine', o); }
      }, T.timers));
      T.stops.push(every(18, 32, () => { // 遠くの電車
        const t = now(), b = bed(out, noiseBrown, 'bandpass', 500, 1.5, 0);
        b.g.gain.linearRampToValueAtTime(.12, t + 3); b.g.gain.linearRampToValueAtTime(0, t + 7);
        setTimeout(() => b.nodes.forEach(x => { try { x.stop(); } catch(e){} }), 7500);
        for(let i = 0; i < 10; i++) click(t + 1.8 + i * .32 + (i % 2) * .1, out, .025, 700, 3, .06);
      }, T.timers));
      return n;
    },
    // 運河の広場：人の気配、岸を打つ水、ときどき鐘（オルガロン。ワルツは bgm.js の曲）
    plaza(out, T){
      const w = bed(out, noisePink, 'bandpass', 900, .8, .05);
      const n = [...w.nodes, lfo(.19, .03, w.g.gain), lfo(.13, 260, w.f.frequency)].concat(murmur(out, .06));
      T.stops.push(every(14, 26, () => { const t = now(); [62, 69].forEach((m, i) => hit(t + i * 1.1, mtof(m), out, .035, 4.5, [1, 2, 2.4, 3, 4.2], -.4)); }, T.timers));
      return n;
    },
    // お金：コインの音、ときどきレジ（サンルド）
    money(out, T){
      const n = murmur(out, .025);
      T.stops.push(every(1.2, 3.5, () => {
        const t = now(), f = rnd(3600, 5200), pan = rnd(-.7, .7);
        hit(t, f, out, .035, .35, [1, 1.53, 2.7], pan);
        if(Math.random() < .5) hit(t + rnd(.06, .1), f * 1.06, out, .025, .3, [1, 1.53, 2.7], pan);
      }, T.timers));
      T.stops.push(every(8, 16, () => { // コインを積む
        const t = now();
        for(let i = 0; i < 6; i++) hit(t + i * rnd(.05, .09), rnd(3200, 4800), out, .02, .2, [1, 1.53, 2.7], .4);
      }, T.timers));
      T.stops.push(every(15, 28, () => { // レジ
        const t = now();
        click(t, out, .08, 1200, 2, .06, -.3); click(t + .08, out, .06, 2000, 3, .05, -.3);
        hit(t + .18, mtof(96), out, .04, 1.2, [1, 2.4, 3.8], -.3);
        hit(t + .3, mtof(100), out, .04, 1.4, [1, 2.4, 3.8], -.3);
      }, T.timers));
      return n;
    },
    // 食：何かが焼ける音、鍋や食器、にぎわい（ヲンヘード）
    food(out, T){
      const s = bed(out, noiseWhite, 'highpass', 3000, .5, .018);
      const n = [...s.nodes, lfo(.2, .008, s.g.gain)].concat(murmur(out, .05));
      T.stops.push(every(.05, .2, () => click(now(), out, rnd(.01, .035), rnd(3000, 7000), 3, .015, rnd(-.3, .1)), T.timers));
      T.stops.push(every(3, 8, () => hit(now(), rnd(900, 1600), out, .03, .6, [1, 2.3, 4.2], rnd(-.6, .6)), T.timers));
      return n;
    },
    // 情報：電子の気配と信号音（セルトシティ・ヒューバート・科学技術）
    data(out, T){
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = 110;
      const g = ctx.createGain(); g.gain.value = .03; o.connect(g); g.connect(out); o.start();
      T.stops.push(every(.35, 1.4, () =>
        tone(mtof(pick([84, 86, 88, 91, 93, 96])), now(), .07, .014, 'square', out, { pan:rnd(-.7, .7) }), T.timers));
      return [o, lfo(.2, .015, g.gain)];
    },
    // 結晶：きらめき（特殊物質）
    crystal(out, T){
      T.stops.push(every(1, 2.6, () =>
        tone(mtof(pick([81, 85, 88, 92, 93])), now(), 2.2, .02, 'triangle', out, { pan:rnd(-.7, .7), attack:.004 }), T.timers));
      return [];
    },
    // 不気味：うなりを生む低音、落ちていく音、何かの息（変異体）
    eerie(out, T){
      const nodes = [];
      [55, 55.7, 82.4].forEach(f => {
        const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
        const g = ctx.createGain(); g.gain.value = .035; o.connect(g); g.connect(out); o.start(); nodes.push(o);
      });
      const b = bed(out, noisePink, 'bandpass', 700, 3, 0);
      nodes.push(...b.nodes, lfo(.09, .05, b.g.gain), lfo(.05, 300, b.f.frequency));
      T.stops.push(every(6, 12, () => tone(mtof(pick([79, 82, 84])), now(), 3.5, .016, 'sine', out, { attack:.6, glide:mtof(70), pan:rnd(-.8, .8) }), T.timers));
      T.stops.push(every(10, 20, () => hit(now(), rnd(70, 110), out, .06, 3, [1, 1.41, 2.3], rnd(-.5, .5)), T.timers));
      T.stops.push(every(12, 25, () => { // 遠くで何かが動く
        const t = now();
        for(let i = 0; i < 3; i++) click(t + i * rnd(.2, .5), out, .05, 400, 2, .12, rnd(-.8, .8));
      }, T.timers));
      return nodes;
    },
    // 暮らし：窓からの風、食器のふれる音、遠い足音と扉のチャイム（人々の暮らし）
    life(out, T){
      const a = bed(out, noisePink, 'lowpass', 520, .3, .07);
      const n = [...a.nodes, lfo(.05, .03, a.g.gain)];
      T.stops.push(every(5, 12, () => { // カップと皿
        const t = now(), p = rnd(-.6, .6), f = rnd(1900, 2700);
        hit(t, f, out, .022, .5, [1, 2.32, 4.1], p); if(Math.random() < .5) hit(t + rnd(.12, .3), f * rnd(1.08, 1.2), out, .014, .4, [1, 2.32, 4.1], p);
      }, T.timers));
      T.stops.push(every(12, 24, () => { // 足音
        const t = now(), k = 4 + Math.floor(Math.random() * 4), pan = rnd(-.8, .5), step = rnd(.5, .6);
        for(let i = 0; i < k; i++) click(t + i * step, out, .03, rnd(420, 560), 1.4, .08, pan + i * .04);
      }, T.timers));
      T.stops.push(every(22, 40, () => { // お店の扉
        const t = now();
        tone(mtof(88), t, .9, .018, 'sine', out, { pan:.4 }); tone(mtof(84), t + .35, 1.2, .018, 'sine', out, { pan:.4 });
      }, T.timers));
      return n;
    },
    // 歴史：遠い鐘楼の鐘と、古い紙をめくる音
    history(out, T){
      T.stops.push(every(10, 18, () => hit(now(), mtof(55), out, .045, 6, [1, 2, 2.4, 3, 4.2], rnd(-.3, .3)), T.timers));
      T.stops.push(every(5, 11, () => {
        const t = now(); whoosh(t, .35, .03, 1500, 4500, out); click(t + .3, out, .03, 2500, 1, .05);
      }, T.timers));
      return [];
    },
    // 宗教・文化：風鈴と遠い鐘
    culture(out, T){
      T.stops.push(every(2.5, 6, () => {
        const t = now(), k = 1 + Math.floor(Math.random() * 3);
        for(let i = 0; i < k; i++) hit(t + i * rnd(.15, .4), mtof(pick([86, 88, 91, 93, 96])), out, .025, 1.8, [1, 2.7, 5.1], rnd(-.5, .5));
      }, T.timers));
      T.stops.push(every(16, 28, () => hit(now(), mtof(50), out, .04, 7, [1, 2, 2.76, 4.1], 0), T.timers));
      return [];
    },
    // 組織・企業：キーボード、通知音、空調
    office(out, T){
      const a = bed(out, noisePink, 'lowpass', 400, .3, .05);
      T.stops.push(every(2, 6, () => {
        const t = now(), k = 5 + Math.floor(Math.random() * 12), pan = rnd(-.6, .6);
        let x = 0; for(let i = 0; i < k; i++){ x += rnd(.07, .17); click(t + x, out, .04, rnd(2500, 3800), 4, .025, pan); }
      }, T.timers));
      T.stops.push(every(12, 24, () => {
        const t = now(); tone(mtof(84), t, .25, .02, 'sine', out, { pan:-.4 }); tone(mtof(91), t + .12, .4, .02, 'sine', out, { pan:-.4 });
      }, T.timers));
      return a.nodes;
    },
    // 遺跡：空洞を抜ける風、落ちる小石、遠くで何かが共鳴する（古代文明）
    ruin(out, T){
      const n = wind(out, { freq:260, q:2.2, vol:.2, rate:.05, sweep:.35 }), o = echoBusTo(out, .31, .5, .6);
      T.stops.push(every(6, 14, () => { const t = now(), p = rnd(-.7, .7); [0, rnd(.16, .24), rnd(.3, .38)].forEach((d, i) => click(t + d, o, .09 / (i + 1), rnd(1400, 2600), 5, .05, p)); }, T.timers));
      T.stops.push(every(12, 24, () => [48, 55, 67].forEach((m, i) => tone(mtof(m), now() + i * .5, 7, .02, 'sine', o, { attack:2.2, pan:(i - 1) * .4 })), T.timers));
      return n;
    },
    // 法律：静かな部屋と、ときどき遠くの木槌
    law(out, T){
      const a = bed(out, noisePink, 'lowpass', 300, .3, .04);
      T.stops.push(every(14, 26, () => {
        const t = now(); [0, .28].forEach(d => { click(t + d, out, .1, 700, 1.5, .1, .2); tone(140, t + d, .15, .04, 'sine', out); });
      }, T.timers));
      return a.nodes;
    }
  };

  // 余韻つきの出口（情景音用）
  function echoBusTo(dest, time, fb, wet){
    const inG = ctx.createGain();
    const d = ctx.createDelay(1); d.delayTime.value = time;
    const f = ctx.createGain(); f.gain.value = fb;
    const w = ctx.createGain(); w.gain.value = wet;
    inG.connect(dest); inG.connect(d); d.connect(f); f.connect(d); d.connect(w); w.connect(dest);
    return inG;
  }

  // 国ごとの情景音（null は背景のSF音だけ）
  const NATION_SCENE = {
    larliafrus:'forest', belnea:'forest', tasumenio:'sea', 'chiriludo-ailtsua':'ice',
    'fumora-skypill':'sky', garhyura:'blizzard', maimok:'mist', sertcity:'data', hubert:'data',
    yuretsuea:'workshop', kyuma:'gears', niporan:'city', orgaron:'plaza', sanrudo:'money', wonhead:'food'
  };
  // カテゴリーごとの情景音
  const CAT_SCENE = {
    creature:'forest', substance:'crystal', tech:'data', mutant:'eerie', life:'life',
    history:'history', culture:'culture', org:'office', law:'law',
    world:null, nation:null, glossary:null
  };

  // 古代文明にかかわる記事と、時代ごとの記事
  const ANCIENT = new Set(['ancient-civilization', 'tenyoku-mon', 'dragon-cave', 'dragon-book', 'ryu-no-ri-doctrine', 'god-and-the-world', 'hatenkurenbu', 'kogamichurch']);
  const SPACE = new Set(['moon', 'space-development', 'mars-development', 'space-station', 'space-resources', 'interstellar-development', 'planet-designation', 'space-habitation', 'lsa', 'space-territory-dispute', 'dark-energy']);
  const COLD = new Set(['ice-age', 'frostan-civilization', 'laroneia', 'garhyura-foundation', 'gara-hirusu', 'cold-sleep']);
  const STEAM = new Set(['steam-punk-era', 'gear-war', 'hagurumaunion']);
  // カテゴリーごとの曲
  const CAT_BGM = { world:'world', history:'history', life:'life', tech:'tech', substance:'substance', nation:'nation', creature:'creature', org:'org', mutant:'mutant', culture:'culture', law:'law', glossary:'glossary' };

  // いま開いている場所 → [情景音, 曲]
  const nationPair = id => [NATION_SCENE[id] || null, id];
  function placeForHash(h){
    let m;
    if((m = h.match(/^#\/article\/([^/?#]+)/))){
      const a = typeof articleById === 'function' ? articleById(m[1]) : null;
      if(!a) return [null, 'home'];
      if(a.cat === 'nation') return nationPair(a.id);
      if(ANCIENT.has(a.id)) return ['ruin', 'ancient'];
      if(SPACE.has(a.id)) return [null, 'space'];
      if(COLD.has(a.id)) return ['blizzard', 'garhyura'];
      if(STEAM.has(a.id)) return ['gears', 'kyuma'];
      return [CAT_SCENE[a.cat] || null, CAT_BGM[a.cat] || 'home'];
    }
    if((m = h.match(/^#\/category\/([^/?#]+)/))) return [CAT_SCENE[m[1]] || null, CAT_BGM[m[1]] || 'home'];
    if(h.startsWith('#/life')) return ['life', 'life'];
    if(h.startsWith('#/history')) return ['history', 'history'];
    if(h.startsWith('#/culture')) return ['culture', 'culture'];
    if(h.startsWith('#/market')) return ['office', 'work'];
    if(h === '#/world-map') return ['sea', 'nation'];
    if(h.startsWith('#/room') && typeof tdRoomNationId === 'function') return nationPair(tdRoomNationId(h.split('/')[2]));   // 部屋を直接開いたとき
    return [null, 'home'];
  }

  let music = null, scene = null, override = null;
  // 場所ごとの大きさをそろえる（測った値から）
  const SCENE_TRIM = { ice:1.7, blizzard:0.56, mist:0.51, forest:0.75, sea:0.32, sky:1.36, plaza:2.14, workshop:2.09, city:0.5, gears:0.86, food:2.14, money:1.48, crystal:3.2, data:0.72, eerie:0.4, life:2, culture:1.8, history:1.66, law:3.2, office:3.13, ruin:1.6 };
  function startScene(key){
    const out = ctx.createGain(); out.gain.value = 0; out.connect(ambBus);
    const T = { timers:[], stops:[] };
    let nodes = [];
    try { nodes = SCENE[key](out, T) || []; } catch(e){ console.warn(e); }
    out.gain.linearRampToValueAtTime(1.5 * (SCENE_TRIM[key] || 1), now() + 2.2);
    return { key, stop(){ stopLayer(out, nodes, T); } };
  }
  function updateAmbience(){
    if(!ctx || !unlocked) return;
    let [sc, bg] = override || placeForHash(location.hash); const song = window.mcSeasonSong && mcSeasonSong(), label = document.getElementById('snd-song');
    if(bg === 'home' && song) bg = song[0];                    // 行事の時期は、いつもの曲だけを季節の曲に替える
    if(label) label.textContent = song && bg === song[0] ? song[1] : '場所ごとの曲';
    const wantS = prefs.amb ? sc : null, wantB = prefs.bgm ? bg : null;
    if((scene ? scene.key : null) !== wantS){ if(scene) scene.stop(); scene = wantS && SCENE[wantS] ? startScene(wantS) : null; }
    if((music ? music.key : null) !== wantB){ if(music) music.stop(); music = wantB ? startMusic(wantB) : null; }
  }

  window.addEventListener('mcseason', () => updateAmbience(false));

  /* ---------------- ページの動きに合わせる ---------------- */
  let lastHash = location.hash;
  window.addEventListener('hashchange', () => {
    const h = location.hash;
    override = null;
    if(h.startsWith('#/article/')) play('open');
    else if(h !== lastHash) play('page');
    lastHash = h;
    setTimeout(() => updateAmbience(false), 60);
  });

  // タップ音：リンク・ボタン・地図の国など、操作できるものに触れたとき
  const TAP_SEL = 'a, button, [role="button"], .cat-card, .article-card, input[type="checkbox"], summary';
  document.addEventListener('pointerdown', e => {
    if(e.button > 0) return;
    const el = e.target.closest && e.target.closest(TAP_SEL);
    if(!el) return;
    if(el.closest('.wm-nation')) return;         // 地図の国は専用の音
    if(el.closest('.snd-panel')) return;         // 音設定の中は専用の音
    // ページ移動するリンクは移動音が鳴るので、タップ音は控えめに重ねる
    setTimeout(() => play('tap'), 0);
  }, true);

  // マウスのときだけ：押せるもの（リンク・ボタン・カード・地図の国）に乗ると小さく鳴る
  if(window.matchMedia && matchMedia('(hover:hover)').matches){
    const HOVER_SEL = TAP_SEL + ', .wm-nation, .wm-chip, .related-chip, label.snd-row';
    let lastEl = null;
    document.addEventListener('mouseover', e => {
      const el = e.target.closest && e.target.closest(HOVER_SEL);
      if(el && el !== lastEl){ lastEl = el; play(el.closest('.wm-nation') ? 'hoverMap' : 'hover'); }
      if(!el) lastEl = null;
    });
  }

  /* ---------------- ヘッダーの音ボタン ---------------- */
  const ICON_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6"/><path d="M18.2 6.5a8 8 0 0 1 0 11"/></svg>';
  const ICON_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';

  function buildButton(){
    const actions = document.querySelector('.header-actions');
    if(!actions || document.getElementById('snd-btn')) return;
    const wrap = document.createElement('div');
    wrap.className = 'snd-wrap';
    wrap.innerHTML = `
      <button class="icon-btn snd-btn" id="snd-btn" type="button" aria-haspopup="true" aria-expanded="false" aria-label="サウンド設定"></button>
      <div class="snd-panel" id="snd-panel" role="dialog" aria-label="サウンド設定" hidden>
        <div class="snd-title">SOUND</div>
        <label class="snd-row"><span>効果音<small>タップ・資料を開く音</small></span>
          <input type="checkbox" id="snd-sfx" class="snd-switch"></label>
        <label class="snd-row"><span>BGM<small id="snd-song">場所ごとの曲</small></span>
          <input type="checkbox" id="snd-bgm" class="snd-switch"></label>
        <label class="snd-row"><span>環境音<small>波や風、街のざわめき</small></span>
          <input type="checkbox" id="snd-amb" class="snd-switch"></label>
        <label class="snd-row snd-vol"><span>音量</span>
          <input type="range" id="snd-vol" min="0" max="100" step="1"></label>
        <button type="button" class="snd-mute" id="snd-mute">すべてオフ</button>
      </div>`;
    actions.insertBefore(wrap, actions.firstChild);

    const btn = wrap.querySelector('#snd-btn'), panel = wrap.querySelector('#snd-panel');
    const cSfx = wrap.querySelector('#snd-sfx'), cAmb = wrap.querySelector('#snd-amb'), cBgm = wrap.querySelector('#snd-bgm');
    const vol = wrap.querySelector('#snd-vol'), mute = wrap.querySelector('#snd-mute');

    function render(){
      const on = prefs.sfx || prefs.amb || prefs.bgm;
      btn.innerHTML = on ? ICON_ON : ICON_OFF;
      btn.classList.toggle('is-off', !on);
      btn.setAttribute('aria-label', on ? 'サウンド設定（音あり）' : 'サウンド設定（消音中）');
      cSfx.checked = prefs.sfx; cAmb.checked = prefs.amb; cBgm.checked = prefs.bgm;
      vol.value = Math.round(prefs.vol * 100);
      mute.textContent = on ? 'すべてオフ' : 'すべてオン';
    }
    function apply(){
      savePrefs(); render();
      if(!ctx) return;
      const t = now();
      sfxBus.gain.setTargetAtTime(prefs.sfx ? .9 : 0, t, .05);
      ambBus.gain.setTargetAtTime(prefs.amb ? .8 : 0, t, .3);
      bgmBus.gain.setTargetAtTime(prefs.bgm ? 1 : 0, t, .3);
      master.gain.setTargetAtTime(prefs.vol, t, .05);
      updateAmbience(false);
    }
    function open(v){
      panel.hidden = !v; btn.setAttribute('aria-expanded', String(v));
    }
    btn.addEventListener('click', e => { e.stopPropagation(); open(panel.hidden); });
    panel.addEventListener('click', e => e.stopPropagation());
    document.addEventListener('click', () => open(false));
    document.addEventListener('keydown', e => { if(e.key === 'Escape') open(false); });

    cSfx.addEventListener('change', () => { unlock(); prefs.sfx = cSfx.checked; apply(); if(prefs.sfx) play('toggleOn'); });
    cAmb.addEventListener('change', () => { unlock(); prefs.amb = cAmb.checked; apply(); });
    cBgm.addEventListener('change', () => { unlock(); prefs.bgm = cBgm.checked; apply(); });
    vol.addEventListener('input', () => { unlock(); prefs.vol = vol.value / 100; apply(); });
    vol.addEventListener('change', () => play('tap'));
    mute.addEventListener('click', () => {
      unlock();
      const on = prefs.sfx || prefs.amb || prefs.bgm;
      prefs.sfx = prefs.amb = prefs.bgm = !on; apply();
      if(!on) play('toggleOn');
    });
    render();
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildButton);
  else buildButton();

  /* ---------------- 他のスクリプトから使う窓口 ---------------- */
  window.MCSound = {
    play,
    // 地図で国を選んだとき、その国の環境音に一時的に切り替える
    focusNation(id){
      override = id ? nationPair(id) : null;
      updateAmbience(false);
    }
  };
})();
