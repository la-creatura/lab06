#!/usr/bin/env bash
set -euo pipefail

echo "=== Ініціалізація 3-вузлового Replica Set (rs0) ==="
docker exec library_rs_mongo1 mongosh --quiet --eval '
rs.initiate({
  _id: "rs0",
  members: [
    { _id: 0, host: "mongo1:27017", priority: 2 },
    { _id: 1, host: "mongo2:27017", priority: 1 },
    { _id: 2, host: "mongo3:27017", priority: 1 }
  ]
});
'

echo "Очікування вибору PRIMARY..."
sleep 5

docker exec library_rs_mongo1 mongosh --quiet --eval '
const s = rs.status();
printjson(s.members.map(m => ({ name: m.name, stateStr: m.stateStr, health: m.health })));
'
