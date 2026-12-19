#!/usr/bin/env bash
set -euo pipefail

CONTAINER="${MONGO_CONTAINER:-library_lab06_mongo}"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BEFORE_FILE="$ROOT_DIR/docs/benchmark_before.txt"
AFTER_FILE="$ROOT_DIR/docs/benchmark_after.txt"

echo "=== [Benchmark] Генерація 50 000 документів у library.books_benchmark ==="
docker exec -i "$CONTAINER" mongosh --quiet library <<'EOF'
db.books_benchmark.drop();

const authors = [
  "Тарас Шевченко", "Леся Українка", "Іван Франко", "Михайло Коцюбинський",
  "Панас Мирний", "Василь Стефаник", "Іван Багряний", "Ольга Кобилянська",
  "Валер'ян Підмогильний", "Григорій Квітка-Основ'яненко"
];
const genresPool = ["роман", "поезія", "драма", "повість", "новела", "реалізм", "модернізм", "історична проза"];

const totalDocs = 50000;
const batchSize = 5000;

for (let i = 0; i < totalDocs; i += batchSize) {
  const batch = [];
  for (let j = 0; j < batchSize; j++) {
    const id = i + j + 1;
    const author = authors[id % authors.length];
    const g1 = genresPool[id % genresPool.length];
    const g2 = genresPool[(id + 3) % genresPool.length];
    batch.push({
      title: `Книга №${id}`,
      author,
      publication_year: Int32(1800 + (id % 225)),
      pages: Int32(40 + (id % 650)),
      isbn: `978-966-${String(id % 999).padStart(3, "0")}-${String(Math.floor(id / 1000) % 999).padStart(3, "0")}-${id % 10}`,
      genres: [g1, g2],
      available: (id % 3) !== 0,
      borrowed_count: Int32(id % 120)
    });
  }
  db.books_benchmark.insertMany(batch);
}
print("Згенеровано документів:", db.books_benchmark.countDocuments());
EOF

run_explains() {
  local label="$1"
  docker exec -i "$CONTAINER" mongosh --quiet library <<EOF
function summarize(title, cursor) {
  const e = cursor.explain("executionStats");
  const plan = e.queryPlanner.winningPlan;
  const stage = plan.stage;
  const sub = plan.inputStage ? plan.inputStage.stage : "-";
  const idx = (plan.inputStage && plan.inputStage.indexName) ? plan.inputStage.indexName :
              (plan.inputStage && plan.inputStage.inputStage && plan.inputStage.inputStage.indexName) ? plan.inputStage.inputStage.indexName : "-";
  print("[" + title + "]");
  print("  winningStage: " + stage + " (inputStage: " + sub + ", index: " + idx + ")");
  print("  executionTimeMillis: " + e.executionStats.executionTimeMillis + " ms");
  print("  totalDocsExamined: " + e.executionStats.totalDocsExamined);
  print("  totalKeysExamined: " + e.executionStats.totalKeysExamined);
  print("  nReturned: " + e.executionStats.nReturned);
  print("");
}

print("=== BENCHMARK: ${label} ===");
print("Колекція: library.books_benchmark (" + db.books_benchmark.countDocuments() + " документів)\n");

summarize(
  "Q1: author='Іван Франко' AND publication_year >= 1950",
  db.books_benchmark.find({ author: "Іван Франко", publication_year: { \$gte: 1950 } })
);

summarize(
  "Q2: available=true AND pages >= 500 ORDER BY pages DESC LIMIT 20",
  db.books_benchmark.find({ available: true, pages: { \$gte: 500 } }).sort({ pages: -1 }).limit(20)
);

summarize(
  "Q3: title='Книга №42424'",
  db.books_benchmark.find({ title: "Книга №42424" })
);
EOF
}

echo "=== Виконання запитів ДО створення індексів ==="
run_explains "ДО ІНДЕКСІВ (COLLSCAN)" | tee "$BEFORE_FILE"

echo "=== Створення індексів на library.books_benchmark ==="
docker exec -i "$CONTAINER" mongosh --quiet library <<'EOF'
db.books_benchmark.createIndex({ title: 1 }, { name: "idx_bench_title" });
db.books_benchmark.createIndex({ author: 1, publication_year: -1 }, { name: "idx_bench_author_year" });
db.books_benchmark.createIndex({ available: 1, pages: -1 }, { name: "idx_bench_available_pages" });
print("Створено індекси:", db.books_benchmark.getIndexes().map((i) => i.name).join(", "));
EOF

echo "=== Виконання запитів ПІСЛЯ створення індексів ==="
run_explains "ПІСЛЯ ІНДЕКСІВ (IXSCAN)" | tee "$AFTER_FILE"

echo "=== Очищення тимчасової колекції benchmark (щоб основна БД залишалася компактною) ==="
docker exec "$CONTAINER" mongosh --quiet library --eval "db.books_benchmark.drop();" > /dev/null

echo "Результати збережено у:"
echo "  - $BEFORE_FILE"
echo "  - $AFTER_FILE"
