async function readJson(file) {
  const response = await fetch(file + '?v=3');
  if (!response.ok) throw new Error('Ошибка загрузки');
  return response.json();
}

async function showFilms() {
  const list = document.querySelector('#films');
  const status = document.querySelector('#film-status');
  const template = document.querySelector('#film-card');

  try {
    const films = await readJson('films.json');
    for (const film of films) {
      const card = template.content.cloneNode(true);
      card.querySelector('h3').textContent = film.title;
      card.querySelector('.meta').textContent = film.year + ' · ' + film.director;
      card.querySelector('.description').textContent = film.description;
      list.append(card);
    }
    status.hidden = true;
  } catch {
    status.textContent = 'Не удалось загрузить подборку.';
  }
}

async function fillFilmOptions() {
  const input = document.querySelector('#film');
  const options = document.querySelector('#film-options');
  const help = document.querySelector('#film-help');

  try {
    const films = await readJson('films.json');
    if (!films.length) throw new Error('Пустой каталог');

    for (const film of films) {
      const option = document.createElement('option');
      option.value = film.title;
      options.append(option);
    }

    const defaultFilm = films.find(film => film.title === input.defaultValue) || films[0];
    if (input.value === input.defaultValue) {
      input.value = defaultFilm.title;
    }
  } catch {
    help.textContent = 'Каталог недоступен. Введите название вручную.';
  }
}

function addLinks(container, links) {
  for (const item of links) {
    const link = document.createElement('a');
    link.className = 'btn btn-outline-primary btn-sm';
    link.href = item.url;
    link.textContent = item.label;
    container.append(link);
  }
}

async function showStudy() {
  const status = document.querySelector('#study-status');
  const template = document.querySelector('#person-card');
  const list = document.querySelector('#people');

  try {
    const data = await readJson('study.json');
    document.querySelector('#program-title').textContent = data.program.title;
    document.querySelector('#program-description').textContent = data.program.description;
    addLinks(document.querySelector('#program-links'), data.program.links);

    for (const person of data.people) {
      const card = template.content.cloneNode(true);
      const photo = card.querySelector('img');
      if (person.photo) {
        photo.src = person.photo;
        photo.alt = person.name;
      } else {
        photo.remove();
      }

      card.querySelector('.person-role').textContent = person.role;
      card.querySelector('h3').textContent = person.name;
      card.querySelector('.person-description').textContent = person.description;
      const email = card.querySelector('.person-email');
      email.href = 'mailto:' + person.email;
      email.textContent = person.email;
      addLinks(card.querySelector('.person-links'), person.links);
      list.append(card);
    }
    status.hidden = true;
  } catch {
    status.textContent = 'Не удалось загрузить сведения.';
  }
}

async function showTickets() {
  const list = document.querySelector('#tickets');
  const search = document.querySelector('#ticket-search');
  const sort = document.querySelector('#ticket-sort');
  const status = document.querySelector('#ticket-status');
  const total = document.querySelector('#ticket-total');
  const template = document.querySelector('#ticket-card');
  const order = document.querySelector('#ticket-order');
  const fields = document.querySelector('#ticket-fields');
  const submit = order.querySelector('button');
  const quantities = {};
  let films;

  try {
    films = await readJson('films.json');
  } catch {
    status.textContent = 'Не удалось загрузить сеансы.';
    return;
  }

  function updateTotal() {
    let count = 0;
    let amount = 0;
    for (const film of films) {
      const quantity = quantities[film.code] || 0;
      count += quantity;
      amount += quantity * film.price;
    }
    total.textContent = 'Билетов в заказе: ' + count + '. Сумма: ' + amount + ' ₽.';
    submit.disabled = count === 0;
  }

  function render() {
    const query = search.value.trim().toLowerCase();
    const matches = films.filter(film => film.title.toLowerCase().includes(query));
    if (sort.value === 'price') {
      matches.sort((a, b) => a.price - b.price);
    } else {
      matches.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
    }

    list.replaceChildren();
    status.hidden = matches.length > 0;
    status.textContent = 'Сеансы не найдены.';

    for (const film of matches) {
      const card = template.content.cloneNode(true);
      card.querySelector('h3').textContent = film.title;
      card.querySelector('.ticket-session').textContent = film.session;
      card.querySelector('.ticket-description').textContent = film.description;
      card.querySelector('.ticket-price').textContent = film.price + ' ₽ за билет';
      const input = card.querySelector('input');
      input.value = quantities[film.code] || 0;
      input.addEventListener('input', () => {
        quantities[film.code] = input.validity.valid ? Number(input.value) : 0;
        updateTotal();
      });
      list.append(card);
    }
  }

  search.addEventListener('input', render);
  sort.addEventListener('change', render);
  order.addEventListener('submit', event => {
    fields.replaceChildren();
    for (const film of films) {
      if (!quantities[film.code]) continue;
      const field = document.createElement('input');
      field.type = 'hidden';
      field.name = 'tickets_' + film.code;
      field.value = quantities[film.code];
      fields.append(field);
    }
    if (!fields.childElementCount) event.preventDefault();
  });

  render();
}

if (document.querySelector('#films')) showFilms();
if (document.querySelector('#film-options')) fillFilmOptions();
if (document.querySelector('#people')) showStudy();
if (document.querySelector('#tickets')) showTickets();
