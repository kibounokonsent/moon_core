/* ホームのカテゴリーカードの窓。中に何があるかを、どのカードも同じ形（絵3つ、または見出し3行）で見せる。
   出す記事はホームを開くたびに引き直す。絵は mcHasArt の付いた記事だけから選ぶので、絵を足せば自動で候補に入る */
(function(){
  const pics = l => `<span class="cw-pics">${l.map(([img, name]) => `<span>${img}<small>${name}</small></span>`).join('')}</span>`;
  const rows = l => `<span class="cw-rows">${l.map(([name, n]) => `<span><b>${name}</b>${n ? `<small>${n}</small>` : ''}</span>`).join('')}</span>`;
  const crest = id => [mcCrest(id) || `<span class="cw-plate" style="--cb:${mcCrestColor(id)}">${mcEmblem(articleById(id))}</span>`, articleById(id).title];
  // 山札：ひととおり出るまで同じものを引かない
  const decks = {};
  const draw = (key, pool, n) => {
    const out = [];
    while(out.length < Math.min(n, pool.length)){
      if(!(decks[key] || []).length){ const d = pool.filter(x => !out.includes(x)); for(let i = d.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } decks[key] = d; }
      const x = decks[key].pop(); if(!out.includes(x)) out.push(x);
    }
    return out;
  };
  // 絵のある記事を1つ先頭に、残りの記事を2つ
  const mix = (key, ids, art, note) => { const a = draw(key + '-art', art, 1)[0]; return `<span class="cw-mix">${mcCrest(a)}${rows([a, ...draw(key, ids.filter(i => !art.includes(i)), 2)].map(i => [articleById(i).title, note && note(i)]))}</span>`; };
  const symbol = id => (articleById(id).sections.flatMap(s => s.blocks).filter(b => b.t === 'info').flatMap(b => b.items).find(i => i.label === '元素記号') || {}).value;
  window.catWindow = c => {
    const ids = ARTICLES.filter(a => a.cat === c.key).map(a => a.id), art = ids.filter(mcHasArt), groups = CAT_GROUPS[c.key];
    if(c.key === 'nation') return pics(draw('nation', ids.filter(i => articleById(i).flagUrl), 3).map(articleById).map(a => [`<img class="cw-flag" src="${a.flagUrl}" alt="" loading="lazy" decoding="async">`, a.title]));
    if(c.key === 'creature') return pics(draw('creature', art, 3).map(crest));
    if(c.key === 'mutant') return mix('mutant', ids, art);
    if(c.key === 'substance') return mix('substance', ids, art, symbol);
    if(c.key === 'history') return `<span class="cw-mix">${mcCrest('ancient')}${rows([['古代文明'], ...draw('history', ids.filter(i => articleById(i).title !== '古代文明'), 2).map(i => [articleById(i).title])])}</span>`;
    // 小見出しのある分類は、別々の小見出しから1つずつ
    if(groups) return rows(draw(c.key + '-group', groups.map(g => g[0]), 3).map(n => { const pool = groups.find(g => g[0] === n)[1].split(' ').filter(articleById); return [articleById(draw(c.key + '/' + n, pool, 1)[0]).title, n]; }));
    if(c.key === 'glossary') return rows(draw('glossary', GLOSSARY.map(g => g.term), 3).map(t => [t]));
    return rows(draw(c.key, ids, 3).map(i => [articleById(i).title]));
  };
})();
