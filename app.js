const grid = document.querySelector('#game-grid');
const dialog = document.querySelector('#details');
const body = document.querySelector('#detail-body');
const filters = document.querySelectorAll('.filters button');
let previous;

function make(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function link(text, url, className) {
  const anchor = make('a', className, text);
  anchor.href = url;
  return anchor;
}

function cover(game, loading = 'lazy') {
  const box = make('div', 'cover');
  box.style.setProperty('--game-color', game.color);
  if (!game.image) {
    box.append(make('span', 'fallback', game.name));
    return box;
  }
  const image = make('img');
  image.alt = game.imageAlt || 'Captura de ' + game.name;
  image.loading = loading;
  image.addEventListener('error', () => {
    image.hidden = true;
    box.append(make('span', 'fallback', game.name));
  }, { once: true });
  image.src = game.image;
  box.append(image);
  return box;
}

function gameWebsite(game) {
  const anchor = link('Visitar web del juego', game.site, 'primary');
  anchor.setAttribute('aria-label', 'Visitar web del juego: ' + game.name);
  return anchor;
}

function details(game, button) {
  previous = button;
  const info = make('div', 'detail-info');
  const title = make('h2', '', game.name);
  title.id = 'detail-title';

  const actions = make('div', 'detail-actions');
  actions.append(
    link('Ver descargas', game.releases, 'primary'),
    gameWebsite(game),
    link('Repositorio en GitHub', game.repo, 'secondary'),
  );

  const platformDownloads = make('div', 'platform-downloads');
  if (Array.isArray(game.downloads) && game.downloads.length) {
    platformDownloads.append(make('p', 'platform-downloads-title', 'ELIGE DÓNDE JUGAR'));
    for (const option of game.downloads) {
      const item = link(option.label, option.url, 'platform-download');
      item.setAttribute('aria-label', 'Abrir '+option.label+' de '+game.name);
      platformDownloads.append(item);
    }
  }

  const features = make('ul', 'detail-features');
  for (const feature of game.features) features.append(make('li', '', feature));

  info.append(
    make('div', 'kicker', game.tag),
    title,
    make('p', '', game.description),
    features,
    make('p', 'platforms', 'Plataformas: ' + game.platforms),
    platformDownloads,
    actions,
    make('p', 'credit', game.credit),
  );
  body.replaceChildren(cover(game, 'eager'), info);
  dialog.showModal();
}

const gamesById = new Map(games.map(game => [game.id, game]));

grid.addEventListener('click', event => {
  const button = event.target.closest('button[data-game]');
  if (!button) return;
  const game = gamesById.get(button.dataset.game);
  if (game) details(game, button);
});

for (const button of filters) {
  button.addEventListener('click', () => {
    for (const filter of filters) {
      filter.classList.toggle('active', filter === button);
      filter.setAttribute('aria-pressed', String(filter === button));
    }
    for (const card of grid.children) {
      card.hidden = button.dataset.filter !== 'all' && card.dataset.type !== button.dataset.filter;
    }
  });
}

for (const anchor of document.querySelectorAll('[data-hero-game]')) {
  anchor.addEventListener('click', () => {
    const target = document.getElementById(anchor.hash.slice(1));
    if (target?.hidden) filters[0].click();
  });
}

dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => previous?.focus());


for (const image of grid.querySelectorAll('img')) {
  const showFallback = () => {
    image.hidden = true;
    image.nextElementSibling.hidden = false;
  };
  if (image.complete && !image.naturalWidth) showFallback();
  image.addEventListener('error', showFallback, { once: true });
}
