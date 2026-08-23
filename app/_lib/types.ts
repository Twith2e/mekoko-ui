export type WaitListCountResponse = {
  status: string;
  message: string;
  data: number;
};

export type WaitListEntryResponse = {
  status: string;
  message: string;
  data: Array<{
    email: string;
    date: string;
  }>;
};

export type ProductsResponse = {
  status: string;
  message: string;
  data: Array<Product>;
  page: number;
  limit: number;
  total: number;
};

export type ProductDetailsResponse = {
  status: string;
  message: string;
  data: Product;
};

export type Product = {
  id: string;
  name: string;
  description: string;
  slug: string;
  base_price: number;
  discount_percentage: number;
  variants: Array<Variant>;
};

export type Variant = {
  id: string;
  color: string;
  size: string;
  image_url: string;
  stock_quantity: number;
};

export type APIResponse<T> = {
  status: string;
  message: string;
  data: T;
};

export type RegisterRequest = {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  confirm_password: string;
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type AuthData = {
  access_token: string;
  id?: string;
  first_name?: string;
  email?: string;
};

export type Profile = {
  id: string;
  name: string;
  email: string;
  date_joined?: string;
};

export type APIError = {
  code: string;
  message: string;
};

// Error body returned by the API (Go's `ErrorMapping`: untagged `Error`
// field marshals as "Error", with lowercase code/message inside).
export type ErrorResponse = {
  Status?: number;
  Error?: APIError;
  // Tolerated fallbacks for other error shapes.
  error?: APIError;
  message?: string;
};

export type AddToCartRequest = {
  variant_id: string;
  unit_price_at_selection: number;
  quantity: number;
};

// GET /v1/cart data[] (CartForUI)
export type CartItem = {
  id: string;
  variant_id: string;
  quantity: number;
  unit_price_at_selection: number;
  image_url: string;
  name: string;
  color: string;
};

// Local cart line — no server id until synced; carries stock for UI caps.
export type LocalCartItem = Omit<CartItem, "id"> & {
  stock_quantity: number;
};

export type OrderLine = {
  variant_id: string;
  quantity: number;
};

export type CreateOrderRequest = {
  order: OrderLine[];
  recipient_name: string;
  phone: string;
  first_address: string;
  second_address?: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
};

export type CreateOrderResponse = {
  order_id: string;
};

export type OrderResponse = {
  order_id: string;
  subtotal: number;
  total_amount: number;
  delivery_fee: number;
  delivery_status: string;
  payment_status: "success" | "failed" | "pending" | string;
  currency: string;
  recipient_name: string;
  phone: string;
  first_address: string;
  second_address?: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
};

export type OrderListResponse = {
  status: string;
  message: string;
  data: OrderResponse[];
  page: number;
  limit: number;
  total: number;
};

export type InitializePaymentRequest = {
  order_public_id: string;
  email: string;
  idempotency_key: string;
};

export type InitializePaymentResponse = {
  authorization_url: string;
  access_code: string;
  reference: string;
};

export type VerifyPaymentResponse = {
  payment_status: "success" | "failed" | "pending";
};
