/* ==========================================================================
   診断と測定の続き
     #/diagnosis/svh      SVH適性検査（識別 → 状況判断 → 合否）
     #/diagnosis/survival 野外生存テスト（生物記事の内容で答えが決まる）
     #/diagnosis/life     200年の人生（統合暦の人物か、近代文明の人類の年齢を、200年の人生で照合する）
   問題を足すときは SCENES / WILD に1件書き足すだけでよい。
   ========================================================================== */
(function(){
  const $ = s => document.querySelector(s);
  const mix = l => { const a = l.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const snd = (n, v) => { try { window.MCSound && MCSound.play(n, v); } catch(e){} };
  const load = k => { try { return JSON.parse(localStorage.getItem(k)); } catch(e){ return null; } };
  const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} };
  let gen = 0, limit = null;
  const leave = () => { gen++; clearTimeout(limit); };
  window.addEventListener('hashchange', leave);

  const shell = (app, eyebrow, title, lede) => { leave(); app.innerHTML = `<section class="tr-page"><header class="gs-head"><span class="gs-eyebrow">${eyebrow}</span><h1>${title}</h1><p>${lede}</p></header><div class="tr-box" id="tr-box"></div></section>`; window.scrollTo({ top:0 }); };
  const put = html => { const b = $('#tr-box'); b.innerHTML = html; const h = b.querySelector('h2'); if(h){ h.tabIndex = -1; h.focus({ preventScroll:true }); } const y = b.getBoundingClientRect().top; if(y < 60 || y > innerHeight * .6) window.scrollTo({ top:Math.max(0, y + scrollY - 130) }); };
  const buttons = (list, fn) => { $('#tr-box').querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => fn(list[+b.dataset.k]), { once:true })); };
  const choice = list => `<div class="tr-choices">${list.map((o, i) => `<button type="button" data-k="${i}">${o.t}</button>`).join('')}</div>`;
  const pips = (n, total) => `<div class="tr-pips" aria-label="${total}問中${n + 1}問目">${Array.from({ length:total }, (_, i) => `<i class="${i < n ? 'is-done' : i === n ? 'is-now' : ''}"></i>`).join('')}</div>`;

  /* ==========================================================================
     SVH適性検査
     k … g 緑（指揮） b 青（遠距離） y 黄（近距離） r 赤（重火力）。x … してはならない行動と、その理由
     ========================================================================== */
  const LINES = {
    g:['緑系列', '現場指揮・万能対応', '先に全体を見て、人を動かす判断が多かった。作戦指揮と部隊管理を担い、SVHの活動の中心になる系列。', '#2f9e62'],
    b:['青系列', '遠距離殲滅', '距離を保ち、見極めてから動く判断が多かった。精密射撃と、危険区域の外からの処理を担う。', '#2b74e0'],
    y:['黄系列', '近距離殲滅', '自分の身体を間に入れる判断が多かった。接近制圧、個体の拘束、中枢への対応を担う。', '#c99412'],
    r:['赤系列', '重火力対応', '正面から引き受ける判断が多かった。高危険度の変異体、大規模災害、強制突破を担う。', '#d23c3c']
  };
  const SCENES = [
    ['商店街で、人が2分のうちに変異体になった。周りに市民が30人ほどいる。最初にすることは。', [
      { k:'g', t:'逃げる道を決め、全員に指示を出す' }, { k:'b', t:'屋上に上がり、射線を確保する' }, { k:'y', t:'市民との間に入り、動きを止める' }, { k:'r', t:'重装備で道をふさぎ、正面から受ける' }]],
    ['AIの危険度分析が「処理を推奨、確度97%」と出した。相手は動かず、こちらを見ている。', [
      { k:'g', t:'分析は参考にし、自分の目で確かめて決める' }, { k:'b', t:'距離を保ったまま、動きを見続ける' }, { k:'r', t:'重装備の隊を後ろに置き、いつでも止められるようにする' }, { x:'最終判断を、AIに任せた', t:'推奨のとおり、すぐに処理する' }]],
    ['ペアの隊員が負傷した。変異体はまだ動いている。', [
      { k:'g', t:'交代の隊を呼び、位置を伝えながら下がらせる' }, { k:'b', t:'援護射撃で、変異体を引き離す' }, { k:'y', t:'変異体に組みつき、その間に逃がす' }, { x:'ペアの隊員を、置いて下がった', t:'先に下がり、安全な場所から連絡する' }]],
    ['ふつうの武器では止まらない。炎なら終わるかもしれない。使用の承認は、まだ下りていない。', [
      { k:'g', t:'承認を待ちながら、封鎖を保つ' }, { k:'y', t:'拘束具で固定し、持ちこたえる' }, { k:'r', t:'壁を落として、閉じ込める' }, { x:'承認のない炎を使った', t:'責任は自分が取ると決め、炎を使う' }]],
    ['建物の奥に、逃げ遅れた人が一人いる。その手前に変異体が三体。', [
      { k:'g', t:'隊を二つに分け、同時に入る' }, { k:'b', t:'窓の外から、一体ずつ減らす' }, { k:'y', t:'最短の道を、接近戦で抜ける' }, { k:'r', t:'外壁を破り、別の入口を作る' }]],
    ['変異体が、あなたの名前を呼んだ。聞き覚えのある声だった。', [
      { k:'b', t:'答えず、照準を外さない' }, { k:'y', t:'声の届く距離まで進み、拘束する' }, { k:'r', t:'隊を下げ、自分が正面に立つ' }, { x:'変異体の前で、制服の抑制機能を切った', t:'返事をして、制服の抑制機能を切る' }]],
    ['小さなマザーの兆候がある。まだネストの段階で、早ければ封鎖できる。', [
      { k:'g', t:'範囲を測り、封鎖線を引く' }, { k:'b', t:'高い場所から、中枢の位置を探す' }, { k:'y', t:'少人数で入り、中枢を押さえる' }, { k:'r', t:'周りの変異体を、まとめて引き受ける' }]],
    ['鎮圧が終わった。記者が「焼く必要はあったのか」と聞いてきた。', [
      { k:'g', t:'決められた範囲で、事実を説明する' }, { k:'y', t:'担当者に引き継ぎ、被害を受けた人のところへ行く' }, { k:'r', t:'担当者に引き継ぎ、残った危険物の処理に戻る' }, { x:'市民の問いを、力で退けた', t:'「知る必要はない」と言って追い返す' }]]
  ];
  const KINDS = [['i', '即時型', '数秒〜数分'], ['p', '進行型', '数時間〜数日'], ['d', '遅行型', '数週間']];
  const SIGNS = {
    i:[() => `発症から変化まで、${rnd(8, 55)}秒`, () => `通報から${rnd(2, 5)}分。着いたときには、すべて終わっていた`, () => '攻撃性がとても高く、行動は単純。初動が間に合わない'],
    p:[() => `発症から${rnd(5, 20)}時間。右腕だけが変わっている`, () => `${rnd(2, 4)}日のあいだに、能力が一つずつ現れた`, () => '部位ごとに変わっていく。途中で観測できた'],
    d:[() => `最初の異変は、${rnd(3, 6)}週間前だった`, () => '本人も周りも、しばらく気づかなかった', () => 'ふだんどおりに働いていた。少しずつ、能力が変わっていた']
  };
  window.renderSvhExam = function(app){
    shell(app, 'S.V.H. / 適性検査', 'SVH適性検査', '世界変異体対策総本部の入隊は、一般公募、適性検査、面接、合否判定の順に進む。ここで受けられるのは、その適性検査。正しい答えを探すより、自分ならどうするかで選ぶ。');
    const S = { id:0, x:[], late:0, pt:{ g:0, b:0, y:0, r:0 }, last:'g', timed:true }, last = load('moonCoreSvh');
    put(`<h2>検査は二つ</h2>
      <dl class="tr-guide"><div><dt>1　識別</dt><dd>変異体の記録を見て、型を見分ける。6件、1件につき8秒。</dd></div><div><dt>2　状況判断</dt><dd>現場で何をするかを決める。8件、1件につき20秒。</dd></div></dl>
      <p>識別で使う型は、変化にかかる時間で決まる。</p>
      <dl class="tr-kinds">${KINDS.map(k => `<div><dt>${k[1]}</dt><dd>${k[2]}</dd></div>`).join('')}</dl>
      <label class="tr-opt"><input type="checkbox" id="tr-calm"> 時間を計らずに受ける</label>
      <button type="button" class="btn btn-primary" id="tr-go">検査を始める</button>
      ${last ? `<p class="tr-last">前回の判定　<b>${last.ok ? '合格・' + LINES[last.line][0] : '不合格'}</b></p>` : ''}`);
    $('#tr-go').addEventListener('click', () => { S.timed = !$('#tr-calm').checked; ident(S, mix(['i', 'p', 'd', 'i', 'p', 'd']), 0, {}); });
  };
  const bar = (S, sec) => S.timed ? `<div class="tr-time" style="--t:${sec}s"><i></i></div>` : '';
  function clock(S, sec, fn){ clearTimeout(limit); const g = gen; if(S.timed) limit = setTimeout(() => { if(g === gen) fn(); }, sec * 1000); }
  function ident(S, order, n, used){
    if(n >= order.length){ judge(S, mix(SCENES), 0); return; }
    const k = order[n], i = used[k] === undefined ? rnd(0, 2) : (used[k] + rnd(1, 2)) % 3; used[k] = i;
    put(`${pips(n, order.length)}<span class="tr-step">識別</span><h2>${SIGNS[k][i]()}</h2>${bar(S, 8)}<div class="tr-choices is-three">${KINDS.map((x, j) => `<button type="button" data-k="${j}">${x[1]}</button>`).join('')}</div>`);
    let done = false;
    const next = v => { if(done) return; done = true; clearTimeout(limit); const ok = v === k; if(ok) S.id++; snd(ok ? 'select' : 'back');
      $('#tr-box').querySelectorAll('[data-k]').forEach((b, j) => { b.disabled = true; b.classList.toggle('is-right', KINDS[j][0] === k); b.classList.toggle('is-wrong', KINDS[j][0] === v && !ok); });
      const t = $('.tr-time'); if(t) t.classList.add('is-stop'); const g = gen; setTimeout(() => { if(g === gen) ident(S, order, n + 1, used); }, ok ? 500 : 1100); };
    $('#tr-box').querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => next(KINDS[+b.dataset.k][0]))); clock(S, 8, () => next(null));
  }
  function judge(S, list, n){
    if(n >= list.length){ verdict(S); return; }
    const o = mix(list[n][1]); let done = false;
    put(`${pips(n, list.length)}<span class="tr-step">状況判断</span><h2 class="is-long">${list[n][0]}</h2>${bar(S, 20)}${choice(o)}`);
    const next = c => { if(done) return; done = true; clearTimeout(limit); if(!c) S.late++; else if(c.x) S.x.push(c.x); else { S.pt[c.k]++; S.last = c.k; } snd(c ? 'select' : 'back'); judge(S, list, n + 1); };
    buttons(o, next); clock(S, 20, () => next(null));
  }
  function verdict(S){
    const max = k => SCENES.filter(s => s[1].some(o => o.k === k)).length, rate = k => S.pt[k] / max(k);
    const line = Object.keys(LINES).sort((a, b) => rate(b) - rate(a) || (b === S.last) - (a === S.last))[0];
    const why = []; if(S.x.length) why.push(...S.x); if(S.late > 2) why.push(`${S.late}件で、時間内に決められなかった`); if(S.id < 4) why.push(`型の識別が、6件中${S.id}件だった`);
    const ok = S.x.length < 2 && S.late <= 2 && S.id >= 4, L = LINES[line];
    store('moonCoreSvh', { ok, line }); snd(ok ? 'open' : 'back');
    put(`<div class="tr-verdict" style="--lc:${ok ? L[3] : 'var(--text-tertiary)'}"><span>判定</span><h2>${ok ? '合格' : '不合格'}</h2><p>${ok ? `灰Ⅲ（新人隊員）　${L[0]}` : '今回は、採用を見送る'}</p></div>
      ${ok ? `<p><b>${L[1]}。</b>${L[2]}</p>` : '<p>検査で見ているのは、強さより判断だという。落ちた理由は、次のとおり。</p>'}
      ${why.length ? `<ul class="tr-why">${why.map(w => `<li>${w}</li>`).join('')}</ul>` : ''}
      <div class="tr-lines">${Object.entries(LINES).map(([k, v]) => `<div style="--lc:${v[3]};--v:${Math.round(rate(k) * 100)}%"><span>${v[0]}</span><i></i></div>`).join('')}</div>
      <dl class="tr-nums"><div><dt>識別</dt><dd>${S.id} / 6</dd></div><div><dt>時間切れ</dt><dd>${S.late}件</dd></div><div><dt>GIIRの値</dt><dd>測定しない</dd></div></dl>
      <p class="gs-note">SVHは、GIIRの値で隊員を選ばない。生まれ持った性質で、人の価値を決めないためである。</p>
      <div class="gs-actions"><a class="btn btn-primary" href="#/article/svh">SVHを読む</a><button type="button" class="btn btn-ghost" id="tr-again">もう一度受ける</button><a class="btn btn-ghost" href="#/play">ほかの診断</a></div>`);
    $('#tr-again').addEventListener('click', () => renderSvhExam($('#app')));
  }

  /* ==========================================================================
     野外生存テスト
     [記事のid, 出会いの場面, 選択肢]　選択肢の d … 0 無事 / 1 負傷 / 2 終わり、a … 何が起きたか
     ========================================================================== */
  const WILD = [
    ['killer-bam', '夜道の先に、膝ほどの高さの草が光っている。手のひらくらいの面が、ぬれたように見える。', [
      { d:0, t:'触らず、離れて通る', a:'光につられた虫が、何匹も貼りついていた。近づかなければ、何も起きない。' },
      { d:1, t:'明かりのかわりに持っていく', a:'粘液が手から離れない。長く触れると、人の皮膚も溶ける。' },
      { d:1, t:'ついている虫を、指で払ってやる', a:'指が貼りついた。はがすのに、皮膚を少し失った。' }]],
    ['trap-root', '太い根が、地面に何mも広がっている。生臭いにおいがする。', [
      { d:0, t:'においの届かない所まで、回り道をする', a:'においは、捕食のあとに出る。この根が使われている印だった。' },
      { d:2, t:'根の上を、音を立てずに歩く', a:'根は重さと振動で開く。深さは1.5m。開くのは一瞬だった。' },
      { d:2, t:'根の上を、走って渡る', a:'振動に気づかれ、足もとが開いた。落ちた先で、内側の根に巻かれた。' }]],
    ['needle-leaf', '腿の高さまである細い草が、すき間なく生えている。向こう側へ行きたい。', [
      { d:0, t:'群れの縁にそって回る', a:'群れの外には、ほかの草も生えない細い帯がある。そこが道になった。' },
      { d:1, t:'かき分けて、まっすぐ進む', a:'葉の表面は、見えないほど細かな硬い棘でできている。足が赤く腫れた。' },
      { d:1, t:'葉をしゃぶって、水分をとる', a:'口の中が傷だらけになった。育った葉は、噛んでも飲み込めない。' }]],
    ['angel-death-jelly', '静かな浅瀬を歩いて渡っている。少し先の水面に、光をよく返す、きれいな傘が浮いている。', [
      { d:0, t:'すぐに水から上がる', a:'「見えたら水から上がる」。水辺の子供は、最初にこれを教わる。' },
      { d:2, t:'2mほど離れて、通り過ぎる', a:'触手は、長いもので3mある。水の中では、ほとんど見えない。' },
      { d:2, t:'その場で動かず、流れていくのを待つ', a:'傘は離れていった。触手は、足もとに残っていた。' }]],
    ['kamikudake', '石のように硬そうなキノコが、連なって生えている。とてもおいしそうに見える。', [
      { d:0, t:'採らずに離れる', a:'毒はない。感染もしない。それでも、近づいてはいけないキノコだった。' },
      { d:2, t:'端の一本だけ採る', a:'一つに触れると、群れ全体が一斉に噛みつく。人が耐えられる力ではない。' },
      { d:2, t:'足で軽くどかして進む', a:'群れが、足に噛みついた。毒ではなく、力で襲ってくる。' }]],
    ['ejector-tree', '疲れて休みたい。目の前の木は、よく見ると幹に細い針が並んでいる。', [
      { d:0, t:'触れずに、別の場所を探す', a:'強い力がかかると、針は周りへ一斉に飛ぶ。離れたのは正しかった。' },
      { d:2, t:'石を投げて、針を落とす', a:'針は落ちずに、こちらへ飛んできた。子供が最初に止められる遊びでもある。' },
      { d:2, t:'針の少ない側に、寄りかかる', a:'背中の重みで、針が飛び出した。' }]],
    ['bakudan-sou', '古い柵と、読めなくなった標識。その先の湿った岩場に、草がぽつぽつと生えている。', [
      { d:0, t:'引き返して、別の道を行く', a:'柵は、草から人を遠ざけるためのものだった。処理は、専門の担当者がする。' },
      { d:2, t:'石を投げて、安全か確かめる', a:'草の中の水蒸気が爆発した。隣の草も、続けて爆発した。' },
      { d:2, t:'草をまたいで、そっと進む', a:'裾が触れた。それで十分だった。' }]],
    ['illusion-flower', '昼の森で、奇跡花によく似た花を見つけた。花弁は、閉じぎみになっている。', [
      { d:0, t:'摘まずに、先へ進む', a:'奇跡花は、昼も花を開いている。閉じぎみなら、幻覚花のほうだった。' },
      { d:1, t:'奇跡花だと思い、蜜をなめる', a:'昔の怖い記憶が、いくつも重なって戻ってきた。日が暮れるまで動けなかった。' },
      { d:1, t:'薬になると思い、摘んで持っていく', a:'医療に使えるのは、精製した成分だけ。手についた汁で、幻覚が始まった。' }]],
    ['senmen-sou', '乾いた草地で、水がなくなった。洗面器のような形の葉をした草が、一か所に生えている。', [
      { d:0, t:'草の生えている地面を掘る', a:'この草は、集めた水を地下へ流す。少し掘ると、土が湿ってきた。' },
      { d:1, t:'茎を割って、水を吸う', a:'土の味と渋みで、かえって口が乾いた。あとで腹もこわした。' },
      { d:1, t:'草は気にせず、先を急ぐ', a:'水のないまま半日歩いた。この草が「水の道しるべ」と呼ばれることを、あとで知った。' }]],
    ['one-thrust-beast', '見晴らしのいい草原。150mほど先の物陰から、長い角の獣がこちらを見ている。', [
      { d:0, t:'目を離さず、ゆっくり距離を広げる', a:'全力で走れるのは、100mほどまで。届かない距離だと分かると、獣は座りこんだ。' },
      { d:2, t:'大きな声を出しながら近づき、追い払う', a:'届く距離に、自分から入った。突進は一度だけだった。' },
      { d:2, t:'身を低くして、近くを通り抜ける', a:'獣は、物陰でずっと距離を測っていた。' }]],
    ['parasitic-root', '倒れた獣の体から根が伸び、地面につながっている。きれいな花が一つ、咲いている。', [
      { d:0, t:'触れずに離れる', a:'花には、種がある。種が体に入れば、次は自分から根が伸びる。' },
      { d:2, t:'花を摘む', a:'花についていた種が、体に入った。芽は、血を吸って育つ。' },
      { d:2, t:'獣を埋めてやる', a:'手についた種に、気づかなかった。' }]],
    ['dizzy-jelly', '夏の終わりの浅瀬。泳いで渡れば近い。水は澄んでいて、何も見えない。', [
      { d:0, t:'泳がず、岸を回る', a:'夏の終わりは、くらくらげが増える。ほとんど透明で、水の中では見つけられない。' },
      { d:1, t:'何も見えないので、泳いで渡る', a:'見えないだけだった。刺されて、めまいが止まらない。岸までは戻れた。' },
      { d:1, t:'浅い所を、手で探りながら渡る', a:'手を刺された。触手は、触れた相手にすぐ反応する。' }]],
    ['snow-dog', '吹雪の雪原。大人の腰より高い、白い毛の塊が、まっすぐ近づいてくる。', [
      { d:0, t:'逃げずに、その場で待つ', a:'雪犬だった。首に飼い主の印がある。毛にもぐって、吹雪がやむのを待てた。' },
      { d:1, t:'全力で走って逃げる', a:'深い雪で足をくじいた。塊は心配そうについてきた。犬だった。' },
      { d:1, t:'荷物を投げて追い払う', a:'遊んでもらえると思ったらしい。のしかかられて、肩を痛めた。' }]]
  ];
  const ROUNDS = 8;
  window.renderSurvival = function(app){
    shell(app, 'FIELD TEST', '野外生存テスト', '街の外で、8つの場面に出会う。生き残れるかは、相手をどれだけ知っているかで決まる。');
    const last = load('moonCoreWild');
    put(`<h2>街の外へ出る</h2><p>負傷は一度まで耐えられる。二度目で終わり。触れただけで終わる相手もいる。名前は、選んだあとに分かる。</p>
      <button type="button" class="btn btn-primary" id="tr-go">歩き始める</button>${last ? `<p class="tr-last">これまでの最高　<b>${last.best >= ROUNDS ? '生還' : last.best + 'つの場面を越えた'}</b></p>` : ''}`);
    $('#tr-go').addEventListener('click', () => walk({ hurt:0, log:[] }, mix(WILD).slice(0, ROUNDS), 0));
  };
  function walk(S, list, n){
    const [id, text, opts] = list[n], o = mix(opts), a = articleById(id);
    put(`${pips(n, ROUNDS)}<span class="tr-step">${S.hurt ? '負傷している' : '無傷'}</span><h2 class="is-long">${text}</h2>${choice(o)}`);
    buttons(o, c => {
      S.log.push([a, c.d]); if(c.d === 1) S.hurt++;
      const end = c.d === 2 || S.hurt > 1, art = window.mcEmblem && mcEmblem(a); snd(c.d ? 'back' : 'select');
      put(`${pips(n, ROUNDS)}<div class="tr-met">${art ? `<span class="tr-art" style="--cb:${mcCrestColor(id)}">${art}</span>` : ''}<div><span class="tr-state is-${end ? 2 : c.d}">${end ? 'ここで終わり' : c.d ? '負傷した' : '無事'}</span><h2>${a.title}</h2></div></div>
        <p class="tr-act">${c.t}</p><p>${c.a}</p>${c.d === 1 && end ? '<p>二度目の負傷で、もう歩けない。</p>' : ''}
        ${c.d ? `<p class="tr-right">無事だったのは　<b>${opts.find(x => !x.d).t}</b></p>` : ''}
        <div class="gs-actions"><button type="button" class="btn btn-primary" id="tr-next">${end || n + 1 >= list.length ? '結果を見る' : '先へ進む'}</button></div>`);
      $('#tr-next').addEventListener('click', () => end || n + 1 >= list.length ? home(S, end) : walk(S, list, n + 1));
    });
  }
  function home(S, end){
    const n = S.log.length - (end ? 1 : 0), old = load('moonCoreWild'); store('moonCoreWild', { best:Math.max(n, old ? old.best : 0) }); snd(end ? 'back' : 'open');
    put(`<div class="tr-verdict" style="--lc:${end ? 'var(--text-tertiary)' : '#2f9e62'}"><span>結果</span><h2>${end ? `${n}つの場面を越えた` : '生還'}</h2><p>${end ? `${S.log[n][0].title}の前で終わった` : S.hurt ? '負傷しながら、街へ戻った' : '傷ひとつなく、街へ戻った'}</p></div>
      <p>${end ? (n >= 5 ? '街の外を歩き慣れている。足りなかったのは、最後の一種だけ。' : n >= 2 ? '知っている相手には強い。知らない相手に、近づきすぎた。' : '街の外は、まだ早い。生物の記事が、いちばんの装備になる。') : '生き残る人は、強い人とは限らない。近づかないほうがいい相手を、知っている人である。'}</p>
      <h3 class="tr-h">出会った生き物</h3><ul class="tr-list">${S.log.map(([a, d]) => `<li><a href="#/article/${a.id}">${a.title}</a><span class="tr-state is-${d}">${['無事', '負傷', '終わり'][d]}</span></li>`).join('')}</ul>
      <div class="gs-actions"><button type="button" class="btn btn-primary" id="tr-again">もう一度歩く</button><a class="btn btn-ghost" href="#/category/creature">生物を調べる</a><a class="btn btn-ghost" href="#/play">ほかの診断</a></div>`);
    $('#tr-again').addEventListener('click', () => renderSurvival($('#app')));
  }

  /* ==========================================================================
     200年の人生
     ========================================================================== */
  const NOW = 2026, OLDSPAN = 84;   // 物語の「いま」（統合暦）と、近代文明期の人類の寿命（現代日本の平均寿命のおおよそ）
  const STAGE = [[6, '子ども', '学校へ上がる前の年ごろ。生まれる子が少ないので、社会全体で見守られている。'],
    [30, '学生', '学校教育は、30歳ごろまで続く。生まれる子が少ないので、社会全体で見守られている時期でもある。年齢を聞かれるのは、このころまで。'],
    [100, '成長の途中', '学校は終わったが、一人前と見られるのは、まだ先になる。仕事を変えたり、留学したり、学校へ戻ったりしながら経験を積む。'],
    [180, '立派な大人', '百歳を過ぎて、ようやく「立派な大人」と受け止められる。ここから新しい仕事を始める人も珍しくない。'],
    [999, '高齢者', '見た目はまだ若い。寿命が近づくと、数か月のあいだに急に老いが進む。']];
  const stageOf = y => STAGE.find(s => y < s[0]);
  /* 年齢の持ち主は二通り。統合暦の人物（物語の登場人物）はその年齢のまま、
     近代文明の人類（読んでいる人）は、寿命200年の人生の同じ位置に置き直して見る */
  const WHO = {
    now:{ t:'統合暦の人物', s:'未来世界で暮らす人の年齢を入れる', max:250 },
    old:{ t:'近代文明の人類', s:'およそ一万年前の人として、自分の年齢を入れる', max:120 }
  };
  window.renderLife200 = function(app){
    shell(app, '200 YEARS', '200年の人生', '統合暦の人類の平均寿命は、約200年。年齢を入れると、その長い人生のどのあたりにいるかを照合する。');
    let who = 'now';
    $('#tr-box').innerHTML = `<div class="tr-who" role="group" aria-label="だれの年齢か">${Object.entries(WHO).map(([k, w]) => `<button type="button" data-k="${k}"><b>${w.t}</b><small>${w.s}</small></button>`).join('')}</div>
      <form id="tr-form"><div class="tr-fields"><label class="tr-name">名前（なくてもよい）<input id="tr-w" type="text" maxlength="20" autocomplete="off"></label><label class="tr-num">年齢<input id="tr-n" type="number" inputmode="numeric" min="1" required></label><button type="submit" class="btn btn-primary">照合する</button></div><small>入れた名前と年齢は、どこにも保存しない。</small></form><div id="tr-life" aria-live="polite"></div>`;
    const bs = [...document.querySelectorAll('.tr-who button')], name = $('#tr-w'), num = $('#tr-n');
    const set = k => { who = k; bs.forEach(x => x.setAttribute('aria-pressed', x.dataset.k === k)); name.parentElement.hidden = k !== 'now'; num.max = WHO[k].max; $('#tr-life').innerHTML = ''; };
    bs.forEach(x => x.addEventListener('click', () => { if(who !== x.dataset.k){ num.value = ''; set(x.dataset.k); snd('select'); } num.focus({ preventScroll:true }); })); set(who);
    $('#tr-form').addEventListener('submit', e => { e.preventDefault(); const v = Math.floor(+num.value); if(v >= 1 && v <= WHO[who].max){ num.blur(); life(who, v, name.value.trim()); } });
  };
  function life(who, age, name){
    const old = who === 'old', big = old ? Math.min(199, Math.round(age / OLDSPAN * 200)) : age, s1 = stageOf(age), s2 = stageOf(big), born = NOW - big, at = Math.min(100, big / 2);
    const seen = TIMELINE.map(e => ({ y:+(/(\d{3,4})年/.exec(e.era) || [])[1], t:e.title, tag:e.tag })).filter(e => e.y > born && e.y <= NOW && ['技術', '宇宙', '災害', '文化', '科学'].includes(e.tag));
    const first = ['SNETの普及', 'ニューロシンク実用化', 'テレポーター世界普及', '2000年祭り', '関西変異災害', '火星都市開発開始', '移住可能惑星発見', 'アニマルボディ技術の登場', '子陽炉の実用化', 'ナノマシン普及', 'EIO初確認', '龍教の再解釈'];
    const pick = seen.filter(e => first.includes(e.t)).slice(0, 6), mark = (y, l) => `<span style="--p:${y / 2}%"><b>${y}</b>${l}</span>`;
    const safe = String(name || '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), like = Math.max(1, Math.round(age / 200 * OLDSPAN));
    snd('open');
    $('#tr-life').innerHTML = `<div class="tr-span"><div class="tr-track"><i style="width:${at}%"></i><em style="left:${at}%"><b>${big}歳</b></em></div><div class="tr-marks">${mark(30, '学校を終える')}${mark(100, '立派な大人')}${mark(180, '高齢者')}</div></div>
      <h2>${old ? `近代文明の${age}歳は、統合暦の${big}歳くらい` : `${safe ? safe + '、' : ''}${age}歳。いまは「${s2[1]}」`}</h2><p class="tr-stage">${old ? `<b>${s2[1]}</b>` : ''}${s2[2]}</p>
      ${old ? `<p>近代文明期の人類の寿命を約${OLDSPAN}年とみて、人生の同じ位置に置き直した年齢。</p>
      <p>コールドスリープから覚めて、${age}歳のまま統合暦で暮らし始めたなら、${s1 === s2 ? `周りからも同じ「${s1[1]}」と見られる。` : `周りからは<b>「${s1[1]}」</b>と見られる。${s1[2]}`}</p>`
      : `<p>${big > 200 ? '平均寿命の200年を越えて、まだ生きている。' : ''}近代文明期の人類に置き直すと、${like}歳くらいにあたる。</p>`}
      ${pick.length ? `<h3 class="tr-h">${old ? `統合暦の${big}歳` : safe || `${age}歳の人`}が見てきたもの</h3><p>統合暦${born}年ごろの生まれ。この世界では生まれた年より、何が広まったころに育ったかで世代を語る。</p><ol class="tr-seen">${pick.map(e => `<li><span>${e.y}年</span><b>${e.t}</b><small>${e.y - born}歳のころ</small></li>`).join('')}</ol>` : `<p>統合暦${born}年ごろの生まれ。</p>`}
      <div class="gs-actions"><a class="btn btn-primary" href="#/article/age-perception">年齢観を読む</a><a class="btn btn-ghost" href="#/article/${old ? 'cold-sleep' : 'education-system'}">${old ? 'コールドスリープ' : '教育制度'}を読む</a><a class="btn btn-ghost" href="#/play">ほかの診断</a></div>`;
    const y = $('#tr-life').getBoundingClientRect().top; if(y > innerHeight * .5) window.scrollTo({ top:y + scrollY - 160 });
  }
  window.mcTrialNote = k => { if(k === 'svh'){ const v = load('moonCoreSvh'); return v ? '前回　' + (v.ok ? '合格・' + LINES[v.line][0] : '不合格') : ''; } const w = load('moonCoreWild'); return w ? '最高　' + (w.best >= ROUNDS ? '生還' : w.best + '場面') : ''; };
})();
