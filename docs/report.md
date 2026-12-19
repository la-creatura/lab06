# Звіт з лабораторної роботи №6

## Загальна інформація
- **Тема:** Робота з СУБД MongoDB та реалізація операцій
- **ПІБ студента:** Сюйва Дмитро Русланович
- **Група:** ІПЗ-32
- **СУБД:** MongoDB Community Server 8.0 (Docker Compose + `mongo-express` UI)
- **База даних:** `library`
- **Рівень виконання:** Рівень 3 (виконано всі завдання рівнів 1, 2 і 3)

---

## 1. Середовище та структура бази даних (Рівень 1)

MongoDB 8.0 та веб-інтерфейс `mongo-express` розгорнуто через [`docker-compose.yml`](../docker-compose.yml):
- MongoDB / MongoDB Compass: `mongodb://localhost:27017`
- `mongo-express` (Web UI): `http://localhost:8081`

Створено базу даних `library` ([`mongosh/01_schema_and_validation.js`](../mongosh/01_schema_and_validation.js)) та заповнено тестовими даними ([`mongosh/02_seed_data.js`](../mongosh/02_seed_data.js)):

| Колекція | Кількість документів | Особливості структури |
|---|---|---|
| `authors` | 10 | Масиви `movements`, `awards`, вкладений об'єкт `birthplace` |
| `books` | 12 | `ObjectId` посилання `author_id`, масив `genres`, масив об'єктів `ratings`, об'єкт `publisher`, `search_tokens` |
| `users` | 10 | Масив `borrowed_books`, вкладені `address` і `preferences`, `status` enum |
| `branches` | 5 | GeoJSON `Point` координати (`[lon, lat]`) для `2dsphere` |
| `book_versions` | 3 (після демо) | Історія змін та повні знімки версій документів |
| `user_sessions` | 2 | TTL-індекс для автоочищення через 3600 с |

![books](books.png)

---

## 2. CRUD операції та складні запити (Рівень 1 і 2)

- **CRUD ([`mongosh/03_crud_operations.js`](../mongosh/03_crud_operations.js)):** виконано `insertOne`, `insertMany`, `find` (з фільтрами, проєкцією, сортуванням та `limit`), `updateOne` (`$set`, `$unset`, `$push`), `updateMany` (`$inc`), `replaceOne`, `deleteOne`, `deleteMany` (видалення тестувалося на тимчасових документах зі збереженням основного набору даних).
- **Складні запити ([`mongosh/05_complex_queries.js`](../mongosh/05_complex_queries.js)):** використано оператори `$and`, `$or`, `$in`, `$regex`, `$all`, `$elemMatch`, `$size`.

![2.1](2.1.png)
![2.2](2.2.png)
![2.3](2.3.png)
![2.4](2.4.png)
![2.5](2.5.png)
![2.6](2.6.png)

---

## 3. Індексування та порівняння продуктивності (Рівень 1 і 2)

У [`mongosh/04_indexes_and_explain.js`](../mongosh/04_indexes_and_explain.js) створено 7 індексів (плюс текстовий індекс у `07_text_search_uk.js`):
- `idx_books_title` — простий індекс `{ title: 1 }`
- `idx_books_isbn_unique` — унікальний (`sparse`) індекс `{ isbn: 1 }`
- `idx_books_author_year` — складений індекс `{ author: 1, publication_year: -1 }`
- `idx_books_available_pages` — складений індекс `{ available: 1, pages: -1 }`
- `idx_books_search_tokens` — multikey індекс для українського пошуку
- `idx_books_text_none` — текстовий індекс (`default_language: "none"`)
- `idx_branches_location_2dsphere` — геопросторовий індекс `2dsphere`
- `idx_sessions_ttl_1h` — TTL-індекс (`expireAfterSeconds: 3600`)

### Результати бенчмарку на 50 000 документах (`books_benchmark`)

Скрипт: [`scripts/run_benchmark.sh`](../scripts/run_benchmark.sh). Повні виводи: [`docs/benchmark_before.txt`](benchmark_before.txt) та [`docs/benchmark_after.txt`](benchmark_after.txt).

| Запит | До індексів (`COLLSCAN`) | Після індексів (`IXSCAN`) | Прискорення |
|---|---|---|---|
| **Q1:** `author='Іван Франко' AND publication_year >= 1950` | 29 ms (50 000 док.) | 4 ms (1 665 док., `idx_bench_author_year`) | **-86.2%** |
| **Q2:** `available=true AND pages >= 500 ORDER BY pages DESC LIMIT 20` | 43 ms (50 000 док., `SORT`) | 2 ms (20 док., `idx_bench_available_pages`) | **-95.3%** |
| **Q3:** `title='Книга №42424'` | 28 ms (50 000 док.) | 1 ms (1 док., `idx_bench_title`) | **-96.4%** |

![benchmark](benckmark.png)

---

## 4. Агрегаційний pipeline, `$lookup` та представлення (Рівень 2)

У [`mongosh/06_aggregations_lookup.js`](../mongosh/06_aggregations_lookup.js) реалізовано:
1. Підрахунок книг та середньої кількості сторінок за жанрами (`$unwind` → `$group` → `$project` → `$sort`).
2. Середня кількість сторінок і середній рейтинг за авторами.
3. Статистика публікацій за століттями.
4. Топ-5 користувачів за кількістю взятих книг (`$size`).
5. Об'єднання `books` та `authors` через `$lookup` за полем `author_id`.
6. Три представлення (views): `available_books`, `books_with_authors`, `genre_statistics`.

---

## 5. Текстовий пошук з підтримкою української мови (Рівень 2 і 3)

У [`mongosh/07_text_search_uk.js`](../mongosh/07_text_search_uk.js) продемонстровано:
- Вбудований `$text` індекс із `default_language: "none"` (української мови немає серед стандартних Snowball-стемерів MongoDB Community Edition).
- Обмеження точного збігу: запит `"Карпати"` через `$text` повернув **0** документів (у тексті вжито словоформу `"Карпатах"`).
- Практичне рішення для MongoDB CE: поле `search_tokens` з українським суфіксним стемінгом (`ukrainianStems`) та multikey індексом `idx_books_search_tokens`. Результат:
  - Запит `"Карпати"` → знайдено *"Тіні забутих предків"* (1 результат).
  - Запит `"кохати"` → знайдено 5 книг, де зустрічається `"кохання"`.
- Для продакшн-систем описано альтернативу: **MongoDB Atlas Search** з аналізатором `lucene.ukrainian`.

---

## 6. Додаткові можливості рівня 3

### JSON Schema валідація ([`01_schema_and_validation.js`](../mongosh/01_schema_and_validation.js), [`10_validation_tests.js`](../mongosh/10_validation_tests.js))
Увімкнено `validationLevel: "strict"` на `books`, `authors`, `users`, `branches`. Усі 6 негативних тестів успішно відхилено з кодом помилки `121 (DocumentValidationFailure)`:
- `publication_year = 3000` (> 2100)
- невалідний ISBN
- відсутнє обов'язкове поле `available`
- `status = "banned"` (не входить у enum)
- невалідний `email`
- неправильний тип GeoJSON (`LineString` замість `Point`)

### Геопросторові запити та TTL ([`08_geospatial_and_ttl.js`](../mongosh/08_geospatial_and_ttl.js))
Виконано запити `$near`, `$geoNear` (з розрахунком відстані в км від центру Луцька) та `$geoWithin` (`$centerSphere`):
- Луцьк (Волинська обласна бібліотека) — **0.49 км**
- Луцьк (Центральна міська бібліотека) — **1.97 км**
- Рівне — **66.88 км**
- Львів — **137.17 км**
- Київ — **369.06 км**

Також створено TTL-індекс `idx_sessions_ttl_1h` на `user_sessions.created_at`.

### Версіонування документів ([`09_versioning.js`](../mongosh/09_versioning.js))
Реалізовано функції `updateBookWithVersion`, `getBookHistory` та `rollbackBookToVersion` з окремою колекцією `book_versions`. Продемонстровано оновлення книги *"Кобзар"* (`v1 → v2 → v3`) та успішний відкат до `v1` (`v4` з відновленими значеннями `pages: 238`, `available: true`).

### Реплікація (`docker-compose.replica.yml`)
Підготовлено конфігурацію 3-вузлового Replica Set `rs0` (`mongo1`, `mongo2`, `mongo3`) та скрипт ініціалізації [`scripts/init_replica.sh`](../scripts/init_replica.sh).

### Резервне копіювання ([`scripts/backup_and_restore.sh`](../scripts/backup_and_restore.sh))
Скрипт виконує `mongodump --gzip` (повна БД + окремо `books`), `mongoexport` у JSON, автоматично тестує відновлення через `mongorestore` у тимчасову БД `library_restore_test` та видаляє бекапи старіші за 7 днів. Результат перевірки:
- `authors: 10/10 [OK]`
- `books: 12/12 [OK]`
- `users: 10/10 [OK]`
- `branches: 5/5 [OK]`
- `book_versions: 3/3 [OK]`
- Усього відновлено: **42 документи, 0 помилок**.

![restore](restore.png)

### Порівняльний аналіз (PostgreSQL vs MongoDB)
Детальне порівняння моделей, SQL vs MongoDB запитів і рекомендації щодо вибору СУБД винесено в окремий документ: [`docs/comparative_analysis.md`](comparative_analysis.md).

---

## 7. Відповіді на контрольні запитання

1. **Відмінності реляційних та документо-орієнтованих БД.** Реляційні СУБД (PostgreSQL) зберігають нормалізовані таблиці з жорсткою схемою, зовнішніми ключами та SQL/`JOIN`. Документні СУБД (MongoDB) зберігають гнучкі BSON-документи, підтримують денормалізацію, вкладені структури та горизонтальне масштабування. Реляційні обирають для складних транзакцій та фінансів, документні — для гнучких каталогів, контенту, високого навантаження на читання.
2. **Що таке BSON і чим відрізняється від JSON?** BSON (Binary JSON) — двійковий формат серіалізації документів у MongoDB. На відміну від текстового JSON, підтримує додаткові типи (`ObjectId`, `Date`, `Int32`, `Int64`, `Decimal128`, `BinData`, `RegExp`), зберігає довжини полів для швидкого пропуску/сканування та забезпечує ефективніше парсення.
3. **Концепція денормалізації в NoSQL.** Це свідоме дублювання або вбудовування пов'язаних даних усередину одного документа для зменшення кількості `JOIN`/запитів. Перевага — швидке читання одним запитом; недолік — більший обсяг даних і складність синхронного оновлення продубльованих полів.
4. **Агрегаційний pipeline.** Послідовність етапів (`stages`), де вихід кожного етапу є входом для наступного: `$match` (фільтрація), `$unwind` (розгортання масивів), `$group` (групування та агрегації `$sum`/`$avg`), `$project` (формування структури), `$lookup` (об'єднання колекцій), `$sort`, `$limit`/`$skip`.
5. **Індекси в MongoDB.** B-tree та спеціальні структури, що дозволяють уникати повного сканування колекції (`COLLSCAN`) і виконувати `IXSCAN`. Основні типи: single-field, compound, unique, multikey (для масивів), text, geospatial (`2dsphere`/`2d`), TTL, sparse/partial, hashed.
6. **`updateOne`, `updateMany` та `replaceOne`.** `updateOne` оновлює перший знайдений документ за допомогою операторів (`$set`, `$inc`, `$push`); `updateMany` — усі документи, що відповідають фільтру; `replaceOne` повністю замінює документ новим (зберігаючи лише `_id`, поля, яких немає в новому документі, зникають).
7. **Валідація схеми через JSON Schema.** Правила `$jsonSchema` задаються при `createCollection` або через `collMod` (`validationLevel: "strict"` / `"moderate"`, `validationAction: "error"` / `"warn"`). Дозволяє контролювати обов'язкові поля, `bsonType`, діапазони (`minimum`/`maximum`), `enum`, regex-шаблони (`pattern`) та вкладені структури.
8. **Зв'язки між документами.** Два підходи: *вбудовування (embedding)* — добре для зв'язків 1:1 або 1:few, що завжди читаються разом (наприклад, `ratings`, `publisher`); *посилання (referencing)* — зберігання `ObjectId` з подальшим `$lookup`, краще для 1:many / many:many та сутностей, що ростуть необмежено або оновлюються незалежно (`author_id`).
9. **Текстовий індекс.** Індекс типу `"text"` розбиває строкові поля на токени, ігнорує стоп-слова та (для підтримуваних мов) виконує стемінг. Пошук виконується оператором `$text: { $search: "..." }` із можливістю сортування за релевантністю `$meta: "textScore"`. У колекції може бути лише один текстовий індекс.
10. **Масштабування: реплікація та шардинг.** *Реплікація (Replica Set)* забезпечує відмовостійкість і масштабування читання через копіювання даних між `PRIMARY` та `SECONDARY` вузлами (з автоматичним вибором нового лідера). *Шардинг (Sharding)* — горизонтальне масштабування запису та обсягу даних шляхом розподілу колекції по кількох серверах (shard'ах) за `shard key`.
