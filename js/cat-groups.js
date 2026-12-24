/* 記事の多いカテゴリーを、小見出しで分けて並べる。
   ここに書いていない記事は、最後の「そのほか」に自動で入る（記事を足したら、合う組に id を書き足す）。 */
const CAT_GROUPS = {
  tech:[
    ['人工知能と機械の体', 'ai-tech emotional-ai android humanoid robot automation name1000 god-box'],
    ['情報と通信', 'neuro-sync neuro-ring snet access-level quantum-computer cyber-sertcity urban-simulation analog-media lifelog memory-replay'],
    ['医療と生命工学', 'medical-tech regenerative-medicine nanomachine clone-tech cold-sleep sleep-tech wolputas-spinophen ancient-life-restoration'],
    ['体の拡張と装備', 'cyborg animal-body exoskeleton optical-camouflage svh-weapons'],
    ['エネルギーと素材、建築', 'solar-core energy-tech material-engineering utility-fog synthetic-wood architecture'],
    ['移動と物流', 'teleporter transportation inventory food-delivery gravity-control'],
    ['気象と食料生産', 'weather-control industrial-agriculture industrial-livestock'],
    ['宇宙', 'space-development mars-development space-station space-resources interstellar-development planet-designation'],
    ['娯楽と感覚', 'future-games hologram scent-taste-record animal-translator']
  ],
  org:[
    ['変異体に備える組織', 'svh svh-members svh-omega antioldrange evolions'],
    ['国際機関', 'international-organizations world-science-federation world-health-organization world-environment-organization'],
    ['大学と研究機関', 'world-famous-universities harnens_university harnens_institute harnest gekaisis'],
    ['企業のしくみ', 'corporate-types'],
    ['生命工学と医療の企業', 'deoxycorp dnar seyo sanparallel-company'],
    ['情報と移動の企業', 'code worldtreec happycaddy telepass tensho'],
    ['ものづくり', 'kounkoubou hagurumaunion setsuhyo'],
    ['金融と娯楽', 'worldcreditbank goldenspecialmenicompany grk yokubounosu'],
    ['食', 'perfectfood freshresh shirasu wishpolan miretche'],
    ['自然を守る組織', 'jungler rifinesu naturalfriend noahsark hyokyo'],
    ['芸術と歴史、信仰', 'hitsritche kachoufuugetsu stralibady oldworldmuseum hatenkurenbu kogamichurch']
  ],
  life:[
    ['人生と家族', 'daily-life age-perception education-system birth-and-genetic-medicine love-and-marriage death-and-funeral'],
    ['仕事とお金', 'future-work future-economy income-and-living'],
    ['住まいと街', 'future-housing space-habitation identity-and-address future-convenience-store fire-taboo'],
    ['食べもの', 'food-culture future-food-seasoning stimulating-food gaming-full-food alcohol-and-cigarette'],
    ['体と医療', 'diseases giir-deficiency medical-insurance body-modification horai'],
    ['つながりと楽しみ', 'social-media lumo melt velo anonymous-board travel sports']
  ],
  culture:[
    ['信仰と龍', 'dragon-religion dragon-book ryu-no-ri-doctrine rifinesu-religion amaterasu-sect god-and-the-world'],
    ['考えかた', 'future-philosophy shiseikan ai-debate future-social-issues'],
    ['言葉と芸術', 'language future-letter most-beautiful-music'],
    ['受け継がれたもの、いまの街', 'modern-retro-culture modern-world-expo fire-alternatives cat-culture yonan-cities']
  ],
  law:[
    ['国どうしの約束', 'world-order world-peace-treaty world-reconstruction-agreement world-unity-declaration world-environment-agreement lsa'],
    ['人と技術の法', 'world-ethics-law world-ethics-revision-law galtanda-law android-law'],
    ['犯罪と治安', 'crime-and-rehabilitation police']
  ]
};

function catCard(a){
  return `<a class="article-card${isAdmin && a.admin ? ' admin-article' : ''}" href="#/article/${a.id}">
    <div class="article-card-title">${isAdmin && a.admin ? '<span class="admin-article-label">ADMIN</span>' : ''}${a.title}</div>
    <div class="article-card-lede">${a.lede}</div>
  </a>`;
}

function catGrouped(key, arts){
  const grid = list => `<div class="article-grid">${list.map(key === 'org' ? orgCard : catCard).join('')}</div>`, G = CAT_GROUPS[key];
  if(!G) return grid(arts);
  const left = new Set(arts), out = G.map(([name, ids]) => {
    const list = ids.split(' ').map(id => arts.find(a => a.id === id)).filter(Boolean); list.forEach(a => left.delete(a)); return [name, list];
  });
  if(left.size) out.push(['そのほか', [...left]]);
  const show = out.filter(g => g[1].length);
  return `<nav class="cat-jump" aria-label="小見出し">${show.map(([n, l], i) => `<button type="button" data-to="cg-${i}">${n}<small>${l.length}</small></button>`).join('')}</nav>
    ${show.map(([n, l], i) => `<section class="history-era cat-group" id="cg-${i}"><h2 class="history-era-title">${n}<span class="history-era-years">${l.length}件</span></h2>${grid(l)}</section>`).join('')}`;
}
