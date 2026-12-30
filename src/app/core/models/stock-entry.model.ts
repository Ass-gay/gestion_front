
export interface StockEntry {
  id: number;
  quantity: number;
  purchase_price: string;
  entry_date: string;
  note: string | null;
  product: {
    id: number;
    reference: string;
    name: string;
    quantity: number;
    selling_price: string;
  };
  user: {
    id: number;
    name: string;
  } | null;
  created_at: string;
}

export interface StockEntryPayload {
  product_id: number;
  quantity: number;
  purchase_price: number;
  entry_date?: string;
  note?: string | null;
}
