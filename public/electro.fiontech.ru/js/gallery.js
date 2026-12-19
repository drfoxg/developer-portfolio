const gallery = document.querySelector('.work-gallery');
const lightbox = document.querySelector('#work-lightbox');

if (gallery && typeof lightbox?.showModal === 'function') {
  const photos = [...gallery.querySelectorAll('figure > a')];
  const image = lightbox.querySelector('img');
  const caption = lightbox.querySelector('figcaption');
  let current = 0;
  let opener;

  function showPhoto(index) {
    current = (index + photos.length) % photos.length;
    const link = photos[current];
    const thumbnail = link.querySelector('img');
    image.alt = thumbnail.alt;
    image.width = Number(thumbnail.getAttribute('width'));
    image.height = Number(thumbnail.getAttribute('height'));
    image.src = link.href;
    caption.textContent = link.parentElement.querySelector('figcaption').textContent;
  }

  gallery.addEventListener('click', event => {
    const link = event.target.closest('figure > a');
    if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = link;
    showPhoto(photos.indexOf(link));
    lightbox.showModal();
  });

  lightbox.querySelectorAll('[data-lightbox-step]').forEach(button => {
    button.addEventListener('click', () => showPhoto(current + Number(button.dataset.lightboxStep)));
  });

  lightbox.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showPhoto(current + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  lightbox.addEventListener('close', () => opener?.focus({ preventScroll: true }));
}
