# KROT AI Landing

Лендинг для ИИ-платформы расследования инцидентов. Продакшен: https://1safety.ru

## Быстрый старт

Проект не требует сборки. Откройте `index.html` в браузере или запустите локальный сервер:

```bash
# Python
python -m http.server 8000

# Node.js
npx serve .

# VS Code / PyCharm
# Используйте Live Server
```

## Структура проекта

```
├── index.html              # Главная страница (RU)
├── privacy.html            # Политика конфиденциальности (RU)
├── terms.html              # Условия использования (RU)
├── robots.txt              # Правила для поисковых роботов
├── sitemap.xml             # Карта сайта для SEO
│
├── en/                     # Английская версия
│   ├── index.html          # Main page (EN)
│   ├── privacy.html        # Privacy Policy (EN)
│   └── terms.html          # Terms of Use (EN)
│
├── assets/
│   ├── css/
│   │   ├── variables.css   # Цвета, отступы, темы (начните здесь)
│   │   ├── base.css        # Базовые стили, типографика
│   │   ├── layout.css      # Шапка, навигация, подвал, i18n
│   │   ├── components.css  # Карточки, кнопки, формы
│   │   ├── hero.css        # Главный экран
│   │   ├── sections.css    # Секции страницы
│   │   └── legal.css       # Юридические страницы
│   │
│   ├── js/
│   │   ├── main.js         # Навигация, темы, формы, анимации
│   │   └── i18n.js         # Мультиязычность
│   │
│   ├── img/
│   │   ├── favicon.png     # Иконка вкладки браузера
│   │   └── apple-touch-icon.png  # Иконка для iOS
│   │
│   └── vendor/             # Внешние библиотеки (не редактировать)
│       ├── bootstrap/      # Bootstrap 5.3
│       ├── bootstrap-icons/ # Иконки
│       └── aos/            # Анимации при скролле
```

## Контактная форма

Заявки отправляются через **Web3Forms** — бесплатный сервис обработки форм.

### Как это работает

1. Пользователь заполняет форму на сайте
2. Данные отправляются на Web3Forms API
3. Web3Forms пересылает письмо на указанный email
4. hCaptcha защищает от спама

### Настройка

Форма уже настроена и работает. Если нужно изменить email получателя:

1. Зайдите на https://web3forms.com/
2. Войдите с email, на который приходят заявки
3. В личном кабинете измените настройки

### Access Key

Текущий ключ в `index.html` (строка ~1781):
```html
<input type="hidden" name="access_key" value="ee51fa89-1b2b-4b65-9a9e-63916da3d731">
```

Этот ключ привязан к email получателя заявок. Не меняйте его без необходимости.

### Поля формы

| Поле | Обязательное | Описание |
|------|--------------|----------|
| Тип обращения | Да | Демо / Пилот / Консультация |
| Имя | Да | Имя контакта |
| Компания | Да | Название компании |
| Email | Да | Email для связи |
| Телефон | Нет | Формат: +7 (XXX) XXX-XX-XX |
| Сообщение | Нет | Описание задачи |

## Темы оформления

Сайт поддерживает светлую и тёмную темы. Переключатель в шапке.

### Как работает

- Выбор темы сохраняется в `localStorage`
- При переходе между страницами тема сохраняется
- По умолчанию — тёмная тема

### Изменение цветов

Все цвета в `assets/css/variables.css`:

```css
/* Тёмная тема */
[data-bs-theme="dark"] {
  --bs-primary: #06b6d4;        /* Акцентный цвет */
  --bs-body-bg: #0f172a;        /* Фон страницы */
  --bs-body-color: #f8fafc;     /* Цвет текста */
  /* ... */
}

/* Светлая тема */
[data-bs-theme="light"] {
  --bs-primary: #0891b2;
  --bs-body-bg: #f8fafc;
  --bs-body-color: #334155;
  /* ... */
}
```

## Мультиязычность

Сайт доступен на русском и английском языках.

### Как это работает

- **Переключатель** — кнопка RU/EN в шапке сайта
- **Автоопределение** — при первом визите сайт предложит переключиться на язык браузера
- **Запоминание** — выбор языка сохраняется в браузере
- **Плавный переход** — при смене языка экран плавно затемняется, страница загружается в той же позиции

### URL-адреса

| Язык | URL |
|------|-----|
| Русский | https://1safety.ru/ |
| English | https://1safety.ru/en/ |

### Добавление перевода

1. Скопируйте RU-страницу в папку `en/`
2. Измените пути к ресурсам: `assets/` → `../assets/`
3. Переведите весь текст на английский
4. Обновите `lang="ru"` → `lang="en"` в теге `<html>`
5. Обновите hreflang-ссылки в `<head>`

## Редактирование контента

### Структура лендинга и логика продаж

Лендинг построен по классической воронке AIDA (Attention → Interest → Desire → Action):

| # | ID секции | Назначение | Что продаёт |
|---|-----------|------------|-------------|
| 1 | `#hero` | **Внимание** — первый экран | Главный оффер, демо-анимация расследования, статистика (10x быстрее) |
| 2 | `#problems` | **Интерес** — боли клиента | 4 карточки проблем: время, глубина анализа, человеческий фактор, повторяемость |
| 3 | `#solution` | **Интерес** — решение | Bento-grid с возможностями: интервью, анализ, отчёты, интеграции |
| 4 | `#advantages` | **Желание** — преимущества | 6 карточек: скорость, глубина, стандартизация и т.д. |
| 5 | `#how-it-works` | **Желание** — как работает | 5-шаговый процесс: документы → интервью → KROT AI → отчёт → ИИ отчёт |
| 6 | `#technology` | **Желание** — технологии | RAG, LLM, схема архитектуры — для технических ЛПР |
| 7 | `#cases` | **Желание** — доказательства | 3 кейса с конкретными цифрами (40 минут вместо 2 недель) |
| 8 | `#comparison` | **Желание** — сравнение | Таблица: традиционный подход vs KROT AI |
| 9 | `#security` | **Желание** — снятие возражений | Безопасность данных, сертификаты |
| 10 | `#cta` | **Действие** — промежуточный CTA | Кнопка "Обсудить внедрение" |
| 11 | `#pricing` | **Действие** — пакеты | 3 пакета: тестовый, пилот, внедрение |
| 12 | `#integrations` | Доп. информация | Совместимость с SAP, 1C и т.д. |
| 13 | `#faq` | Снятие возражений | 6 частых вопросов |
| 14 | `#contact` | **Действие** — финальный CTA | Форма заявки |
| 15 | `#footer` | Контакты | Логотипы Сколково/МТК, ссылки, соцсети |

### CTA-кнопки (Call to Action)

Основные точки конверсии:

| Расположение | Текст кнопки | Действие |
|--------------|--------------|----------|
| Hero (стр. ~180) | "Запросить демо" | Скролл к `#contact` |
| Hero (стр. ~181) | "Узнать больше" | Скролл к `#solution` |
| CTA-секция (стр. ~1335) | "Обсудить внедрение" | Скролл к `#contact` |
| Pricing карточки | "Оставить заявку" | Скролл к `#contact` |

### Как менять тексты

**Заголовки секций** — ищите `<div class="section-header">`:
```html
<div class="section-header">
  <h2>Заголовок секции</h2>
  <p class="text-body-secondary">Подзаголовок</p>
</div>
```

**Hero-секция** (строки 148-316):
- Главный заголовок: `<h1 class="mb-4">` (стр. ~164)
- Подзаголовок: `<p class="lead">` (стр. ~168)
- Статистика: `.hero-stat` блоки (стр. ~193-205)

**Demo-анимация в Hero** (строки 235-287):
```html
<div class="demo-step" data-step="1">
  <div class="demo-step-content">
    <strong>Заголовок шага</strong>
    <small>Описание шага</small>
  </div>
</div>
```

**Карточки проблем/преимуществ** — ищите по классам:
- `.problem-card` — карточки проблем
- `.advantage-card` — карточки преимуществ
- `.bento-item` — элементы bento-grid в Solution

**Кейсы** (секция `#cases`, стр. ~992-1096):
```html
<div class="case-card">
  <div class="case-header">
    <span class="case-tag">Тег</span>
    <h3>Название кейса</h3>
  </div>
  <div class="case-block">
    <small class="text-danger">Проблема</small>
    <p>Описание проблемы</p>
  </div>
  <div class="case-block">
    <small class="text-accent">Решение KROT AI</small>
    <p>Описание решения</p>
  </div>
  <div class="case-result">
    <span class="result-value">40 минут</span>
    <span class="result-label">Вместо 2 недель</span>
  </div>
</div>
```

**FAQ** (секция `#faq`, стр. ~1535-1634):
```html
<div class="accordion-item">
  <h2 class="accordion-header">
    <button class="accordion-button">Вопрос</button>
  </h2>
  <div class="accordion-collapse">
    <div class="accordion-body">Ответ</div>
  </div>
</div>
```

### Как менять изображения

Изображения хранятся в `assets/img/`:

| Файл | Назначение | Размер |
|------|------------|--------|
| `favicon.png` | Иконка вкладки | 32x32 px |
| `apple-touch-icon.png` | Иконка iOS | 180x180 px |
| `skolkovo.png` | Логотип Сколково (footer) | height: 50px |
| `mtk.png` | Логотип МТК (footer) | height: 50px |

**Добавление нового изображения:**
1. Положите файл в `assets/img/`
2. Используйте в HTML:
```html
<img src="assets/img/your-image.png" alt="Описание" height="50">
```

**Логотипы партнёров в footer** (стр. ~1966-1969):
```html
<div class="d-flex flex-column gap-3">
  <img src="assets/img/skolkovo.png" alt="Резидент Сколково" height="50">
  <img src="assets/img/mtk.png" alt="МТК" height="50">
</div>
```

### Как менять кнопки и ссылки

**Навигация** (стр. ~57-78):
```html
<ul class="navbar-nav">
  <li class="nav-item">
    <a class="nav-link scrollto" href="#solution">Решение</a>
  </li>
  <!-- Добавить новый пункт: -->
  <li class="nav-item">
    <a class="nav-link scrollto" href="#new-section">Новый раздел</a>
  </li>
</ul>
```

**CTA-кнопки:**
```html
<!-- Кнопка со скроллом к секции -->
<a href="#contact" class="btn btn-primary scrollto">Текст кнопки</a>

<!-- Внешняя ссылка -->
<a href="https://example.com" class="btn btn-outline-light" target="_blank" rel="noopener">
  Текст кнопки
</a>
```

**Социальные ссылки в footer** (стр. ~1933-1936):
```html
<div class="social-links d-flex gap-2">
  <a href="https://t.me/upsafety" aria-label="Telegram" target="_blank" rel="noopener">
    <i class="bi bi-telegram"></i>
  </a>
  <a href="https://linkedin.com/company/..." aria-label="LinkedIn" target="_blank" rel="noopener">
    <i class="bi bi-linkedin"></i>
  </a>
</div>
```

**Контактные данные** (стр. ~1959-1964):
```html
<ul class="footer-links list-unstyled">
  <li class="text-body-secondary">Москва, Инновационный центр Сколково</li>
  <li><a href="mailto:info@1safety.ru">info@1safety.ru</a></li>
</ul>
```

### Добавление иконок

Используются Bootstrap Icons. Найти иконки: https://icons.getbootstrap.com/

```html
<i class="bi bi-check-circle"></i>
```

## Технические детали

### Используемые технологии

- **Bootstrap 5.3** — сетка, компоненты, утилиты
- **Bootstrap Icons** — иконки
- **AOS** — анимации появления при скролле
- **Web3Forms** — обработка форм
- **hCaptcha** — защита от спама

### Браузеры

Поддерживаются все современные браузеры:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### SEO

- `robots.txt` — разрешает индексацию главной, запрещает `/assets/vendor/` и `/forms/`
- `sitemap.xml` — карта сайта для поисковиков
- Мета-теги Open Graph для соцсетей
- Семантическая разметка

## Контакты

- **Сайт**: https://1safety.ru
- **Email**: info@1safety.ru
- **Telegram**: https://t.me/upsafety
