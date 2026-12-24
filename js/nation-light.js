/* ==========================================================================
   国の光の色：転送、取り寄せ、立体映像の「本物の光」に使う
   国の色（accentColor）は旗や見出し用で、暗すぎたり濃すぎたりして光に向かないため、別に決めている。
   [ 明るい芯, 光の色, にじむ色 ]。色を変えたいときは、ここだけ直せば全部に効く。
   ニューロシンクの表示は本人にだけ見える表示なので、国によって変えない（青のまま）。
   ========================================================================== */
const NATION_LIGHT = {
  niporan:['#ffe3df', '#ff8a80', '#e0342c'],            // 朱
  sertcity:['#e2e8ff', '#8ea6ff', '#2b45ff'],           // 藍
  hubert:['#e2f4ff', '#84cdff', '#1b93f2'],             // 空
  larliafrus:['#ecffe0', '#a4ee8c', '#3fa550'],         // 若葉
  yuretsuea:['#f3e6ff', '#c99cff', '#8a2be8'],          // 菫
  garhyura:['#ffd9d2', '#ff6d5c', '#b01008'],           // 熾火
  maimok:['#ffe6f6', '#ff9ddd', '#ee3fae'],             // 霧の桃
  orgaron:['#ffe6dc', '#ff9b78', '#e8482a'],            // 緋
  sanrudo:['#fff6d6', '#ffdc7a', '#d99a14'],            // 黄金
  kyuma:['#ffeeda', '#ffb673', '#c46a22'],              // 銅
  belnea:['#e0fff6', '#7feccb', '#1fa58c'],             // 青緑
  wonhead:['#fff0dc', '#ffae5c', '#e2701c'],            // 灯
  'chiriludo-ailtsua':['#ffffff', '#d3efff', '#7dbfe8'],// 氷
  tasumenio:['#defaff', '#66dff2', '#0f9fcf'],          // 海
  'fumora-skypill':['#fffce0', '#fff07a', '#d8bd12']    // 陽
};
const mcLight = id => NATION_LIGHT[id] || ['#e6fcff', '#7fe9ff', '#1fa8ff'];
const mcLightCss = id => mcLight(id).map((c, i) => `--l${i + 1}:${c}`).join(';') + ';';
