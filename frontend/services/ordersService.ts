/**
 * TenBaskets Orders Service
 */
import api from "@/lib/api";
import {
  CartResponse,
  CouponPreview,
  Order,
  OrderSummary,
  CheckoutPayload,
  PaginatedResponse,
} from "@/types";

// Re-export PaginatedResponse here since it lives in catalog types
type OrdersPage = {
  count: number;
  next: string | null;
  previous: string | null;
  results: OrderSummary[];
};

export const ordersService = {
  // ─── Cart ────────────────────────────────────────────────────────────────

  async getCart(): Promise<CartResponse> {
    const res = await api.get<CartResponse>("/cart/");
    return res.data;
  },

  async addToCart(productId: number, quantity = 1): Promise<void> {
    await api.post("/cart/items/", { product_id: productId, quantity });
  },

  async updateCartItem(itemId: number, quantity: number): Promise<void> {
    await api.patch(`/cart/items/${itemId}/`, { quantity });
  },

  async removeCartItem(itemId: number): Promise<void> {
    await api.delete(`/cart/items/${itemId}/`);
  },

  async applyCoupon(code: string): Promise<CouponPreview> {
    const res = await api.post<{ success: boolean } & CouponPreview>(
      "/cart/apply-coupon/",
      { code }
    );
    return res.data;
  },

  // ─── Orders ──────────────────────────────────────────────────────────────

  async checkout(payload: CheckoutPayload): Promise<Order> {
    const res = await api.post<{ success: boolean; order: Order }>(
      "/orders/",
      payload
    );
    return res.data.order;
  },

  async getOrders(page = 1): Promise<OrdersPage> {
    const res = await api.get<OrdersPage>(`/orders/list/?page=${page}`);
    return res.data;
  },

  async getOrder(orderNumber: string): Promise<Order> {
    const res = await api.get<{ success: boolean; order: Order }>(
      `/orders/${orderNumber}/`
    );
    return res.data.order;
  },

  async cancelOrder(orderNumber: string): Promise<Order> {
    const res = await api.post<{ success: boolean; order: Order }>(
      `/orders/${orderNumber}/cancel/`
    );
    return res.data.order;
  },
};
