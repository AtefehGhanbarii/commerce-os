export type OrderStatus =
  | "PENDING_PAYMENT"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentStatus = "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";

export type PaymentProvider =
  | "MOCK"
  | "ZARINPAL"
  | "ZIBAL"
  | "IDPAY"
  | "MELLAT"
  | "SAMAN"
  | "SADAD"
  | "PASARGAD"
  | "PARSIAN"
  | "IRANKISH"
  | "MANUAL";

export interface OrderItemOption {
  option: string;
  value: string;
}

export interface OrderItem {
  id: number;
  orderId: number;
  variantId: number;
  productTitle: string;
  productSlug: string | null;
  variantTitle: string | null;
  sku: string;
  imageUrl: string | null;
  optionsSnapshot: OrderItemOption[];
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface OrderUser {
  id: number;
  name: string;
  email: string;
}

export interface OrderPayment {
  id: number;
  provider: PaymentProvider;
  status: PaymentStatus;
  amount: number;
  authority: string | null;
  transactionId: string | null;
  paidAt: string | null;
  failedAt: string | null;
  createdAt: string;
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

  addressId: number | null;
  recipientName: string;
  phone: string;
  province: string;
  city: string;
  postalCode: string;
  shippingAddress: string;
  plaque: string | null;
  unit: string | null;
  shippingMethod?: string | null;

  customerNote: string | null;
  adminNote?: string | null;
  cancelReason?: string | null;
  trackingCode: string | null;

  reservationExpiresAt: string | null;
  paidAt?: string | null;
  cancelledAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;

  createdAt: string;
  updatedAt: string;

  items: OrderItem[];
  user?: OrderUser | null;
  payments?: OrderPayment[];
}

export interface CreateOrderInput {
  addressId: number;
  items: {
    variantId: number;
    quantity: number;
  }[];
  customerNote?: string;
  shippingMethodId: number;
}

export interface OrderStats {
  total: number;
  PENDING_PAYMENT: number;
  CONFIRMED: number;
  PROCESSING: number;
  SHIPPED: number;
  DELIVERED: number;
  CANCELLED: number;
  ACTIVE: number;
}

export interface OrderStatsResponse {
  success: boolean;
  data: OrderStats;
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
