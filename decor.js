'use strict';
// 標題區裝飾：燈串、聖誕吊飾、聖誕樹、政大麥穗領巾。
// 吊飾和樹都可以點：吊飾會大力搖晃並冒星星，樹會換燈色。
(() => {
  const header = document.querySelector('header');
  const svgNS = 'http://www.w3.org/2000/svg';
  const burst = (el, n, kind) => {
    if (typeof FX === 'undefined') return;
    const r = el.getBoundingClientRect();
    FX.burst(r.left + r.width / 2, r.top + r.height * 0.6, n, kind);
  };

  // ---------- 燈串（依寬度重畫） ----------
  const lights = document.createElementNS(svgNS, 'svg');
  lights.classList.add('lightstring');
  lights.setAttribute('aria-hidden', 'true');
  header.prepend(lights);
  const bulbColors = ['#ff6b6b', '#ffd36b', '#7fd6a6', '#7fc4ff', '#ff9ad5'];
  function drawLights() {
    const W = header.clientWidth, span = W < 500 ? 95 : 130, sag = 16, n = Math.max(2, Math.round(W / span));
    const step = W / n;
    let d = '', bulbs = '';
    for (let i = 0; i < n; i++) {
      const x0 = i * step, x1 = x0 + step;
      d += `${i ? '' : `M${x0},2`} Q${x0 + step / 2},${2 + sag * 2} ${x1},2 `;
      for (let k = 1; k <= 3; k++) {
        const t = k / 4, x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * (x0 + step / 2) + t * t * x1;
        const y = (1 - t) ** 2 * 2 + 2 * (1 - t) * t * (2 + sag * 2) + t * t * 2;
        const c = bulbColors[(i * 3 + k) % bulbColors.length];
        bulbs += `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><rect x="-2" y="-1" width="4" height="4" rx="1" fill="#3b4a40"/>`
          + `<ellipse class="bulb" style="--d:${((i * 3 + k) % 7) * 0.3}s" cx="0" cy="8" rx="3.6" ry="5.4" fill="${c}"/></g>`;
      }
    }
    lights.setAttribute('viewBox', `0 0 ${W} 42`);
    lights.innerHTML = `<path d="${d}" fill="none" stroke="#3b4a40" stroke-width="1.5"/>${bulbs}`;
  }

  // ---------- 吊飾 ----------
  const ornSVG = {
    ball: c => `<svg viewBox="0 0 30 36" width="30" height="36"><rect x="11" y="0" width="8" height="6" rx="1.5" fill="#d9b46a"/><circle cx="15" cy="20" r="13" fill="${c}"/><path d="M3 18 Q15 25 27 18" stroke="#fff6" stroke-width="2" fill="none"/><ellipse cx="10" cy="14" rx="3.5" ry="5" fill="#fff" opacity=".45"/></svg>`,
    star: () => `<svg viewBox="0 0 34 34" width="32" height="32"><path d="M17 1l4.6 10 10.9 1.2-8.1 7.4 2.3 10.7L17 24.8 7.3 30.3l2.3-10.7L1.5 12.2 12.4 11z" fill="#f2cf72" stroke="#b68b4c" stroke-width="1.2"/><circle cx="17" cy="16" r="3" fill="#fff8" /></svg>`,
    bell: () => `<svg viewBox="0 0 32 34" width="30" height="32"><path d="M16 3c-6 0-9 5-9 11v6l-4 5h26l-4-5v-6c0-6-3-11-9-11z" fill="#e7c78e" stroke="#b68b4c" stroke-width="1.2"/><circle cx="16" cy="28" r="3.5" fill="#b68b4c"/><path d="M9 9c1-3 3-4 5-4" stroke="#fff9" stroke-width="2" fill="none"/><path d="M10 25 q6 -3 12 0" stroke="#c0392b" stroke-width="2.5" fill="none"/></svg>`,
    cane: () => `<svg viewBox="0 0 24 44" width="22" height="40"><path d="M16 42V12a6 6 0 0 0-12 0" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M16 42V12a6 6 0 0 0-12 0" stroke="#d63a3a" stroke-width="6" stroke-dasharray="4 5" fill="none" stroke-linecap="round"/></svg>`,
    flake: () => `<svg viewBox="0 0 32 32" width="30" height="30"><g stroke="#eaf6ff" stroke-width="2.2" stroke-linecap="round"><path d="M16 2v28M3.9 9l24.2 14M3.9 23L28.1 9"/><path d="M16 7l-3-3m3 3l3-3M16 25l-3 3m3-3l3 3" /></g><circle cx="16" cy="16" r="2.5" fill="#bfe3ff"/></svg>`,
  };
  // [種類, 顏色, 左邊位置(%), 繩長(px), 只在寬螢幕顯示]
  const orns = [
    ['ball', '#c0392b', 6, 34], ['star', '', 9, 62, true], ['cane', '', 15, 24, true], ['bell', '', 21, 48, true],
    ['flake', '', 78, 40, true], ['ball', '#2e7d5b', 84, 22, true], ['star', '', 90, 56], ['ball', '#d9a53f', 94, 30],
  ];
  const names = { ball: '聖誕球', star: '星星', bell: '鈴鐺', cane: '拐杖糖', flake: '雪花' };
  for (const [type, color, left, len, wide] of orns) {
    const b = document.createElement('button');
    b.className = 'orn' + (wide ? ' wide' : '');
    b.style.cssText = `left:${left}%;--len:${len}px;--dur:${2.2 + Math.random() * 1.6}s;--delay:-${Math.random() * 3}s`;
    b.setAttribute('aria-label', '搖一搖' + names[type]);
    b.innerHTML = `<i class="str"></i>${ornSVG[type](color)}`;
    b.addEventListener('click', () => {
      b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit');
      burst(b.lastElementChild, 18, 'star');
    });
    b.addEventListener('animationend', e => { if (e.animationName === 'swinghard') b.classList.remove('hit') });
    header.append(b);
  }

  // ---------- 聖誕樹 ----------
  const palettes = [
    ['#ff6b6b', '#ffd36b', '#7fc4ff', '#ffffff'],
    ['#ffd36b', '#fff2c4', '#f2cf72', '#ffffff'],
    ['#ff9ad5', '#b49bff', '#7fd6ff', '#ffffff'],
    ['#ff6b6b', '#7fd6a6', '#ffffff', '#ffd36b'],
  ];
  const lightPos = [[44, 32], [57, 44], [38, 50], [62, 62], [30, 72], [50, 76], [70, 80], [24, 98], [42, 102], [60, 98], [78, 106], [34, 84]];
  function tree(side) {
    const b = document.createElement('button');
    b.className = 'tree ' + side;
    b.setAttribute('aria-label', '聖誕樹（點一下換燈色）');
    b.dataset.p = side === 'left' ? 0 : 2;
    const pal = palettes[+b.dataset.p];
    b.innerHTML = `<svg viewBox="0 0 100 134" aria-hidden="true">
      <rect x="44" y="114" width="12" height="14" rx="2" fill="#7a5533"/>
      <polygon points="50,18 76,56 24,56" fill="#3f8a63"/>
      <polygon points="50,36 84,84 16,84" fill="#357a56"/>
      <polygon points="50,60 94,118 6,118" fill="#2c6a4a"/>
      <path d="M30 50 Q50 58 70 48 M22 78 Q50 90 80 76 M14 108 Q50 122 88 106" stroke="#e7c78e" stroke-width="2" fill="none" stroke-dasharray="3 3"/>
      ${lightPos.map(([x, y], i) => `<circle class="tl" style="--d:${(i % 5) * 0.35}s" cx="${x}" cy="${y}" r="3" fill="${pal[i % pal.length]}"/>`).join('')}
      <path class="topstar" d="M50 2l3.5 7.6 8.3.9-6.2 5.6 1.8 8.2L50 20l-7.4 4.3 1.8-8.2-6.2-5.6 8.3-.9z" fill="#f2cf72" stroke="#b68b4c" stroke-width=".8"/>
      <rect x="62" y="118" width="16" height="13" rx="1.5" fill="#c0392b"/><rect x="69" y="118" width="3" height="13" fill="#f2cf72"/>
      <rect x="20" y="121" width="13" height="10" rx="1.5" fill="#e7c78e"/><rect x="25" y="121" width="3" height="10" fill="#2e7d5b"/>
    </svg>`;
    b.addEventListener('click', () => {
      b.dataset.p = (+b.dataset.p + 1) % palettes.length;
      const p = palettes[+b.dataset.p];
      b.querySelectorAll('.tl').forEach((c, i) => c.setAttribute('fill', p[i % p.length]));
      b.classList.remove('jiggle'); void b.offsetWidth; b.classList.add('jiggle');
      burst(b.querySelector('.topstar'), 20, 'star');
    });
    header.append(b);
  }
  tree('left'); tree('right');

  // ---------- 政大麥穗版畢業領巾（黑底、白色 V 條紋、尖端藍色圓徽） ----------
  // 小麥穗：從 (0,0) 往上長，兩側成對麥粒
  const sprig = (x, y, rot) => `<g transform="translate(${x},${y}) rotate(${rot})">
      <path d="M0 0 V-11" stroke="#e9eef9" stroke-width=".7"/>
      ${[-2.5, -5, -7.5, -10].map(py => `<ellipse cx="-1.3" cy="${py}" rx=".9" ry="1.7" transform="rotate(-25 -1.3 ${py})" fill="#e9eef9"/><ellipse cx="1.3" cy="${py}" rx=".9" ry="1.7" transform="rotate(25 1.3 ${py})" fill="#e9eef9"/>`).join('')}
    </g>`;
  const stole = document.createElement('button');
  stole.className = 'stole';
  stole.setAttribute('aria-label', '政大麥穗版畢業領巾（點一下）');
  stole.innerHTML = `<svg viewBox="0 0 200 150" aria-hidden="true">
      <defs><clipPath id="stoleclip"><path d="M2 16 L48 2 Q100 50 152 2 L198 16 L106 140 Q100 147 94 140 Z"/></clipPath></defs>
      <path d="M2 16 L48 2 Q100 50 152 2 L198 16 L106 140 Q100 147 94 140 Z" fill="#161616"/>
      <g clip-path="url(#stoleclip)" stroke="#f4f4f2" stroke-width="17" stroke-linecap="butt">
        <path d="M30 0 L104 112"/><path d="M170 0 L96 112"/>
      </g>
      <path d="M90 74 L110 74 L100 90 Z" fill="#f4f4f2"/>
      <path d="M2 16 L48 2 Q100 50 152 2 L198 16 L106 140 Q100 147 94 140 Z" fill="none" stroke="#ffffff40" stroke-width="1.5"/>
      <g class="seal" transform="translate(100,116)">
        <circle r="19" fill="#1f3f8f" stroke="#f4f4f2" stroke-width="1.6"/>
        <circle r="14.5" fill="none" stroke="#e9eef9" stroke-width=".6" stroke-dasharray="1.2 1.2"/>
        <text y="-2" text-anchor="middle" font-size="7.5" font-weight="800" fill="#fff" font-family="system-ui,sans-serif" letter-spacing=".4">NCCU</text>
        <text y="5.5" text-anchor="middle" font-size="4.2" fill="#e9eef9" font-family="system-ui,sans-serif" letter-spacing=".3">政大</text>
        <text y="11.5" text-anchor="middle" font-size="3.6" fill="#e9eef9" font-family="system-ui,sans-serif" letter-spacing=".3">1927</text>
        ${sprig(-9, 13, -50)}${sprig(9, 13, 50)}
      </g>
    </svg>`;
  stole.addEventListener('click', () => {
    stole.classList.remove('hit'); void stole.offsetWidth; stole.classList.add('hit');
    burst(stole.querySelector('.seal'), 26, 'star');
  });
  stole.addEventListener('animationend', e => { if (e.animationName === 'stoleswing') stole.classList.remove('hit') });
  header.append(stole);

  drawLights();
  let rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(drawLights, 150) });
})();
