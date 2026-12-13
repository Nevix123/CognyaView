const menu = document.querySelector('.menu');
const navigation = document.querySelector('nav');
menu.hidden = false;
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
}
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') === 'false';
  menu.setAttribute('aria-expanded', open);
  if (open) navigation.querySelector('a').focus();
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});
navigation.addEventListener('focusout', event => {
  if (!navigation.contains(event.relatedTarget) && event.relatedTarget !== menu) closeMenu();
});

const filters = document.querySelector('.filters');
const cards = [...document.querySelectorAll('.demo')];
const results = document.querySelector('#result-count');

filters.hidden = false;
filters.addEventListener('click', event => {
  const selected = event.target.closest('button');
  if (!selected) return;
  const filter = selected.dataset.filter;
  for (const button of filters.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', button === selected);
  }
  for (const card of cards) {
    card.hidden = filter !== 'all' && !card.dataset.group.split(' ').includes(filter);
  }
  results.textContent = `${cards.filter(card => !card.hidden).length} demos shown`;
});

const dialog = document.querySelector('#player');
const video = dialog.querySelector('video');
const links = [...document.querySelectorAll('[data-demo]')];
let current;
let playlist;

function showDemo(link) {
  current = link;
  const { demo, title, description } = link.dataset;
  dialog.querySelector('#title').textContent = title || link.querySelector('h3').textContent;
  dialog.querySelector('#description').textContent = description;
  dialog.querySelector('.download').href = link.href;
  video.poster = demo === 'tour' ? 'assets/brand/showcase.jpg' : `assets/demos/${demo}-demo.webp`;
  video.src = link.href;
  if (!dialog.open) dialog.showModal();
  // Playback can require a second gesture. Native controls remain available.
  video.play().catch(() => {});
}

function step(direction) {
  const index = (playlist.indexOf(current) + direction + playlist.length) % playlist.length;
  showDemo(playlist[index]);
}

if (dialog.showModal && video.canPlayType('video/mp4')) {
  for (const link of links) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      playlist = link.matches('.demo') ? cards.filter(card => !card.hidden) : links;
      showDemo(link);
    });
  }
  dialog.querySelector('#previous').addEventListener('click', () => step(-1));
  dialog.querySelector('#next-demo').addEventListener('click', () => step(1));
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    video.pause();
    video.removeAttribute('src');
    video.removeAttribute('poster');
    video.load();
  });
}

const views = document.querySelectorAll('.views a:not(.enlarge)');
const screenshot = document.querySelector('.screenshot');
views.forEach((view, index) => {
  view.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    views.forEach(item => item.removeAttribute('aria-current'));
    view.setAttribute('aria-current', 'true');
    document.querySelector('.enlarge').href = screenshot.href = view.href;
    [...screenshot.children].forEach((image, i) => image.hidden = i !== index);
  });
});
