// 10_validation_tests.js
// Перевірка строгої JSON Schema валідації (Рівень 3)

const lib = db.getSiblingDB("library");

print("\n=== [10] Тестування JSON Schema валідації ===");

function expectRejected(label, fn) {
  try {
    fn();
    print(`[ПОМИЛКА] ${label}: документ НЕ був відхилений!`);
  } catch (e) {
    print(`[OK] ${label}: відхилено (${e.codeName || e.code || "validation error"}).`);
  }
}

function expectAccepted(label, fn) {
  try {
    fn();
    print(`[OK] ${label}: коректний документ прийнято.`);
  } catch (e) {
    print(`[ПОМИЛКА] ${label}: ${e.message}`);
  }
}

// 1. Некоректний рік видання (3000 > 2100)
expectRejected("Книга з publication_year=3000", () => {
  lib.books.insertOne({
    title: "Тестова книга",
    author: "Тестовий автор",
    publication_year: Int32(3000),
    available: true
  });
});

// 2. Некоректний формат ISBN
expectRejected("Книга з невалідним ISBN", () => {
  lib.books.insertOne({
    title: "Тестова книга",
    author: "Тестовий автор",
    publication_year: Int32(2020),
    isbn: "INVALID-ISBN",
    available: true
  });
});

// 3. Відсутнє обов'язкове поле available
expectRejected("Книга без поля available", () => {
  lib.books.insertOne({
    title: "Тестова книга",
    author: "Тестовий автор",
    publication_year: Int32(2020)
  });
});

// 4. Невалідний статус користувача
expectRejected("Користувач зі status='banned'", () => {
  lib.users.insertOne({
    username: "bad_user",
    email: "bad@example.com",
    registration_date: new Date(),
    status: "banned"
  });
});

// 5. Невалідний email користувача
expectRejected("Користувач з невалідним email", () => {
  lib.users.insertOne({
    username: "bad_email_user",
    email: "not-an-email",
    registration_date: new Date(),
    status: "active"
  });
});

// 6. Некоректний тип GeoJSON у branches
expectRejected("Філія з неправильним location.type", () => {
  lib.branches.insertOne({
    name: "Тестова філія",
    city: "Київ",
    location: { type: "LineString", coordinates: [30.5, 50.4] }
  });
});

// 7. Коректний документ (вставляємо і одразу прибираємо)
expectAccepted("Валідна книга з усіма обов'язковими полями", () => {
  const res = lib.books.insertOne({
    title: "Валідна тестова книга",
    author: "Тестовий автор",
    publication_year: Int32(2024),
    pages: Int32(200),
    isbn: "978-966-03-9999-8",
    genres: ["тест"],
    available: true
  });
  lib.books.deleteOne({ _id: res.insertedId });
});
