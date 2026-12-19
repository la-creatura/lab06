#!/usr/bin/env bash
set -euo pipefail

CONTAINER="${MONGO_CONTAINER:-library_lab06_mongo}"

echo "=== Запуск усіх mongosh-скриптів лабораторної роботи №6 ==="
for script in /mongosh/01_schema_and_validation.js \
              /mongosh/02_seed_data.js \
              /mongosh/03_crud_operations.js \
              /mongosh/04_indexes_and_explain.js \
              /mongosh/05_complex_queries.js \
              /mongosh/06_aggregations_lookup.js \
              /mongosh/07_text_search_uk.js \
              /mongosh/08_geospatial_and_ttl.js \
              /mongosh/09_versioning.js \
              /mongosh/10_validation_tests.js; do
  docker exec "$CONTAINER" mongosh --quiet "$script"
done

echo ""
echo "=== Усі скрипти успішно виконано ==="
