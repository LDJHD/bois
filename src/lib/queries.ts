import type { RowDataPacket } from "mysql2";
import { dbQuery } from "./db";
import { parseJson } from "./utils";
import type {
  AdminStats,
  Category,
  Order,
  OrderItem,
  OrderStatus,
  PaymentStatus,
  Product,
  ProductSpec,
  SalesPoint,
} from "./types";

type ProductRow = RowDataPacket & {
  id: number;
  category_id: number;
  category_slug: string;
  category_name: string;
  slug: string;
  name: string;
  short_description: string;
  description: string;
  price: number;
  compare_price: number | null;
  image: string;
  gallery: unknown;
  unit: string;
  stock: number;
  badge: string | null;
  is_featured: number | boolean;
  is_active: number | boolean;
  rating: string | number;
  reviews_count: number;
  specs: unknown;
  created_at: string;
  updated_at: string;
};

type OrderRow = RowDataPacket & Omit<Order, "items" | "payment_issue"> & {
  payment_issue: number | boolean;
};

function normalizeOrder(row: OrderRow): Omit<Order, "items"> {
  return { ...(row as unknown as Omit<Order, "items">), payment_issue: Boolean(row.payment_issue) };
}

export function normalizeProduct(row: ProductRow): Product {
  return {
    ...row,
    gallery: parseJson<string[]>(row.gallery, [row.image]),
    specs: parseJson<ProductSpec[]>(row.specs, []),
    is_featured: Boolean(row.is_featured),
    is_active: Boolean(row.is_active),
    rating: Number(row.rating),
  };
}

const PRODUCT_SELECT = `
  SELECT p.*, c.slug AS category_slug, c.name AS category_name
  FROM products p
  JOIN categories c ON c.id = p.category_id
`;

export async function getCategories(): Promise<Category[]> {
  return dbQuery<Category[]>(
    `SELECT c.*, COUNT(p.id) AS product_count
     FROM categories c
     LEFT JOIN products p ON p.category_id = c.id AND p.is_active = 1
     GROUP BY c.id
     ORDER BY c.sort_order ASC`,
  );
}

export async function getFeaturedProducts(limit = 8): Promise<Product[]> {
  const rows = await dbQuery<ProductRow[]>(
    `${PRODUCT_SELECT}
     WHERE p.is_active = 1 AND p.is_featured = 1
     ORDER BY p.rating DESC, p.created_at DESC
     LIMIT ${Math.max(1, Math.min(24, limit))}`,
  );
  return rows.map(normalizeProduct);
}

export type ProductFilters = {
  category?: string;
  q?: string;
  sort?: string;
  min?: number;
  max?: number;
  page?: number;
  pageSize?: number;
  inStock?: boolean;
};

const SORTS: Record<string, string> = {
  "price-asc": "p.price ASC",
  "price-desc": "p.price DESC",
  newest: "p.created_at DESC",
  rating: "p.rating DESC, p.reviews_count DESC",
  featured: "p.is_featured DESC, p.rating DESC",
};

export async function getProducts(filters: ProductFilters = {}): Promise<{
  items: Product[];
  total: number;
  page: number;
  pages: number;
}> {
  const page = Math.max(1, Math.floor(filters.page || 1));
  const pageSize = Math.max(1, Math.min(48, Math.floor(filters.pageSize || 12)));
  const offset = (page - 1) * pageSize;
  const where: string[] = ["p.is_active = 1"];
  const params: Array<string | number> = [];

  if (filters.category) {
    where.push("c.slug = ?");
    params.push(filters.category);
  }
  if (filters.q) {
    where.push("(p.name LIKE ? OR p.short_description LIKE ? OR c.name LIKE ?)");
    const term = `%${filters.q}%`;
    params.push(term, term, term);
  }
  if (filters.min && filters.min > 0) {
    where.push("p.price >= ?");
    params.push(filters.min);
  }
  if (filters.max && filters.max > 0) {
    where.push("p.price <= ?");
    params.push(filters.max);
  }
  if (filters.inStock) {
    where.push("p.stock > 0");
  }

  const whereSql = `WHERE ${where.join(" AND ")}`;
  const orderSql = SORTS[filters.sort || "featured"] || SORTS.featured;

  const countRows = await dbQuery<Array<RowDataPacket & { total: number }>>(
    `SELECT COUNT(*) AS total FROM products p JOIN categories c ON c.id = p.category_id ${whereSql}`,
    params,
  );
  const total = Number(countRows[0]?.total || 0);

  const rows = await dbQuery<ProductRow[]>(
    `${PRODUCT_SELECT} ${whereSql} ORDER BY ${orderSql} LIMIT ${pageSize} OFFSET ${offset}`,
    params,
  );

  return {
    items: rows.map(normalizeProduct),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const rows = await dbQuery<ProductRow[]>(
    `${PRODUCT_SELECT} WHERE p.slug = ? AND p.is_active = 1 LIMIT 1`,
    [slug],
  );
  return rows[0] ? normalizeProduct(rows[0]) : null;
}

export async function getRelatedProducts(
  categoryId: number,
  excludeId: number,
  limit = 4,
): Promise<Product[]> {
  const rows = await dbQuery<ProductRow[]>(
    `${PRODUCT_SELECT}
     WHERE p.category_id = ? AND p.id <> ? AND p.is_active = 1
     ORDER BY p.is_featured DESC, p.rating DESC
     LIMIT ${Math.max(1, Math.min(8, limit))}`,
    [categoryId, excludeId],
  );
  return rows.map(normalizeProduct);
}

export async function getProductsForOrder(ids: number[]): Promise<Product[]> {
  if (ids.length === 0) return [];
  const placeholders = ids.map(() => "?").join(",");
  const rows = await dbQuery<ProductRow[]>(
    `${PRODUCT_SELECT} WHERE p.id IN (${placeholders}) AND p.is_active = 1`,
    ids,
  );
  return rows.map(normalizeProduct);
}

export async function getOrderByReference(reference: string): Promise<Order | null> {
  const rows = await dbQuery<OrderRow[]>("SELECT * FROM orders WHERE reference = ? LIMIT 1", [reference]);
  if (!rows[0]) return null;
  const items = await dbQuery<OrderItem[]>(
    "SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC",
    [rows[0].id],
  );
  return { ...normalizeOrder(rows[0]), items };
}

export async function getOrderById(id: number): Promise<Order | null> {
  const rows = await dbQuery<OrderRow[]>("SELECT * FROM orders WHERE id = ? LIMIT 1", [id]);
  if (!rows[0]) return null;
  const items = await dbQuery<OrderItem[]>(
    "SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC",
    [rows[0].id],
  );
  return { ...normalizeOrder(rows[0]), items };
}

export async function getAdminOrders(options: { status?: string; q?: string } = {}): Promise<Order[]> {
  const where: string[] = [];
  const params: Array<string | number> = [];
  if (options.status && options.status !== "all") {
    where.push("status = ?");
    params.push(options.status);
  }
  if (options.q) {
    where.push("(reference LIKE ? OR customer_name LIKE ? OR phone LIKE ?)");
    const term = `%${options.q}%`;
    params.push(term, term, term);
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const rows = await dbQuery<OrderRow[]>(
    `SELECT * FROM orders ${whereSql} ORDER BY created_at DESC LIMIT 100`,
    params,
  );
  return rows.map((row) => normalizeOrder(row)) as Order[];
}

export async function getAdminStats(): Promise<AdminStats> {
  const rows = await dbQuery<RowDataPacket[]>(
    `SELECT
       COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN total ELSE 0 END), 0) AS revenue,
       COUNT(*) AS order_count,
       SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending_count,
       COUNT(DISTINCT phone) AS customer_count,
       COALESCE(AVG(CASE WHEN payment_status = 'paid' THEN total END), 0) AS average_basket
     FROM orders`,
  );
  const productRows = await dbQuery<RowDataPacket[]>(
    `SELECT COUNT(*) AS product_count,
       SUM(CASE WHEN stock <= 10 THEN 1 ELSE 0 END) AS low_stock
     FROM products WHERE is_active = 1`,
  );
  const row = rows[0] || {};
  const productRow = productRows[0] || {};
  return {
    revenue: Number(row.revenue || 0),
    orderCount: Number(row.order_count || 0),
    pendingCount: Number(row.pending_count || 0),
    productCount: Number(productRow.product_count || 0),
    lowStockCount: Number(productRow.low_stock || 0),
    customerCount: Number(row.customer_count || 0),
    averageBasket: Number(row.average_basket || 0),
  };
}

export async function getRecentOrders(limit = 6): Promise<Order[]> {
  const rows = await dbQuery<OrderRow[]>(
    `SELECT * FROM orders ORDER BY created_at DESC LIMIT ${Math.max(1, Math.min(20, limit))}`,
  );
  return rows.map((row) => normalizeOrder(row)) as Order[];
}

export async function getSalesLast7Days(): Promise<SalesPoint[]> {
  const rows = await dbQuery<Array<RowDataPacket & { day: string; total: number }>>(
    `SELECT DATE(created_at) AS day, SUM(total) AS total
     FROM orders
     WHERE payment_status = 'paid' AND created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
     GROUP BY DATE(created_at)
     ORDER BY day ASC`,
  );
  const map = new Map(rows.map((row) => [String(row.day).slice(0, 10), Number(row.total)]));
  const points: SalesPoint[] = [];
  for (let index = 6; index >= 0; index -= 1) {
    const date = new Date();
    date.setDate(date.getDate() - index);
    const iso = date.toISOString().slice(0, 10);
    points.push({
      day: iso,
      label: new Intl.DateTimeFormat("fr-FR", { weekday: "short" }).format(date).replace(".", ""),
      total: map.get(iso) || 0,
    });
  }
  return points;
}

export async function getTopProducts(limit = 5): Promise<Array<{ name: string; quantity: number; revenue: number }>> {
  const rows = await dbQuery<Array<RowDataPacket & { product_name: string; quantity: number; revenue: number }>>(
    `SELECT oi.product_name, SUM(oi.quantity) AS quantity, SUM(oi.total) AS revenue
     FROM order_items oi
     JOIN orders o ON o.id = oi.order_id
     WHERE o.payment_status = 'paid'
     GROUP BY oi.product_name
     ORDER BY quantity DESC
     LIMIT ${Math.max(1, Math.min(10, limit))}`,
  );
  return rows.map((row) => ({
    name: row.product_name,
    quantity: Number(row.quantity),
    revenue: Number(row.revenue),
  }));
}

export async function getLowStockProducts(limit = 5): Promise<Product[]> {
  const rows = await dbQuery<ProductRow[]>(
    `${PRODUCT_SELECT}
     WHERE p.is_active = 1 AND p.stock <= 10
     ORDER BY p.stock ASC, p.name ASC
     LIMIT ${Math.max(1, Math.min(20, limit))}`,
  );
  return rows.map(normalizeProduct);
}

export async function getAdminProductById(id: number): Promise<Product | null> {
  const rows = await dbQuery<ProductRow[]>(`${PRODUCT_SELECT} WHERE p.id = ? LIMIT 1`, [id]);
  return rows[0] ? normalizeProduct(rows[0]) : null;
}

export async function getAdminProducts(): Promise<Product[]> {
  const rows = await dbQuery<ProductRow[]>(
    `${PRODUCT_SELECT} ORDER BY p.is_active DESC, p.created_at DESC`,
  );
  return rows.map(normalizeProduct);
}

export type AdminOrderFilters = {
  status?: OrderStatus | "all";
  paymentStatus?: PaymentStatus | "all";
};

export async function getOrdersForAdmin(filters: AdminOrderFilters = {}): Promise<Order[]> {
  const where: string[] = [];
  const params: string[] = [];
  if (filters.status && filters.status !== "all") {
    where.push("status = ?");
    params.push(filters.status);
  }
  if (filters.paymentStatus && filters.paymentStatus !== "all") {
    where.push("payment_status = ?");
    params.push(filters.paymentStatus);
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const rows = await dbQuery<OrderRow[]>(
    `SELECT * FROM orders ${whereSql} ORDER BY created_at DESC LIMIT 200`,
    params,
  );
  return rows.map((row) => normalizeOrder(row)) as Order[];
}
