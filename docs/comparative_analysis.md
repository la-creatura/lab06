# Порівняльний аналіз: реляційний (PostgreSQL) та документний (MongoDB) підходи

## Предметна область: Бібліотечна інформаційна система (`library`)

У рамках лабораторної роботи №6 реалізовано бібліотечну базу даних у **MongoDB 8.0**. Нижче наведено детальне порівняння документної моделі з класичною реляційною моделлю (**PostgreSQL 17**) для тієї ж самої предметної області.

---

## 1. Моделювання структури даних

### Реляційний підхід (PostgreSQL, 3НФ)

Дані нормалізуються та розподіляються по 6–7 таблицях, щоб уникнути дублювання:

```sql
CREATE TABLE authors (
    author_id   SERIAL PRIMARY KEY,
    name        VARCHAR(120) NOT NULL,
    birth_year  INT CHECK (birth_year BETWEEN 1000 AND 2100),
    death_year  INT,
    nationality VARCHAR(60) NOT NULL,
    city        VARCHAR(100),
    region      VARCHAR(100)
);

CREATE TABLE books (
    book_id          SERIAL PRIMARY KEY,
    title            VARCHAR(200) NOT NULL,
    author_id        INT NOT NULL REFERENCES authors(author_id),
    publication_year INT NOT NULL,
    pages            INT CHECK (pages > 0),
    isbn             VARCHAR(20) UNIQUE,
    available        BOOLEAN DEFAULT TRUE,
    description      TEXT
);

CREATE TABLE genres (
    genre_id   SERIAL PRIMARY KEY,
    genre_name VARCHAR(50) UNIQUE NOT NULL
);

CREATE TABLE book_genres (
    book_id  INT REFERENCES books(book_id) ON DELETE CASCADE,
    genre_id INT REFERENCES genres(genre_id) ON DELETE CASCADE,
    PRIMARY KEY (book_id, genre_id)
);

CREATE TABLE ratings (
    rating_id SERIAL PRIMARY KEY,
    book_id   INT REFERENCES books(book_id) ON DELETE CASCADE,
    username  VARCHAR(50) NOT NULL,
    score     INT CHECK (score BETWEEN 1 AND 5),
    comment   TEXT,
    rated_at  TIMESTAMPTZ DEFAULT NOW()
);
```

### Документний підхід (MongoDB, гібридна модель)

У реалізації `library` використано **гібридний підхід**:
- **Вкладені документи/масиви** для даних, які завжди читаються разом з книгою (`genres`, `publisher`, `ratings`, `search_tokens`).
- **Посилання (`author_id`)** на колекцію `authors` для сутностей, які мають власну велику структуру і часто змінюються незалежно (демонструється через `$lookup`).

```javascript
{
  _id: ObjectId("..."),
  title: "Тіні забутих предків",
  author: "Михайло Коцюбинський",
  author_id: ObjectId("..."),
  publication_year: 1911,
  pages: 96,
  isbn: "978-966-03-5214-3",
  genres: ["повість", "романтизм", "модернізм"],
  available: true,
  publisher: { name: "А-БА-БА-ГА-ЛА-МА-ГА", city: "Київ", edition: 4 },
  ratings: [
    { user: "ivan_petrov", score: 4, comment: "Дуже образна мова", date: ISODate("2025-02-11") }
  ]
}
```

---

## 2. Порівняння запитів

### Отримання книги з жанрами, рейтингом і видавництвом

**PostgreSQL (4 таблиці, JOIN + GROUP BY):**

```sql
SELECT b.title,
       a.name AS author,
       ARRAY_AGG(DISTINCT g.genre_name) AS genres,
       ROUND(AVG(r.score), 2) AS avg_rating
FROM books b
JOIN authors a ON b.author_id = a.author_id
LEFT JOIN book_genres bg ON b.book_id = bg.book_id
LEFT JOIN genres g ON bg.genre_id = g.genre_id
LEFT JOIN ratings r ON b.book_id = r.book_id
WHERE b.available = TRUE
GROUP BY b.book_id, a.name;
```

**MongoDB (одне читання без JOIN):**

```javascript
db.books.find(
  { available: true },
  { title: 1, author: 1, genres: 1, ratings: 1, publisher: 1, _id: 0 }
);
```

Коли ж потрібні повні біографічні дані автора, у MongoDB використовується `$lookup` (`books_with_authors` view).

---

## 3. Порівняльна таблиця

| Критерій | PostgreSQL (Реляційна) | MongoDB (Документна) |
|---|---|---|
| **Модель даних** | Таблиці, рядки, стовпці (3НФ) | Колекції, BSON-документи |
| **Схема даних** | Жорстка, зміна через `ALTER TABLE` / міграції | Гнучка; за потреби — `$jsonSchema` валідація |
| **Зв'язки** | Зовнішні ключі (`FOREIGN KEY`), `JOIN` | Вкладені документи або `ObjectId` + `$lookup` |
| **Транзакції** | Повноцінні ACID за замовчуванням | ACID на рівні документа завжди; багатодокументні транзакції складніші й дорожчі |
| **Продуктивність читання** | Залежить від кількості `JOIN` | Висока для денормалізованих документів (один disk seek) |
| **Продуктивність запису** | Висока при нормалізації (одне місце оновлення) | Висока для локальних змін; дублювання ускладнює масові оновлення |
| **Масштабування** | Переважно вертикальне (read-replicas) | Вбудований горизонтальний `sharding` та `replica set` |
| **Повнотекстовий пошук** | Вбудовані `tsvector`/`tsquery` + словники | Вбудований `text` індекс (`none` для укр.); Atlas Search (`lucene.ukrainian`) |
| **Геодані** | Потужне розширення PostGIS | Вбудовані індекси `2dsphere`, `$near`, `$geoWithin` |
| **Аналітика та звіти** | Декларативний SQL, віконні функції, CTE | Aggregation pipeline (`$match`, `$group`, `$unwind`, `$lookup`) |

---

## 4. Коли який підхід доцільний

- **Обирайте PostgreSQL**, якщо предметна область має складні фінансові або інвентарні транзакції (банки, ERP, облік автосервісу як у `lab04`/`lab05`), потрібна сувора цілісність даних через зовнішні ключі та складні аналітичні SQL-запити.
- **Обирайте MongoDB**, якщо структура документів часто еволюціонує (каталоги товарів/книг з різними атрибутами, профілі користувачів, журнали подій, CMS), переважають запити читання цілих агрегованих об'єктів, або потрібне просте горизонтальне масштабування (sharding) на великі обсяги даних.
- **Гібридний (polyglot persistence) підхід**: на практиці часто поєднують PostgreSQL (для платежів, видач, абонементів) і MongoDB (для каталогу метаданих, відгуків, історії версій та сесій).
