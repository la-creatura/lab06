#!/usr/bin/env bash
set -euo pipefail

CONTAINER="${MONGO_CONTAINER:-library_lab06_mongo}"
DB_NAME="${MONGO_DB:-library}"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
BACKUP_DIR="/backups/${DB_NAME}_${TIMESTAMP}"
RETENTION_DAYS="${RETENTION_DAYS:-7}"

echo "=== [Backup] Автоматизоване резервне копіювання БД '${DB_NAME}' ==="

# 1. Повний бінарний дамп БД через mongodump (стиснення gzip)
docker exec "$CONTAINER" mongodump \
  --db "$DB_NAME" \
  --gzip \
  --out "$BACKUP_DIR/full_dump"

# 2. Окремий дамп колекції books
docker exec "$CONTAINER" mongodump \
  --db "$DB_NAME" \
  --collection books \
  --gzip \
  --out "$BACKUP_DIR/books_only"

# 3. Експорт колекції books у читабельний JSON
docker exec "$CONTAINER" mongoexport \
  --db "$DB_NAME" \
  --collection books \
  --jsonArray \
  --pretty \
  --out "$BACKUP_DIR/books.json"

# 4. Перевірка відновлення в тестову БД library_restore_test
TEST_DB="${DB_NAME}_restore_test"
echo ""
echo "=== [Restore Test] Відновлення у тимчасову БД '${TEST_DB}' ==="
docker exec "$CONTAINER" mongosh --quiet "$TEST_DB" --eval "db.dropDatabase();" > /dev/null

docker exec "$CONTAINER" mongorestore \
  --gzip \
  --nsFrom="${DB_NAME}.*" \
  --nsTo="${TEST_DB}.*" \
  "$BACKUP_DIR/full_dump"

docker exec -i "$CONTAINER" mongosh --quiet <<EOF
const src = db.getSiblingDB("${DB_NAME}");
const dst = db.getSiblingDB("${TEST_DB}");
for (const col of ["authors", "books", "users", "branches", "book_versions"]) {
  const s = src.getCollection(col).countDocuments();
  const d = dst.getCollection(col).countDocuments();
  print("  " + col + ": оригінал=" + s + ", відновлено=" + d + (s === d ? " [OK]" : " [MISMATCH]"));
}
dst.dropDatabase();
EOF

# 5. Ротація старих резервних копій
echo ""
echo "=== [Retention] Видалення бекапів старіших за ${RETENTION_DAYS} днів ==="
docker exec "$CONTAINER" find /backups -mindepth 1 -maxdepth 1 -type d -name "${DB_NAME}_*" -mtime "+${RETENTION_DAYS}" -exec rm -rf {} +

echo "Резервну копію збережено у контейнері: $BACKUP_DIR (на хості: ./backups/${DB_NAME}_${TIMESTAMP})"
