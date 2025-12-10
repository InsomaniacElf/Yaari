export interface Product {
  id: string;
  user_id: string;
  name: string;
  brand: string;
  category: string;
  purchase_date: string;
  expiry_date: string;
  ingredients: string[];
  open_date?: string;
  pao?: number; // Period After Opening in months
  notes?: string;
  image_url?: string;
  rating?: number; // 1-5 star rating
  refill_count: number;
  is_archived: boolean;
  is_wishlist: boolean;
  barcode?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Routine {
  id: string;
  user_id: string;
  name: string;
  time_of_day: 'AM' | 'PM';
  product_ids: string[];
  display_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface ProductHistory {
  id: string;
  user_id: string;
  product_id: string;
  action_type: 'created' | 'refilled' | 'updated' | 'archived';
  purchase_date?: string;
  expiry_date?: string;
  notes?: string;
  created_at: string;
}

export interface RoutineHistory {
  id: string;
  user_id: string;
  routine_id: string;
  name: string;
  time_of_day: string;
  product_ids: string[];
  snapshot_date: string;
  notes?: string;
}

export interface IngredientIssue {
  ingredient: string;
  concern: string;
  severity: 'low' | 'medium' | 'high';
}
