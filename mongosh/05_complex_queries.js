// 05_complex_queries.js
// Складні запити з $and, $or, $in, $regex, $all, $elemMatch, $size (Рівень 2)

const lib = db.getSiblingDB("library");

print("\n=== [05] Складні запити з логічними та масивними операторами ===");

print("\n1. $and: книги 1900+ року, доступні та понад 80 сторінок:");
lib.books.find(
  {
    $and: [
      { publication_year: { $gte: 1900 } },
      { available: true },
      { pages: { $gt: 80 } }
    ]
  },
  { title: 1, author: 1, publication_year: 1, pages: 1, _id: 0 }
).forEach((d) => print(`  - ${d.title} (${d.author}, ${d.publication_year}, ${d.pages} стор.)`));

print("\n2. $or: поезія або книги Тараса Шевченка / Лесі Українки:");
lib.books.find(
  {
    $or: [
      { genres: "поезія" },
      { author: { $in: ["Тарас Шевченко", "Леся Українка"] } }
    ]
  },
  { title: 1, author: 1, genres: 1, _id: 0 }
).forEach((d) => print(`  - ${d.title} — ${d.author} [${d.genres.join(", ")}]`));

print("\n3. $in: користувачі з Києва, Львова або Луцька:");
lib.users.find(
  { "address.city": { $in: ["Київ", "Львів", "Луцьк"] } },
  { full_name: 1, "address.city": 1, status: 1, _id: 0 }
).forEach((d) => print(`  - ${d.full_name} (${d.address.city}, ${d.status})`));

print("\n4. $regex: книги, у назві яких є слово 'пісня', 'хрест' або 'відьма' (без регістру):");
lib.books.find(
  { title: { $regex: /(пісня|хрест|відьма)/i } },
  { title: 1, author: 1, _id: 0 }
).forEach((d) => print(`  - ${d.title} (${d.author})`));

print("\n5. $all: книги, які одночасно належать до жанрів 'повість' і 'модернізм':");
lib.books.find(
  { genres: { $all: ["повість", "модернізм"] } },
  { title: 1, genres: 1, _id: 0 }
).forEach((d) => print(`  - ${d.title} [${d.genres.join(", ")}]`));

print("\n6. $elemMatch: книги, яким 'ivan_petrov' поставив оцінку 5:");
lib.books.find(
  { ratings: { $elemMatch: { user: "ivan_petrov", score: 5 } } },
  { title: 1, _id: 0 }
).forEach((d) => print(`  - ${d.title}`));

print("\n7. $size: книги рівно з двома жанрами:");
lib.books.find(
  { genres: { $size: 2 } },
  { title: 1, genres: 1, _id: 0 }
).forEach((d) => print(`  - ${d.title} [${d.genres.join(", ")}]`));
