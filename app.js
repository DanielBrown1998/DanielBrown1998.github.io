document.documentElement.classList.add('js');
const carousel = document.querySelector('.carousel');
const slides = [...carousel.children];
const picks = [...document.querySelectorAll('[data-go]')];
const arrows = [...document.querySelectorAll('[data-dir]')];
const still = matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;

function show(i) {
  current = i;
  slides.forEach((s, n) => { s.classList.toggle('on', n === i); s.inert = n !== i; });
  picks.forEach((p, n) => p.setAttribute('aria-current', n === i));
  carousel.style.height = slides[i].offsetHeight + 'px';
  arrows.forEach(a => a.disabled = +a.dataset.dir < 0 ? i === 0 : i === slides.length - 1);
}
function go(i) {
  const n = Math.max(0, Math.min(slides.length - 1, i));
  carousel.scrollTo({ left: slides[n].offsetLeft - slides[0].offsetLeft, behavior: still.matches ? 'auto' : 'smooth' });
}
arrows.forEach(a => a.addEventListener('click', () => go(current + +a.dataset.dir)));
picks.forEach(p => p.addEventListener('click', () => go(+p.dataset.go)));
carousel.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { e.preventDefault(); go(current + 1); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); go(current - 1); }
});
carousel.addEventListener('scroll', () => {
  const i = Math.round(carousel.scrollLeft / (slides[0].offsetWidth + parseFloat(getComputedStyle(carousel).columnGap)));
  if (i !== current) show(i);
}, { passive: true });
show(0);

const io = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); }
}), { threshold: 0.2 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// SVG morph respeita movimento reduzido
if (still.matches) document.querySelectorAll('.morph').forEach(a => a.remove());

// arrastar com o mouse (no toque, a rolagem nativa já resolve)
let from = null, moved = false;
carousel.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse' || e.button !== 0) return;
  from = { x: e.clientX, left: carousel.scrollLeft, i: current }; moved = false;
});
addEventListener('pointermove', e => {
  if (!from) return;
  const dx = e.clientX - from.x;
  if (Math.abs(dx) > 5) { moved = true; carousel.classList.add('dragging'); carousel.scrollLeft = from.left - dx; }
});
addEventListener('pointerup', e => {
  if (!from) return;
  const dx = e.clientX - from.x, i = from.i; from = null;
  if (!moved) return;
  const left = carousel.scrollLeft;
  carousel.classList.remove('dragging');
  carousel.scrollLeft = left;
  go(Math.abs(dx) > 60 ? i - Math.sign(dx) : i);
});
carousel.addEventListener('click', e => { if (moved) { e.preventDefault(); moved = false; } }, true);
carousel.addEventListener('dragstart', e => e.preventDefault());

// demonstração de offline-first com outbox
const $ = id => document.getElementById(id);
let online = true, saved = 0, pending = 0, synced = 0, timer = null;
function paint(msg) {
  $('saved').textContent = saved; $('pending').textContent = pending; $('synced').textContent = synced;
  $('dots').innerHTML = '<s></s>'.repeat(Math.min(pending, 12));
  if (msg) $('status').textContent = msg;
}
function flush() {
  if (timer || !online || !pending) return;
  timer = setTimeout(() => {
    timer = null;
    if (!online) return;
    pending--; synced++;
    paint(pending ? 'Enviando a fila, um evento por vez.' : 'Tudo sincronizado.');
    flush();
  }, 700);
}
$('send').addEventListener('click', () => {
  saved++; pending++;
  paint(online ? 'Salvo no aparelho. Enviando para a API.' : 'Sem rede: salvo no aparelho e guardado na fila.');
  flush();
});
$('net').addEventListener('click', e => {
  online = !online;
  e.target.textContent = online ? 'Desligar a rede' : 'Ligar a rede';
  e.target.setAttribute('aria-pressed', !online);
  $('pipe').classList.toggle('offline', !online);
  paint(online ? (pending ? 'Rede de volta. Enviando a fila.' : 'Rede ligada.') : 'Rede desligada. Crie registros: eles ficam na fila.');
  flush();
});

// ajusta a altura do carrossel ao slide atual
const fit = () => carousel.style.height = slides[current].offsetHeight + 'px';
new ResizeObserver(fit).observe(document.querySelector('main'));
slides.forEach(s => new ResizeObserver(fit).observe(s));

// ampliar telas do protótipo
const viewer = document.querySelector('.viewer');
document.querySelectorAll('.zoom').forEach(z => z.addEventListener('click', () => {
  const img = z.querySelector('img'), big = viewer.querySelector('img');
  big.src = img.src; big.alt = img.alt; viewer.showModal();
}));
viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
