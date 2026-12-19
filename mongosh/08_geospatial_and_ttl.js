// 08_geospatial_and_ttl.js
// Геопросторові запити (2dsphere) та перевірка TTL індексу (Рівень 3)

const lib = db.getSiblingDB("library");

print("\n=== [08] Геопросторові запити (2dsphere) та TTL індекс ===");

// Точка в центрі Луцька (Театральний майдан): [longitude, latitude]
const lutskCenter = { type: "Point", coordinates: [25.3249, 50.7472] };

print("\n1. $near: найближчі філії бібліотек у радіусі 100 км від центру Луцька:");
lib.branches.find({
  location: {
    $near: {
      $geometry: lutskCenter,
      $maxDistance: 100000 // метри
    }
  }
}, { name: 1, city: 1, address: 1, _id: 0 }).forEach((b) =>
  print(`  - ${b.name} (${b.city}, ${b.address})`)
);

print("\n2. $geoNear (агрегація з точною відстанню у км):");
lib.branches.aggregate([
  {
    $geoNear: {
      near: lutskCenter,
      distanceField: "distance_meters",
      spherical: true
    }
  },
  {
    $project: {
      _id: 0,
      name: 1,
      city: 1,
      distance_km: { $round: [{ $divide: ["$distance_meters", 1000] }, 2] }
    }
  }
]).forEach((b) => print(`  - ${b.city}: ${b.name} — ${b.distance_km} км`));

print("\n3. $geoWithin: філії у радіусі 50 км від Луцька ($centerSphere):");
const radiusRadians = 50 / 6378.1; // 50 км / радіус Землі
lib.branches.find({
  location: {
    $geoWithin: {
      $centerSphere: [[25.3249, 50.7472], radiusRadians]
    }
  }
}, { name: 1, city: 1, _id: 0 }).forEach((b) =>
  print(`  - ${b.name} (${b.city})`)
);

print("\n4. Перевірка TTL індексу на user_sessions:");
const ttlIndexes = lib.user_sessions.getIndexes().filter((i) => i.expireAfterSeconds !== undefined);
printjson(ttlIndexes.map((i) => ({ name: i.name, key: i.key, expireAfterSeconds: i.expireAfterSeconds })));
