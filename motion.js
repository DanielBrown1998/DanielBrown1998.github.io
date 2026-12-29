// Movimento do design system: título cinético e roda de cartas.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  let paused = false;

  // título cinético: cada letra ganha uma cópia vazada em fase oposta
  document.querySelectorAll('[data-kinetic]').forEach(el => {
    const text = el.textContent;
    el.textContent = '';
    el.setAttribute('aria-hidden', 'true');
    [...text].forEach((ch, i) => {
      const k = document.createElement('span');
      k.className = 'k';
      k.style.setProperty('--i', i);
      k.innerHTML = `<span class="solid">${ch}</span><span class="hollow">${ch}</span>`;
      el.append(k);
    });
  });

  // roda de cartas: para, gira uma posição, para de novo
  const wheels = [...document.querySelectorAll('[data-wheel]')].map(el => {
    const originals = [...el.children];
    // cópias suficientes para a volta acontecer fora da vista
    for (let c = 1; originals.length * c < +el.dataset.min; c++) originals.forEach(o => {
      const copy = o.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      copy.tabIndex = -1;
      el.append(copy);
    });
    const cards = [...el.children], n = cards.length, step = +el.dataset.step;
    const w = { el, pos: 0, seen: false, held: false };
    const last = [];
    w.paint = () => cards.forEach((card, i) => {
      let d = ((i - w.pos) % n + n) % n;
      if (d > n / 2) d -= n;
      // quem dá a volta não anima
      card.style.transition = last[i] !== undefined && Math.abs(d - last[i]) > 1.5 ? 'none' : '';
      card.style.rotate = `${d * step}deg`;
      card.classList.toggle('front', d === 0);
      last[i] = d;
    });
    w.paint();
    new IntersectionObserver(([e]) => w.seen = e.isIntersecting).observe(el);
    el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') w.held = true; });
    el.addEventListener('pointerleave', () => w.held = false);
    el.addEventListener('focusin', () => w.held = true);
    el.addEventListener('focusout', () => w.held = false);
    return w;
  });

  setInterval(() => {
    if (paused || still.matches || document.hidden) return;
    wheels.forEach(w => { if (w.seen && !w.held) { w.pos++; w.paint(); } });
  }, 2200);

  document.querySelectorAll('[data-motion-toggle]').forEach(btn => btn.addEventListener('click', () => {
    paused = !paused;
    root.classList.toggle('paused', paused);
    btn.textContent = paused ? 'Retomar animações' : 'Pausar animações';
    btn.setAttribute('aria-pressed', paused);
  }));

  // carta da vitrine leva ao projeto
  document.addEventListener('click', e => {
    const card = e.target.closest('[data-project]');
    if (!card) return;
    document.querySelector(`[data-go="${card.dataset.project}"]`).click();
    document.getElementById('projetos').scrollIntoView();
  });
})();
