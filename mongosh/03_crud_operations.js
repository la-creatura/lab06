// 03_crud_operations.js
// Демонстрація всіх базових CRUD операцій (Рівень 1)

const lib = db.getSiblingDB("library");

print("\n=== [03] Базові CRUD операції ===");

// --- CREATE: insertOne та insertMany ---
print("\n-- CREATE --");
const singleInsert = lib.books.insertOne({
  title: "Тимчасовий довідник бібліотекаря",
  author: "Тестовий Автор",
  publication_year: Int32(2024),
  pages: Int32(150),
  isbn: "978-966-03-9901-1",
  genres: ["довідник", "тест"],
  available: true,
  description: "Тимчасовий документ для демонстрації insertOne і deleteOne.",
  temp: true
});
print("insertOne _id:", singleInsert.insertedId);

const manyInsert = lib.books.insertMany([
  {
    title: "Тимчасова книга 1",
    author: "Тестовий Автор",
    publication_year: Int32(2022),
    pages: Int32(80),
    genres: ["тест"],
    available: false,
    temp: true
  },
  {
    title: "Тимчасова книга 2",
    author: "Тестовий Автор",
    publication_year: Int32(2023),
    pages: Int32(120),
    genres: ["тест"],
    available: false,
    temp: true
  }
]);
print("insertMany вставлено:", manyInsert.insertedIds);

// --- READ: рівність, порівняння, проєкція, сортування, обмеження ---
print("\n-- READ --");
print("Доступні книги (проєкція, сортування за роком спаданням, limit 5):");
lib.books.find(
  { available: true, temp: { $ne: true } },
  { title: 1, author: 1, publication_year: 1, pages: 1, _id: 0 }
).sort({ publication_year: -1 }).limit(5).forEach((d) => printjson(d));

print("\nКниги з кількістю сторінок від 100 до 300:");
lib.books.find(
  { pages: { $gte: 100, $lte: 300 }, temp: { $ne: true } },
  { title: 1, pages: 1, _id: 0 }
).forEach((d) => print(`  - ${d.title}: ${d.pages} стор.`));

// --- UPDATE: updateOne, updateMany, $push, $inc, $unset, replaceOne ---
print("\n-- UPDATE --");
const upd1 = lib.books.updateOne(
  { title: "Тимчасова книга 1" },
  { $set: { description: "Оновлений опис", temporary_note: "прибрати" } }
);
print("updateOne modifiedCount:", upd1.modifiedCount);

const updMany = lib.books.updateMany(
  { temp: true },
  { $inc: { borrowed_count: 1 } }
);
print("updateMany ($inc) modifiedCount:", updMany.modifiedCount);

const updUnset = lib.books.updateOne(
  { title: "Тимчасова книга 1" },
  { $unset: { temporary_note: "" } }
);
print("updateOne ($unset) modifiedCount:", updUnset.modifiedCount);

const updPush = lib.books.updateOne(
  { title: "Тимчасова книга 1" },
  {
    $push: {
      ratings: { user: "ivan_petrov", score: Int32(4), comment: "Тестовий відгук", date: new Date() }
    }
  }
);
print("updateOne ($push) modifiedCount:", updPush.modifiedCount);

const repl = lib.books.replaceOne(
  { title: "Тимчасова книга 2" },
  {
    title: "Тимчасова книга 2 (замінена)",
    author: "Тестовий Автор",
    publication_year: Int32(2025),
    pages: Int32(130),
    genres: ["тест", "оновлено"],
    available: false,
    temp: true
  }
);
print("replaceOne modifiedCount:", repl.modifiedCount);

// --- DELETE: deleteOne, deleteMany (прибираємо лише тимчасові документи) ---
print("\n-- DELETE --");
const delOne = lib.books.deleteOne({ title: "Тимчасовий довідник бібліотекаря" });
print("deleteOne deletedCount:", delOne.deletedCount);

const delMany = lib.books.deleteMany({ temp: true });
print("deleteMany deletedCount:", delMany.deletedCount);

print(`Після очищення тимчасових записів у books залишилось: ${lib.books.countDocuments()} документів.`);
