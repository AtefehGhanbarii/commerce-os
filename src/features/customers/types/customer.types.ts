export interface Customer {
  id: number;
  name: string;
  email: string | null;\n  phone: string | null;
  createdAt: string;
  totalOrders: number;
  totalPurchases: number;
  lastOrderAt: string | null;
}

export interface CustomerPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface CustomersResponse {
  success: boolean;
  data: Customer[];
  pagination: CustomerPagination;
}

export interface GetCustomersParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface CustomerOrderItem {
  id: number;
  productTitle: string;
  quantity: number;
  totalPrice: number;
  imageUrl: string | null;
}

export interface CustomerOrder {
  id: number;
  orderNumber: string;
  status:
    | "PENDING_PAYMENT"
    | "CONFIRMED"
    | "PROCESSING"
    | "SHIPPED"
    | "DELIVERED"
    | "CANCELLED";
  paymentStatus: "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";
  totalAmount: number;
  createdAt: string;
  items: CustomerOrderItem[];
}

export interface CustomerDetails {
  customer: Customer;
  orders: CustomerOrder[];
  pagination: CustomerPagination;
}

export interface CustomerDetailsResponse {
  success: boolean;
  data: CustomerDetails;
}
