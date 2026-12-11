/**
 * Initialise la base de données Bois & Flamme.
 * Usage : npm run db:setup
 * Le script est idempotent : il peut être relancé sans dupliquer les données.
 */
import fs from "node:fs/promises";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";

const config = {
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "bois_flamme",
  multipleStatements: true,
  charset: "utf8mb4",
};

const categories = [
  {
    slug: "buches",
    name: "Bûches de bois",
    description: "Chêne, hêtre, teck… un bois sec prêt à brûler.",
    image: "/images/category-buches.jpg",
    sort_order: 1,
  },
  {
    slug: "granules",
    name: "Granulés & pellets",
    description: "Un rendement élevé, peu de cendres, zéro compromis.",
    image: "/images/category-granules.jpg",
    sort_order: 2,
  },
  {
    slug: "charbon",
    name: "Charbon de bois",
    description: "Pour le barbecue, le brasero et les longues soirées.",
    image: "/images/category-charbon.jpg",
    sort_order: 3,
  },
  {
    slug: "allume-feu",
    name: "Allume-feu",
    description: "Des démarrages faciles, propres et naturels.",
    image: "/images/category-allume-feu.jpg",
    sort_order: 4,
  },
  {
    slug: "accessoires",
    name: "Poêles & accessoires",
    description: "Tout l'équipement pour une flamme parfaite.",
    image: "/images/category-accessoires.jpg",
    sort_order: 5,
  },
];

const products = [
  {
    category: "buches",
    slug: "stere-chene-seche-12-mois",
    name: "Stère de chêne séché 12 mois",
    short_description:
      "Notre best-seller : un chêne dense, séché à l'air libre, pour une chaleur longue et régulière.",
    description:
      "Le chêne est l'essence de référence pour se chauffer au bois. Nos bûches sont fendues puis séchées à l'air libre pendant au moins 12 mois afin d'offrir un taux d'humidité inférieur à 18 %.\n\nRésultat : un allumage rapide, une flamme stable, très peu de fumée et un pouvoir calorifique élevé. Chaque stère est contrôlé et livré propre, en longueurs de 25 à 33 cm adaptées aux poêles et cheminées domestiques.",
    price: 69,
    compare_price: 79,
    image: "/images/product-buches-chene.jpg",
    gallery: ["/images/product-buches-chene.jpg", "/images/detail-buches.jpg", "/images/detail-feu.jpg"],
    unit: "le stère",
    stock: 48,
    badge: "Best-seller",
    is_featured: 1,
    rating: 4.9,
    reviews_count: 128,
    specs: [
      { label: "Essence", value: "Chêne" },
      { label: "Séchage", value: "12 mois à l'air libre" },
      { label: "Humidité", value: "Moins de 18 %" },
      { label: "Longueur", value: "25 à 33 cm" },
      { label: "Conditionnement", value: "1 stère (≈ 1 m³)" },
      { label: "Livraison", value: "Paris 24 – 48 h · Europe 3 – 5 j." },
    ],
  },
  {
    category: "buches",
    slug: "stere-hetre-seche",
    name: "Stère de hêtre séché",
    short_description:
      "Une flamme claire et puissante, idéale pour les poêles à haut rendement.",
    description:
      "Le hêtre offre une combustion vive et lumineuse, très appréciée en poêle comme en cheminée. Nos bûches de hêtre sont fendues, empilées et séchées lentement pour garantir une humidité maîtrisée.\n\nUn bois franc, propre et régulier, qui produit une belle braise et restitue une chaleur agréable pendant plusieurs heures.",
    price: 64,
    compare_price: null,
    image: "/images/product-buches-hetre.jpg",
    gallery: ["/images/product-buches-hetre.jpg", "/images/category-buches.jpg", "/images/detail-buches.jpg"],
    unit: "le stère",
    stock: 32,
    badge: "Bois sec",
    is_featured: 1,
    rating: 4.8,
    reviews_count: 94,
    specs: [
      { label: "Essence", value: "Hêtre" },
      { label: "Séchage", value: "10 mois" },
      { label: "Humidité", value: "Moins de 20 %" },
      { label: "Longueur", value: "25 à 33 cm" },
      { label: "Conditionnement", value: "1 stère (≈ 1 m³)" },
      { label: "Livraison", value: "Paris 24 – 48 h · Europe 3 – 5 j." },
    ],
  },
  {
    category: "buches",
    slug: "demi-stere-teck",
    name: "Demi-stère de teck",
    short_description:
      "Un bois exotique très dense, parfait pour les grandes flambées du soir.",
    description:
      "Le teck est naturellement dense et résistant. Il dégage beaucoup de chaleur et tient la braise longtemps, ce qui en fait un excellent bois d'appoint pour les soirées fraîches.\n\nConditionné en demi-stère, il est facile à stocker et à manipuler. Bois 100 % issu de rémanents de scierie, sans abattage supplémentaire.",
    price: 40,
    compare_price: 44,
    image: "/images/product-buches-teck.jpg",
    gallery: ["/images/product-buches-teck.jpg", "/images/detail-buches.jpg", "/images/ambiance.jpg"],
    unit: "le demi-stère",
    stock: 25,
    badge: "Nouveau",
    is_featured: 0,
    rating: 4.7,
    reviews_count: 56,
    specs: [
      { label: "Essence", value: "Teck" },
      { label: "Séchage", value: "8 mois" },
      { label: "Humidité", value: "Moins de 20 %" },
      { label: "Conditionnement", value: "0,5 stère" },
      { label: "Origine", value: "Rémanents de scierie" },
      { label: "Livraison", value: "Paris 24 – 48 h · Europe 3 – 5 j." },
    ],
  },
  {
    category: "buches",
    slug: "buches-compressees-10-kg",
    name: "Bûches compressées — 10 kg",
    short_description:
      "Des bûches 100 % naturelles, denses et sans poussière, pour une flamme ultra propre.",
    description:
      "Fabriquées à partir de sciure de bois compressée sans additif, ces bûches offrent une combustion très propre et un rendement supérieur au bois traditionnel.\n\nElles s'allument facilement, produisent peu de cendres et se stockent à l'intérieur sans salir. Le pack de 10 kg contient 8 bûches prêtes à l'emploi.",
    price: 10,
    compare_price: null,
    image: "/images/product-buches-compressees.jpg",
    gallery: ["/images/product-buches-compressees.jpg", "/images/detail-feu.jpg"],
    unit: "le pack de 10 kg",
    stock: 120,
    badge: "Éco",
    is_featured: 0,
    rating: 4.8,
    reviews_count: 73,
    specs: [
      { label: "Composition", value: "100 % sciure compressée" },
      { label: "Poids", value: "10 kg (8 bûches)" },
      { label: "Humidité", value: "Moins de 8 %" },
      { label: "Combustion", value: "Jusqu'à 2 h par bûche" },
      { label: "Cendres", value: "Très faibles" },
      { label: "Livraison", value: "Paris 24 – 48 h · Europe 3 – 5 j." },
    ],
  },
  {
    category: "granules",
    slug: "granules-bois-15-kg",
    name: "Granulés de bois premium — 15 kg",
    short_description:
      "Certifiés DINplus, 100 % résineux, pour un poêle propre et un rendement maximal.",
    description:
      "Nos granulés premium sont issus de sciure de résineux non traitée, séchée puis compressée sans liant chimique. Ils sont certifiés DINplus pour garantir un faible taux d'humidité, une densité élevée et très peu de cendres.\n\nLe sac de 15 kg est refermable et convient à tous les poêles à granulés du marché. Un combustible régulier, économique et facile à stocker.",
    price: 13,
    compare_price: 14,
    image: "/images/product-granules.jpg",
    gallery: ["/images/product-granules.jpg", "/images/category-granules.jpg"],
    unit: "le sac de 15 kg",
    stock: 200,
    badge: "Premium",
    is_featured: 1,
    rating: 4.9,
    reviews_count: 210,
    specs: [
      { label: "Certification", value: "DINplus" },
      { label: "Composition", value: "100 % résineux" },
      { label: "Diamètre", value: "6 mm" },
      { label: "Pouvoir calorifique", value: "≥ 4,9 kWh/kg" },
      { label: "Humidité", value: "Moins de 8 %" },
      { label: "Conditionnement", value: "Sac refermable de 15 kg" },
    ],
  },
  {
    category: "granules",
    slug: "palette-granules-65-sacs",
    name: "Palette de granulés — 65 sacs",
    short_description:
      "La palette complète pour passer l'hiver sereinement : 975 kg de granulés premium.",
    description:
      "Une palette de 65 sacs de 15 kg, soit près d'une tonne de granulés certifiés DINplus. Idéale pour les foyers chauffés toute la saison ou pour les petites collectivités.\n\nLivraison sur palette filmée, avec accès camion jusqu'au point de dépose. Nous vous conseillons de prévoir un espace sec et ventilé pour le stockage.",
    price: 589,
    compare_price: 640,
    image: "/images/product-granules.jpg",
    gallery: ["/images/product-granules.jpg", "/images/category-granules.jpg"],
    unit: "la palette (975 kg)",
    stock: 8,
    badge: "Palette",
    is_featured: 0,
    rating: 4.8,
    reviews_count: 31,
    specs: [
      { label: "Contenu", value: "65 sacs de 15 kg" },
      { label: "Poids total", value: "975 kg" },
      { label: "Certification", value: "DINplus" },
      { label: "Livraison", value: "Sur rendez-vous (2 à 5 jours)" },
      { label: "Déchargement", value: "Palette filmée" },
      { label: "Stockage", value: "Local sec et ventilé" },
    ],
  },
  {
    category: "charbon",
    slug: "charbon-bois-10-kg",
    name: "Charbon de bois — 10 kg",
    short_description:
      "Un charbon de bois dur, dense et régulier, prêt pour le barbecue.",
    description:
      "Notre charbon de bois est produit à partir de bois durs, selon une carbonisation lente qui préserve la densité et le pouvoir calorifique. Il s'allume facilement et diffuse une chaleur stable, sans flamme excessive.\n\nLe sac de 10 kg est parfait pour les barbecues en famille, les braiseros et les restaurateurs. Charbon tamisé, calibré et conditionné proprement.",
    price: 12,
    compare_price: null,
    image: "/images/product-charbon.jpg",
    gallery: ["/images/product-charbon.jpg", "/images/detail-cendre.jpg"],
    unit: "le sac de 10 kg",
    stock: 150,
    badge: "Best-seller",
    is_featured: 1,
    rating: 4.7,
    reviews_count: 188,
    specs: [
      { label: "Bois", value: "Bois durs" },
      { label: "Poids", value: "10 kg" },
      { label: "Calibre", value: "20 à 60 mm" },
      { label: "Combustion", value: "3 à 4 h" },
      { label: "Cendres", value: "Faibles" },
      { label: "Livraison", value: "Paris 24 – 48 h · Europe 3 – 5 j." },
    ],
  },
  {
    category: "charbon",
    slug: "charbon-bois-25-kg",
    name: "Charbon de bois pro — 25 kg",
    short_description:
      "Le format des professionnels : 25 kg de charbon dense pour les longues services.",
    description:
      "Un sac généreux de 25 kg pensé pour les restaurants, les traiteurs et les amateurs de grandes grillades. Charbon de bois dur, calibré, qui tient la braise et diffuse une chaleur homogène.\n\nSon emballage renforcé limite la poussière et facilite le stockage. Un rapport qualité-prix imbattable pour les professionnels.",
    price: 25,
    compare_price: 27,
    image: "/images/product-charbon-25.jpg",
    gallery: ["/images/product-charbon-25.jpg", "/images/detail-cendre.jpg"],
    unit: "le sac de 25 kg",
    stock: 64,
    badge: "Pro",
    is_featured: 0,
    rating: 4.6,
    reviews_count: 62,
    specs: [
      { label: "Bois", value: "Bois durs" },
      { label: "Poids", value: "25 kg" },
      { label: "Calibre", value: "25 à 70 mm" },
      { label: "Combustion", value: "4 à 6 h" },
      { label: "Usage", value: "Barbecue & restauration" },
      { label: "Livraison", value: "Paris 24 – 48 h · Europe 3 – 5 j." },
    ],
  },
  {
    category: "allume-feu",
    slug: "bois-allumage-5-kg",
    name: "Bois d'allumage — 5 kg",
    short_description:
      "Des fagots de petit bois sec pour démarrer votre feu en quelques minutes.",
    description:
      "Le petit bois indispensable pour un démarrage réussi. Nos fagots sont composés de branches fines et sèches, coupées à la bonne longueur et conditionnées dans un sac de 5 kg.\n\nUn allumage naturel, sans produit chimique, qui complète parfaitement vos bûches ou vos granulés.",
    price: 6,
    compare_price: null,
    image: "/images/product-allumage.jpg",
    gallery: ["/images/product-allumage.jpg", "/images/detail-feu.jpg"],
    unit: "le sac de 5 kg",
    stock: 90,
    badge: "Essentiel",
    is_featured: 0,
    rating: 4.9,
    reviews_count: 145,
    specs: [
      { label: "Composition", value: "Branches fines de bois dur" },
      { label: "Poids", value: "5 kg" },
      { label: "Longueur", value: "15 à 25 cm" },
      { label: "Séchage", value: "12 mois" },
      { label: "Additifs", value: "Aucun" },
      { label: "Livraison", value: "Paris 24 – 48 h · Europe 3 – 5 j." },
    ],
  },
  {
    category: "allume-feu",
    slug: "allume-feu-naturels-32",
    name: "Allume-feu naturels — boîte de 32",
    short_description:
      "32 cubes écologiques à base de cire végétale, sans odeur et sans pétrole.",
    description:
      "Des allume-feu pratiques et propres, fabriqués à partir de cire végétale et de sciure. Ils s'allument avec une simple allumette et brûlent suffisamment longtemps pour enflammer le petit bois.\n\nSans pétrole, sans odeur désagréable et sans risque de embrasement brusque. La boîte de 32 cubes convient à tous les foyers, poêles et barbecues.",
    price: 6,
    compare_price: null,
    image: "/images/product-allume-feu.jpg",
    gallery: ["/images/product-allume-feu.jpg", "/images/detail-feu.jpg"],
    unit: "la boîte de 32",
    stock: 180,
    badge: "Éco",
    is_featured: 0,
    rating: 4.8,
    reviews_count: 97,
    specs: [
      { label: "Composition", value: "Cire végétale & sciure" },
      { label: "Contenu", value: "32 cubes" },
      { label: "Combustion", value: "8 à 10 min par cube" },
      { label: "Additifs", value: "Sans pétrole" },
      { label: "Usage", value: "Poêle, cheminée, barbecue" },
      { label: "Livraison", value: "Paris 24 – 48 h · Europe 3 – 5 j." },
    ],
  },
  {
    category: "accessoires",
    slug: "hache-fendoir-professionnelle",
    name: "Hache fendoir professionnelle",
    short_description:
      "Acier forgé, manche en frêne, équilibrée pour fendre le bois sans effort.",
    description:
      "Une hache robuste conçue pour fendre les bûches au quotidien. La tête en acier forgé est traitée thermiquement pour conserver son tranchant, tandis que le manche en frêne naturel absorbe les chocs.\n\nSon équilibre travaillé limite la fatigue et améliore la précision. Livrée avec un étui de protection en cuir synthétique.",
    price: 28,
    compare_price: 32,
    image: "/images/product-hache.jpg",
    gallery: ["/images/product-hache.jpg", "/images/category-accessoires.jpg"],
    unit: "la pièce",
    stock: 22,
    badge: "Outillage",
    is_featured: 1,
    rating: 4.9,
    reviews_count: 41,
    specs: [
      { label: "Tête", value: "Acier forgé trempé" },
      { label: "Manche", value: "Frêne naturel, 70 cm" },
      { label: "Poids", value: "2,4 kg" },
      { label: "Étui", value: "Cuir synthétique inclus" },
      { label: "Entretien", value: "Huiler le manche 2 fois par an" },
      { label: "Garantie", value: "2 ans" },
    ],
  },
  {
    category: "accessoires",
    slug: "poele-bois-nordik-8kw",
    name: "Poêle à bois Nordik — 8 kW",
    short_description:
      "Design épuré, rendement 78 %, vitre panoramique : l'alliage parfait du style et de la chaleur.",
    description:
      "Le poêle Nordik habille votre intérieur tout en diffusant une chaleur puissante et homogène. Sa structure en acier robuste, sa vitre panoramique et sa régulation d'air primaire/secondaire offrent une combustion propre et une belle vision des flammes.\n\nAvec 8 kW, il chauffe confortablement une pièce de 90 à 110 m³. Sa consommation et ses émissions sont optimisées pour un usage quotidien.",
    price: 435,
    compare_price: 465,
    image: "/images/product-poele.jpg",
    gallery: ["/images/product-poele.jpg", "/images/hero.jpg", "/images/ambiance.jpg"],
    unit: "l'unité",
    stock: 6,
    badge: "Équipement",
    is_featured: 1,
    rating: 5.0,
    reviews_count: 18,
    specs: [
      { label: "Puissance", value: "8 kW" },
      { label: "Volume chauffé", value: "90 à 110 m³" },
      { label: "Rendement", value: "78 %" },
      { label: "Matière", value: "Acier robuste" },
      { label: "Bûches", value: "Longueur max. 35 cm" },
      { label: "Garantie", value: "2 ans" },
    ],
  },
  {
    category: "accessoires",
    slug: "poele-fonte-vintage-10kw",
    name: "Poêle en fonte Vintage — 10 kW",
    short_description:
      "La chaleur douce et durable de la fonte, dans un design intemporel.",
    description:
      "La fonte accumule la chaleur puis la restitue lentement, longtemps après l'extinction du feu. Ce poêle vintage associe cette inertie exceptionnelle à une ligne classique qui traverse les modes.\n\nAvec 10 kW, il est idéal pour les grandes pièces, les maisons en pierre ou les espaces ouverts. Livré avec sa plaque de sole et sa brosse d'entretien.",
    price: 529,
    compare_price: null,
    image: "/images/product-poele-vintage.jpg",
    gallery: ["/images/product-poele-vintage.jpg", "/images/promo.jpg"],
    unit: "l'unité",
    stock: 4,
    badge: "Fonte",
    is_featured: 0,
    rating: 4.9,
    reviews_count: 12,
    specs: [
      { label: "Puissance", value: "10 kW" },
      { label: "Volume chauffé", value: "120 à 150 m³" },
      { label: "Rendement", value: "75 %" },
      { label: "Matière", value: "Fonte émaillée" },
      { label: "Bûches", value: "Longueur max. 40 cm" },
      { label: "Garantie", value: "3 ans" },
    ],
  },
  {
    category: "buches",
    slug: "eucalyptus-2-steres",
    name: "Bûches d'eucalyptus — 2 stères",
    short_description:
      "Le format généreux pour l'hiver : 2 stères d'eucalyptus sec, livrés chez vous.",
    description:
      "L'eucalyptus est un bois dur qui dégage une chaleur intense et une flamme lumineuse. Ce lot de 2 stères est séché à l'air libre et contrôlé avant livraison.\n\nUn bon compromis entre rendement et budget, apprécié pour les poêles comme pour les cheminées. Livraison en vrac ou en palettes selon votre accès.",
    price: 119,
    compare_price: 129,
    image: "/images/product-eucalyptus.jpg",
    gallery: ["/images/product-eucalyptus.jpg", "/images/detail-buches.jpg"],
    unit: "les 2 stères",
    stock: 18,
    badge: "Bois sec",
    is_featured: 0,
    rating: 4.7,
    reviews_count: 39,
    specs: [
      { label: "Essence", value: "Eucalyptus" },
      { label: "Séchage", value: "10 mois" },
      { label: "Humidité", value: "Moins de 20 %" },
      { label: "Conditionnement", value: "2 stères (≈ 2 m³)" },
      { label: "Longueur", value: "25 à 33 cm" },
      { label: "Livraison", value: "48 h · Europe 3 – 5 j." },
    ],
  },
];

function daysAgo(days, hours = 10) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hours, 15, 0, 0);
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:00`;
}

async function ensureColumn(connection, table, column, definition) {
  const [rows] = await connection.execute(
    `SELECT COLUMN_NAME FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ? LIMIT 1`,
    [config.database, table, column],
  );
  if (rows.length === 0) {
    await connection.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${definition}`);
    console.log(`  + ${table}.${column}`);
  }
}

async function main() {
  console.log(`→ Connexion à ${config.host}:${config.port}/${config.database}`);
  const connection = await mysql.createConnection(config);

  // Ensure tables required by the app (idempotent)
  await connection.execute(`CREATE TABLE IF NOT EXISTS site_settings (
    k VARCHAR(64) NOT NULL PRIMARY KEY,
    v TEXT NOT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
  await connection.execute(`CREATE TABLE IF NOT EXISTS translations (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    target VARCHAR(10) NOT NULL,
    source_hash CHAR(64) NOT NULL,
    source_text TEXT NOT NULL,
    translated_text TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uniq_target_hash (target, source_hash),
    KEY idx_target (target)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);

  const schema = await fs.readFile(new URL("../sql/schema.sql", import.meta.url), "utf8");
  await connection.query(schema);

  // Migrations douces pour les bases déjà existantes.
  await ensureColumn(connection, "orders", "payment_issue", "TINYINT(1) NOT NULL DEFAULT 0");
  await ensureColumn(connection, "orders", "payment_issue_at", "DATETIME NULL");
  console.log("✓ Schéma vérifié");

  for (const category of categories) {
    await connection.execute(
      `INSERT INTO categories (slug, name, description, image, sort_order)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name = VALUES(name), description = VALUES(description),
         image = VALUES(image), sort_order = VALUES(sort_order)`,
      [category.slug, category.name, category.description, category.image, category.sort_order],
    );
  }
  console.log(`✓ ${categories.length} catégories`);

  const [categoryRows] = await connection.query("SELECT id, slug FROM categories");
  const categoryIds = new Map(categoryRows.map((row) => [row.slug, row.id]));

  for (const product of products) {
    const categoryId = categoryIds.get(product.category);
    if (!categoryId) throw new Error(`Catégorie introuvable : ${product.category}`);
    await connection.execute(
      `INSERT INTO products
        (category_id, slug, name, short_description, description, price, compare_price,
         image, gallery, unit, stock, badge, is_featured, is_active, rating, reviews_count, specs)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         category_id = VALUES(category_id), name = VALUES(name),
         short_description = VALUES(short_description), description = VALUES(description),
         price = VALUES(price), compare_price = VALUES(compare_price), image = VALUES(image),
         gallery = VALUES(gallery), unit = VALUES(unit), stock = VALUES(stock),
         badge = VALUES(badge), is_featured = VALUES(is_featured), is_active = 1,
         rating = VALUES(rating), reviews_count = VALUES(reviews_count), specs = VALUES(specs)`,
      [
        categoryId,
        product.slug,
        product.name,
        product.short_description,
        product.description,
        product.price,
        product.compare_price,
        product.image,
        JSON.stringify(product.gallery),
        product.unit,
        product.stock,
        product.badge,
        product.is_featured,
        product.rating,
        product.reviews_count,
        JSON.stringify(product.specs),
      ],
    );
  }
  console.log(`✓ ${products.length} produits`);

  const adminEmail = process.env.ADMIN_EMAIL || "admin@bois-et-flamme.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin@2026!";
  const passwordHash = await bcrypt.hash(adminPassword, 10);
  await connection.execute(
    `INSERT INTO admin_users (name, email, password_hash, role)
     VALUES (?, ?, ?, 'owner')
     ON DUPLICATE KEY UPDATE name = VALUES(name), password_hash = VALUES(password_hash), role = 'owner'`,
    ["Camille Laurent", adminEmail, passwordHash],
  );
  console.log(`✓ Administrateur : ${adminEmail}`);

  const [productRows] = await connection.query("SELECT id, slug, name, price, image, unit FROM products");
  const productBySlug = new Map(productRows.map((row) => [row.slug, row]));

  const demoOrders = [
    {
      reference: "BF-2026-DEMO1",
      customer_name: "Chantal Moreau",
      email: "chantal.h@example.fr",
      phone: "+33 6 12 34 56 78",
      city: "Paris",
      address: "12 rue des Artisans, 75011 Paris",
      notes: "Livraison après 16 h, merci.",
      status: "delivered",
      payment_method: "kkiapay",
      payment_status: "paid",
      payment_ref: "DEMO-TX-1001",
      created_at: daysAgo(8, 9),
      paid_at: daysAgo(8, 9),
      items: [
        ["stere-chene-seche-12-mois", 1],
        ["bois-allumage-5-kg", 1],
      ],
    },
    {
      reference: "BF-2026-DEMO2",
      customer_name: "Romain Fabre",
      email: "romain.fabre@example.fr",
      phone: "+33 6 12 34 56 79",
      city: "Lyon",
      address: "12 rue des Artisans, 69002 Lyon",
      notes: null,
      status: "processing",
      payment_method: "kkiapay",
      payment_status: "paid",
      payment_ref: "DEMO-TX-1002",
      created_at: daysAgo(3, 15),
      paid_at: daysAgo(3, 15),
      items: [
        ["granules-bois-15-kg", 1],
        ["allume-feu-naturels-32", 1],
      ],
    },
    {
      reference: "BF-2026-DEMO3",
      customer_name: "Estelle Lambert",
      email: "estelle.k@example.fr",
      phone: "+33 6 12 34 56 80",
      city: "Bruxelles",
      address: "Rue du Lombard, 1000 Bruxelles",
      notes: "Appeler avant de livrer.",
      status: "pending",
      payment_method: "cod",
      payment_status: "pending",
      payment_ref: null,
      created_at: daysAgo(1, 11),
      paid_at: null,
      items: [["poele-bois-nordik-8kw", 1]],
    },
    {
      reference: "BF-2026-DEMO4",
      customer_name: "Guillaume Rousseau",
      email: "guillaume.rouseau@example.fr",
      phone: "+33 6 12 34 56 81",
      city: "Paris",
      address: "8 rue de la Fontaine, 75011 Paris",
      notes: null,
      status: "shipped",
      payment_method: "kkiapay",
      payment_status: "paid",
      payment_ref: "DEMO-TX-1004",
      created_at: daysAgo(2, 17),
      paid_at: daysAgo(2, 17),
      items: [
        ["charbon-bois-10-kg", 2],
        ["hache-fendoir-professionnelle", 1],
      ],
    },
    {
      reference: "BF-2026-DEMO5",
      customer_name: "Nadia Bernard",
      email: "nadia.bernard@example.fr",
      phone: "+33 6 12 34 56 82",
      city: "Genève",
      address: "12 rue du Lignon, 1205 Genève",
      notes: null,
      status: "delivered",
      payment_method: "cod",
      payment_status: "paid",
      payment_ref: "COD-1005",
      created_at: daysAgo(12, 13),
      paid_at: daysAgo(11, 9),
      items: [
        ["stere-hetre-seche", 1],
        ["buches-compressees-10-kg", 2],
      ],
    },
  ];

  for (const order of demoOrders) {
    const [existing] = await connection.execute("SELECT id FROM orders WHERE reference = ?", [order.reference]);
    if (existing.length > 0) continue;

    const items = order.items.map(([slug, quantity]) => {
      const product = productBySlug.get(slug);
      if (!product) throw new Error(`Produit introuvable : ${slug}`);
      return { ...product, quantity, total: product.price * quantity };
    });
    const subtotal = items.reduce((sum, item) => sum + item.total, 0);
    const deliveryFee = subtotal >= 490 ? 0 : 29;
    const total = subtotal + deliveryFee;

    const [result] = await connection.execute(
      `INSERT INTO orders
        (reference, customer_name, email, phone, city, address, notes, subtotal, delivery_fee, total,
         status, payment_method, payment_status, payment_ref, paid_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        order.reference,
        order.customer_name,
        order.email,
        order.phone,
        order.city,
        order.address,
        order.notes,
        subtotal,
        deliveryFee,
        total,
        order.status,
        order.payment_method,
        order.payment_status,
        order.payment_ref,
        order.paid_at,
        order.created_at,
        order.created_at,
      ],
    );

    for (const item of items) {
      await connection.execute(
        `INSERT INTO order_items
          (order_id, product_id, product_name, unit, image, unit_price, quantity, total)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [result.insertId, item.id, item.name, item.unit, item.image, item.price, item.quantity, item.total],
      );
    }
  }
  console.log("✓ Commandes de démonstration");

  const demoMessages = [
    {
      reference: "BF-2026-DEMO3",
      messages: [
        ["system", null, "Nous avons bien reçu votre commande BF-2026-DEMO3. Le serveur de paiement est momentanément injoignable, mais votre commande est enregistrée et réservée. Notre équipe vous contacte pour finaliser le règlement.", 1],
        ["admin", "Camille Laurent", "Bonjour Estelle, nous avons bien noté votre commande. Vous pouvez régler par virement ou par carte depuis la page de confirmation, ou simplement nous répondre ici. Nous restons disponibles.", 1],
        ["client", "Estelle Lambert", "Bonjour, merci pour votre retour. Je souhaite régler par carte, pouvez-vous me renvoyer le lien ?", 0],
      ],
    },
    {
      reference: "BF-2026-DEMO1",
      messages: [
        ["admin", "Camille Laurent", "Bonjour Chantal, votre commande a bien été livrée. Nous espérons que le chêne vous donne de belles flambées. N’hésitez pas si vous avez besoin de conseils pour le stockage.", 1],
        ["client", "Chantal Moreau", "Merci beaucoup, tout est parfait. Le bois est bien sec et sent excellent. Je recommande !", 1],
      ],
    },
  ];

  for (const conversation of demoMessages) {
    const [rows] = await connection.execute("SELECT id FROM orders WHERE reference = ? LIMIT 1", [conversation.reference]);
    if (rows.length === 0) continue;
    const orderId = rows[0].id;
    const [existing] = await connection.execute("SELECT id FROM order_messages WHERE order_id = ? LIMIT 1", [orderId]);
    if (existing.length > 0) continue;
    for (const [sender, author, body, isRead] of conversation.messages) {
      await connection.execute(
        "INSERT INTO order_messages (order_id, sender, author_name, body, is_read) VALUES (?, ?, ?, ?, ?)",
        [orderId, sender, author, body, isRead],
      );
    }
    if (conversation.reference === "BF-2026-DEMO3") {
      await connection.execute("UPDATE orders SET payment_issue = 1, payment_issue_at = NOW() WHERE id = ?", [orderId]);
    }
  }
  console.log("✓ Messagerie de démonstration");

  await connection.end();
  console.log("\n✨ Base prête. Lancez : npm run dev\n");
}

main().catch((error) => {
  console.error("\n❌ Erreur :", error.message);
  process.exitCode = 1;
});
