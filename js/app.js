// Логіка застосунку «Афіша подій міста» (варіант 5)
// Практикум 6: основи JavaScript - змінні, умови, цикли, функції (вивід у консоль).
// Практикум 7: маніпуляція DOM - картки подій генеруються з масиву events.
// Практикум 8: обробка подій - форма додавання події з валідацією, фільтр-кнопки категорій.
// Практикум 9: клієнт для зовнішнього API - офіційні свята з Nager.Date (fetch, async/await).

console.log('app.js підключено');

// Практикум 9, крок 3: адреса API в окремих константах на початку файлу.
// Nager.Date Public Holidays (https://date.nager.at) - без ключа, CORS дозволено.
// Код країни можна підмінити параметром сторінки ?country=XX - так перевіряємо відповідь 404
const HOLIDAYS_YEAR = 2026;
const COUNTRY_CODE = new URLSearchParams(location.search).get('country') ?? 'UA';
const HOLIDAYS_API_URL = `https://date.nager.at/api/v3/PublicHolidays/${HOLIDAYS_YEAR}/${COUNTRY_CODE}`;

// Практикум 7, крок 2: прибираємо статичні картки-заглушки з практикуму 2
// (у HTML вони лишилися як орієнтир структури картки)
const staticCards = document.querySelectorAll('#events-list .card');
staticCards.forEach(card => card.remove());

// Дані: масив подій. Значення category збігаються з data-category кнопок фільтра на сторінці.
// Практикум 8: кожна подія отримала дату (рядок YYYY-MM-DD - формат поля type="date")
const events = [
    { title: 'Вечір джазу просто неба', category: 'concert', date: '2026-12-04' },
    { title: 'Вистава «Лісова пісня»', category: 'theatre', date: '2026-12-06' },
    { title: 'Фотовиставка «Місто восени»', category: 'exhibition', date: '2026-12-08' },
    { title: 'Ярмарок ремесел', category: 'festival', date: '2026-12-12' },
    { title: 'Концерт симфонічного оркестру «Музика кіно»', category: 'concert', date: '2026-12-13' },
    { title: 'Прем’єра комедії «Конотопська відьма»', category: 'theatre', date: '2026-12-18' },
    { title: 'Виставка сучасного українського плаката', category: 'exhibition', date: '2026-12-19' },
    { title: 'Фестиваль вуличної їжі на набережній', category: 'festival', date: '2026-12-20' },
    { title: 'Органний вечір при свічках', category: 'concert', date: '2026-12-25' },
    { title: 'Лекція з історії міста', category: 'lecture', date: '2026-12-27' }
];

// Практикум 7, крок 3: контейнер, у який виводимо картки подій
const listContainer = document.querySelector('#events-list');

// Класифікує подію за категорією: повертає назву категорії та вид мистецтва (if/else)
function classifyEvent(event) {
    if (event.category === 'concert') {
        return 'Концерт - музика';
    } else if (event.category === 'theatre') {
        return 'Вистава - сценічне мистецтво';
    } else if (event.category === 'exhibition') {
        return 'Виставка - візуальне мистецтво';
    } else if (event.category === 'festival') {
        return 'Фестиваль - масовий захід';
    } else {
        return 'Інша подія - категорія не входить до фільтра';
    }
}

// Виводить у консоль події заданої категорії (цикл for...of) і повертає їх кількість
function printEventsByCategory(list, category) {
    let count = 0;
    console.log(`--- Події категорії "${category}" ---`);
    for (const event of list) {
        if (event.category === category) {
            count++;
            console.log(`${count}. ${event.title}`);
        }
    }
    console.log(`Знайдено: ${count} з ${list.length}`);
    return count;
}

// Скорочує текст до n символів і додає «…», якщо текст довший (стрілкова функція)
const shorten = (text, n) => text.length > n ? text.slice(0, n) + '…' : text;

// Крок 5: події однієї категорії
const selectedCategory = 'concert';
printEventsByCategory(events, selectedCategory);

// Крок 6: класифікація кожної події (класичний for - потрібен номер i)
console.log('--- Класифікація подій ---');
for (let i = 0; i < events.length; i++) {
    console.log(`${i + 1}. ${events[i].title} → ${classifyEvent(events[i])}`);
}

// Крок 7: короткі назви для карток (не довше 25 символів)
const maxTitleLength = 25;
console.log(`--- Короткі назви (до ${maxTitleLength} символів) ---`);
for (const event of events) {
    console.log(shorten(event.title, maxTitleLength));
}

// ===================== Практикум 7: маніпуляція DOM =====================

// Підписи категорій для бейджа і категорії, для яких є CSS-клас card--… та ілюстрація
const categoryLabels = {
    concert: 'Концерт',
    theatre: 'Вистава',
    exhibition: 'Виставка',
    festival: 'Фестиваль',
    holiday: 'Свято'          // практикум 9: офіційні свята з API
};

// Перетворює рядок '2026-12-04' на '4 грудня' (T00:00 - щоб дата читалась у місцевому часі)
const formatDate = isoDate =>
    new Date(`${isoDate}T00:00`).toLocaleDateString('uk-UA', { day: 'numeric', month: 'long' });

// Рендер списку подій: очищує контейнер і для кожної події створює картку
// <article class="card card--категорія" data-category="…"> з ілюстрацією,
// бейджем категорії (p), назвою (h3), датою (p.card__date) і, якщо є, описом (p),
// після чого додає її в контейнер.
// Практикум 9: контейнер став параметром (за замовчуванням #events-list),
// щоб тією ж функцією виводити і свята з API в #holidays-list
function renderEvents(list, container = listContainer) {
    container.innerHTML = '';

    list.forEach(event => {
        const card = document.createElement('article');
        card.classList.add('card');
        card.dataset.category = event.category;          // атрибут data-category

        const knownCategory = event.category in categoryLabels;

        // Умовний клас за категорією: card--concert, card--exhibition тощо
        if (knownCategory) {
            card.classList.add(`card--${event.category}`);

            // Ілюстрація категорії: атрибути src і alt як властивості елемента
            const img = document.createElement('img');
            img.src = `assets/img/${event.category}.svg`;
            img.alt = `Ілюстрація до події: ${categoryLabels[event.category].toLowerCase()}`;
            img.width = 320;
            img.height = 180;
            card.append(img);
        }

        // p - категорія у вигляді кольорового бейджа
        const category = document.createElement('p');
        category.classList.add('card__badge');
        const badge = document.createElement('span');
        badge.classList.add('badge');
        if (knownCategory) badge.classList.add(`badge--${event.category}`);
        badge.textContent = knownCategory ? categoryLabels[event.category] : 'Інше';
        category.append(badge);

        // h3 - назва події (textContent: дані виводимо як текст, а не як HTML)
        const title = document.createElement('h3');
        title.textContent = event.title;

        // p.card__date - дата події (практикум 8): <time datetime="2026-12-04">4 грудня</time>
        const date = document.createElement('p');
        date.classList.add('card__date');
        const time = document.createElement('time');
        time.dateTime = event.date;
        time.textContent = formatDate(event.date);
        date.append(time);

        card.append(category, title, date);

        // p - опис (практикум 9: англійська назва свята з поля name відповіді API)
        if (event.description) {
            const description = document.createElement('p');
            description.textContent = event.description;
            card.append(description);
        }

        container.append(card);                          // крок 7: всередині циклу
    });
}

// ===================== Практикум 8: обробка подій і форми =====================

// Поточний фільтр категорії: 'all' - показувати всі події
let currentCategory = 'all';
const eventsCount = document.querySelector('#events-count');

// Події, що відповідають поточному фільтру (filter повертає новий масив, events не змінюється)
function getVisibleEvents() {
    if (currentCategory === 'all') return events;
    return events.filter(event => event.category === currentCategory);
}

// Оновлює сторінку: рендер видимих подій (функція з практикуму 7) і лічильник
function updateList() {
    const visible = getVisibleEvents();
    renderEvents(visible);
    eventsCount.textContent = currentCategory === 'all'
        ? `Усього подій: ${events.length}`
        : `Показано ${visible.length} з ${events.length} подій`;
}

// --- Друга подія варіанта: click на кнопки-фільтри (делегування) ---
const filterContainer = document.querySelector('#category-filters');

// Робить активною кнопку обраної категорії і перемальовує список
function setFilter(category) {
    currentCategory = category;
    filterContainer.querySelectorAll('.filter-btn').forEach(button => {
        const isActive = button.dataset.category === category;
        button.classList.toggle('is-active', isActive);
        button.setAttribute('aria-pressed', isActive);
    });
    updateList();
}

// Один обробник на весь контейнер замість п'яти окремих на кожну кнопку.
// e.target - елемент, по якому клікнули; closest() знаходить саму кнопку,
// а клік у проміжок між кнопками (по самому div) ігнорується
filterContainer.addEventListener('click', e => {
    const button = e.target.closest('.filter-btn');
    if (!button) return;
    setFilter(button.dataset.category);
});

// --- Форма додавання події ---
const form = document.querySelector('#add-event-form');
const titleInput = document.querySelector('#event-title');
const categorySelect = document.querySelector('#event-category');
const dateInput = document.querySelector('#event-date');
const titleError = document.querySelector('#title-error');

// Додаткова валідація назви понад required і pattern=".{3,}":
// pattern рахує й пробіли, тому «   » його проходить - перевіряємо довжину після trim().
// Повідомлення ставимо через setCustomValidity (його покаже браузер)
// і дублюємо в текстовий елемент під полем
function validateTitle() {
    const value = titleInput.value.trim();
    let message = '';

    if (value === '') {
        message = 'Введіть назву події';
    } else if (value.length < 3) {
        message = 'Назва події має містити щонайменше 3 символи';
    }

    titleInput.setCustomValidity(message);   // '' - поле знову коректне
    titleError.textContent = message;
    titleInput.classList.toggle('is-invalid', message !== '');
}

// input - перевірка на кожне натискання клавіші (миттєвий фідбек)
titleInput.addEventListener('input', validateTitle);
// invalid - браузер знайшов помилку під час сабміту: ставимо власний текст замість стандартного
titleInput.addEventListener('invalid', validateTitle);

// submit - надсилання форми: кнопка «Додати подію» або Enter у полі
form.addEventListener('submit', e => {
    e.preventDefault();                      // крок 3: без цього сторінка перезавантажиться

    validateTitle();
    if (!form.reportValidity()) return;      // підстраховка: не додаємо некоректні дані

    // Крок 4-5: новий об'єкт тієї ж форми, що й елементи масиву events
    const newEvent = {
        title: titleInput.value.trim(),
        category: categorySelect.value,
        date: dateInput.value
    };
    events.push(newEvent);
    console.log('Додано подію:', newEvent);

    // Крок 6: перемальовуємо список. Якщо активний фільтр іншої категорії,
    // перемикаємо на «Усі події», щоб нова картка одразу була видна
    if (currentCategory !== 'all' && currentCategory !== newEvent.category) {
        setFilter('all');
    } else {
        updateList();
    }

    // Крок 7: очищуємо форму і стан помилки
    form.reset();
    titleError.textContent = '';
    titleInput.classList.remove('is-invalid');
});

// Перший рендер при завантаженні сторінки (практикум 7, крок 8-9)
updateList();

// ===================== Практикум 9: клієнт для API (fetch) =====================

const holidaysContainer = document.querySelector('#holidays-list');
const holidaysLoading = document.querySelector('#holidays-loading');
const holidaysError = document.querySelector('#holidays-error');
const holidaysCount = document.querySelector('#holidays-count');
const reloadButton = document.querySelector('#holidays-reload');

// Крок 6: зіставлення полів API з формою об'єкта події з практикуму 6-8
// { date, localName, name, ... } → { title, category, date, description }
function holidayToEvent(holiday) {
    return {
        title: holiday.localName,      // назва українською
        category: 'holiday',
        date: holiday.date,            // уже у форматі YYYY-MM-DD
        description: holiday.name      // назва англійською
    };
}

// Крок 7: стан завантаження - текст «Завантаження свят…» і заблокована кнопка
function setHolidaysLoading(isLoading) {
    holidaysLoading.hidden = !isLoading;
    reloadButton.disabled = isLoading;
}

// Крок 8: зрозуміле повідомлення для користувача (порожній рядок - сховати)
function showHolidaysError(message) {
    holidaysError.textContent = message;
    holidaysError.hidden = message === '';
}

// Текст помилки залежить від її типу:
// error.status є лише у винятку, який ми кинули самі після перевірки response.ok
function getErrorMessage(error) {
    if (error.status === 404) {
        return 'Дані про події не знайдено';
    }
    if (error.status) {
        return 'Сервіс свят тимчасово недоступний. Спробуйте пізніше.';
    }
    // fetch відхилив Promise (немає мережі) або відповідь не є коректним JSON
    return 'Не вдалося завантажити свята. Перевірте підключення до інтернету й натисніть «Оновити».';
}

// Завантажує офіційні свята країни з Nager.Date і виводить їх картками.
// API: https://date.nager.at/api/v3/PublicHolidays/{рік}/{код країни}
// Відповідь: масив об'єктів { date, localName, name, countryCode, ... }
async function loadHolidays() {
    showHolidaysError('');
    holidaysCount.textContent = '';
    setHolidaysLoading(true);                            // крок 7: до await fetch

    try {
        const response = await fetch(HOLIDAYS_API_URL);  // крок 3

        // Крок 4: fetch не вважає 404/500 помилкою - перевіряємо статус самі
        if (!response.ok) {
            const error = new Error(`Nager.Date відповів кодом ${response.status}`);
            error.status = response.status;
            throw error;
        }

        const data = await response.json();              // крок 5
        console.log('Відповідь Nager.Date:', data);

        if (!Array.isArray(data)) {
            throw new Error('Неочікуваний формат відповіді: очікувався масив');
        }

        // Крок 6: та сама функція рендеру з практикуму 7, інший контейнер
        renderEvents(data.map(holidayToEvent), holidaysContainer);
        holidaysCount.textContent = data.length > 0
            ? `Офіційних свят у ${HOLIDAYS_YEAR} році: ${data.length}`
            : `Свят на ${HOLIDAYS_YEAR} рік не знайдено`;
    } catch (error) {
        // Крок 8: користувачу - зрозумілий текст, розробнику - деталі в консолі
        holidaysContainer.innerHTML = '';                // не показуємо застарілі картки
        showHolidaysError(getErrorMessage(error));
        console.error('Помилка завантаження свят:', error);
    } finally {
        setHolidaysLoading(false);                       // і за успіху, і за помилки
    }
}

// Крок 10: повторний запит без перезавантаження сторінки
reloadButton.addEventListener('click', loadHolidays);

// Перше завантаження при відкритті сторінки
loadHolidays();
