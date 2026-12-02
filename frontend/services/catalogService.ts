/**
 * TenBaskets Catalog Service
 */
import api from "@/lib/api";
import {
  Category,
  PaginatedResponse,
  Product,
  ProductFilters,
  Review,
  WishlistItem,
} from "@/types/catalog";

// ─── Categories ──────────────────────────────────────────────────────────────

export const catalogService = {
  async getCategories(): Promise<Category[]> {
    const res = await api.get<{ success: boolean; categories: Category[] }>(
      "/categories/"
    );
    return res.data.categories;
  },

  // ─── Products ──────────────────────────────────────────────────────────────

  async getProducts(
    filters: ProductFilters = {}
  ): Promise<PaginatedResponse<Product>> {
    const params = new URLSearchParams();
    if (filters.search) params.set("search", filters.search);
    if (filters.category) params.set("category", filters.category);
    if (filters.dietary && filters.dietary !== "NONE")
      params.set("dietary", filters.dietary);
    if (filters.min_price) params.set("min_price", filters.min_price);
    if (filters.max_price) params.set("max_price", filters.max_price);
    if (filters.ordering) params.set("ordering", filters.ordering);
    if (filters.page && filters.page > 1)
      params.set("page", String(filters.page));

    const res = await api.get<PaginatedResponse<Product>>(
      `/products/?${params.toString()}`
    );
    return res.data;
  },

  async getProduct(
    slug: string
  ): Promise<{ product: Product; is_wishlisted: boolean }> {
    const res = await api.get<{
      success: boolean;
      product: Product;
      is_wishlisted: boolean;
    }>(`/products/${slug}/`);
    return { product: res.data.product, is_wishlisted: res.data.is_wishlisted };
  },

  // ─── Reviews ───────────────────────────────────────────────────────────────

  async getReviews(
    slug: string
  ): Promise<{
    reviews: Review[];
    average_rating: number | null;
    review_count: number;
  }> {
    const res = await api.get(`/products/${slug}/reviews/`);
    return res.data;
  },

  async createReview(
    slug: string,
    data: { rating: number; comment: string }
  ): Promise<Review> {
    const res = await api.post<{ success: boolean; review: Review }>(
      `/products/${slug}/reviews/`,
      data
    );
    return res.data.review;
  },

  async deleteReview(slug: string, reviewId: number): Promise<void> {
    await api.delete(`/products/${slug}/reviews/${reviewId}/`);
  },

  // ─── Wishlist ──────────────────────────────────────────────────────────────

  async getWishlist(): Promise<WishlistItem[]> {
    const res = await api.get<{
      success: boolean;
      wishlist: WishlistItem[];
      count: number;
    }>("/wishlist/");
    return res.data.wishlist;
  },

  async addToWishlist(productId: number): Promise<WishlistItem> {
    const res = await api.post<{
      success: boolean;
      item: WishlistItem;
    }>(`/wishlist/${productId}/`);
    return res.data.item;
  },

  async removeFromWishlist(productId: number): Promise<void> {
    await api.delete(`/wishlist/${productId}/`);
  },
};
