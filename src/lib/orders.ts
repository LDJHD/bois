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
  if (items.length === 0) throw new OrderError("Il tuo carrello est vide.");
  if (items.length > 30) throw new OrderError("Trop de produits différents dans une même commande.");
  if (!DELIVERY_CITIES.some((city) => city.name === input.customer.city)) {
    throw new OrderError("Cette ville de livraison n’est pas desservie.");
  }

  const merged = new Map<number, number>();
  for (const item of items) {
    const productId = Math.floor(item.productId);
    const quantity = Math.floor(item.quantity);
    if (productId <= 0 || quantity <= 0 || quantity > 99) {
      throw new OrderError("Quantità invalide dans le panier.");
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

    if (rows.length !== ids.length) throw new OrderError("Un produit du panier n’existe plus.");
    if (rows.some((row) => !row.is_active)) throw new OrderError("Un produit du panier n’est plus disponible.");

    let subtotal = 0;
    const orderItems = rows.map((product) => {
      const quantity = merged.get(product.id) || 0;
      const minimum = getMinimumQuantity(Number(product.price));
      if (quantity < minimum) {
        throw new OrderError(
          `${product.name} est disponible à partir de ${minimum} unités (${minimum} × ${product.price} €).`,
        );
      }
      if (product.stock < quantity) {
        throw new OrderError(`Stock insuffisant pour ${product.name}. Il reste ${product.stock} unité(s).`);
      }
      const total = Number(product.price) * quantity;
      subtotal += total;
      return { product, quantity, total };
    });

    if (subtotal < MIN_ORDER_TOTAL) {
      throw new OrderError(
        `Le montant minimum d’une commande est de ${MIN_ORDER_TOTAL} € (hors livraison). ` +
          `Il vous manque ${MIN_ORDER_TOTAL - subtotal} € pour valider votre panier.`,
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
        throw new OrderError(`Le stock de ${item.product.name} vient de changer. Rechargez votre panier.`);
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
