// 04_indexes_and_explain.js
// Створення базових, унікальних, складених індексів та аналіз плану виконання (Рівень 1 + Рівень 2)

const lib = db.getSiblingDB("library");

print("\n=== [04] Створення індексів та перевірка планів виконання ===");

// 1. Простий індекс для швидкого пошуку за назвою
const idxTitle = lib.books.createIndex({ title: 1 }, { name: "idx_books_title" });
print("Створено індекс:", idxTitle);

// 2. Унікальний індекс для ISBN (sparse, щоб дозволити відсутність поля при потребі)
const idxIsbn = lib.books.createIndex({ isbn: 1 }, { unique: true, sparse: true, name: "idx_books_isbn_unique" });
print("Створено індекс:", idxIsbn);

// 3. Складений індекс для пошуку за автором та роком видання
const idxAuthorYear = lib.books.createIndex(
  { author: 1, publication_year: -1 },
  { name: "idx_books_author_year" }
);
print("Створено індекс:", idxAuthorYear);

// 4. Складений індекс для фільтрації доступних книг з сортуванням за сторінками
const idxAvailPages = lib.books.createIndex(
  { available: 1, pages: -1 },
  { name: "idx_books_available_pages" }
);
print("Створено індекс:", idxAvailPages);

// 5. Multikey індекс на нормалізовані токени для українського пошуку (Рівень 3)
const idxTokens = lib.books.createIndex(
  { search_tokens: 1 },
  { name: "idx_books_search_tokens" }
);
print("Створено індекс:", idxTokens);

// 6. Геопросторовий індекс 2dsphere для філій бібліотеки
const idxGeo = lib.branches.createIndex(
  { location: "2dsphere" },
  { name: "idx_branches_location_2dsphere" }
);
print("Створено індекс:", idxGeo);

// 7. TTL індекс для автоматичного видалення прострочених сесій через 1 годину
const idxTTL = lib.user_sessions.createIndex(
  { created_at: 1 },
  { expireAfterSeconds: 3600, name: "idx_sessions_ttl_1h" }
);
print("Створено індекс:", idxTTL);

print("\nСписок індексів колекції books:");
printjson(lib.books.getIndexes().map((i) => ({ name: i.name, key: i.key, unique: !!i.unique })));

print("\nПлан виконання запиту books.find({ author: 'Іван Франко' }):");
const explainRes = lib.books.find({ author: "Іван Франко" }).explain("executionStats");
printjson({
  winningStage: explainRes.queryPlanner.winningPlan.stage,
  inputStage: explainRes.queryPlanner.winningPlan.inputStage
    ? explainRes.queryPlanner.winningPlan.inputStage.stage
    : null,
  indexName: explainRes.queryPlanner.winningPlan.inputStage
    ? explainRes.queryPlanner.winningPlan.inputStage.indexName
    : null,
  executionTimeMillis: explainRes.executionStats.executionTimeMillis,
  totalDocsExamined: explainRes.executionStats.totalDocsExamined,
  totalKeysExamined: explainRes.executionStats.totalKeysExamined,
  nReturned: explainRes.executionStats.nReturned
});
