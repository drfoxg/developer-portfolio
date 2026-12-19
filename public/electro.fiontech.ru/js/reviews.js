const track = document.querySelector('.review-track');
const controls = document.querySelector('.review-controls');
const cards = [...track.children];
const prev = controls.querySelector('[data-review-prev]');
const next = controls.querySelector('[data-review-next]');
const position = controls.querySelector('[data-review-position]');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const offset = card => card.offsetLeft - cards[0].offsetLeft;

function update() {
  const start = track.scrollLeft;
  const end = start + track.clientWidth;
  const first = cards.findIndex(card => offset(card) + card.offsetWidth > start + 2);
  const last = cards.findLastIndex(card => offset(card) < end - 2);
  prev.disabled = start <= 2;
  next.disabled = end >= track.scrollWidth - 2;
  const label = (first === last ? String(first + 1) : (first + 1) + '–' + (last + 1)) + ' из ' + cards.length;
  if (position.textContent !== label) position.textContent = label;
}

function move(direction) {
  const nearest = cards.reduce((best, card, index) =>
    Math.abs(offset(card) - track.scrollLeft) < Math.abs(offset(cards[best]) - track.scrollLeft) ? index : best, 0);
  const index = Math.max(0, Math.min(cards.length - 1, nearest + direction));
  track.scrollTo({ left: offset(cards[index]), behavior: reducedMotion.matches ? 'instant' : 'smooth' });
}

prev.addEventListener('click', () => move(-1));
next.addEventListener('click', () => move(1));
track.addEventListener('scroll', update, { passive: true });
track.addEventListener('keydown', event => {
  if (event.target !== track || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  if (event.key === 'Home' || event.key === 'End') {
    track.scrollTo({ left: event.key === 'Home' ? 0 : track.scrollWidth, behavior: 'instant' });
  } else {
    move(event.key === 'ArrowLeft' ? -1 : 1);
  }
});
new ResizeObserver(update).observe(track);
controls.hidden = false;
update();

let pressedPhoto;
track.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'touch' || !event.isPrimary || !event.target.matches('.review-card img')) return;
  pressedPhoto = event.target;
  pressedPhoto.classList.add('is-pressed');
});

function releasePhoto(event) {
  if (event.pointerType !== 'touch' || !event.isPrimary) return;
  pressedPhoto?.classList.remove('is-pressed');
  pressedPhoto = undefined;
}

window.addEventListener('pointerup', releasePhoto);
window.addEventListener('pointercancel', releasePhoto);
