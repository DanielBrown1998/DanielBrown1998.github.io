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
