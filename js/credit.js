/* Claude AI が描いた絵を使っているページの、いちばん下に出すクレジット。
   絵を差し替えて、Claude AI の絵がなくなったページは、下の表から外す。 */
(function(){
  const app = document.getElementById('app'); if(!app) return;
  const text = () => { const h = location.hash;
    if(/^#\/room/.test(h)) return '部屋と窓の外の絵：Claude AI（植物の素材：コンセント）';
    if(/^#\/port/.test(h)) return '転送室の絵：Claude AI';
    if(h === '#/category/nation') return '窓の景色の絵：Claude AI（植物の素材：コンセント）';
    if(h === '#/category/mutant') return '「広がりの段階」の図：Claude AI';
    const a = /^#\/article\/([\w-]+)/.exec(h), art = a && articleById(a[1]);
    return art && art.cat === 'nation' ? '窓の景色と背景の模様：Claude AI（植物の素材：コンセント）' : ''; };
  const put = () => { const s = window.mcSeason && !['', 'memorial'].includes(mcSeason()) ? '季節の飾り：Claude AI' : '', t = [text(), s].filter(Boolean).join('　'), old = app.querySelector(':scope > .ai-credit'); if(old && old.textContent === t && !old.nextElementSibling) return; if(old) old.remove(); if(t && app.children.length) app.insertAdjacentHTML('beforeend', `<p class="ai-credit">${t}</p>`); };
  new MutationObserver(put).observe(app, { childList:true }); window.addEventListener('hashchange', () => setTimeout(put, 0)); window.addEventListener('mcseason', put); put();
})();
