import type { OrderStatus, PaymentStatus } from "@/src/features/orders/types/order.types";

export interface AdminDashboardSummary {
  /** مجموع مبالغ سفارش‌های پرداخت‌شده، به تومان */
  totalSales: number;
  totalOrders: number;
  totalProducts: number;
  totalCustomers: number;
}

export interface AdminDashboardSalesMonth {
  /** ماه میلادی به قالب YYYY-MM برای مرتب‌سازی و نمایش */
  period: string;
  /** مجموع فروش موفق آن ماه، به تومان */
  salesAmount: number;
  orderCount: number;
}

export interface AdminDashboardRecentOrder {
  id: number;
  orderNumber: string;
  recipientName: string;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
}

export interface AdminDashboardData {
  summary: AdminDashboardSummary;
  salesByMonth: AdminDashboardSalesMonth[];
  recentOrders: AdminDashboardRecentOrder[];
}

export interface AdminDashboardResponse {
  success: boolean;
  data: AdminDashboardData;
}
