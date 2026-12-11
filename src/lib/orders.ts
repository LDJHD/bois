import "server-only";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { getPool } from "./db";
import {
  DELIVERY_CITIES,
  MIN_ORDER_TOTAL,
  getDeliveryFee,
  getMinimumQuantity,
} from "./constants";
import { generateOrderReference } from "./reference";
import type { OrderStatus, PaymentMethod } from "./types";

export class OrderError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "OrderError";
    this.status = status;
  }
}

export type OrderItemInput = {
  productId: number;
  quantity: number;
};

export type CreateOrderInput = {
  customer: {
    name: string;
    email?: string | null;
    phone: string;
    city: string;
    address: string;
    notes?: string | null;
  };
  items: OrderItemInput[];
  paymentMethod: PaymentMethod;
  locale?: string | null;
};

export type CreatedOrder = {
  reference: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
};

type ProductRow = RowDataPacket & {
  id: number;
  name: string;
  price: number;
  image: string;
  unit: string;
  stock: number;
  is_active: number;
};

export async function createPendingOrder(input: CreateOrderInput): Promise<CreatedOrder> {
  const items = input.items.filter((item) => Number.isFinite(item.productId) && Number.isFinite(item.quantity));
  if (items.length === 0) throw new OrderError("Il tuo carrello è vuoto.");
  if (items.length > 30) throw new OrderError("Troppi prodotti diversi in un unico ordine.");
  // Città libera: se non è in lista usiamo la tariffa di fallback (getDeliveryFee gestisce già il caso).

  const merged = new Map<number, number>();
  for (const item of items) {
    const productId = Math.floor(item.productId);
    const quantity = Math.floor(item.quantity);
    if (productId <= 0 || quantity <= 0 || quantity > 99) {
      throw new OrderError("Quantità non valida nel carrello.");
    }
    merged.set(productId, (merged.get(productId) || 0) + quantity);
  }

  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();

    const ids = [...merged.keys()];
    const placeholders = ids.map(() => "?").join(",");
    const [rows] = await connection.query<ProductRow[]>(
      `SELECT id, name, price, image, unit, stock, is_active
       FROM products WHERE id IN (${placeholders}) FOR UPDATE`,
      ids,
    );

    if (rows.length !== ids.length) throw new OrderError("Un prodotto nel carrello non esiste più.");
    if (rows.some((row) => !row.is_active)) throw new OrderError("Un prodotto nel carrello non è più disponibile.");

    let subtotal = 0;
    const orderItems = rows.map((product) => {
      const quantity = merged.get(product.id) || 0;
      const minimum = getMinimumQuantity(Number(product.price));
      if (quantity < minimum) {
        throw new OrderError(
          `${product.name} è disponibile a partire da ${minimum} unità (${minimum} × ${product.price} €).`,
        );
      }
      if (product.stock < quantity) {
        throw new OrderError(`Scorte insufficienti per ${product.name}. Ne restano ${product.stock} unità.`);
      }
      const total = Number(product.price) * quantity;
      subtotal += total;
      return { product, quantity, total };
    });

    if (subtotal < MIN_ORDER_TOTAL) {
      throw new OrderError(
        `L'importo minimo di un ordine è ${MIN_ORDER_TOTAL} € (esclusa la consegna). ` +
          `Ti mancano ${MIN_ORDER_TOTAL - subtotal} € per validare il carrello.`,
      );
    }

    const deliveryFee = getDeliveryFee(input.customer.city, subtotal);
    const total = subtotal + deliveryFee;
    const reference = generateOrderReference();
    const status: OrderStatus = "pending";

    const locale = (input.locale || "it").toLowerCase().slice(0, 10);
    const [orderResult] = await connection.execute<ResultSetHeader>(
      `INSERT INTO orders
        (reference, customer_name, email, phone, city, address, notes, subtotal, delivery_fee, total,
         status, payment_method, payment_status, payment_ref, paid_at, locale)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', NULL, NULL, ?)`,
      [
        reference,
        input.customer.name.trim(),
        input.customer.email?.trim() || null,
        input.customer.phone.trim(),
        input.customer.city,
        input.customer.address.trim(),
        input.customer.notes?.trim() || null,
        subtotal,
        deliveryFee,
        total,
        status,
        input.paymentMethod,
        locale,
      ],
    );

    const orderId = orderResult.insertId;
    for (const item of orderItems) {
      await connection.execute(
        `INSERT INTO order_items
          (order_id, product_id, product_name, unit, image, unit_price, quantity, total)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          item.product.id,
          item.product.name,
          item.product.unit,
          item.product.image,
          item.product.price,
          item.quantity,
          item.total,
        ],
      );

      const [stockResult] = await connection.execute<ResultSetHeader>(
        "UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?",
        [item.quantity, item.product.id, item.quantity],
      );
      if (stockResult.affectedRows !== 1) {
        throw new OrderError(`Le scorte di ${item.product.name} sono cambiate da un attimo. Ricarica il carrello.`);
      }
    }

    await connection.commit();
    return {
      reference,
      subtotal,
      deliveryFee,
      total,
      paymentMethod: input.paymentMethod,
      status,
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
