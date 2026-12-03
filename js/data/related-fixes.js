/* ============================================================================
   RELATED FIXES — 関連記事の補完（2026.12.03）
   ----------------------------------------------------------------------------
   関連記事が2件以下だった記事に、関連記事を足すためのファイルです。
   足したのは、本文でおたがいの名前が出てくる記事、すでに相手がこちらを関連記事に
   入れている記事、同じ分類で同じ国が出てくる記事（同じ国の生き物どうしなど）です。

   ・各記事のファイルは書き換えていません。ここに書いた分が、元の関連記事の後ろに足されます。
   ・足したくないものは、その行（または行の中のid）を消してください。
   ・記事ファイルの related に直接書き足した場合は、ここから消してもかまいません（重複は自動で除きます）。
   ・index.html では、すべての記事ファイルの後・glossary.js の前で読み込んでください。
   ============================================================================ */
(function(){
  var ADD = {
    'death-and-funeral': ['fire-taboo'],  // 死と葬儀 ← 火の禁忌
    'birth-and-genetic-medicine': ['body-modification'],  // 出産と遺伝子医療 ← 身体改造
    'gaming-full-food': ['food-culture', 'stimulating-food'],  // ゲーミングフルフード ← 未来世界の食文化、刺激系食品
    'nantokkanacchalno': ['snow-dog'],  // なんとっかなっちゃるの ← 雪犬
    'white-out': ['fire-taboo', 'food-culture'],  // WHITE OUT ← 火の禁忌、未来世界の食文化
    'blood-altar': ['calendar-eras'],  // 血の祭壇 ← 統合暦と時代区分
    'tasumenio-foundation': ['ice-age'],  // タスメニオ建国 ← 氷河期
    'sanrudo-triad-balance': ['calendar-eras'],  // サンルド三極均衡制成立 ← 統合暦と時代区分
    'utility-fog': ['hologram'],  // ユーティリティフォグ ← 立体映像
    'nanomachine': ['regenerative-medicine'],  // ナノマシン ← 再生医療と人工臓器
    'ancient-life-restoration': ['clone-tech'],  // 旧時代の生物復元技術 ← クローン技術
    'dark-energy': ['planet-designation'],  // ダークエネルギー ← 惑星識別番号
    'slime-grass': ['hikari-mushroom'],  // 粘液草 ← ヒカリタケ
    'miracle-flower': ['illusion-flower'],  // 奇跡花 ← 幻覚花
    'illusion-flower': ['mochi-grass'],  // 幻覚花 ← もちもち草
    'stone-moss': ['jelly-moss', 'layered-armor-deer'],  // 石苔 ← ゼリーゴケ、カサネジカ
    'hikari-mushroom': ['jelly-moss'],  // ヒカリタケ ← ゼリーゴケ
    'red-black-vine': ['kachi-kotsuru'],  // 赤黒蔓 ← カチコツル
    'chiriludo-penguin': ['noppokki'],  // チリルドペンギン ← ノッポッキ
    'snow-dog': ['chiriludo-penguin', 'kashira-kaba'],  // 雪犬 ← チリルドペンギン、カシラカバ
    'spice-bird': ['karekusa-sou'],  // 辛味鳥 ← カレクサソウ
    'decay-mushroom': ['beautify-bug'],  // 腐食茸 ← 美化虫
    'sweet-bite-grass': ['gunsou', 'senmen-sou'],  // 甘噛み草 ← グンソウ、センメンソウ
    'facing-away-flower': ['yukura-butterfly'],  // 一向花 ← ゆうくら蝶
    'looking-sun-flower': ['yukura-butterfly'],  // 向日葵 ← ゆうくら蝶
    'craft-scale-fish': ['steam-punk-era'],  // 鏡魚 ← スチームパンク時代
    'angel-death-jelly': ['dizzy-jelly'],  // デスクラゲ ← くらくらげ
    'dizzy-jelly': ['angel-death-jelly'],  // くらくらげ ← デスクラゲ
    'cloud-bug': ['bakudan-sou'],  // 雲虫 ← バクダンソウ
    'firefly-vine': ['kachi-kotsuru'],  // 蛍蔓 ← カチコツル
    'carori-virus': ['fuyu-no-mi', 'diseases'],  // キャロリウイルス ← 冬の実、病気
    'grey-eagle': ['ice-age'],  // 灰色大鷲 ← 氷河期
    'blue-raven': ['bakudan-sou'],  // ブルーレイブン ← バクダンソウ
    'fossil-mole': ['senmen-sou', 'togetoge-uneune'],  // 化石土竜 ← センメンソウ、トゲトゲウネウネ
    'gypsum-tree': ['stone-moss'],  // 石膏樹 ← 石苔
    'nantokkanatcharuno': ['himuro-zuke'],  // ナントッカナッチャルノ ← 氷室漬け
    'shirasumochi': ['shirasu', 'tasumenio'],  // しらすもち ← しらす社、タスメニオ
    'tomonabe': ['wonhead', 'fire-alternatives'],  // 共鍋 ← ヲンヘード、火の代替
    'farasaba': ['overkill-skewer', 'larliafrus'],  // ファラサバ ← オーバーキル串焼き、ラリアフルス
    'overkill-skewer': ['fire-alternatives', 'farasaba', 'larliafrus'],  // オーバーキル串焼き ← 火の代替、ファラサバ、ラリアフルス
    'world-unity-declaration': ['world-order'],  // 世界団結宣言 ← 世界秩序
    'deoxycorp': ['jungler'],  // デオキシコーポ ← 生物保護区ジャングラー
    'dnar': ['jungler'],  // DNAR社 ← 生物保護区ジャングラー
    'goldenspecialmenicompany': ['grk'],  // ゴールデンスペシャルメニカンパニー ← GRK
    'harnens_university': ['world-famous-universities'],  // ハーネンス大学 ← 世界的名門大学
    'naturalfriend': ['rifinesu-religion'],  // ナチュラルフレンド社 ← リフィネス教
    'rifinesu': ['rifinesu-religion'],  // リフィネス保護社 ← リフィネス教
    'shirasu': ['freshresh'],  // しらす社 ← フレッシュレッシュ社
    'telepass': ['freshresh'],  // テレパス社 ← フレッシュレッシュ社
    'tensho': ['gravity-control'],  // 天翔 ← 重力制御
    'worldcreditbank': ['corporate-types'],  // 世界信用銀行 ← 企業タイプとは
    'yokubounosu': ['wolputas-spinophen', 'wolputas-spinophen-development'],  // 欲望の巣 ← ウォルプタススピノフェン、ウォルプタススピノフェン開発
    'taiki-mochi': ['goukai-shoku'],  // 待機餅 ← 豪快食
    'hayameshi-plate': ['hillronde'],  // 早飯プレート ← ヒルロンド
    'teikoku-box': ['food-delivery'],  // 定刻ボックス ← 食品配送
    'himuro-zuke': ['food-culture'],  // 氷室漬け ← 未来世界の食文化
  };
  ARTICLES.forEach(function(a){
    var add = ADD[a.id];
    if(!add) return;
    var rel = a.related || [];
    add.forEach(function(id){ if(id !== a.id && rel.indexOf(id) < 0) rel.push(id); });
    a.related = rel;
  });
})();
