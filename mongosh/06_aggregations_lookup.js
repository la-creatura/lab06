// 06_aggregations_lookup.js
// Агрегаційні pipeline, $lookup (JOIN) та представлення (views) (Рівень 2)

const lib = db.getSiblingDB("library");

print("\n=== [06] Агрегаційні pipeline, $lookup та представлення (views) ===");

print("\n1. Кількість книг за жанрами ($unwind + $group + $sort):");
lib.books.aggregate([
  { $unwind: "$genres" },
  {
    $group: {
      _id: "$genres",
      count: { $sum: 1 },
      avg_pages: { $avg: "$pages" }
    }
  },
  {
    $project: {
      _id: 0,
      genre: "$_id",
      count: 1,
      avg_pages: { $round: ["$avg_pages", 1] }
    }
  },
  { $sort: { count: -1, genre: 1 } }
]).forEach((d) => print(`  - ${d.genre}: ${d.count} кн., сер. ${d.avg_pages} стор.`));

print("\n2. Середня кількість сторінок та рейтинг за автором:");
lib.books.aggregate([
  { $unwind: { path: "$ratings", preserveNullAndEmptyArrays: true } },
  {
    $group: {
      _id: "$author",
      total_books: { $addToSet: "$title" },
      avg_pages: { $avg: "$pages" },
      avg_rating: { $avg: "$ratings.score" },
      total_borrowed: { $sum: "$borrowed_count" }
    }
  },
  {
    $project: {
      _id: 0,
      author: "$_id",
      books_count: { $size: "$total_books" },
      avg_pages: { $round: ["$avg_pages", 1] },
      avg_rating: { $round: ["$avg_rating", 2] }
    }
  },
  { $sort: { avg_rating: -1, books_count: -1 } }
]).forEach((d) => print(`  - ${d.author}: ${d.books_count} кн., сер. ${d.avg_pages} стор., рейтинг ${d.avg_rating}`));

print("\n3. Статистика книг по століттях:");
lib.books.aggregate([
  {
    $project: {
      title: 1,
      author: 1,
      century: { $ceil: { $divide: ["$publication_year", 100] } }
    }
  },
  {
    $group: {
      _id: "$century",
      books_count: { $sum: 1 },
      unique_authors: { $addToSet: "$author" }
    }
  },
  {
    $project: {
      _id: 0,
      century: { $toInt: "$_id" },
      books_count: 1,
      authors_count: { $size: "$unique_authors" }
    }
  },
  { $sort: { century: 1 } }
]).forEach((d) => print(`  - ${d.century} ст.: ${d.books_count} кн., ${d.authors_count} авт.`));

print("\n4. Топ-5 користувачів за кількістю взятих книг:");
lib.users.aggregate([
  {
    $project: {
      _id: 0,
      username: 1,
      full_name: 1,
      borrowed_count: { $size: "$borrowed_books" }
    }
  },
  { $sort: { borrowed_count: -1, username: 1 } },
  { $limit: 5 }
]).forEach((d) => print(`  - ${d.full_name} (@${d.username}): ${d.borrowed_count} кн.`));

print("\n5. $lookup: об'єднання books з authors (аналог SQL INNER JOIN):");
lib.books.aggregate([
  {
    $lookup: {
      from: "authors",
      localField: "author_id",
      foreignField: "_id",
      as: "author_details"
    }
  },
  { $unwind: "$author_details" },
  {
    $project: {
      _id: 0,
      title: 1,
      publication_year: 1,
      author_name: "$author_details.name",
      birth_year: "$author_details.birth_year",
      birthplace: "$author_details.birthplace.city"
    }
  },
  { $sort: { publication_year: 1 } },
  { $limit: 5 }
]).forEach((d) => printjson(d));

// 6. Створення представлень (views)
["available_books", "books_with_authors", "genre_statistics"].forEach((v) => {
  if (lib.getCollectionNames().includes(v)) lib.getCollection(v).drop();
});

lib.createView("available_books", "books", [
  { $match: { available: true } },
  { $project: { title: 1, author: 1, publication_year: 1, pages: 1, genres: 1, _id: 0 } },
  { $sort: { publication_year: -1 } }
]);

lib.createView("books_with_authors", "books", [
  {
    $lookup: {
      from: "authors",
      localField: "author_id",
      foreignField: "_id",
      as: "author_info"
    }
  },
  { $unwind: "$author_info" },
  {
    $project: {
      _id: 0,
      title: 1,
      publication_year: 1,
      pages: 1,
      available: 1,
      author: "$author_info.name",
      birth_year: "$author_info.birth_year",
      birth_city: "$author_info.birthplace.city"
    }
  }
]);

lib.createView("genre_statistics", "books", [
  { $unwind: "$genres" },
  {
    $group: {
      _id: "$genres",
      total_books: { $sum: 1 },
      avg_pages: { $avg: "$pages" },
      total_borrowed: { $sum: "$borrowed_count" }
    }
  },
  {
    $project: {
      _id: 0,
      genre: "$_id",
      total_books: 1,
      avg_pages: { $round: ["$avg_pages", 1] },
      total_borrowed: 1
    }
  },
  { $sort: { total_borrowed: -1 } }
]);

print("\nСтворено представлення: available_books, books_with_authors, genre_statistics");
print("Приклад запиту до view available_books (книги XIX ст.):");
lib.available_books.find({ publication_year: { $lt: 1900 } }).forEach((d) =>
  print(`  - ${d.title} (${d.author}, ${d.publication_year})`)
);
