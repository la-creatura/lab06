// 07_text_search_uk.js
// Текстовий пошук (Рівень 2) та підтримка української морфології (Рівень 3)

const lib = db.getSiblingDB("library");

print("\n=== [07] Текстовий пошук та підтримка української мови ===");

// Видаляємо існуючий text індекс, якщо є (у колекції може бути лише один text індекс)
const existingText = lib.books.getIndexes().find((i) => i.key && i.key._fts === "text");
if (existingText) {
  lib.books.dropIndex(existingText.name);
}

// Створюємо текстовий індекс із default_language: "none" (оскільки української немає у стандартному Snowball)
lib.books.createIndex(
  { title: "text", description: "text", author: "text" },
  {
    default_language: "none",
    weights: { title: 10, author: 5, description: 2 },
    name: "idx_books_text_none"
  }
);
print("Створено text-індекс idx_books_text_none (default_language: 'none').");

print("\n1. Вбудований $text пошук за точними словоформами ('повість кохання'):");
lib.books.find(
  { $text: { $search: "повість кохання" } },
  { title: 1, author: 1, score: { $meta: "textScore" }, _id: 0 }
).sort({ score: { $meta: "textScore" } }).forEach((d) =>
  print(`  - ${d.title} (${d.author}) | textScore=${d.score.toFixed(2)}`)
);

print("\n2. Обмеження default_language='none' — пошук 'Карпати' (у тексті 'Карпатах'):");
const exactMatches = lib.books.find({ $text: { $search: "Карпати" } }, { title: 1, _id: 0 }).toArray();
print(`  Знайдено через $text: ${exactMatches.length} документ(ів).`);

// 3. Практичне рішення для української мови на MongoDB Community Edition:
// пошук за нормалізованими основами (search_tokens + multikey index idx_books_search_tokens)
function ukrainianStems(word) {
  const lower = word.toLowerCase().replace(/[^а-яіїєґa-z0-9'-]/g, "");
  if (lower.length < 2) return [];
  const stems = new Set([lower]);
  if (lower.length <= 3) return Array.from(stems);
  const suffixes = [
    "увати", "ювати", "ання", "ення", "іння", "яння", "ння", "ття",
    "ими", "ого", "ому", "ами", "ями", "ові", "еві",
    "ати", "ити", "яти", "ах", "ях", "ів", "їх", "ою", "ею", "ій", "ий", "их",
    "а", "я", "о", "е", "є", "и", "і", "ї", "у", "ю"
  ];
  for (const s of suffixes) {
    if (lower.length - s.length >= 3 && lower.endsWith(s)) {
      stems.add(lower.slice(0, -s.length));
    }
  }
  return Array.from(stems);
}

function searchUkrainian(query) {
  const stems = new Set();
  query.split(/\s+/).forEach((w) => {
    ukrainianStems(w).forEach((s) => stems.add(s));
  });
  return lib.books.find(
    { search_tokens: { $in: Array.from(stems) } },
    { title: 1, author: 1, description: 1, _id: 0 }
  ).toArray();
}

print("\n3. Пошук через український стемінг (search_tokens) за запитом 'Карпати':");
const ukMatches1 = searchUkrainian("Карпати");
ukMatches1.forEach((d) => print(`  - ${d.title} (${d.author})`));

print("\n4. Пошук через український стемінг за запитом 'кохати':");
const ukMatches2 = searchUkrainian("кохати");
ukMatches2.forEach((d) => print(`  - ${d.title} (${d.author})`));

print("\nПримітка: для продакшн-систем у MongoDB Atlas також доступний Atlas Search з аналізатором 'lucene.ukrainian'.");
