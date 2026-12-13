/* spotlight-window.js
 * 在 .window 里的照片上盖一层暗色,鼠标 / 手指所在的位置有一圈柔和的光(照片原色,不偏黄)。
 *  - 光圈平滑跟随,离开后慢慢淡出
 *  - 进页面时光圈自己缓缓扫过一次,让人知道可以互动
 *  - 光里有几粒很淡的尘埃,只在被照亮的地方才看得见
 * 不依赖任何库。照片还是 .window 里原来的 <img>,暗层是自动加进去的 <canvas>。
 */
(() => {
  'use strict';

  const fig = document.querySelector('.window');
  const img = fig && fig.querySelector('img');
  if (!fig || !img) return;

  /* ---------- 可调参数 ---------- */
  const DIM          = 0.64;   // 暗层的不透明度 0~1(越大照片越暗)
  const RADIUS       = 0.30;   // 光圈半径 = 窗口较长边 × 这个数
  const FOLLOW       = 7;      // 光圈跟随速度:越小越"飘"
  const FADE_IN      = 5;      // 光出现的速度
  const FADE_OUT     = 1.6;    // 光淡出的速度:越小越慢
  const DUST         = 34;     // 尘埃数量,0 = 不要尘埃
  const INTRO        = true;   // 进页面时自动扫一次
  const INTRO_DELAY  = 700;    // 扫光开始前的等待 (ms)
  const INTRO_DUR    = 3600;   // 扫光用时 (ms)

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DPR = Math.min(window.devicePixelRatio || 1, 2);

  const canvas = document.createElement('canvas');
  canvas.className = 'spot-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  img.after(canvas);
  const ctx = canvas.getContext('2d');

  let W = 0, H = 0, R = 0;
  let x = 0, y = 0, tx = 0, ty = 0;      // 当前 / 目标位置 (CSS 像素)
  let lit = 0, litTarget = 0;            // 当前 / 目标亮度 0~1
  let hovering = false;
  let intro = null;
  let raf = 0, last = 0;
  let dust = [];

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (t) => t * t * (3 - 2 * t);

  /* ---------- 尺寸 ---------- */
  function build() {
    const w = img.offsetWidth, h = img.offsetHeight;
    if (!w || !h) return;
    const first = !W;
    W = w; H = h; R = Math.max(W, H) * RADIUS;

    canvas.style.left = img.offsetLeft + 'px';
    canvas.style.top = img.offsetTop + 'px';
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    canvas.style.borderRadius = getComputedStyle(img).borderRadius;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);

    if (first) {
      x = tx = W * 0.5; y = ty = H * 0.5;
      dust = Array.from({ length: reduceMotion ? 0 : DUST }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        r: 0.5 + Math.random() * 1.1,
        vx: (Math.random() - 0.5) * 6, vy: -2 - Math.random() * 5,   // px / 秒,缓缓上飘
        a: 0.35 + Math.random() * 0.5,
        ph: Math.random() * Math.PI * 2,
      }));
      if (INTRO && !reduceMotion) startIntro();
    }
    draw();
  }

  /* ---------- 光的形状:中心最亮,边缘柔和消失 ---------- */
  function lightAt(px, py) {
    const d = Math.hypot(px - x, py - y) / R;
    if (d >= 1) return 0;
    return lit * smooth(1 - d) * (1 - d * 0.15);
  }

  /* ---------- 绘制 ---------- */
  function draw() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = `rgba(0,0,0,${DIM})`;
    ctx.fillRect(0, 0, W, H);

    if (lit > 0.002) {
      // 在暗层上挖一个柔和的洞,露出原图
      const g = ctx.createRadialGradient(x, y, 0, x, y, R);
      const stops = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1];
      stops.forEach((s) => g.addColorStop(s, `rgba(0,0,0,${(lit * smooth(1 - s)).toFixed(3)})`));
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';

      // 尘埃:只在光里才看得见
      for (const p of dust) {
        const L = lightAt(p.x, p.y);
        if (L < 0.02) continue;
        const tw = 0.65 + 0.35 * Math.sin(p.ph);
        ctx.fillStyle = `rgba(255,255,255,${(L * p.a * tw * 0.8).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  /* ---------- 动画循环 ---------- */
  function start() {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }

  function tick(t) {
    raf = 0;
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;

    if (intro && !hovering) {
      const p = (t - intro.t0) / INTRO_DUR;
      if (p >= 1) { intro = null; litTarget = 0; }
      else if (p >= 0) {
        const e = smooth(clamp(p, 0, 1));
        tx = W * (0.14 + 0.72 * e);
        ty = H * (0.58 - 0.16 * Math.sin(e * Math.PI) - 0.04 * e);
        litTarget = p < 0.12 ? p / 0.12 : p > 0.8 ? (1 - p) / 0.2 : 1;
        litTarget = clamp(litTarget, 0, 1);
      }
    }

    const k = 1 - Math.exp(-dt * (reduceMotion ? 60 : FOLLOW));
    x += (tx - x) * k;
    y += (ty - y) * k;
    const rate = litTarget > lit ? FADE_IN : FADE_OUT;
    lit += (litTarget - lit) * (1 - Math.exp(-dt * (reduceMotion ? 60 : rate)));
    if (Math.abs(litTarget - lit) < 0.003) lit = litTarget;

    if (lit > 0.002) {
      for (const p of dust) {
        p.x += p.vx * dt; p.y += p.vy * dt; p.ph += dt * 1.6;
        if (p.y < -4) { p.y = H + 4; p.x = Math.random() * W; }
        if (p.x < -4) p.x = W + 4; else if (p.x > W + 4) p.x = -4;
      }
    }

    draw();
    const moving = Math.hypot(tx - x, ty - y) > 0.4;
    if (lit > 0.002 || litTarget > 0 || moving || (intro && !hovering)) start();
  }

  function startIntro() {
    intro = { t0: performance.now() + INTRO_DELAY };
    tx = W * 0.14; ty = H * 0.58; x = tx; y = ty;
    start();
  }

  /* ---------- 鼠标 / 手指 ---------- */
  function aim(e) {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return;
    tx = (e.clientX - r.left) * (W / r.width);
    ty = (e.clientY - r.top) * (H / r.height);
  }
  canvas.addEventListener('pointerenter', (e) => {
    hovering = true; intro = null;
    const wasDark = lit < 0.05;
    aim(e);
    if (wasDark) { x = tx; y = ty; }     // 光从鼠标进来的位置亮起,不从远处飞过来
    litTarget = 1;
    start();
  });
  canvas.addEventListener('pointermove', (e) => { hovering = true; intro = null; aim(e); litTarget = 1; start(); });
  canvas.addEventListener('pointerdown', (e) => { hovering = true; intro = null; aim(e); litTarget = 1; start(); });
  const leave = () => { hovering = false; litTarget = 0; start(); };
  canvas.addEventListener('pointerleave', leave);
  canvas.addEventListener('pointercancel', leave);
  canvas.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') leave(); });

  /* ---------- 启动 ---------- */
  const ready = () => build();
  if (img.complete && img.naturalWidth) ready();
  else img.addEventListener('load', ready, { once: true });

  if ('ResizeObserver' in window) {
    let timer = 0;
    new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => { if (img.naturalWidth) build(); }, 120);
    }).observe(img);
  }
})();
