/* 絵：コンセントさんの絵だけを使う。まだ絵がない所は「絵はまだない」の空き枠で出す。
   こちらで新しい絵を描き足さないこと。絵が届いたら assets/images/ に置いて SRC に1行足す。 */
(function(){
  // アナザニウムの結晶：コンセントさんの絵（costume6）
  const G = { 'anazanium':['#3f7fe0', 'M573 894l176-539-1-6-246-249-5 3-246 248 158 545 5 4 155 0zM699 346l-145 490-3 5-120 1-129-495 0-6 198-200 0-2 2 0-1 2 197 200zM317 353l170 71 14 271 13-271 170-71-171 46-12-243-13 243z'] };
  // 時代の帯の色
  const ERA = { 'ancient':'#605d82', 'modern':'#6f7682', 'ice':'#71a5c5', 'restart':'#bf9558', 'steam':'#a07b57', 'postwar':'#7e9970', 'revival':'#6091bc', 'transition':'#53959d', 'space':'#535998' };
  // まだ絵がない記事。「絵はまだない」の空き枠で出す。絵を足したら SRC に1行書けば、そちらが優先される
  const NONE = new Set(('modern ice restart steam postwar revival transition space framanium dulsnium dark-energy hyper-edge-mineral room-temp-superconductor stillstone kansai-disaster evolution-disease variant pure-variant mother-colony special-variant dominion galtanda-law world-ethics-law world-ethics-revision-law android-law world-peace-treaty world-environment-agreement world-reconstruction-agreement world-unity-declaration world-order lsa crime-and-rehabilitation police antioldrange international-organizations evolions gekaisis grk harnens_university harnest sanparallel-company svh svh-members svh-omega world-science-federation world-health-organization world-environment-organization telepass deoxycorp tensho freshresh setsuhyo noahsark worldtreec code worldcreditbank kounkoubou happycaddy hagurumaunion dnar seyo perfectfood jungler hitsritche goldenspecialmenicompany shirasu wishpolan miretche naturalfriend rifinesu hyokyo kachoufuugetsu stralibady oldworldmuseum hatenkurenbu kogamichurch').split(' '));
  // 元の絵の、見せたい所だけを切り出す … [ファイル, 絵の幅, 高さ, 切り出し（x y 幅 高さ）]
  const SRC = {
    'eio-evolion':['mutant/EIO.svg', 1299.188, 279.202, '545 16 209 209'],
    'giir-linktin':['mutant/three-element-theory.svg', 1299.188, 279.202, '535 16 209 209'],
    'aios-option':['mutant/AIOS.svg', 1299.188, 279.202, '545 16 209 209'],
    'three-element-theory':['mutant/three-element-theory.svg', 1299.188, 279.202, '428 -86 452 452'],
    'harnens_institute':['org/harnens.svg', 411.437, 300.782, '-30 -85 471 471']
  };
  // 生物：コンセントさんの絵がある18点と、その地の色
  const OWN = { 'slime-grass':'#7dc094', 'buyobuyo-grass':'#c37a7a', 'miracle-flower':'#5a98ff', 'illusion-flower':'#b03f3f', 'moon-vein-tree':'#8bb3b8', 'fluffy-fruit':'#bbbfff', 'crystal-flower':'#ffe1e1', 'stone-moss':'#dbe9db', 'death-spice-grass':'#e7b8b8', 'red-black-vine':'#ddb8b8', 'needle-leaf':'#bad8b8', 'trap-root':'#e9e1b8', 'cabessa':'#cbe9cb', 'delicious-root':'#e9dab8', 'sweet-bite-grass':'#b8eaba', 'facing-away-flower':'#eedff7', 'looking-sun-flower':'#ffebdc', 'offering-flower':'#e7ddf0' };

  const home = id => { const a = typeof articleById === 'function' && articleById(id); if(!a) return null; let h = null; a.sections.some(s => s.blocks.some(b => b.t === 'info' && b.items.some(i => { if(!/^(本社|本部|本拠|本拠地|本店|所在|所在地)$/.test(i.label)) return false; h = ARTICLES.find(n => n.cat === 'nation' && (i.value.startsWith(n.title) || n.title.startsWith(i.value))); return !!h; }))); return h; };
  function crest(id){
    const s = SRC[id];
    if(s){ const v = s[3].split(' '); return `<svg class="crest is-src" viewBox="${s[3]}" style="--cb:#fff" aria-hidden="true"><rect x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${v[3]}" fill="#fff"/><image href="assets/images/${s[0]}" width="${s[1]}" height="${s[2]}"/></svg>`; }
    if(id === 'ancient') return '<span class="crest is-tenyoku" style="--cb:'+ERA.ancient+'">'+tenyokuSvg({ sw:1, stroke:'#fff' })+'</span>';   // 天翼紋（コンセントさんの図案）
    const g = G[id]; return g ? `<svg class="crest" viewBox="0 0 1000 1000" style="--cb:${g[0]}" aria-hidden="true"><rect width="1000" height="1000" fill="var(--cb)"/><g><path fill="#fff" fill-rule="evenodd" d="${g[1]}"/></g></svg>` : NONE.has(id) ? '<span class="crest is-none"><span>絵は<br>まだない</span></span>' : '';
  }
  window.mcCrest = crest; window.mcCrestHome = home; window.mcEraColor = k => ERA[k] || ''; window.mcHasArt = id => !!(SRC[id] || G[id] || OWN[id]);
  window.mcCrestColor = id => OWN[id] || '';
  window.mcEmblem = a => a.cat === 'creature' ? (OWN[a.id] ? `<img class="crest" src="${a.imageUrl}" alt="" loading="lazy" decoding="async">` : '') : crest(a.id);
})();
