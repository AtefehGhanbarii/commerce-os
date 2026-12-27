export type AnalyticsGranularity = "day" | "month";

export type AnalyticsParams = {
  from: string;
  to: string;
  granularity?: AnalyticsGranularity;
};

export type AnalyticsSummary = {
  salesAmount: number;
  totalOrders: number;
  paidOrders: number;
  averageOrderValue: number;
  newCustomers: number;
  paymentSuccessRate: number;
};

export type SalesTrendItem = {
  period: string;
  salesAmount: number;
  orderCount: number;
};

export type AnalyticsStatusItem = {
  status: string;
  count: number;
};

export type TopProduct = {
  title: string;
  quantitySold: number;
  salesAmount: number;
};

export type TopCustomer = {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  ordersCount: number;
  salesAmount: number;
};

export type AnalyticsData = {
  filters: AnalyticsParams & {
    granularity: AnalyticsGranularity;
  };
  summary: AnalyticsSummary;
  salesTrend: SalesTrendItem[];
  orderStatuses: AnalyticsStatusItem[];
  paymentStatuses: AnalyticsStatusItem[];
  topProducts: TopProduct[];
  topCustomers: TopCustomer[];
};

export type AnalyticsResponse = {
  success: boolean;
  data: AnalyticsData;
};
