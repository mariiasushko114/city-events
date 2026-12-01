// Логіка застосунку «Афіша подій міста» (варіант 5)
// Практикум 6: основи JavaScript - змінні, умови, цикли, функції (вивід у консоль).
// Практикум 7: маніпуляція DOM - картки подій генеруються з масиву events.
// Практикум 8: обробка подій - форма додавання події з валідацією, фільтр-кнопки категорій.

console.log('app.js підключено');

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
    festival: 'Фестиваль'
};

// Перетворює рядок '2026-12-04' на '4 грудня' (T00:00 - щоб дата читалась у місцевому часі)
const formatDate = isoDate =>
    new Date(`${isoDate}T00:00`).toLocaleDateString('uk-UA', { day: 'numeric', month: 'long' });

// Рендер списку подій: очищує контейнер і для кожної події створює картку
// <article class="card card--категорія" data-category="…"> з ілюстрацією,
// бейджем категорії (p), назвою (h3) і датою (p.card__date), після чого додає її в #events-list
function renderEvents(list) {
    listContainer.innerHTML = '';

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
        listContainer.append(card);                      // крок 7: всередині циклу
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
