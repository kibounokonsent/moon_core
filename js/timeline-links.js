/* 年表の出来事から記事へのリンク。
   題名に記事の名前が入っていれば自動でつながる。題名だけでは分からないものは、下の LINK に「題名の一部: 記事のid」を書き足す。 */
(function(){
  const LINK = {
    '巨大隕石島発見':'tasumenio', '海民の定住':'tasumenio', 'チリルド':'chiriludo-ailtsua', 'バルベルクの塔':'gear-war', '戦後復興時代開始':'gear-war world-order',
    '情報通信網の完全普及':'snet', '陸海空の交通体系':'transportation', 'ロストカルチャー':'modern-retro-culture', '世界食の日':'food-culture wonhead', '世界テレポート中継網':'teleporter tasumenio',
    '世界規模感染症':'diseases world-health-organization', 'ロリウイルス':'diseases medical-tech', '世界創造文化運動':'orgaron', '生命工学革命':'medical-tech hubert', '人工知能研究転換期':'ai-tech', '人工知能社会化':'ai-tech',
    '寿命延長技術':'medical-tech age-perception', '人工臓器実用化':'regenerative-medicine', '再生医療完全化':'regenerative-medicine', '大規模情報通信研究':'sertcity snet', '成層圏観測':'weather-control fumora-skypill', '成層圏施設':'fumora-skypill',
    '核融合基盤':'energy-tech solar-core', '仮想空間ゲーム':'future-games', '火星都市':'mars-development', '移住可能惑星':'interstellar-development', 'SVH武装体系':'svh-weapons svh', '路線図にない地下区画':'modern-excavation cold-sleep', '未来世界本編開始':'kansai-disaster world-overview'
  };
  let names;
  window.timelineLinks = ev => {
    names = names || ARTICLES.filter(a => a.cat !== 'creature').map(a => [a.title.replace(/（.*/, ''), a.id]).filter(x => x[0].length >= 2).sort((p, q) => q[0].length - p[0].length);
    const own = Object.keys(LINK).filter(k => ev.title.includes(k)).flatMap(k => LINK[k].split(' ')), ids = new Set(own);
    let t = ev.title;
    if(!own.length || own[0] === 'chiriludo-ailtsua') for(const [n, id] of names) if(t.includes(n)){ ids.add(id); t = t.split(n).join('|'); }
    return [...ids].map(articleById).filter(Boolean).slice(0, 3);
  };
  window.timelineLinksHtml = ev => { const l = timelineLinks(ev); return l.length ? `<div class="tl-links">${l.map(a => `<a href="#/article/${a.id}">${a.title.replace(/（.*/, '')}</a>`).join('')}</div>` : ''; };
})();
