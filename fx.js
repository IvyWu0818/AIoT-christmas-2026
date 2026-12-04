'use strict';
// 下雪與互動特效。滑鼠／手指移動會吹動雪花、靠近時雪花會避開；
// 點擊標題或空白處會撒雪；準備清單打勾會冒出星星。
const FX = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.createElement('canvas');
  cv.id = 'snow';
  cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);
  const ctx = cv.getContext('2d');

  let W = 0, H = 0, flakes = [], sparks = [], wind = 0, windTarget = 0, raf = 0, t = 0;
  let on = (localStorage.getItem('kansai26-snow') ?? (reduce ? 'off' : 'on')) === 'on';
  const pointer = { x: -1e4, y: -1e4, lastX: null };

  function flake(anywhere) {
    const r = Math.random() ** 2 * 3.2 + 0.8;
    return { x: Math.random() * W, y: anywhere ? Math.random() * H : -12, r, vy: 0.25 + r * 0.32, ph: Math.random() * 6.28,
      sw: 0.5 + Math.random(), o: 0.45 + Math.random() * 0.5, rot: Math.random() * 6.28, star: r > 3 };
  }
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const target = Math.round(Math.min(150, W * H / 9000));
    while (flakes.length < target) flakes.push(flake(true));
    flakes.length = target;
  }

  function drawFlake(f) {
    ctx.globalAlpha = f.o;
    if (f.star) {
      ctx.save();
      ctx.translate(f.x, f.y); ctx.rotate(f.rot);
      ctx.shadowBlur = 0; ctx.lineCap = 'round';
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3, L = f.r * 1.8;
        ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * L, Math.sin(a) * L);
      }
      ctx.strokeStyle = 'rgba(110,145,132,.45)'; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.restore();
    } else {
      ctx.shadowBlur = 0;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.strokeStyle = 'rgba(110,145,132,.55)'; ctx.lineWidth = 0.9; ctx.stroke();
    }
  }

  function frame() {
    raf = 0; t++;
    ctx.clearRect(0, 0, W, H);
    wind += (windTarget - wind) * 0.05;
    windTarget *= 0.96;
    if (on) for (const f of flakes) {
      f.y += f.vy;
      f.x += Math.sin(t * 0.01 * f.sw + f.ph) * 0.35 + wind * (0.4 + f.r / 3);
      f.rot += 0.005 * f.sw;
      const dx = f.x - pointer.x, dy = f.y - pointer.y, d2 = dx * dx + dy * dy;
      if (d2 < 6400 && d2 > 1) { const d = Math.sqrt(d2), push = (80 - d) / 80 * 2.2; f.x += dx / d * push; f.y += dy / d * push * 0.6 }
      if (f.y > H + 12) Object.assign(f, flake(false));
      if (f.x > W + 12) f.x = -12; else if (f.x < -12) f.x = W + 12;
      drawFlake(f);
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.vy += s.g; s.vx *= 0.985; s.x += s.vx + wind * 0.5; s.y += s.vy; s.life--;
      if (s.life <= 0) { sparks.splice(i, 1); continue }
      ctx.globalAlpha = Math.min(1, s.life / 30);
      if (s.kind === 'star') {
        ctx.fillStyle = s.c; ctx.shadowColor = s.c; ctx.shadowBlur = 6;
        star(s.x, s.y, s.r, s.rot += 0.08);
      } else drawFlake({ ...s, o: ctx.globalAlpha, star: s.r > 2.5 });
    }
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    if ((on || sparks.length) && !document.hidden) raf = requestAnimationFrame(frame);
    else if (!on) ctx.clearRect(0, 0, W, H);
  }
  function star(x, y, r, rot) {
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = rot + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath(); ctx.fill();
  }
  const start = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(frame) };

  // 撒雪：kind 'snow' 白色雪花往外噴；'star' 金色星星
  function burst(x, y, n = 24, kind = 'snow') {
    const colors = ['#e7c78e', '#f5dfae', '#ffffff', '#b68b4c'];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, sp = 1 + Math.random() * (kind === 'star' ? 4 : 3);
      sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (kind === 'star' ? 2 : 1), g: kind === 'star' ? 0.12 : 0.04,
        r: kind === 'star' ? 3 + Math.random() * 4 : 1 + Math.random() * 3, life: 60 + Math.random() * 50, kind,
        c: colors[i % colors.length], rot: Math.random() * 6, ph: 0, sw: 1 });
    }
    start();
  }
  function celebrate() {
    for (let k = 0; k < 6; k++) setTimeout(() => burst(W * (0.15 + Math.random() * 0.7), H * (0.2 + Math.random() * 0.4), 40, 'star'), k * 220);
  }

  function setOn(v) {
    on = v;
    try { localStorage.setItem('kansai26-snow', on ? 'on' : 'off') } catch { }
    const b = document.getElementById('snowtoggle');
    if (b) { b.setAttribute('aria-pressed', on); b.title = on ? '關閉下雪' : '開啟下雪' }
    start();
  }

  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', start);
  addEventListener('pointermove', e => {
    pointer.x = e.clientX; pointer.y = e.clientY;
    if (pointer.lastX !== null) windTarget = Math.max(-3, Math.min(3, windTarget + (e.clientX - pointer.lastX) * 0.02));
    pointer.lastX = e.clientX;
  }, { passive: true });
  addEventListener('pointerleave', () => { pointer.x = pointer.y = -1e4; pointer.lastX = null });
  document.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') { pointer.x = pointer.y = -1e4; pointer.lastX = null } });
  // 點標題或空白處撒雪
  document.addEventListener('click', e => {
    if (e.target.closest('button,a,input,select,label,summary,.slot,.editbar')) return;
    if (e.target.closest('header')) burst(e.clientX, e.clientY, 36, 'snow');
    else if (!e.target.closest('article,details,.panel,.note')) burst(e.clientX, e.clientY, 16, 'snow');
  });

  resize();
  setOn(on);
  return { burst, celebrate, toggle: () => setOn(!on) };
})();
