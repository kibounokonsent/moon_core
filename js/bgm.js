/* BGM：国・時代・場所ごとの曲。音源ファイルは使わず、その場で鳴らす（sound.js から呼ぶ）。
   1小節ずつ、和音（ch）と旋律（mel）を順に進める。
   ch  … 小節ごとの「低音 | 和音」。MIDI番号（60＝真ん中のド）
   mel … 小節ごとの旋律「拍:音:長さ」。空の小節は休み。旋律は一巡おきに鳴り、間の巡は和音だけになる
   shake … 鈴。1 の拍で小さく鳴る
   arp … 小節の中で和音を分けて弾く並び（和音の何番目か）。 - は休み */
(function(){
  // 季節の曲の、くり返す節
  const JB = { a:'0:83:1 1:83:1 2:83:2', b:'0:83:1 1:86:1 2:79:1.5 3.5:81:.5', c:'0:84:1 1:84:1 2:84:1.5 3.5:84:.5', d:'0:84:1 1:83:1 2:83:1 3:83:.5 3.5:83:.5' };
  const AL = { e:'0:79:1.5 1.5:77:.5 2:79:1 3:81:1', f:'0:84:1.5 1.5:81:.5 2:81:1 3:77:1', g:'0:77:1.5 1.5:74:.5 2:74:1 3:72:1' };
  const KS = { h:'0:79:1 1:79:1 2:77:1 3:77:1', i:'0:76:1 1:76:1 2:74:2' };
  const T = {
    // いつもの未来世界：明るく開けた和音と、ガラスの音
    home:{ bpm:58, beats:4, pad:'air', lead:'glass', bass:'sub',
      ch:['48|64 67 71 74', '45|64 67 71 72', '41|64 65 69 72', '43|62 65 69 72'],
      mel:['0:79:2 2.5:83:1.5', '0:86:3', '1:84:1 2:81:2', '0:79:3'] },
    // 宇宙・月：動きの少ない、遠い和音
    space:{ bpm:44, beats:4, pad:'air', lead:'glass', bass:'sub',
      ch:['38|62 69 76', '34|62 65 72', '43|62 67 74', '38|62 69 73'],
      mel:['', '2:81:2', '', '1:88:3'] },
    // ラリアフルス：森。笛と、はじく弦
    larliafrus:{ bpm:66, beats:4, pad:'warm', lead:'flute', arp:'0 2 1 3 2 - 1 -', arpv:'pluck',
      ch:['38|62 66 69 74', '43|62 67 71 74', '40|62 64 67 71', '45|61 64 69 73'],
      mel:['0:78:1.5 1.5:81:1 3:83:1', '0:81:3', '0:79:1.5 1.5:78:1 3:76:1', '0:76:3'] },
    // ベルネア：澄んだ水と命。木琴の粒
    belnea:{ bpm:72, beats:4, pad:'warm', lead:'mallet', arp:'0 - 2 3 - 1 2 -', arpv:'mallet',
      ch:['39|63 67 70 74', '41|65 69 72 75', '36|63 67 70 72', '34|62 65 70 74'],
      mel:['', '1:82:.5 1.5:86:.5 2:87:2', '', '1:82:1 2:79:2'] },
    // タスメニオ：波にゆれる六拍子。手風琴
    tasumenio:{ bpm:96, beats:6, pad:'warm', lead:'reed', arp:'0 1 2 3 2 1', arpv:'pluck',
      ch:['43|62 67 71 74', '41|60 65 69 72', '36|60 64 67 72', '43|59 62 67 74'],
      mel:['0:74:3 3:76:1 4:79:2', '0:77:4', '0:76:2 2:74:1 3:72:3', '0:74:5'] },
    // チリルド：氷。オルゴールがぽつりぽつり
    'chiriludo-ailtsua':{ bpm:52, beats:4, pad:'air', lead:'box',
      ch:['40|64 71 78', '36|64 67 71', '43|62 67 74', '38|62 66 69'],
      mel:['0:88:1 1.5:83:1 3:86:1', '1:91:2', '0:86:1 1:83:2.5', '2:81:2'] },
    // フーモラ：地面のない高さ。五度を重ねた和音
    'fumora-skypill':{ bpm:60, beats:4, pad:'air', lead:'glass', arp:'0 1 2 3 4 3 2 1', arpv:'glass',
      ch:['41|65 72 79 81 84', '43|65 71 74 79 86', '40|64 71 76 79 83', '45|64 69 76 79 84'],
      mel:['', '0:91:3', '', '1:88:2.5'] },
    // ガルヒューラ：低い弦だけ。明るい音は使わない
    garhyura:{ bpm:46, beats:4, pad:'string', lead:'string',
      ch:['33|45 52 57', '29|45 53 57', '31|43 50 58', '28|44 52 56'],
      mel:['0:57:2 2:60:2', '0:57:4', '0:58:2 2:55:2', '0:56:4'] },
    // マイモック：霧のホテル。少し狂った古いピアノ
    maimok:{ bpm:50, beats:4, pad:'dark', lead:'piano',
      ch:['42|61 64 68 71', '47|62 66 69 73', '40|59 62 66 71', '45|61 64 67 71'],
      mel:['0:80:1.5 1.5:78:.5 2:76:2', '1:73:3', '0:78:1.5 1.5:76:.5 2:74:2', '1:73:3'] },
    // セルトシティ：規則正しい電子の粒
    sertcity:{ bpm:92, beats:4, pad:'dark', lead:'synth', bass:'sub', arp:'0 2 1 3 0 2 1 3 0 2 1 3 0 3 2 1', arpv:'synth',
      ch:['45|57 64 69 72', '45|57 64 67 71', '41|57 60 65 69', '43|55 62 67 71'],
      mel:['', '', '0:76:3', '0:74:3'] },
    // ヒューバート：考えごとの五拍子。チェレスタ
    hubert:{ bpm:100, beats:5, pad:'air', lead:'box', bass:'keys', arp:'0 2 3 1 2', arpv:'keys',
      ch:['37|60 63 68 72', '42|58 61 65 70', '39|60 65 67 70', '44|60 63 67 72'],
      mel:['0:84:1 1:87:2', '3:82:2', '0:84:1 1:79:2', '3:79:2'] },
    // ユーレツェア：時計の国のワルツ。オルゴール
    yuretsuea:{ bpm:120, beats:3, pad:'none', lead:'box', arp:'- 1 2', arpv:'box', bass:'pluck',
      ch:['40|64 67 71', '45|64 69 72', '47|63 66 69', '40|64 67 71', '36|64 67 72', '43|62 67 71', '42|60 66 69', '47|59 63 69'],
      mel:['0:83:2 2:81:1', '0:84:2 2:83:1', '0:78:3', '0:79:3', '0:84:1 1:86:1 2:88:1', '0:86:2 2:83:1', '0:81:2 2:78:1', '0:75:3'] },
    // キューマ：発掘と蒸気。リードオルガンと弦のはじき
    kyuma:{ bpm:80, beats:4, pad:'reed', lead:'pluck', bass:'pluck', arp:'0 - 1 - 2 - 1 -', arpv:'pluck',
      ch:['38|57 62 65', '36|55 60 64', '43|59 62 67', '38|57 62 65'],
      mel:['0:74:1 1:77:1 2:76:2', '0:72:1 1:76:1 2:74:2', '0:71:1.5 1.5:74:.5 2:79:2', '0:74:3'] },
    // ニポラン：箏の平調子（レ・ミ・ファ・ラ・シ♭）だけで弾く
    niporan:{ bpm:56, beats:4, pad:'warm', lead:'koto', arp:'0 - - - 1 - 2 -', arpv:'koto',
      ch:['38|57 62 69', '38|58 62 65', '33|57 64 69', '38|57 62 65'],
      mel:['0:81:1 1:82:.5 1.5:81:1 3:77:1', '0:76:2 2.5:74:1.5', '0:69:.5 .5:70:.5 1:74:1 2:76:2', '0:77:1 1:76:.5 1.5:74:2.5'] },
    // オルガロン：運河に流れてくるワルツ。手風琴と弦のはじき
    orgaron:{ bpm:126, beats:3, pad:'none', lead:'reed', bass:'pluck', arp:'- 0+ 0+', arpv:'pluck',
      ch:['41|65 69 72', '36|64 67 72', '36|64 67 70', '41|65 69 72', '46|65 70 74', '41|65 69 72', '36|64 67 70', '41|65 69 72'],
      mel:['0:72:1 1:77:1 2:81:1', '0:79:2 2:77:1', '0:76:1 1:77:1 2:79:1', '0:72:3', '0:74:1 1:77:1 2:82:1', '0:81:1.5 1.5:79:.5 2:77:1', '0:76:1 1:79:1 2:76:1', '0:77:3'] },
    // サンルド：夜の応接間。電気ピアノの二・五・一
    sanrudo:{ bpm:76, beats:4, pad:'none', lead:'keys', bass:'walk', arp:'0+ - - 0+ - - - -', arpv:'keys',
      ch:['38|60 65 69 76', '43|59 65 69 76', '36|59 64 67 74', '45|61 64 67 70'],
      mel:['2.5:81:1.5', '0:79:1 1:77:.5 1.5:76:2', '', '2:76:.5 2.5:73:.5 3:74:1'] },
    // ヲンヘード：市場のにぎわい。五音の弾むはじき
    wonhead:{ bpm:104, beats:4, pad:'none', lead:'mallet', bass:'pluck', arp:'0 - 2 1 - 2 0 1', arpv:'pluck',
      ch:['43|62 67 71', '40|59 64 67', '36|60 64 67', '38|62 66 69'],
      mel:['0:79:.5 .5:81:.5 1:83:1 2:86:1', '0:83:1 1:81:.5 1.5:79:1.5', '0:76:.5 .5:79:.5 1:81:1 2:79:1', '0:74:1 1:76:.5 1.5:74:1.5'] },
    // 古代文明：竪琴を思わせる二つずつの音。和音の土台は動かず、余白が長い
    ancient:{ bpm:42, beats:4, pad:'hollow', lead:'lyre',
      ch:['36|55 60 67', '36|55 60 67', '36|57 60 65', '36|55 62 67'],
      mel:['0:67:2 0:72:2 2.5:71:1.5 2.5:76:1.5', '1:69:3 1:76:3', '0:65:2 0:72:2 2:64:2 2:71:2', ''] },
    // 歴史：記録をめくる竪琴と弱い弦
    history:{ bpm:60, beats:4, pad:'string', lead:'lyre',
      ch:['45|57 60 64', '43|55 59 62', '41|53 57 60', '40|52 56 59'],
      mel:['0:76:1 1:72:1 2:69:2', '0:74:1 1:71:1 2:67:2', '0:72:1 1:69:1 2:65:2', '0:68:3'] },
    // 変異体：半音でこすれる低い響き。旋律はほとんど出ない
    mutant:{ bpm:38, beats:4, pad:'dark', lead:'glass',
      ch:['31|50 55 56', '31|49 55 58', '30|49 54 57', '31|50 53 56'],
      mel:['', '2:80:2', '', '1:74:3'] },
    // 暮らし：昼の台所くらいの明るさ
    life:{ bpm:78, beats:4, pad:'none', lead:'keys', bass:'pluck', arp:'0 2 1 2 3 2 1 2', arpv:'pluck',
      ch:['41|60 65 69 72', '45|60 64 69 72', '46|62 65 70 74', '36|58 64 67 72'],
      mel:['0:81:1 1:79:.5 1.5:77:1.5', '0:76:2.5', '0:77:1 1:79:.5 1.5:81:1.5', '0:79:3'] },
    // 特殊物質：結晶の倍音
    substance:{ bpm:54, beats:4, pad:'air', lead:'box', ch:['42|66 73 78', '40|64 71 78', '38|62 69 78', '40|64 68 75'], mel:['0:90:2', '1:87:2', '0:85:3', '2:92:2'] },
    // 法律：足音の響く広間のオルガン
    law:{ bpm:48, beats:4, pad:'organ', ch:['36|55 60 64', '41|57 60 65', '38|57 62 65', '43|55 59 62'], mel:['', '', '', ''] },
    // 世界概要：高い所から見わたす。竪琴がゆっくり上がっていく
    world:{ bpm:54, beats:4, pad:'string', lead:'glass', bass:'sub', arp:'0 - 1 - 2 - 3 -', arpv:'lyre',
      ch:['41|60 67 72 76', '36|60 64 67 74', '45|60 64 71 76', '43|59 62 69 74'],
      mel:['0:79:3', '1:84:1 2:86:2', '0:88:3', '1:83:1 2:81:2'] },
    // 国家：旅の途中。弾む弦と電気ピアノ
    nation:{ bpm:84, beats:4, pad:'warm', lead:'keys', bass:'pluck', arp:'0 1 2 1 0 1 2 1', arpv:'pluck',
      ch:['38|62 66 69', '35|62 66 71', '43|62 67 71', '45|61 64 69'],
      mel:['0:81:1.5 1.5:78:.5 2:81:2', '0:83:2 2:81:1', '0:79:1.5 1.5:81:.5 2:83:2', '0:81:3'] },
    // 生物：野山を歩く三拍子。笛と木琴
    creature:{ bpm:100, beats:3, pad:'warm', lead:'flute', arp:'0 - 1 2 - 1', arpv:'mallet',
      ch:['43|62 67 71', '40|59 64 67', '36|60 64 67', '38|57 62 66', '43|62 67 71', '40|59 64 67', '45|60 64 69', '38|60 66 69'],
      mel:['0:83:1 1:86:2', '0:88:1 1:86:.5 1.5:83:1.5', '0:81:1 1:83:.5 1.5:79:1.5', '0:81:3', '0:83:1 1:86:2', '0:91:1.5 1.5:88:1.5', '0:86:1 1:83:.5 1.5:81:1.5', '0:78:3'] },
    // 科学技術：動き続ける機械。細かい粒が規則正しく並ぶ
    tech:{ bpm:92, beats:4, pad:'air', lead:'glass', bass:'sub', arp:'0 1 3 2 - 1 3 -', arpv:'keys',
      ch:['40|62 67 71 74', '42|61 64 69 73', '38|61 66 69 73', '45|59 64 69 73'],
      mel:['', '0:78:1 1:81:1 2:85:2', '', '0:83:1.5 1.5:81:2.5'] },
    // 組織・企業：朝の始業前。木琴と電気ピアノ
    org:{ bpm:86, beats:4, pad:'warm', lead:'mallet', bass:'pluck', arp:'0 - 2 - 1 - 2 3', arpv:'keys',
      ch:['34|62 65 69 72', '43|58 62 65 70', '39|58 63 67 70', '41|57 60 63 67'],
      mel:['0:77:.5 1:81:.5 2:82:1.5', '', '0:79:.5 1:82:.5 2:84:1.5', '0:81:2'] },
    // 宗教・文化：祈りの場所。笛と竪琴、がらんとした響き
    culture:{ bpm:50, beats:4, pad:'hollow', lead:'flute', arp:'0 - - 1 - 2 - -', arpv:'lyre',
      ch:['38|57 62 69', '36|55 60 67', '43|59 62 67', '38|57 62 66'],
      mel:['0:74:2 2:78:1 3:76:1', '0:79:3', '1:83:1.5 2.5:81:1.5', '0:78:3'] },
    // 用語集：静かにページをめくる。オルゴールが少しだけ
    glossary:{ bpm:60, beats:4, pad:'air', lead:'keys', arp:'- - 2 - - 1 - -', arpv:'box',
      ch:['41|60 64 69', '40|59 64 67', '38|60 65 69', '43|59 65 69'],
      mel:['0:76:2', '', '1:77:1 2:76:2', ''] },
    // 株価：仕事のじゃまをしない、淡い粒
    work:{ bpm:84, beats:4, pad:'air', lead:'keys', arp:'0 - 1 - 2 - 3 -', arpv:'glass',
      ch:['40|62 67 71 74', '45|61 64 67 71', '38|61 66 69 73', '43|59 62 66 71'],
      mel:['', '0:78:2.5', '', '1:81:2'] },

    /* ---- 季節の曲（season.js が選ぶ。いつもの曲「home」が鳴る場所だけで入れ替わる） ---- */
    // クリスマス：ジングル・ベル（ピアポント、1857年）。オルゴールと、小さな鈴
    's-christmas':{ bpm:92, beats:4, pad:'air', lead:'box', bass:'sub', arp:'0 - 2 - 1 - 2 -', arpv:'glass', shake:'- 1 - 1',
      ch:['43|62 67 71', '43|62 67 71', '43|62 67 71', '43|62 65 71', '36|64 67 72', '43|62 67 71', '45|61 64 67', '38|60 66 69', '43|62 67 71', '43|62 67 71', '43|62 67 71', '43|62 65 71', '36|64 67 72', '43|62 67 71', '38|60 66 69', '43|62 67 71'],
      mel:[JB.a, JB.a, JB.b, '0:83:3', JB.c, JB.d, '0:83:1 1:81:1 2:81:1 3:83:1', '0:81:2 2:86:2', JB.a, JB.a, JB.b, '0:83:3', JB.c, JB.d, '0:86:1 1:86:1 2:84:1 3:81:1', '0:79:3'] },
    // 年の終わり：オールド・ラング・サイン（スコットランド民謡。蛍の光のもとの曲）
    's-year-end':{ bpm:66, beats:4, pad:'warm', lead:'keys', bass:'sub', arp:'0 - 1 - 2 - 1 -', arpv:'pluck',
      ch:['41|60 65 69', '36|58 64 67', '41|60 65 69', '34|62 65 70', '41|60 65 69', '36|58 64 67', '34|58 62 65', '41|60 65 69', '41|60 65 69', '36|58 64 67', '41|60 65 69', '34|62 65 70', '41|60 65 69', '36|58 64 67', '34|58 62 65', '41|60 65 69'],
      mel:['0:77:1.5 1.5:77:.5 2:77:1 3:81:1', AL.e, '0:77:1.5 1.5:77:.5 2:81:1 3:84:1', '0:86:3 3:86:1', AL.f, AL.e, AL.g, '0:77:3 3:86:1', AL.f, '0:79:1.5 1.5:77:.5 2:79:1 3:86:1', '0:84:1.5 1.5:81:.5 2:81:1 3:84:1', '0:86:3 3:86:1', AL.f, AL.e, AL.g, '0:77:3'] },
    // 新年：箏の明るい五音（レ・ミ・ソ・ラ・シ）
    's-new-year':{ bpm:58, beats:4, pad:'warm', lead:'koto', bass:'sub', arp:'0 - 1 - 2 - - -', arpv:'koto',
      ch:['43|62 67 71', '40|59 64 67', '36|62 64 67', '38|57 62 69'],
      mel:['0:79:.5 .5:81:.5 1:83:1 2.5:86:1.5', '0:88:1 1:86:.5 1.5:83:2.5', '0:81:1 1:83:.5 1.5:81:.5 2:79:2', '0:76:.5 .5:79:.5 1:81:3'] },
    // 宇宙の日：きらきら星（18世紀フランスの歌）。遠くのガラスの音で
    's-space-day':{ bpm:58, beats:4, pad:'air', lead:'glass', bass:'sub',
      ch:['36|64 67 71', '41|60 64 69', '38|60 65 69', '43|59 62 65', '36|64 67 72', '43|59 62 67', '36|64 67 72', '43|59 62 67', '36|64 67 71', '41|60 64 69', '38|60 65 69', '36|64 67 72'],
      mel:['0:72:1 1:72:1 2:79:1 3:79:1', '0:81:1 1:81:1 2:79:2', '0:77:1 1:77:1 2:76:1 3:76:1', '0:74:1 1:74:1 2:72:2', KS.h, KS.i, KS.h, KS.i, '0:72:1 1:72:1 2:79:1 3:79:1', '0:81:1 1:81:1 2:79:2', '0:77:1 1:77:1 2:76:1 3:76:1', '0:74:1 1:74:1 2:72:2'] },
    // ハロウィーン：少し狂った古いピアノのワルツ
    's-halloween':{ bpm:112, beats:3, pad:'dark', lead:'piano', bass:'pluck', arp:'- 1 2', arpv:'box',
      ch:['38|62 65 69', '34|62 65 70', '43|58 62 67', '45|61 64 67', '38|62 65 69', '34|62 65 70', '45|61 64 67', '38|62 65 69'],
      mel:['0:81:1 1:77:1 2:74:1', '0:82:2 2:81:1', '0:79:1 1:74:1 2:70:1', '0:73:3', '0:74:1 1:77:1 2:81:1', '0:86:2 2:82:1', '0:79:1 1:76:1 2:73:1', '0:74:3'] },
    // 追悼日：和音だけ。旋律は鳴らさない
    's-memorial':{ bpm:40, beats:4, pad:'air', ch:['45|60 64 69', '41|60 65 69', '36|60 64 67', '43|59 62 67'], mel:[''] }
  };

  const hz = m => 440 * Math.pow(2, (m - 69) / 12);

  /* ---- 楽器。[倍音, 強さ, 消える速さ] の重ね合わせ ---- */
  const STRUCK = {
    glass:{ p:[[1, 1, 1], [2, .28, .7], [3.01, .1, .4]], len:2.6, at:.012 },
    box:{ p:[[1, 1, 1], [3, .22, .35], [5.4, .1, .15]], len:1.9, at:.003 },
    pluck:{ p:[[1, 1, 1], [2, .5, .55], [3, .28, .35], [4, .12, .22]], len:1.3, at:.003 },
    koto:{ p:[[1, 1, 1], [2, .62, .6], [3, .42, .42], [4, .24, .3], [6, .12, .18]], len:2.1, at:.002, bend:1.012 },
    lyre:{ p:[[1, 1, 1], [2, .42, .7], [3, .3, .5], [5, .08, .25]], len:3.2, at:.004 },
    mallet:{ p:[[1, 1, 1], [3.93, .26, .22], [9.2, .06, .07]], len:.95, at:.002 },
    keys:{ p:[[1, 1, 1], [2, .16, .7], [14, .05, .08]], len:2.2, at:.004 },
    piano:{ p:[[1, 1, 1], [1.006, .7, .9], [2.004, .4, .6], [3.01, .2, .4], [4.03, .1, .3]], len:2.6, at:.004 },
    sub:{ p:[[1, 1, 1], [2, .12, .5]], len:3.4, at:.05 }
  };
  const HELD = {
    flute:{ w:'sine', p:[[1, 1], [2, .16]], at:.14, rel:.3, vib:5, lp:2600 },
    reed:{ w:'sawtooth', p:[[1, .5], [1.004, .5]], at:.12, rel:.25, lp:1100 },
    string:{ w:'sawtooth', p:[[.997, .5], [1.003, .5]], at:.6, rel:.9, vib:4.6, lp:620 },
    synth:{ w:'square', p:[[1, .5]], at:.01, rel:.12, lp:900 }
  };
  const PADS = {
    air:{ w:'sine', det:4, lp:2200, g:1 }, warm:{ w:'triangle', det:5, lp:1100, g:1 }, dark:{ w:'triangle', det:9, lp:560, g:1.25 },
    string:{ w:'sawtooth', det:6, lp:480, g:.62 }, reed:{ w:'sawtooth', det:3, lp:780, g:.4 }, organ:{ w:'sine', det:1, lp:1800, g:.85, oct:true },
    hollow:{ w:'sine', det:7, lp:900, g:1.1, fifth:true }
  };

  function create(ctx, out, key){
    const K = T[key]; if(!K) return null;
    const live = new Set();
    const osc = (type, f, t, end, g, det) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; if(det) o.detune.value = det; o.connect(g); o.start(t); o.stop(end); live.add(o); o.onended = () => { live.delete(o); o.disconnect(); g.disconnect && setTimeout(() => { try { g.disconnect(); } catch(e){} }, 50); }; return o; };
    const env = (v, t, at, dur, dest) => { const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(.0001, t + dur); g.connect(dest); return g; };
    const pan = x => { if(!ctx.createStereoPanner) return out; const p = ctx.createStereoPanner(); p.pan.value = x; p.connect(out); setTimeout(() => { try { p.disconnect(); } catch(e){} }, 16000); return p; };

    function note(v, m, t, dur, vol, x){
      const S = STRUCK[v], f = hz(m), d = pan(x || 0);
      if(S){
        S.p.forEach(([r, a, q]) => { if(f * r > 12000) return; const L = Math.max(.12, S.len * q * Math.pow(.8, (m - 72) / 12)), o = osc('sine', f * r, t, t + L + .05, env(vol * a, t, S.at, L, d));
          if(S.bend){ o.frequency.setValueAtTime(f * r * S.bend, t); o.frequency.exponentialRampToValueAtTime(f * r, t + .09); } });
        return;
      }
      const H = HELD[v]; if(!H) return;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = H.lp; lp.Q.value = .4;
      const g = ctx.createGain(), end = t + dur + H.rel; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(H.at, dur * .6)); g.gain.setValueAtTime(vol, t + dur); g.gain.linearRampToValueAtTime(0, end);
      lp.connect(g); g.connect(d); setTimeout(() => { try { g.disconnect(); } catch(e){} }, (end - ctx.currentTime + .3) * 1000);
      H.p.forEach(([r, a]) => { const pg = ctx.createGain(); pg.gain.value = a; pg.connect(lp); const o = osc(H.w, f * r, t, end + .05, pg);
        if(H.vib){ const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = H.vib; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * .005, t + .7); l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(end + .05); live.add(l); l.onended = () => live.delete(l); } });
    }
    function pad(notes, t, dur){
      const P = PADS[K.pad]; if(!P) return;
      const lp = ctx.createBiquadFilter(), g = ctx.createGain(), at = Math.min(2.4, dur * .5), rel = Math.min(3, dur * .7), end = t + dur + rel;
      lp.type = 'lowpass'; lp.Q.value = .3; lp.frequency.setValueAtTime(P.lp * .7, t); lp.frequency.linearRampToValueAtTime(P.lp, t + dur * .6); lp.frequency.linearRampToValueAtTime(P.lp * .7, end);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.042 * P.g, t + at); g.gain.setValueAtTime(.042 * P.g, t + dur); g.gain.linearRampToValueAtTime(0, end);
      lp.connect(g); g.connect(out); setTimeout(() => { try { g.disconnect(); lp.disconnect(); } catch(e){} }, (end - ctx.currentTime + .4) * 1000);
      const all = P.oct ? notes.concat(notes.map(n => n + 12)) : P.fifth ? notes.concat(notes[0] - 12, notes[0] + 19) : notes;
      all.forEach((m, i) => [-P.det, P.det].forEach(d => { const og = ctx.createGain(); og.gain.value = (i >= notes.length ? .35 : 1) / notes.length; og.connect(lp); osc(P.w, hz(m), t, end + .05, og, d + Math.random() * 2); }));
    }

    /* 鈴：高い雑音を、二度に分けて短く */
    let hiss = null;
    function shake(t){
      if(!hiss){ hiss = ctx.createBuffer(1, ctx.sampleRate * .3, ctx.sampleRate); const d = hiss.getChannelData(0); for(let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      [[0, 1], [.055, .55]].forEach(([w, v]) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = env(.02 * v, t + w, .006, .16, out); s.buffer = hiss; f.type = 'bandpass'; f.frequency.value = 7600; f.Q.value = 1.6; s.connect(f); f.connect(g); s.start(t + w); s.stop(t + w + .2); live.add(s); s.onended = () => { live.delete(s); f.disconnect(); g.disconnect(); }; });
    }

    const beat = 60 / K.bpm, bar = beat * K.beats, N = K.ch.length, arp = K.arp ? K.arp.split(/\s+/) : null;
    let n = 0, next = ctx.currentTime + .15, alive = true, timer = 0;
    function play(t){
      const i = n % N, round = Math.floor(n / N), [b, c] = K.ch[i].split('|'), bass = +b, notes = c.trim().split(/\s+/).map(Number);
      pad(notes, t, bar);
      if(K.bass === 'walk'){ const nx = +K.ch[(i + 1) % N].split('|')[0]; [bass, bass + 7, bass + 12, nx + 1].forEach((m, k) => note('pluck', m, t + k * beat, beat, .05)); }
      else if(K.bass) note(K.bass, bass, t, bar, K.bass === 'sub' ? .06 : .05);
      else if(K.pad !== 'none') note('sub', bass, t, bar, .045);
      if(K.shake) K.shake.split(' ').forEach((a, k) => { if(a === '1') shake(t + k * beat); });
      if(arp){ const st = bar / arp.length; arp.forEach((a, k) => { if(a === '-') return; const h = (.8 + Math.random() * .35) * .02;
        if(a.endsWith('+')) notes.forEach((m, q) => note(K.arpv, m, t + k * st + q * .012, st, h * .8, (q - 1.5) * .18));
        else note(K.arpv, notes[+a % notes.length], t + k * st + Math.random() * .008, st, h, (k / arp.length - .5) * .7); }); }
      if(K.lead && round % 2 === 0 && K.mel[i % K.mel.length]) K.mel[i % K.mel.length].split(/\s+/).forEach(s => { const [q, m, d] = s.split(':').map(Number); note(K.lead, m, t + q * beat, d * beat, HELD[K.lead] ? .034 : .056, .12); });
      n++;
    }
    (function loop(){
      if(!alive) return;
      if(next < ctx.currentTime - .5) next = ctx.currentTime + .1;   // 画面を離れていたとき
      while(next < ctx.currentTime + 1.2){ try { play(next); } catch(e){ console.warn(e); } next += bar; }
      timer = setTimeout(loop, 400);
    })();
    return { stop(){ alive = false; clearTimeout(timer); setTimeout(() => live.forEach(o => { try { o.stop(); } catch(e){} }), 2600); } };
  }

  window.MCBgm = { keys:Object.keys(T), create };
})();
