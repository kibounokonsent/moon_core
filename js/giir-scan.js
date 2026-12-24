/* ==========================================================================
   リンクチン測定（GIIRの型をはかる）
   ルート: #/diagnosis/giir

   設計方針:
   - 質問ではなく、実際に身体を動かして測る。4つの計測で1分ほど。
       1 読み取り … 指を置いたままにする（準備）
       2 反応     … 光ったら押す。速いほど α（情報読取領域）が高い
       3 修復     … 点いていた連結を元に戻す。正確なほど β（接続・再生領域）が高い
       4 同期     … 揺れる針を中央で止める。合うほど EIO との同期率が高い
   - 型の意味は GIIR（リンクチン）の記事に合わせる。
       α型＝即時型変異体との関連が強い／β型＝変化は緩やか／θ型＝均衡した希少型・EIOへの耐性
     同期率と分類（即時型・進行型・遅行型）も同じ記事のとおり。
   - GIIR値で人の価値を決めない、という世界の考え方を結果の最後に必ず置く。
   ========================================================================== */
(function(){
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'moonCoreGiir';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const snd = n => { try { window.MCSound && MCSound.play(n); } catch(e){} };
  const PHASES = ['読み取り', '反応', '修復', '同期'];

  let S = null;            // 進行中の測定
  let gen = 0;             // 画面を離れたら、古い測定のタイマーを無効にする
  const alive = g => g === gen && !!document.getElementById('gs-stage');
  const later = (fn, ms) => { const g = gen; setTimeout(() => { if(alive(g)) fn(); }, ms); };

  function load(){ try { return JSON.parse(localStorage.getItem(KEY)); } catch(e){ return null; } }
  function store(r){ try { localStorage.setItem(KEY, JSON.stringify(r)); } catch(e){} }

  /* ---------------- 画面 ---------------- */
  window.renderGiirScan = function(container){
    gen++;
    S = { step:-1, ms:[], fix:[], sync:[], charge:0, lit:0, a:.5, b:.5 };
    container.innerHTML = `
      <section class="gs-page">
        <header class="gs-head">
          <span class="gs-eyebrow">GIIR / LINKTIN</span>
          <h1>リンクチン測定</h1>
          <p>身体の中で遺伝情報を読み取っている因子、GIIR（リンクチン）の型をはかる。質問はない。指を置き、光に反応し、欠けた並びを直すだけで終わる。</p>
        </header>
        <ol class="gs-steps">${PHASES.map((p, i) => `<li data-i="${i}">${p}</li>`).join('')}</ol>
        <div class="gs-body">
          <div class="gs-view" aria-hidden="true">
            <canvas id="gs-canvas"></canvas>
            <div class="gs-read"><span id="gs-r1">待機中</span><span id="gs-r2"></span></div>
          </div>
          <div class="gs-stage" id="gs-stage" aria-live="polite"></div>
        </div>
      </section>`;
    window.scrollTo({ top:0 });
    startCanvas();
    intro();
  };

  const stage = () => document.getElementById('gs-stage');
  function step(i){
    S.step = i;
    document.querySelectorAll('.gs-steps li').forEach(li => {
      const n = +li.dataset.i;
      li.classList.toggle('is-now', n === i); li.classList.toggle('is-done', n < i);
    });
  }
  function read(a, b){
    const x = document.getElementById('gs-r1'), y = document.getElementById('gs-r2');
    if(x) x.textContent = a; if(y) y.textContent = b || '';
  }

  /* ---------------- 1 読み取り ---------------- */
  function intro(){
    step(0);
    const last = load();
    stage().innerHTML = `
      <h2>指を置いて、そのまま</h2>
      <p>輪が一周するまで離さない。</p>
      <button type="button" class="gs-pad" id="gs-pad" aria-label="押し続けて読み取る">
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <circle class="gs-pad-t" cx="100" cy="100" r="92"/>
          <circle class="gs-pad-f" cx="100" cy="100" r="92" pathLength="100" transform="rotate(-90 100 100)"/>
          <g class="gs-print">
            <path d="M58 118c-4-34 12-58 42-58s46 24 42 58"/><path d="M68 132c-6-38 6-60 32-60s38 22 32 60"/>
            <path d="M79 141c-6-36-1-57 21-57s27 21 21 57"/><path d="M90 146c-4-30-2-49 10-49s14 19 10 49"/><path d="M100 110v38"/>
          </g>
        </svg>
      </button>
      ${last && last.type ? `<p class="gs-last">前回の記録　<b>${last.type}型</b>　同期率 ${last.sync}%</p>` : ''}`;
    const pad = document.getElementById('gs-pad'), f = pad.querySelector('.gs-pad-f'), g = gen;
    let on = false, v = 0, t0 = 0, done = false;
    f.style.strokeDashoffset = 100;
    const down = e => { if(done || on) return; if(e.type === 'keydown' && e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); on = true; t0 = performance.now(); pad.classList.add('is-on'); requestAnimationFrame(tick); };
    const up = () => { on = false; pad.classList.remove('is-on'); };
    pad.addEventListener('pointerdown', down); pad.addEventListener('keydown', down);
    ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur'].forEach(n => pad.addEventListener(n, up));
    pad.addEventListener('contextmenu', e => e.preventDefault());
    function tick(t){
      if(!alive(g) || done) return;
      const dt = Math.max(0, t - t0); t0 = t;
      v = clamp(v + (on ? dt / 2400 : -dt / 900), 0, 1);
      S.charge = v; f.style.strokeDashoffset = 100 - v * 100;
      read(on ? '読み取り中' : v > 0 ? '途切れました' : '待機中', v > 0 ? Math.round(v * 100) + '%' : '');
      if(v >= 1){ done = true; snd('open'); read('読み取り完了', '異常なし'); later(react, 900); return; }
      if(on || v > 0) requestAnimationFrame(tick);
    }
  }

  /* ---------------- 2 反応 ---------------- */
  function react(){
    step(1);
    stage().innerHTML = `
      <h2>光ったら、すぐ押す</h2>
      <p id="gs-msg">暗いうちは待つ。4回。</p>
      <button type="button" class="gs-flash" id="gs-flash"><span>待機</span></button>
      <div class="gs-dots">${'<i></i>'.repeat(4)}</div>`;
    const btn = document.getElementById('gs-flash'), lab = btn.firstElementChild, msg = document.getElementById('gs-msg');
    const dots = stage().querySelectorAll('.gs-dots i');
    let state = 'idle', at = 0, turn = 0;
    function arm(){
      state = 'wait'; const my = ++turn; lab.textContent = '待つ'; btn.classList.remove('is-lit');
      later(() => {
        if(my !== turn || state !== 'wait') return;
        btn.classList.add('is-lit'); lab.textContent = '今';
        requestAnimationFrame(() => { at = performance.now(); state = 'lit'; });
      }, 900 + Math.random() * 1900);
    }
    const hit = e => {
      if(e.type === 'keydown'){ if(e.repeat || (e.key !== ' ' && e.key !== 'Enter')) return; }
      e.preventDefault();
      if(state === 'wait'){ turn++; state = 'idle'; msg.textContent = '早すぎた。もう一度。'; later(arm, 700); return; }
      if(state !== 'lit') return;
      const ms = Math.round(performance.now() - at); state = 'idle';
      S.ms.push(ms); dots[S.ms.length - 1].classList.add('is-on');
      btn.classList.remove('is-lit'); lab.textContent = ms + ' ms'; msg.textContent = '記録した。';
      S.pulse = 1; snd('tap'); read('反応', ms + ' ms');
      if(S.ms.length >= 4) later(repair, 900); else later(arm, 750);
    };
    btn.addEventListener('pointerdown', hit); btn.addEventListener('keydown', hit);
    later(arm, 900);
  }

  /* ---------------- 3 修復 ---------------- */
  function repair(){
    step(2);
    const N = 12, sizes = [4, 5, 6];
    let round = 0;
    (function next(){
      const k = sizes[round], set = new Set();
      while(set.size < k) set.add(Math.floor(Math.random() * N));
      stage().innerHTML = `
        <h2>点いていた連結を、元に戻す</h2>
        <p id="gs-msg">よく見る。${round + 1} / ${sizes.length}</p>
        <div class="gs-links">${Array.from({ length:N }, (_, i) => `<button type="button" data-i="${i}" aria-label="連結${i + 1}" aria-pressed="false" disabled><svg viewBox="0 0 60 40" aria-hidden="true"><rect x="6" y="11" width="28" height="18" rx="9"/><rect x="26" y="11" width="28" height="18" rx="9"/></svg></button>`).join('')}</div>
        <div class="gs-dots">${sizes.map((_, i) => `<i class="${i < round ? 'is-on' : ''}"></i>`).join('')}</div>`;
      const btns = [...stage().querySelectorAll('.gs-links button')], msg = document.getElementById('gs-msg'), pick = new Set();
      read('修復', '欠損 ' + k);
      later(() => { btns.forEach((b, i) => b.classList.toggle('is-on', set.has(i))); snd('select'); }, 500);
      later(() => {
        btns.forEach(b => { b.classList.remove('is-on'); b.disabled = false; });
        msg.textContent = `${k}か所を選ぶ。`;
      }, 500 + 1250);
      btns.forEach((b, i) => b.addEventListener('click', () => {
        if(pick.size >= k) return;
        if(pick.has(i)) pick.delete(i); else pick.add(i);
        b.classList.toggle('is-on', pick.has(i)); b.setAttribute('aria-pressed', pick.has(i));
        if(pick.size < k){ msg.textContent = `あと${k - pick.size}か所。`; return; }
        const ok = [...pick].filter(x => set.has(x)).length;
        S.fix.push(ok / k); S.lit = S.fix.reduce((a, c) => a + c, 0) / sizes.length;
        btns.forEach((q, j) => { q.disabled = true; if(pick.has(j) && !set.has(j)) q.classList.add('is-miss'); if(set.has(j) && !pick.has(j)) q.classList.add('is-gap'); });
        msg.textContent = ok === k ? 'すべて元に戻った。' : `${k}か所のうち${ok}か所が戻った。`;
        read('修復', Math.round(ok / k * 100) + '%');
        round++;
        later(round < sizes.length ? next : sync, 1300);
      }));
    })();
  }

  /* ---------------- 4 同期 ---------------- */
  function sync(){
    step(3);
    stage().innerHTML = `
      <h2>針が中央に来たら、止める</h2>
      <p id="gs-msg">外から来る波に、身体がどれだけ合ってしまうかを見る。3回。</p>
      <div class="gs-scale"><div class="gs-ticks"></div><b></b><i id="gs-needle"></i></div>
      <button type="button" class="btn btn-primary gs-stop" id="gs-stop">止める</button>
      <div class="gs-dots">${'<i></i>'.repeat(3)}</div>`;
    const needle = document.getElementById('gs-needle'), btn = document.getElementById('gs-stop'), msg = document.getElementById('gs-msg');
    const dots = stage().querySelectorAll('.gs-dots i'), g = gen, speed = [2.3, 3.1, 4.0];
    let run = true, t0 = performance.now(), x = 0;
    (function tick(t){
      if(!alive(g) || S.step !== 3) return;
      if(run){ x = Math.sin(((t || t0) - t0) / 1000 * speed[Math.min(2, S.sync.length)] - 1.4); needle.style.left = (50 + x * 48) + '%'; S.wave = x; }
      requestAnimationFrame(tick);
    })();
    const hit = e => {
      if(e.type === 'keydown'){ if(e.repeat || (e.key !== ' ' && e.key !== 'Enter')) return; }
      e.preventDefault(); if(!run) return; run = false;
      const v = clamp(1 - Math.abs(x) / .75, 0, 1);
      S.sync.push(v); dots[S.sync.length - 1].classList.add('is-on'); snd('tap');
      msg.textContent = 'ずれ ' + Math.round(Math.abs(x) * 100) + '。'; read('同期', Math.round(v * 100) + '%');
      if(S.sync.length >= 3) later(finish, 1000); else later(() => { t0 = performance.now(); run = true; }, 800);
    };
    btn.addEventListener('pointerdown', hit); btn.addEventListener('keydown', hit);
  }

  /* ---------------- 判定 ---------------- */
  const GS_THETA = .1;     // 完璧だったときにθ型が出る割合（.1 = 10回に1回）
  function judge(ms, fix, syn, rnd = Math.random){
    const mid = ms.slice().sort((a, b) => a - b), med = (mid[1] + mid[2]) / 2;
    const alpha = Math.round(clamp(100 * (1 - (med - 180) / 430), 6, 99));
    const f = fix.reduce((a, c) => a + c, 0) / fix.length;
    const beta = Math.round(clamp(8 + 88 * Math.pow(f, 1.9), 6, 99));
    // θ型：四つの計測がすべて完璧で、さらに GS_THETA の確率に当たったときだけ
    const perfect = med <= 290 && f === 1 && Math.min(...syn) >= .75, theta = perfect && rnd() < GS_THETA;
    const type = theta ? 'θ' : alpha >= beta ? 'α' : 'β';
    const s = syn.reduce((a, c) => a + c, 0) / syn.length;
    const sync = Math.round(clamp((s * .62 + alpha / 100 * .38) * 100 * (theta ? .45 : type === 'β' ? .78 : 1), 3, 98));
    const cls = sync >= 68 ? ['即時型', '数秒〜数分'] : sync >= 40 ? ['進行型', '数時間〜数日'] : ['遅行型', '数週間'];
    return { type, perfect, alpha:theta ? 99 : alpha, beta:theta ? 99 : beta, sync, cls:cls[0], span:cls[1], med:Math.round(med), fix:Math.round(f * 100) };
  }
  window.giirJudge = judge;   // 動作確認用

  const TEXT = {
    'α':{ name:'情報読取領域が優勢', p:'見る、気づく、動く。その間が短い。反応や感覚に関わる働きが出やすい型で、考えるより先に手が伸びていることも多い。', q:'そのぶん、外から来る情報にも合いやすい。進化病に感染した場合は、急に進むおそれがある。' },
    'β':{ name:'接続・再生領域が優勢', p:'崩れたものを、元の形へ戻すのがうまい。身体の修復や持久力に関わる働きが出やすい型で、長く続けるほど差が出てくる。', q:'進化病に感染しても、変化はゆるやかなことが多い。ただし、一度変わってしまうと、その状態で安定しやすい。' },
    'θ':{ name:'α型とβ型が均衡した特殊型', p:'読み取る力と、つなぎ直す力が、ほとんど同じ強さで釣り合っている。極めてまれな型で、いまも研究の対象になっている。', q:'EIOへの耐性があるとされる。なぜ釣り合ったままでいられるのかは、分かっていない。' }
  };

  function finish(){
    const r = judge(S.ms, S.fix, S.sync), t = TEXT[r.type], sum = r.alpha + r.beta;
    store(r); step(4);
    S.a = r.alpha / sum; S.b = r.beta / sum; S.done = r.type;
    read('測定完了', r.type + '型'); snd('open');
    const pct = Math.round(S.a * 100);
    stage().innerHTML = `
      <div class="gs-result">
        <div class="gs-type"><span class="gs-glyph">${r.type}</span><div><h2>${r.type}型</h2><p>${t.name}</p></div></div>
        <div class="gs-balance" role="img" aria-label="α ${pct}、β ${100 - pct}">
          <span>α ${pct}</span><div><i style="left:${pct}%"></i></div><span>${100 - pct} β</span>
        </div>
        <p>${t.p}</p><p>${t.q}</p>
        <dl class="gs-data">
          <div><dt>反応</dt><dd>${r.med}<small>ms</small></dd></div>
          <div><dt>修復</dt><dd>${r.fix}<small>%</small></dd></div>
          <div><dt>同期率</dt><dd>${r.sync}<small>%</small></dd></div>
          <div><dt>感染した場合</dt><dd class="gs-cls">${r.cls}<small>${r.span}</small></dd></div>
        </dl>
        ${r.perfect && r.type !== 'θ' ? '<p class="gs-perfect">四つの計測は、すべて完璧だった。それでもθ型が見つかるのは、ごく一部だけ。</p>' : ''}
        <p class="gs-note">型に良し悪しはない。変異体と戦うSVHも、GIIRの値で隊員を選んでいない。</p>
        <div class="gs-actions">
          <a class="btn btn-primary" href="#/article/giir-linktin">GIIR（リンクチン）を読む</a>
          <a class="btn btn-ghost" href="#/article/variant">変異体を読む</a>
          <button type="button" class="btn btn-ghost" id="gs-again">もう一度はかる</button>
        </div>
        <p class="gs-fine">作品世界の遊びです。実際の体質や健康状態をはかるものではありません。</p>
      </div>`;
    document.getElementById('gs-again').addEventListener('click', () => renderGiirScan(document.getElementById('app')));
  }

  /* ---------------- 連結（二本の鎖）の描画 ---------------- */
  function startCanvas(){
    const cv = document.getElementById('gs-canvas'), c = cv.getContext('2d'), g = gen;
    const N = 22; let W = 0, H = 0, col = {}, k = 0, rot = 0, lastT = 0;
    function size(){
      const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
    }
    function colors(){ const s = getComputedStyle(document.documentElement); col = { a:'#1F6BFF', b:document.documentElement.dataset.theme === 'dark' ? '#22E4FF' : '#0AA6C4', off:s.getPropertyValue('--text-tertiary').trim() || '#889' }; }
    size(); colors(); window.addEventListener('resize', size, { passive:true });
    function dot(x, y, r, color, al){ c.globalAlpha = al; c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    function frame(t){
      if(!alive(g)){ window.removeEventListener('resize', size); return; }
      const dt = Math.min(60, t - lastT); lastT = t;
      if(k++ % 30 === 0) colors();
      const busy = S.step === 0 ? S.charge : 1;
      if(!reduce) rot += dt * .00045 * (1 + busy * .8);
      S.pulse = Math.max(0, (S.pulse || 0) - dt / 500);
      const wide = W > H * 1.3, L = wide ? W : H, A = (wide ? H : W) * .27, M = (wide ? H : W) / 2;
      const P = (u, v) => wide ? [u, v] : [v, u];
      c.clearRect(0, 0, W, H); c.lineCap = 'round';
      const pts = [];
      for(let i = 0; i < N; i++){
        const q = i / (N - 1), u = L * (.07 + .86 * q), th = q * Math.PI * 3.1 + rot;
        const sway = S.step === 3 ? Math.sin(q * 6 + rot * 3) * (S.wave || 0) * A * .22 : 0;
        const lit = S.step === 0 ? q <= S.charge && S.charge > 0 : S.step === 2 ? ((i * 7) % N) / N < .45 + S.lit * .55 : true;
        pts.push({ u, th, lit, sw:sway, a:M + Math.sin(th) * A + sway, b:M + Math.sin(th + Math.PI) * A + sway, z:Math.cos(th) });
      }
      const wa = S.step === 4 ? 1.2 + S.a * 4.4 : 2.4, wb = S.step === 4 ? 1.2 + S.b * 4.4 : 2.4;
      for(let i = 0; i < N - 1; i++){
        const p = pts[i], n = pts[i + 1];
        [['a', col.a, wa, 1], ['b', col.b, wb, -1]].forEach(([key, color, w, s]) => {
          c.globalAlpha = (p.lit ? .5 : .16) + (p.lit ? .4 : .08) * (p.z * s + 1) / 2;
          c.strokeStyle = p.lit ? color : col.off; c.lineWidth = w * (1 + .35 * p.z * s) + S.pulse * 1.6;
          c.beginPath(); c.moveTo(...P(p.u, p[key]));
          for(let m = 1; m <= 5; m++){           // 節のあいだも曲線で結ぶ
            const f = m / 5, th = p.th + (n.th - p.th) * f + (s < 0 ? Math.PI : 0), sw = p.sw + (n.sw - p.sw) * f;
            c.lineTo(...P(p.u + (n.u - p.u) * f, M + Math.sin(th) * A + sw));
          }
          c.stroke();
        });
      }
      pts.forEach(p => {                 // 鎖どうしを留める連結（リンク）
        const h = Math.abs(p.a - p.b);
        if(h > A * .5){
          c.globalAlpha = p.lit ? .55 : .15; c.strokeStyle = p.lit ? col.a : col.off; c.lineWidth = 1.1;
          const e = Math.min(p.a, p.b), l = h * .56, r = Math.min(4.5, L / N * .3);
          [e + h * .02, e + h * .42].forEach(y0 => { const [x, y] = P(p.u - r, y0), [w, hh] = wide ? [r * 2, l] : [l, r * 2]; c.beginPath(); if(c.roundRect) c.roundRect(x, y, w, hh, r); else c.rect(x, y, w, hh); c.stroke(); });
        }
        dot(...P(p.u, p.a), 2.6 + p.z * .9, p.lit ? col.a : col.off, p.lit ? .95 : .3);
        dot(...P(p.u, p.b), 2.6 - p.z * .9, p.lit ? col.b : col.off, p.lit ? .95 : .3);
      });
      c.globalAlpha = 1;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
})();
