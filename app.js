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
  const image = make('img');
  image.alt = 'Captura de ' + game.name;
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
  actions.append(gameWebsite(game), link('Repositorio en GitHub', game.repo, 'secondary'));

  info.append(
    make('div', 'kicker', game.tag),
    title,
    make('p', '', game.description),
    actions,
    make('p', 'platforms', game.platforms),
    make('p', 'credit', game.credit),
  );
  body.replaceChildren(cover(game, 'eager'), info);
  dialog.showModal();
}

function render(filter) {
  grid.replaceChildren();
  grid.dataset.filter = filter;

  for (const game of games.filter(game => filter === 'all' || filter === game.type)) {
    const card = make('article', 'game');
    card.dataset.type = game.type;

    const screenshot = make('button', 'cover-button');
    screenshot.type = 'button';
    screenshot.setAttribute('aria-label', 'Ver ficha de ' + game.name);
    screenshot.append(cover(game));
    screenshot.addEventListener('click', () => details(game, screenshot));

    const actions = make('div', 'actions');
    const more = make('button', 'text-button', 'Ver ficha');
    more.type = 'button';
    more.addEventListener('click', () => details(game, more));
    actions.append(gameWebsite(game), more);

    const info = make('div', 'game-info');
    info.append(
      make('div', 'kicker', game.tag),
      make('h3', '', game.name),
      make('p', '', game.description),
      make('p', 'platforms', game.platforms),
      actions,
    );
    card.append(screenshot, info);
    grid.append(card);
  }
}

for (const button of filters) {
  button.addEventListener('click', () => {
    for (const filter of filters) {
      filter.classList.toggle('active', filter === button);
      filter.setAttribute('aria-pressed', String(filter === button));
    }
    render(button.dataset.filter);
  });
}

dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => previous?.focus());
render('all');
