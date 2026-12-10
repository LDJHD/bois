export type ProductSpec = {
  label: string;
  value: string;
};

export type Category = {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  image: string;
  sort_order: number;
  product_count?: number;
};

export type Product = {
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
  gallery: string[];
  unit: string;
  stock: number;
  badge: string | null;
  is_featured: boolean;
  is_active: boolean;
  rating: number;
  reviews_count: number;
  specs: ProductSpec[];
  created_at: string;
  updated_at: string;
};

export type CartItem = {
  productId: number;
  slug: string;
  name: string;
  price: number;
  image: string;
  unit: string;
  quantity: number;
  stock: number;
  minQuantity?: number;
};

export type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
export type PaymentMethod = "kkiapay" | "cod";

export type OrderItem = {
  id: number;
  order_id: number;
  product_id: number | null;
  product_name: string;
  unit: string;
  image: string;
  unit_price: number;
  quantity: number;
  total: number;
};

export type Order = {
  id: number;
  reference: string;
  customer_name: string;
  email: string | null;
  phone: string;
  city: string;
  address: string;
  notes: string | null;
  subtotal: number;
  delivery_fee: number;
  total: number;
  status: OrderStatus;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  payment_ref: string | null;
  paid_at: string | null;
  payment_issue: boolean;
  payment_issue_at: string | null;
  created_at: string;
  updated_at: string;
  items: OrderItem[];
};

export type OrderMessageSender = "client" | "admin" | "system";

export type OrderMessage = {
  id: number;
  order_id: number;
  sender: OrderMessageSender;
  author_name: string | null;
  body: string;
  is_read: boolean;
  created_at: string;
};

export type AdminConversation = {
  order_id: number;
  reference: string;
  customer_name: string;
  email: string | null;
  phone: string;
  city: string;
  total: number;
  payment_status: PaymentStatus;
  payment_issue: boolean;
  last_message: string | null;
  last_message_at: string | null;
  last_sender: OrderMessageSender | null;
  unread_count: number;
  message_count: number;
};

export type AdminUser = {
  id: number;
  name: string;
  email: string;
  role: "owner" | "manager";
};

export type AdminStats = {
  revenue: number;
  orderCount: number;
  pendingCount: number;
  productCount: number;
  lowStockCount: number;
  customerCount: number;
  averageBasket: number;
};

export type SalesPoint = {
  day: string;
  label: string;
  total: number;
};
