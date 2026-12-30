export interface LowStockProduct {
  id: number;
  reference: string;
  name: string;
  quantity: number;
  min_stock: number;
  category: {
    id: number;
    name: string;
  } | null;
}

export interface RecentSale {
  id: number;
  reference: string;
  total_amount: string;
  payment_method: string;
  sale_date: string;
  user: {
    id: number;
    name: string;
  } | null;
}

export interface DashboardData {
  total_products: number;
  total_categories: number;
  low_stock_count: number;
  total_stock_units: number | string;
  today_sales_count: number;
  today_revenue: number | string;
  total_sales_count: number;
  total_stock_entries: number;
  low_stock_products: LowStockProduct[];
  recent_sales: RecentSale[];
}
