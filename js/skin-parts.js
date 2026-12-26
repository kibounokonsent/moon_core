/* 見た目の部品：国を選ぶところ（mcPicker）と、部屋の絵を囲む枠（mcRoomFrame）。色は css/skin.css が付ける */
(function(){
  /* 国を選ぶところ。いつもは選んだ国だけを見せ、押すと全部の国が同じ幅で並ぶ（カレンダーと部屋で使う） */
  window.mcPicker = (name, color, items) => `<div class="pk"><button type="button" class="pk-b" aria-expanded="false" style="--nc:${color || 'var(--kl)'}">${name}<svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.500L6 6.500L11 1.500"/></svg></button><div class="pk-l" hidden>${items}</div></div>`;
  const shut = but => document.querySelectorAll('.pk-b[aria-expanded="true"]').forEach(b => { if(b !== but){ b.setAttribute('aria-expanded', 'false'); b.nextElementSibling.hidden = true; } });
  document.addEventListener('click', e => { const b = e.target.closest('.pk-b'); shut(b); if(b){ const open = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', open); b.nextElementSibling.hidden = !open; } });
  document.addEventListener('keydown', e => { const b = document.querySelector('.pk-b[aria-expanded="true"]'); if(e.key === 'Escape' && b){ shut(); b.focus(); } });

  /* 部屋の絵を囲む枠。コンセントさんのココフォリアの部屋の、中央の画面の枠を手本にした組み立て：
     上下の厚い板、斜めの切り欠き、縞、三角の並び、左右で段になる細い線、横の目盛り */
  // 小説だけで使う明朝。小説のページを開いたときに初めて読み込む
  window.mcMincho = () => { if(document.getElementById('font-mincho')) return; const l = document.createElement('link'); l.id = 'font-mincho'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@500;700&display=swap'; document.head.appendChild(l); };
  window.mcRoomFrame = () => {
    const st = (x, y, n, w, h, g, o) => Array.from({ length:n }, (_, i) => `<path class="${o && i >= o ? 'fo' : 'ff'}" d="M${x + i * g + h * .7} ${y}h${w}l${-h * .7} ${h}h${-w}z"/>`).join('');
    const tri = (x, y, n) => Array.from({ length:n }, (_, i) => `<path class="${i % 2 ? 'ft' : 'fk'}" d="M${x + i * 17} ${y}h13l-6.500 9z"/>`).join('');
    return `<svg class="rm-art" viewBox="-30 -34 1260 690" aria-hidden="true">
      <path class="fl" d="M-14 60V-2L6 -20H1194L1214 -2V60M1214 60L1222 72V196L1214 208V430L1222 442V556L1214 568V622L1194 640H6L-14 622V568L-22 556V442L-14 430V208L-22 196V72L-14 60"/>
      <path class="ft" d="M-20 84h4v100h-4zM1216 84h4v100h-4zM-20 454h4v90h-4zM1216 454h4v90h-4z"/>
      <path class="ff" d="M-18 40V-4L4 -24H196L216 -8H10L-4 4V40ZM1218 40V-4L1196 -24H1004L984 -8H1190L1204 4V40Z"/>
      <path class="ff" d="M366 -24H834L798 12H402Z"/><path class="fw" d="M404 18H796"/>${tri(604, -13, 10)}${st(430, -13, 9, 7, 11, 15, 5).replace(/class="ff"/g, 'class="fk"').replace(/class="fo"/g, 'class="fko"')}
      ${st(26, -2, 13, 7, 11, 14, 7)}${st(990, -2, 13, 7, 11, 14, 7)}
      <path class="ff" d="M-18 590V624L4 644H250L234 628H10L-4 616V590ZM1218 590V624L1196 644H950L966 628H1190L1204 616V590Z"/>
      <path class="ff" d="M470 644L486 626H714L730 644Z"/>${st(262, 630, 9, 7, 11, 14)}${st(806, 630, 9, 7, 11, 14)}
      <path class="fs" d="M1204 600V616L1190 628H1160"/>
    </svg>`;
  };
})();
