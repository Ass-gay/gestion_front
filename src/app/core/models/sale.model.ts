
export type PaymentMethod = 'cash' | 'wave' | 'orange_money' | 'card';

export interface SaleItem {
  id: number;
  product_id: number;
  product_name: string;
  quantity: number;
  unit_price: string;
  subtotal: string;
}

export interface Sale {
  id: number;
  reference: string;
  total_amount: string;
  payment_method: PaymentMethod;
  sale_date: string;
  user?: {
    id: number;
    name: string;
  };
  items?: SaleItem[];
}

export interface SaleItemPayload {
  product_id: number;
  quantity: number;
}

export interface SalePayload {
  payment_method: PaymentMethod;
  items: SaleItemPayload[];
}
