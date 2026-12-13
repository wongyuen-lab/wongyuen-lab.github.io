/* flipcard.js: 复古票券翻转卡片
 *  - 鼠标从哪一边进来,就朝哪个方向翻(左右 → 绕竖轴,上下 → 绕横轴),弹簧回弹 (GSAP elastic.out)
 *  - 在卡片上移动会轻微倾斜,下面的影子在侧立时变窄
 *  - 离开后翻回正面;触屏点一下翻转;空闲时每隔几秒自己随机翻一次
 */
(() => {
  'use strict';
  const root = document.getElementById('flipcard');
  if (!root) return;

  const card  = root.querySelector('.fc-card');
  const tilt  = root.querySelector('.fc-tilt');
  const shadow = root.querySelector('.fc-shadow');
  const front = root.querySelector('.fc-front');
  const back  = root.querySelector('.fc-back');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = !!window.gsap;
  const flat = reduce || !hasGsap;      // 没有 GSAP 或要求减少动画:淡入淡出
  const RAD = Math.PI / 180;

  let side = 'front';                   // 当前朝向
  let hover = false, touching = false, visible = true;

  /* ---------- 哪一面可以被点 / 被读屏 ---------- */
  function setSide(s) {
    side = s;
    const showBack = s === 'back';
    back.setAttribute('aria-hidden', String(!showBack));
    front.setAttribute('aria-hidden', String(showBack));
    back.querySelectorAll('a').forEach((a) => { a.tabIndex = showBack ? 0 : -1; });
    if ('inert' in back) { back.inert = !showBack; front.inert = false; }
  }
  setSide('front');

  /* ---------- 简化版:淡入淡出 ---------- */
  if (flat) {
    root.classList.add('is-flat');
    const set = (b) => { root.classList.toggle('show-back', b); setSide(b ? 'back' : 'front'); };
    root.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') set(true); });
    root.addEventListener('pointerleave', () => set(false));
    root.addEventListener('focus', () => set(true));
    root.addEventListener('blur', () => set(false));
    root.addEventListener('click', (e) => { if (e.pointerType === 'touch' && !e.target.closest('a')) set(side === 'front'); });
    return;
  }

  /* ---------- 3D 翻转 ---------- */
  gsap.set(card, { rotationX: 0, rotationY: 0, transformPerspective: 1000 });

  function update() {
    const rx = gsap.getProperty(card, 'rotationX');
    const ry = gsap.getProperty(card, 'rotationY');
    const cy = Math.abs(Math.cos(ry * RAD)), cx = Math.abs(Math.cos(rx * RAD));
    gsap.set(shadow, { scaleX: 0.3 + 0.7 * cy, opacity: 0.4 + 0.6 * cx * cy });      // 侧立时影子变窄
  }

  // axis: 'y' = 从左右进来, 'x' = 从上下进来; sign: ±1
  function flipTo(target, axis = 'y', sign = 1) {
    if (target === 'back') {
      back.style.transform = axis === 'y' ? 'rotateY(180deg)' : 'rotateX(180deg)';   // 背面的字要是正的
      setSide('back');
      gsap.to(card, {
        rotationY: axis === 'y' ? sign * 180 : 0,
        rotationX: axis === 'x' ? sign * 180 : 0,
        duration: 1.35, ease: 'elastic.out(1, 0.55)', overwrite: true, onUpdate: update,
      });
    } else {
      setSide('front');
      gsap.to(card, { rotationX: 0, rotationY: 0, duration: 1.35, ease: 'elastic.out(1, 0.55)', overwrite: true, onUpdate: update });
    }
  }

  /* ---------- 鼠标 ---------- */
  function entryDirection(e) {
    const r = root.getBoundingClientRect();
    const nx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const ny = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    if (Math.abs(nx) >= Math.abs(ny)) return { axis: 'y', sign: nx < 0 ? -1 : 1 };   // 左边进 → 左边被推到后面
    return { axis: 'x', sign: ny < 0 ? 1 : -1 };                                      // 上边进 → 上边被推到后面
  }

  root.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'touch') return;
    hover = true; scheduleAuto();
    if (side === 'front') { const d = entryDirection(e); flipTo('back', d.axis, d.sign); }
  });

  root.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const r = root.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    gsap.to(tilt, { rotationX: (0.5 - py) * 9, rotationY: (px - 0.5) * 9, duration: 0.5, ease: 'power2.out', overwrite: 'auto' });
  });

  root.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'touch') return;
    hover = false;
    gsap.to(tilt, { rotationX: 0, rotationY: 0, duration: 0.8, ease: 'power3.out', overwrite: 'auto' });
    if (side === 'back') flipTo('front');
    scheduleAuto();
  });

  /* ---------- 触屏 / 键盘:点一下翻转 ---------- */
  root.addEventListener('pointerup', (e) => {
    if (e.pointerType !== 'touch' || e.target.closest('a')) return;
    touching = true; scheduleAuto();
    side === 'front' ? flipTo('back', 'y', Math.random() < 0.5 ? -1 : 1) : flipTo('front');
  });
  root.addEventListener('keydown', (e) => {
    if (e.target.closest('a')) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      side === 'front' ? flipTo('back', 'y', 1) : flipTo('front');
    }
  });

  /* ---------- 空闲时自己翻 ---------- */
  let autoCall = null;
  const rand = (a, b) => a + Math.random() * (b - a);
  function autoFlip() {
    if (hover || !visible || document.hidden) { scheduleAuto(); return; }
    const axis = Math.random() < 0.6 ? 'y' : 'x';
    const sign = Math.random() < 0.5 ? -1 : 1;
    flipTo('back', axis, sign);
    gsap.delayedCall(2.4, () => { if (!hover && side === 'back') flipTo('front'); scheduleAuto(); });
  }
  function scheduleAuto() {
    if (autoCall) autoCall.kill();
    autoCall = gsap.delayedCall(touching ? rand(9, 13) : rand(5, 8), autoFlip);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((en) => { visible = en[0].isIntersecting; }, { threshold: 0.3 }).observe(root);
  }
  scheduleAuto();
})();
