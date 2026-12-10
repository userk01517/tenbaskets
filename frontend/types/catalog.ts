/**
 * TenBaskets Catalog Types
 */

export interface Category {
  id: number;
  name: string;
  slug: string;
  parent: number | null;
  children: Category[];
}

export interface ReviewAuthor {
  id: number;
  first_name: string;
  last_name: string;
  avatar: string | null;
}

export interface Review {
  id: number;
  user: ReviewAuthor;
  rating: number;
  comment: string;
  image: string | null;
  created_at: string;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description?: string;
  category: { id: number; name: string; slug: string } | null;
  price: string;
  discount_price: string | null;
  final_price: string;
  stock: number;
  in_stock: boolean;
  image: string | null;
  dietary_info: DietaryInfo;
  average_rating: number | null;
  review_count: number;
  is_active: boolean;
  is_customizable?: boolean;
  reviews?: Review[];
  created_at?: string;
}

export type DietaryInfo = "NONE" | "VEGAN" | "GLUTEN_FREE" | "SUGAR_FREE" | "EGGLESS";

export const DIETARY_LABELS: Record<DietaryInfo, string> = {
  NONE: "No restriction",
  VEGAN: "Vegan",
  GLUTEN_FREE: "Gluten Free",
  SUGAR_FREE: "Sugar Free",
  EGGLESS: "Eggless",
};

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface ProductFilters {
  search?: string;
  category?: string;
  dietary?: string;
  min_price?: string;
  max_price?: string;
  ordering?: string;
  page?: number;
}

export interface WishlistItem {
  id: number;
  product: Product;
  created_at: string;
}
