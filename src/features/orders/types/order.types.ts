export type OrderStatus =
  | "PENDING_PAYMENT"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentStatus = "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";

export interface OrderItemOption {
  option: string;
  value: string;
}

export interface OrderItem {
  id: number;
  orderId: number;
  variantId: number;
  productTitle: string;
  productSlug: string;
  variantTitle: string | null;
  sku: string;
  imageUrl: string | null;
  optionsSnapshot: OrderItemOption[];
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Order {
  id: number;
  orderNumber: string;
  userId: number;

  status: OrderStatus;
  paymentStatus: PaymentStatus;

  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  totalAmount: number;

  addressId: number;

  recipientName: string;
  phone: string;
  province: string;
  city: string;
  postalCode: string;
  shippingAddress: string;
  plaque: string | null;
  unit: string | null;

  customerNote: string | null;
  adminNote?: string | null;
  cancelReason?: string | null;

  trackingCode: string | null;

  reservationExpiresAt: string | null;
  cancelledAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;

  createdAt: string;
  updatedAt: string;

  items: OrderItem[];
}

export interface CreateOrderInput {
  addressId: number;
  items: {
    variantId: number;
    quantity: number;
  }[];
  customerNote?: string;
}

export interface UpdateOrderStatusInput {
  status: OrderStatus;
  trackingCode?: string;
  adminNote?: string;
}

export interface OrderPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface OrdersResponse {
  success: boolean;
  data: Order[];
  pagination: OrderPagination;
}

export interface OrderResponse {
  success: boolean;
  message?: string;
  data: Order;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface GetOrdersParams {
  page?: number;
  limit?: number;
  status?: OrderStatus;
}

export interface GetAdminOrdersParams extends GetOrdersParams {
  paymentStatus?: PaymentStatus;
}
