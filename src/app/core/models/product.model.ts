
export interface Product {
  id: number;
  category_id: number;
  reference: string;
  name: string;
  description: string | null;
  purchase_price: string;
  selling_price: string;
  quantity: number;
  min_stock: number;
  is_active: boolean;
  is_low_stock: boolean;
  category?: {
    id: number;
    name: string;
  };
  created_at?: string;
}

export interface ProductPayload {
  category_id: number;
  reference: string;
  name: string;
  description: string | null;
  purchase_price: number;
  selling_price: number;
  min_stock: number;
  is_active: boolean;
}
