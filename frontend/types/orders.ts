/**
 * TenBaskets Orders Types
 */
import { Product } from "./catalog";

export type PaymentMethod = "COD" | "CARD" | "ESEWA" | "KHALTI" | "FONEPAY" | "WALLET";
export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";
export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "BAKING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Order Placed",
  CONFIRMED: "Confirmed",
  BAKING: "Being Baked",
  SHIPPED: "Out for Delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  COD: "Cash on Delivery",
  CARD: "Card",
  ESEWA: "eSewa",
  KHALTI: "Khalti",
  FONEPAY: "FonePay",
  WALLET: "Wallet",
};

// Steps shown in the order progress stepper (excluding CANCELLED)
export const ORDER_STEPS: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "BAKING",
  "SHIPPED",
  "DELIVERED",
];

export interface CartItem {
  id: number;
  product: Product;
  quantity: number;
  line_total: string;
}

export interface CartResponse {
  success: boolean;
  cart: CartItem[];
  item_count: number;
  subtotal: number;
}

export interface CouponPreview {
  code: string;
  discount_type: "PERCENT" | "FIXED";
  discount_value: string;
  discount_applied: string;
  new_total: string;
}

export interface Payment {
  id: number;
  method: PaymentMethod;
  transaction_id: string;
  status: PaymentStatus;
  created_at: string;
}

export interface OrderItem {
  id: number;
  product: number | null;
  product_name: string;
  unit_price: string;
  quantity: number;
  line_total: string;
}

export interface OrderStatusHistory {
  id: number;
  old_status: string;
  new_status: string;
  note: string;
  created_at: string;
}

export interface DeliveryAddress {
  street: string;
  city: string;
  state: string;
  postal_code: string;
}

export interface Order {
  id: number;
  order_number: string;
  status: OrderStatus;
  delivery_address: DeliveryAddress;
  subtotal: string;
  discount: string;
  total: string;
  coupon_code: string;
  items: OrderItem[];
  status_history: OrderStatusHistory[];
  payment: Payment;
  created_at: string;
  updated_at: string;
}

export interface OrderSummary {
  id: number;
  order_number: string;
  status: OrderStatus;
  subtotal: string;
  discount: string;
  total: string;
  coupon_code: string;
  item_count: number;
  payment: Payment;
  created_at: string;
}

export interface CheckoutPayload {
  address_id?: number;
  street?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  payment_method: PaymentMethod;
  coupon_code?: string;
}
