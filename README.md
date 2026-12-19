# Бібліотечна система `library` — Лабораторна робота №6 (MongoDB)

Повна реалізація лабораторної роботи №6 на **MongoDB 8.0** у **Docker Compose** (Рівні 1, 2 і 3).

## Можливості

### Рівень 1 (Базова робота з MongoDB)
- MongoDB 8.0 у Docker + веб-інтерфейс `mongo-express` + підтримка підключення **MongoDB Compass** (`mongodb://localhost:27017`)
- База даних `library` з колекціями `books` (12 документів), `authors` (10), `users` (10), `branches` (5), `book_versions`, `user_sessions`
- Повний набір CRUD-операцій (`insertOne`, `insertMany`, `find`, `updateOne`, `updateMany`, `replaceOne`, `deleteOne`, `deleteMany`)
- Простий, унікальний та складений індекси + порівняння швидкодії на 50 000 документах (`docs/benchmark_before.txt`, `docs/benchmark_after.txt`)

### Рівень 2 (Складні запити та агрегації)
- Логічні та масивні оператори: `$and`, `$or`, `$in`, `$regex`, `$all`, `$elemMatch`, `$size`
- Агрегаційний pipeline (підрахунок за жанрами, середні показники за авторами, статистика по століттях, топ користувачів)
- Складені індекси (`{ author: 1, publication_year: -1 }`, `{ available: 1, pages: -1 }`)
- Текстовий індекс (`default_language: "none"`) з ранжуванням `$meta: "textScore"`
- `$lookup` для об'єднання `books` та `authors`
- Представлення (views): `available_books`, `books_with_authors`, `genre_statistics`

### Рівень 3 (Розширені можливості)
- Сувора валідація схеми через **JSON Schema** (`validationLevel: "strict"`) та автотести відхилення некоректних даних
- Геопросторовий індекс **`2dsphere`** (`$near`, `$geoNear`, `$geoWithin`) + **TTL-індекс** на `user_sessions`
- Система версіонування документів (`book_versions`) з історією змін та відкатом (`rollbackBookToVersion`)
- Український повнотекстовий пошук через нормалізовані токени (`search_tokens` + multikey індекс) та опис Atlas Search (`lucene.ukrainian`)
- Конфігурація 3-вузлової реплікації (`docker-compose.replica.yml` + `scripts/init_replica.sh`)
- Автоматизоване резервне копіювання (`mongodump --gzip`, `mongoexport`, перевірка відновлення через `mongorestore`, ротація)
- Детальний порівняльний аналіз PostgreSQL vs MongoDB (`docs/comparative_analysis.md`)

## Швидкий запуск

```bash
# 1. Запустити MongoDB 8.0 та mongo-express
docker compose up -d --wait

# 2. Виконати всі mongosh-скрипти (01..10)
./scripts/run_all.sh

# 3. Запустити бенчмарк індексів (50 000 документів)
./scripts/run_benchmark.sh

# 4. Виконати резервне копіювання та тест відновлення
./scripts/backup_and_restore.sh
```

- **MongoDB / MongoDB Compass:** `mongodb://localhost:27017`
- **mongo-express (Web UI):** http://localhost:8081

## Опціональний Replica Set (3 вузли)

```bash
docker compose -f docker-compose.replica.yml up -d --wait
./scripts/init_replica.sh
# Зупинити після перевірки:
docker compose -f docker-compose.replica.yml down
```

## Структура проєкту

```text
lab06/
├── docker-compose.yml              # MongoDB 8.0 + mongo-express
├── docker-compose.replica.yml      # Опціональний 3-вузловий Replica Set (rs0)
├── .env.example
├── README.md
├── mongosh/
│   ├── 01_schema_and_validation.js
│   ├── 02_seed_data.js
│   ├── 03_crud_operations.js
│   ├── 04_indexes_and_explain.js
│   ├── 05_complex_queries.js
│   ├── 06_aggregations_lookup.js
│   ├── 07_text_search_uk.js
│   ├── 08_geospatial_and_ttl.js
│   ├── 09_versioning.js
│   └── 10_validation_tests.js
├── scripts/
│   ├── run_all.sh
│   ├── run_benchmark.sh
│   ├── backup_and_restore.sh
│   └── init_replica.sh
├── backups/
└── docs/
    ├── benchmark_before.txt
    ├── benchmark_after.txt
    ├── comparative_analysis.md
    └── report.md
```
