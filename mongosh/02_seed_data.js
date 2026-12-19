// 02_seed_data.js
// Заповнення колекцій (по 10+ документів у кожну основну колекцію з вкладеними структурами та масивами)

const lib = db.getSiblingDB("library");

print("\n=== [02] Заповнення колекцій тестовими даними ===");

// Допоміжна функція української токенізації/стемінгу для пошукового поля
function ukrainianStems(word) {
  const lower = word.toLowerCase().replace(/[^а-яіїєґa-z0-9'-]/g, "");
  if (lower.length < 2) return [];
  const stems = new Set([lower]);
  if (lower.length <= 3) return Array.from(stems);
  const suffixes = [
    "увати", "ювати", "ання", "ення", "іння", "яння", "ння", "ття",
    "ими", "ого", "ому", "ами", "ями", "ові", "еві",
    "ати", "ити", "яти", "ах", "ях", "ів", "їх", "ою", "ею", "ій", "ий", "их",
    "а", "я", "о", "е", "є", "и", "і", "ї", "у", "ю"
  ];
  for (const s of suffixes) {
    if (lower.length - s.length >= 3 && lower.endsWith(s)) {
      stems.add(lower.slice(0, -s.length));
    }
  }
  return Array.from(stems);
}

function buildSearchTokens(...parts) {
  const tokens = new Set();
  parts
    .filter(Boolean)
    .join(" ")
    .split(/\s+/)
    .forEach((raw) => {
      ukrainianStems(raw).forEach((t) => tokens.add(t));
    });
  return Array.from(tokens);
}

// 1. Автори (10 документів)
const authorsResult = lib.authors.insertMany([
  {
    name: "Тарас Шевченко",
    birth_year: Int32(1814),
    death_year: Int32(1861),
    nationality: "український",
    biography: "Найвідоміший український поет, прозаїк, художник і громадський діяч.",
    movements: ["романтизм", "реалізм"],
    awards: ["Академік гравірування Імператорської академії мистецтв"],
    birthplace: { city: "Моринці", region: "Черкаська область", country: "Україна" }
  },
  {
    name: "Леся Українка",
    birth_year: Int32(1871),
    death_year: Int32(1913),
    nationality: "українська",
    biography: "Видатна українська письменниця, поетеса, драматургиня та перекладачка.",
    movements: ["модернізм", "неоромантизм"],
    awards: ["Класик української літератури"],
    birthplace: { city: "Звягель", region: "Житомирська область", country: "Україна" }
  },
  {
    name: "Іван Франко",
    birth_year: Int32(1856),
    death_year: Int32(1916),
    nationality: "український",
    biography: "Поет, прозаїк, драматург, учений, перекладач і публіцист.",
    movements: ["реалізм", "модернізм"],
    awards: ["Доктор філософії Віденського університету"],
    birthplace: { city: "Нагуєвичі", region: "Львівська область", country: "Україна" }
  },
  {
    name: "Михайло Коцюбинський",
    birth_year: Int32(1864),
    death_year: Int32(1913),
    nationality: "український",
    biography: "Майстер української імпресіоністичної та модерністської прози.",
    movements: ["імпресіонізм", "модернізм"],
    awards: ["Класик світової літератури"],
    birthplace: { city: "Вінниця", region: "Вінницька область", country: "Україна" }
  },
  {
    name: "Панас Мирний",
    birth_year: Int32(1849),
    death_year: Int32(1920),
    nationality: "український",
    biography: "Видатний український прозаїк і драматург, автор соціально-психологічних романів.",
    movements: ["реалізм"],
    awards: ["Класик української прози"],
    birthplace: { city: "Миргород", region: "Полтавська область", country: "Україна" }
  },
  {
    name: "Григорій Квітка-Основ'яненко",
    birth_year: Int32(1778),
    death_year: Int32(1843),
    nationality: "український",
    biography: "Засновник художньої прози та жанру соціально-побутової комедії в новітній українській літературі.",
    movements: ["сентименталізм", "просвітницький реалізм"],
    awards: ["Засновник нової української прози"],
    birthplace: { city: "Основа", region: "Харківська область", country: "Україна" }
  },
  {
    name: "Василь Стефаник",
    birth_year: Int32(1871),
    death_year: Int32(1936),
    nationality: "український",
    biography: "Письменник-новеліст, майстер психологічної малої прози та експресіонізму.",
    movements: ["експресіонізм", "модернізм"],
    awards: ["Депутат австрійського парламенту від Покуття"],
    birthplace: { city: "Русів", region: "Івано-Франківська область", country: "Україна" }
  },
  {
    name: "Іван Багряний",
    birth_year: Int32(1906),
    death_year: Int32(1963),
    nationality: "український",
    biography: "Український поет, прозаїк, публіцист і політичний діяч, автор роману 'Тигролови'.",
    movements: ["модернізм", "екзистенціалізм"],
    awards: ["Лауреат Шевченківської премії (посмертно)"],
    birthplace: { city: "Охтирка", region: "Сумська область", country: "Україна" }
  },
  {
    name: "Ольга Кобилянська",
    birth_year: Int32(1863),
    death_year: Int32(1942),
    nationality: "українська",
    biography: "Українська письменниця-модерністка, феміністка та учасниця літературного руху Буковини.",
    movements: ["модернізм", "неоромантизм"],
    awards: ["Почесна діячка української культури"],
    birthplace: { city: "Гура-Гумора", region: "Буковина", country: "Україна" }
  },
  {
    name: "Валер'ян Підмогильний",
    birth_year: Int32(1901),
    death_year: Int32(1937),
    nationality: "український",
    biography: "Один із найвизначніших прозаїків українського 'Розстріляного відродження', автор роману 'Місто'.",
    movements: ["модернізм", "урбанізм"],
    awards: ["Представник Розстріляного відродження"],
    birthplace: { city: "Писарівка", region: "Дніпропетровська область", country: "Україна" }
  }
]);

// Словник name -> _id для зв'язків author_id
const authorMap = {};
lib.authors.find({}, { name: 1 }).forEach((a) => {
  authorMap[a.name] = a._id;
});

// 2. Книги (12 документів, щоб було 10+ з запасом і різноманітні структури)
const rawBooks = [
  {
    title: "Кобзар",
    author: "Тарас Шевченко",
    publication_year: Int32(1840),
    pages: Int32(238),
    isbn: "978-966-03-4421-6",
    genres: ["поезія", "романтизм"],
    available: true,
    description: "Збірка віршів Тараса Шевченка про долю України, свободу та кохання.",
    borrowed_count: Int32(42),
    version: Int32(1),
    publisher: { name: "Фоліо", city: "Харків", edition: Int32(5) },
    ratings: [
      { user: "ivan_petrov", score: Int32(5), comment: "Безсмертна класика", date: new Date("2025-01-12") },
      { user: "anna_melnyk", score: Int32(5), comment: "Неймовірна сила слова", date: new Date("2025-02-04") }
    ]
  },
  {
    title: "Лісова пісня",
    author: "Леся Українка",
    publication_year: Int32(1911),
    pages: Int32(128),
    isbn: "978-966-03-3918-2",
    genres: ["драма", "феєрія", "романтизм"],
    available: true,
    description: "Драма-феєрія за мотивами волинського фольклору про кохання Мавки і Лукаша.",
    borrowed_count: Int32(31),
    version: Int32(1),
    publisher: { name: "Основи", city: "Київ", edition: Int32(3) },
    ratings: [
      { user: "maria_kovalenko", score: Int32(5), comment: "Магічна атмосфера лісу", date: new Date("2025-01-20") },
      { user: "olena_tkach", score: Int32(4), comment: "Глибокий філософський зміст", date: new Date("2025-03-01") }
    ]
  },
  {
    title: "Захар Беркут",
    author: "Іван Франко",
    publication_year: Int32(1883),
    pages: Int32(256),
    isbn: "978-966-03-6127-5",
    genres: ["роман", "історична проза"],
    available: false,
    description: "Історичний роман про героїчну боротьбу карпатських горян проти монгольської навали.",
    borrowed_count: Int32(27),
    version: Int32(1),
    publisher: { name: "Видавництво Старого Лева", city: "Львів", edition: Int32(2) },
    ratings: [
      { user: "dmytro_bondar", score: Int32(5), comment: "Захоплива історія єдності", date: new Date("2024-11-18") }
    ]
  },
  {
    title: "Тіні забутих предків",
    author: "Михайло Коцюбинський",
    publication_year: Int32(1911),
    pages: Int32(96),
    isbn: "978-966-03-5214-3",
    genres: ["повість", "романтизм", "модернізм"],
    available: true,
    description: "Поетична повість про трагічне кохання Івана та Марічки в гуцульських Карпатах.",
    borrowed_count: Int32(35),
    version: Int32(1),
    publisher: { name: "А-БА-БА-ГА-ЛА-МА-ГА", city: "Київ", edition: Int32(4) },
    ratings: [
      { user: "ivan_petrov", score: Int32(4), comment: "Дуже образна мова", date: new Date("2025-02-11") },
      { user: "taras_lysenko", score: Int32(5), comment: "Шедевр українського модернізму", date: new Date("2025-03-14") }
    ]
  },
  {
    title: "Хіба ревуть воли, як ясла повні",
    author: "Панас Мирний",
    publication_year: Int32(1880),
    pages: Int32(384),
    isbn: "978-966-03-4856-6",
    genres: ["роман", "реалізм"],
    available: true,
    description: "Соціально-психологічний роман про життя українських селян і шлях Чіпки Варениченка.",
    borrowed_count: Int32(19),
    version: Int32(1),
    publisher: { name: "Фоліо", city: "Харків", edition: Int32(2) },
    ratings: [
      { user: "anna_melnyk", score: Int32(4), comment: "Сильна соціальна драма", date: new Date("2025-01-09") }
    ]
  },
  {
    title: "Каменярі",
    author: "Іван Франко",
    publication_year: Int32(1878),
    pages: Int32(64),
    isbn: "978-966-03-7841-9",
    genres: ["поезія", "реалізм"],
    available: true,
    description: "Відома поема та збірка соціальної поезії про боротьбу за краще майбутнє.",
    borrowed_count: Int32(16),
    version: Int32(1),
    publisher: { name: "Навчальна книга - Богдан", city: "Тернопіль", edition: Int32(1) },
    ratings: [
      { user: "dmytro_bondar", score: Int32(4), comment: "Надихаючі рядки", date: new Date("2024-12-22") }
    ]
  },
  {
    title: "Конотопська відьма",
    author: "Григорій Квітка-Основ'яненко",
    publication_year: Int32(1837),
    pages: Int32(112),
    isbn: "978-966-03-3762-1",
    genres: ["повість", "містика", "сатира"],
    available: true,
    description: "Гумористично-фантастична повість про конотопського сотника та містичні пригоди.",
    borrowed_count: Int32(23),
    version: Int32(1),
    publisher: { name: "Віват", city: "Харків", edition: Int32(3) },
    ratings: [
      { user: "nataliia_kravets", score: Int32(4), comment: "Дотепно та легко читається", date: new Date("2025-02-19") }
    ]
  },
  {
    title: "Маруся",
    author: "Григорій Квітка-Основ'яненко",
    publication_year: Int32(1834),
    pages: Int32(96),
    isbn: "978-966-03-4125-3",
    genres: ["повість", "сентименталізм"],
    available: false,
    description: "Перша українська сентиментальна повість про чисте та трагічне кохання Марусі й Василя.",
    borrowed_count: Int32(14),
    version: Int32(1),
    publisher: { name: "Веселка", city: "Київ", edition: Int32(1) },
    ratings: [
      { user: "sofia_polishchuk", score: Int32(4), comment: "Зворушливий твір", date: new Date("2025-01-30") }
    ]
  },
  {
    title: "Камінний хрест",
    author: "Василь Стефаник",
    publication_year: Int32(1900),
    pages: Int32(48),
    isbn: "978-966-03-5427-7",
    genres: ["новела", "реалізм", "експресіонізм"],
    available: true,
    description: "Психологічна новела про важке прощання селянина Івана Дідуха з рідною землею перед еміграцією.",
    borrowed_count: Int32(21),
    version: Int32(1),
    publisher: { name: "Видавництво Старого Лева", city: "Львів", edition: Int32(2) },
    ratings: [
      { user: "andrii_shevchuk", score: Int32(5), comment: "Надзвичайно емоційно", date: new Date("2025-02-27") }
    ]
  },
  {
    title: "Intermezzo",
    author: "Михайло Коцюбинський",
    publication_year: Int32(1909),
    pages: Int32(72),
    isbn: "978-966-03-6843-4",
    genres: ["повість", "імпресіонізм", "модернізм"],
    available: true,
    description: "Імпресіоністичний твір про втому митця, красу природи та відновлення душевних сил.",
    borrowed_count: Int32(18),
    version: Int32(1),
    publisher: { name: "Основи", city: "Київ", edition: Int32(2) },
    ratings: [
      { user: "olena_tkach", score: Int32(5), comment: "Тонкий психологізм", date: new Date("2025-03-08") }
    ]
  },
  {
    title: "Тигролови",
    author: "Іван Багряний",
    publication_year: Int32(1944),
    pages: Int32(416),
    isbn: "978-966-03-3527-6",
    genres: ["роман", "пригоди", "політична проза"],
    available: true,
    description: "Пригодницький роман про боротьбу за свободу, силу духу та кохання в далекій тайзі.",
    borrowed_count: Int32(51),
    version: Int32(1),
    publisher: { name: "А-БА-БА-ГА-ЛА-МА-ГА", city: "Київ", edition: Int32(6) },
    ratings: [
      { user: "oleksandr_sydorov", score: Int32(5), comment: "Сміливі завжди мають щастя!", date: new Date("2025-03-19") },
      { user: "maksym_hryhorchuk", score: Int32(5), comment: "Найкращий пригодницький роман", date: new Date("2025-04-02") }
    ]
  },
  {
    title: "Місто",
    author: "Валер'ян Підмогильний",
    publication_year: Int32(1928),
    pages: Int32(288),
    isbn: "978-966-03-8912-8",
    genres: ["роман", "модернізм", "урбанізм"],
    available: true,
    description: "Перший український урбаністичний роман про підкорення Києва молодим Степаном Радченком.",
    borrowed_count: Int32(29),
    version: Int32(1),
    publisher: { name: "Віхола", city: "Київ", edition: Int32(3) },
    ratings: [
      { user: "taras_lysenko", score: Int32(5), comment: "Дуже актуальна психологія героя", date: new Date("2025-03-25") }
    ]
  }
].map((book) => ({
  ...book,
  author_id: authorMap[book.author],
  search_tokens: buildSearchTokens(book.title, book.author, book.description, book.genres.join(" "))
}));

lib.books.insertMany(rawBooks);

// 3. Користувачі (10 документів)
lib.users.insertMany([
  {
    username: "ivan_petrov",
    full_name: "Іван Петров",
    email: "ivan.petrov@example.com",
    registration_date: new Date("2024-01-15"),
    borrowed_books: ["Кобзар", "Тіні забутих предків", "Тигролови"],
    status: "active",
    address: { city: "Луцьк", street: "вул. Лесі Українки, 14", postal_code: "43000" },
    preferences: { favorite_genres: ["поезія", "пригоди"], notifications: true }
  },
  {
    username: "maria_kovalenko",
    full_name: "Марія Коваленко",
    email: "maria.kovalenko@example.com",
    registration_date: new Date("2024-02-20"),
    borrowed_books: ["Лісова пісня"],
    status: "active",
    address: { city: "Київ", street: "вул. Хрещатик, 22", postal_code: "01001" },
    preferences: { favorite_genres: ["драма", "романтизм"], notifications: true }
  },
  {
    username: "oleksandr_sydorov",
    full_name: "Олександр Сидоров",
    email: "alex.sydorov@example.com",
    registration_date: new Date("2024-03-10"),
    borrowed_books: ["Тигролови"],
    status: "active",
    address: { city: "Львів", street: "пл. Ринок, 8", postal_code: "79008" },
    preferences: { favorite_genres: ["роман", "пригоди"], notifications: false }
  },
  {
    username: "anna_melnyk",
    full_name: "Анна Мельник",
    email: "anna.melnyk@example.com",
    registration_date: new Date("2023-11-05"),
    borrowed_books: ["Хіба ревуть воли, як ясла повні", "Кобзар"],
    status: "active",
    address: { city: "Рівне", street: "вул. Соборна, 45", postal_code: "33000" },
    preferences: { favorite_genres: ["роман", "реалізм"], notifications: true }
  },
  {
    username: "dmytro_bondar",
    full_name: "Дмитро Бондар",
    email: "dmytro.bondar@example.com",
    registration_date: new Date("2024-01-28"),
    borrowed_books: ["Захар Беркут", "Каменярі"],
    status: "suspended",
    address: { city: "Луцьк", street: "пр. Волі, 31", postal_code: "43010" },
    preferences: { favorite_genres: ["історична проза", "поезія"], notifications: false }
  },
  {
    username: "olena_tkach",
    full_name: "Олена Ткач",
    email: "olena.tkach@example.com",
    registration_date: new Date("2024-05-12"),
    borrowed_books: ["Intermezzo", "Лісова пісня"],
    status: "active",
    address: { city: "Івано-Франківськ", street: "вул. Незалежності, 19", postal_code: "76018" },
    preferences: { favorite_genres: ["модернізм", "імпресіонізм"], notifications: true }
  },
  {
    username: "taras_lysenko",
    full_name: "Тарас Лисенко",
    email: "taras.lysenko@example.com",
    registration_date: new Date("2024-06-03"),
    borrowed_books: ["Місто", "Тіні забутих предків"],
    status: "active",
    address: { city: "Київ", street: "вул. Ярославів Вал, 11", postal_code: "01054" },
    preferences: { favorite_genres: ["урбанізм", "модернізм"], notifications: true }
  },
  {
    username: "nataliia_kravets",
    full_name: "Наталія Кравець",
    email: "nataliia.kravets@example.com",
    registration_date: new Date("2024-07-19"),
    borrowed_books: ["Конотопська відьма"],
    status: "active",
    address: { city: "Харків", street: "вул. Сумська, 60", postal_code: "61002" },
    preferences: { favorite_genres: ["містика", "сатира"], notifications: true }
  },
  {
    username: "sofia_polishchuk",
    full_name: "Софія Поліщук",
    email: "sofia.polishchuk@example.com",
    registration_date: new Date("2024-09-01"),
    borrowed_books: ["Маруся"],
    status: "active",
    address: { city: "Вінниця", street: "вул. Соборна, 72", postal_code: "21050" },
    preferences: { favorite_genres: ["повість", "сентименталізм"], notifications: false }
  },
  {
    username: "andrii_shevchuk",
    full_name: "Андрій Шевчук",
    email: "andrii.shevchuk@example.com",
    registration_date: new Date("2024-10-14"),
    borrowed_books: ["Камінний хрест", "Захар Беркут", "Місто"],
    status: "active",
    address: { city: "Тернопіль", street: "вул. Руська, 25", postal_code: "46001" },
    preferences: { favorite_genres: ["новела", "експресіонізм"], notifications: true }
  }
]);

// 4. Філії бібліотеки з GeoJSON Point [longitude, latitude] для геопросторового індексу
lib.branches.insertMany([
  {
    name: "Волинська обласна наукова бібліотека ім. Олени Пчілки",
    city: "Луцьк",
    address: "вул. Шопена, 11",
    capacity: Int32(550000),
    location: { type: "Point", coordinates: [25.3319, 50.7469] }
  },
  {
    name: "Центральна міська бібліотека Луцька",
    city: "Луцьк",
    address: "вул. Декабристів, 25",
    capacity: Int32(120000),
    location: { type: "Point", coordinates: [25.3516, 50.7524] }
  },
  {
    name: "Національна бібліотека України ім. В. І. Вернадського",
    city: "Київ",
    address: "пр. Голосіївський, 3",
    capacity: Int32(15000000),
    location: { type: "Point", coordinates: [30.5186, 50.4048] }
  },
  {
    name: "Львівська національна наукова бібліотека ім. В. Стефаника",
    city: "Львів",
    address: "вул. Стефаника, 2",
    capacity: Int32(8000000),
    location: { type: "Point", coordinates: [24.0265, 49.8359] }
  },
  {
    name: "Рівненська обласна універсальна наукова бібліотека",
    city: "Рівне",
    address: "вул. Олександра Борисенка, 6",
    capacity: Int32(600000),
    location: { type: "Point", coordinates: [26.2516, 50.6199] }
  }
]);

// 5. Тестові сесії користувачів (для TTL індексу)
lib.user_sessions.insertMany([
  { session_token: "sess_demo_001", username: "ivan_petrov", created_at: new Date(), role: "reader" },
  { session_token: "sess_demo_002", username: "maria_kovalenko", created_at: new Date(), role: "reader" }
]);

print(`Вставлено документів -> authors: ${lib.authors.countDocuments()}, books: ${lib.books.countDocuments()}, users: ${lib.users.countDocuments()}, branches: ${lib.branches.countDocuments()}, sessions: ${lib.user_sessions.countDocuments()}`);
