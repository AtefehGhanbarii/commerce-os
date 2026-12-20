export interface Customer {
  id: number;
  name: string;
  email: string;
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
