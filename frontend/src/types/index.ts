// User & Auth Types
export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role: 'customer' | 'admin';
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: User;
}

// Book Types
export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  description: string;
  price: number;
  stock_quantity: number;
  cover_image_url: string;
  category: string;
  publisher: string;
  published_date: string;
  page_count: number;
  language: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BookFilters {
  search?: string;
  category?: string;
  author?: string;
  min_price?: number;
  max_price?: number;
  sort_by?: 'price' | 'title' | 'published_date';
  order?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface PaginatedBooks {
  items: Book[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

// Cart Types
export interface CartItem {
  id: number;
  user_id: number;
  book_id: number;
  quantity: number;
  added_at: string;
  book: Book;
}

export interface Cart {
  items: CartItem[];
  total: number;
}

export interface AddToCartRequest {
  book_id: number;
  quantity: number;
}

export interface UpdateCartItemRequest {
  quantity: number;
}

// Order Types
export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded';

export interface OrderItem {
  id: number;
  book_id: number;
  book_title: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

export interface Order {
  id: number;
  user_id: number;
  status: OrderStatus;
  total_amount: number;
  shipping_address: string;
  shipping_city: string;
  shipping_state: string;
  shipping_zip: string;
  shipping_country: string;
  payment_status: PaymentStatus;
  items: OrderItem[];
  created_at: string;
  updated_at: string;
}

export interface CreateOrderRequest {
  shipping_address: string;
  shipping_city: string;
  shipping_state: string;
  shipping_zip: string;
  shipping_country: string;
}

// Review Types
export interface Review {
  id: number;
  user_id: number;
  book_id: number;
  user_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

// Admin Types
export interface DashboardStats {
  total_books: number;
  total_orders: number;
  total_revenue: number;
  total_customers: number;
  recent_orders: Order[];
  low_stock_books: Book[];
}

export interface AdminBookForm {
  title: string;
  author: string;
  isbn: string;
  description: string;
  price: number;
  stock_quantity: number;
  cover_image_url: string;
  category: string;
  publisher: string;
  published_date: string;
  page_count: number;
  language: string;
}

// API Error
export interface ApiError {
  detail: string;
  status_code?: number;
}
