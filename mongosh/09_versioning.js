// 09_versioning.js
// Система версіонування документів зі збереженням історії змін та відкатом (Рівень 3)

const lib = db.getSiblingDB("library");

print("\n=== [09] Система версіонування документів (book_versions) ===");

lib.book_versions.drop();
lib.book_versions.createIndex({ book_id: 1, version: -1 }, { unique: true, name: "idx_versions_book_ver" });

function updateBookWithVersion(filter, updates, changedBy, reason) {
  const current = lib.books.findOne(filter);
  if (!current) {
    throw new Error("Книгу не знайдено для версіонування");
  }

  const currentVersion = current.version ? Int32(current.version) : Int32(1);
  const nextVersion = Int32(currentVersion + 1);

  // Зберігаємо знімок попередньої версії
  lib.book_versions.insertOne({
    book_id: current._id,
    title: current.title,
    version: currentVersion,
    changed_at: new Date(),
    changed_by: changedBy,
    reason: reason,
    changes: updates,
    snapshot: current
  });

  // Оновлюємо основний документ та інкрементуємо version
  const updateResult = lib.books.updateOne(
    { _id: current._id },
    {
      $set: {
        ...updates,
        version: nextVersion,
        updated_at: new Date()
      }
    }
  );
  return { book_id: current._id, old_version: currentVersion, new_version: nextVersion, modified: updateResult.modifiedCount };
}

function getBookHistory(bookTitle) {
  const book = lib.books.findOne({ title: bookTitle });
  if (!book) return [];
  return lib.book_versions
    .find({ book_id: book._id }, { _id: 0, version: 1, changed_at: 1, changed_by: 1, reason: 1, changes: 1 })
    .sort({ version: -1 })
    .toArray();
}

function rollbackBookToVersion(bookTitle, targetVersion, changedBy) {
  const book = lib.books.findOne({ title: bookTitle });
  if (!book) throw new Error("Книгу не знайдено");
  const verDoc = lib.book_versions.findOne({ book_id: book._id, version: Int32(targetVersion) });
  if (!verDoc) throw new Error(`Версію ${targetVersion} не знайдено`);

  const restored = { ...verDoc.snapshot };
  delete restored._id;
  delete restored.version;
  delete restored.updated_at;

  return updateBookWithVersion(
    { _id: book._id },
    restored,
    changedBy,
    `Відкат до версії v${targetVersion}`
  );
}

// Демонстрація на книзі "Кобзар"
const v1to2 = updateBookWithVersion(
  { title: "Кобзар" },
  { pages: Int32(252), description: "Збірка віршів Тараса Шевченка (розширене ювілейне видання)." },
  "librarian_olena",
  "Оновлено кількість сторінок для нового видання"
);
print("Оновлення 1:", JSON.stringify(v1to2));

const v2to3 = updateBookWithVersion(
  { title: "Кобзар" },
  { available: false },
  "librarian_olena",
  "Книгу видано читачу на виставку"
);
print("Оновлення 2:", JSON.stringify(v2to3));

print("\nІсторія змін книги 'Кобзар':");
getBookHistory("Кобзар").forEach((h) =>
  print(`  - v${h.version} | ${h.changed_by} | ${h.reason} | зміни: ${JSON.stringify(h.changes)}`)
);

const rollbackRes = rollbackBookToVersion("Кобзар", 1, "admin");
print("\nВідкат до v1:", JSON.stringify(rollbackRes));

const finalKobzar = lib.books.findOne({ title: "Кобзар" }, { title: 1, pages: 1, available: 1, version: 1, _id: 0 });
print("Поточний стан книги 'Кобзар' після відкату:");
printjson(finalKobzar);
print(`Усього записів в історії book_versions: ${lib.book_versions.countDocuments()}`);
