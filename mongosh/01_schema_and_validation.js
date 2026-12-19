// 01_schema_and_validation.js
// Створення бази даних library, колекцій та правил валідації JSON Schema (Рівень 1 + Рівень 3)

const dbName = "library";
const lib = db.getSiblingDB(dbName);

print(`\n=== [01] Ініціалізація бази даних '${dbName}' та JSON Schema валідації ===`);

// Очищення попередніх колекцій і представлень для ідемпотентного повторного запуску
[
  "available_books",
  "books_with_authors",
  "genre_statistics",
  "books",
  "authors",
  "users",
  "branches",
  "book_versions",
  "user_sessions"
].forEach((name) => {
  if (lib.getCollectionNames().includes(name)) {
    lib.getCollection(name).drop();
  }
});

// 1. Колекція books зі строгою JSON Schema валідацією
lib.createCollection("books", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["title", "author", "publication_year", "available"],
      properties: {
        title: {
          bsonType: "string",
          minLength: 1,
          maxLength: 200,
          description: "Назва книги обов'язкова (рядок від 1 до 200 символів)"
        },
        author: {
          bsonType: "string",
          minLength: 1,
          description: "Ім'я автора обов'язкове"
        },
        author_id: {
          bsonType: "objectId",
          description: "Посилання на документ автора в колекції authors"
        },
        publication_year: {
          bsonType: "int",
          minimum: 1000,
          maximum: 2100,
          description: "Рік видання має бути цілим числом між 1000 та 2100"
        },
        pages: {
          bsonType: "int",
          minimum: 1,
          maximum: 10000,
          description: "Кількість сторінок має бути додатнім цілим числом"
        },
        isbn: {
          bsonType: "string",
          pattern: "^978-\\d{1,5}-\\d{1,7}-\\d{1,7}-\\d{1}$",
          description: "ISBN має відповідати формату 978-..."
        },
        genres: {
          bsonType: "array",
          items: { bsonType: "string" },
          description: "Жанри мають бути масивом рядків"
        },
        available: {
          bsonType: "bool",
          description: "Прапорець доступності обов'язковий"
        },
        description: {
          bsonType: "string",
          description: "Опис книги"
        },
        borrowed_count: {
          bsonType: "int",
          minimum: 0,
          description: "Лічильник видач"
        },
        version: {
          bsonType: "int",
          minimum: 1,
          description: "Поточна версія документа"
        },
        ratings: {
          bsonType: "array",
          items: {
            bsonType: "object",
            required: ["user", "score", "date"],
            properties: {
              user: { bsonType: "string" },
              score: { bsonType: "int", minimum: 1, maximum: 5 },
              comment: { bsonType: "string" },
              date: { bsonType: "date" }
            }
          }
        },
        publisher: {
          bsonType: "object",
          properties: {
            name: { bsonType: "string" },
            city: { bsonType: "string" },
            edition: { bsonType: "int", minimum: 1 }
          }
        },
        search_tokens: {
          bsonType: "array",
          items: { bsonType: "string" },
          description: "Нормалізовані токени для українського пошуку"
        }
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
});

// 2. Колекція authors
lib.createCollection("authors", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["name", "birth_year", "nationality"],
      properties: {
        name: { bsonType: "string", minLength: 2 },
        birth_year: { bsonType: "int", minimum: 1000, maximum: 2100 },
        death_year: { bsonType: ["int", "null"], minimum: 1000, maximum: 2100 },
        nationality: { bsonType: "string" },
        biography: { bsonType: "string" },
        movements: { bsonType: "array", items: { bsonType: "string" } },
        awards: { bsonType: "array", items: { bsonType: "string" } },
        birthplace: {
          bsonType: "object",
          properties: {
            city: { bsonType: "string" },
            region: { bsonType: "string" },
            country: { bsonType: "string" }
          }
        }
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
});

// 3. Колекція users
lib.createCollection("users", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["username", "email", "registration_date", "status"],
      properties: {
        username: { bsonType: "string", minLength: 3, maxLength: 50 },
        full_name: { bsonType: "string" },
        email: {
          bsonType: "string",
          pattern: "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$"
        },
        registration_date: { bsonType: "date" },
        borrowed_books: { bsonType: "array", items: { bsonType: "string" } },
        status: { enum: ["active", "suspended", "archived"] },
        address: {
          bsonType: "object",
          properties: {
            city: { bsonType: "string" },
            street: { bsonType: "string" },
            postal_code: { bsonType: "string" }
          }
        },
        preferences: {
          bsonType: "object",
          properties: {
            favorite_genres: { bsonType: "array", items: { bsonType: "string" } },
            notifications: { bsonType: "bool" }
          }
        }
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
});

// 4. Колекція branches (філії бібліотеки з GeoJSON координатами для 2dsphere)
lib.createCollection("branches", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["name", "city", "location"],
      properties: {
        name: { bsonType: "string" },
        city: { bsonType: "string" },
        address: { bsonType: "string" },
        capacity: { bsonType: "int", minimum: 1 },
        location: {
          bsonType: "object",
          required: ["type", "coordinates"],
          properties: {
            type: { enum: ["Point"] },
            coordinates: {
              bsonType: "array",
              minItems: 2,
              maxItems: 2,
              items: { bsonType: "double" }
            }
          }
        }
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
});

// 5. Колекція book_versions (історія змін для версіонування документів)
lib.createCollection("book_versions");

// 6. Колекція user_sessions (для демонстрації TTL індексу)
lib.createCollection("user_sessions");

print("Створено колекції:", lib.getCollectionNames().join(", "));
