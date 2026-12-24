/* ホームのカテゴリーカードの窓。中に何があるかを、どのカードも同じ形（絵3つ、または見出し3行）で見せる */
(function(){
  const pics = l => `<span class="cw-pics">${l.map(([img, name]) => `<span>${img}<small>${name}</small></span>`).join('')}</span>`;
  const rows = l => `<span class="cw-rows">${l.map(([name, n]) => `<span><b>${name}</b>${n ? `<small>${n}</small>` : ''}</span>`).join('')}</span>`;
  const crest = (id, name) => [mcCrest(id) || `<span class="cw-plate" style="--cb:${mcCrestColor(id)}">${mcEmblem(articleById(id))}</span>`, name || articleById(id).title];
  window.catWindow = c => {
    const arts = ARTICLES.filter(a => a.cat === c.key);
    if(c.key === 'nation') return pics(['niporan', 'hubert', 'sanrudo'].map(articleById).map(a => [`<img class="cw-flag" src="${a.flagUrl}" alt="" loading="lazy" decoding="async">`, a.title]));
    if(c.key === 'creature') return pics(['crystal-flower', 'cabessa', 'looking-sun-flower'].map(id => crest(id)));
    if(c.key === 'mutant') return pics([['eio-evolion', 'EIO'], ['giir-linktin', 'GIIR'], ['aios-option', 'AIOS']].map(x => crest(...x)));
    if(c.key === 'substance') return `<span class="cw-mix">${mcCrest('anazanium')}${rows(['anazanium', 'framanium', 'dulsnium'].map(id => [articleById(id).title, (articleById(id).sections.flatMap(s => s.blocks).filter(b => b.t === 'info').flatMap(b => b.items).find(i => i.label === '元素記号') || {}).value]))}</span>`;
    if(c.key === 'history') return `<span class="cw-mix">${mcCrest('ancient')}${rows([['古代文明'], ['スチームパンク時代'], ['宇宙・変異体の時代']])}</span>`;
    if(CAT_GROUPS[c.key]) return rows(CAT_GROUPS[c.key].slice(0, 3).map(([n, ids]) => [n, ids.split(' ').filter(articleById).length + '件']));
    if(c.key === 'glossary') return rows(GLOSSARY.slice(0, 3).map(g => [g.term]));
    return rows(arts.slice(0, 3).map(a => [a.title]));
  };
})();
