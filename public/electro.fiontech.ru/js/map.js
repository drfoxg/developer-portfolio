import { yandexMapsApiKey } from './config.js';

const mount = document.querySelector('#map');

function loadApi(key) {
  const url = new URL('https://api-maps.yandex.ru/v3/');
  url.search = new URLSearchParams({ apikey: key, lang: 'ru_RU' });
  const script = document.createElement('script');
  script.src = url.href;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      script.remove();
      reject(new Error('Yandex Maps timed out'));
    }, 12000);
    script.addEventListener('error', () => {
      clearTimeout(timer);
      reject(new Error('Yandex Maps failed to load'));
    }, { once: true });
    script.addEventListener('load', async () => {
      try {
        await window.ymaps3.ready;
        resolve(window.ymaps3);
      } catch (error) {
        reject(error);
      } finally {
        clearTimeout(timer);
      }
    }, { once: true });
    document.head.append(script);
  });
}

async function initMap() {
  const fallback = mount.previousElementSibling;
  let map;
  try {
    const { YMap, YMapDefaultSchemeLayer } = await loadApi(yandexMapsApiKey.trim());
    const style = getComputedStyle(document.documentElement);
    const color = name => style.getPropertyValue('--color-' + name).trim();
    const paint = (tags, elements, value) => ({
      tags: { any: tags }, elements, stylers: [{ color: color(value) }],
    });
    mount.hidden = false;
    map = new YMap(mount, {
      location: { center: [45, 53.2], zoom: 11 },
      behaviors: ['drag', 'pinchZoom', 'dblClick'],
    });
    map.addChild(new YMapDefaultSchemeLayer({
      customization: [
        paint(['landscape', 'admin', 'land', 'transit'], 'geometry', 'paper'),
        paint(['water'], 'geometry', 'panel'),
        paint(['building'], 'geometry', 'light'),
        paint(['road'], 'geometry', 'map-road'),
        paint(['road'], 'label.text.fill', 'muted'),
        paint(['park', 'vegetation'], 'geometry', 'map-park'),
        { tags: { any: ['poi', 'transit_location'] }, elements: 'label.icon', stylers: [{ visibility: 'off' }] },
        paint(['poi', 'transit_location'], 'label.text.fill', 'muted'),
      ],
    }));
    fallback.hidden = true;
  } catch {
	console.error('[Yandex Maps] Initialization failed:', error);

	map?.destroy();
	mount.hidden = true;

	if (fallback) {
	  fallback.hidden = false;
	}
  }
}

if (mount && yandexMapsApiKey.trim()) {
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      observer.disconnect();
      initMap();
    }
  }, { rootMargin: '240px' });
  observer.observe(mount.parentElement);
}
