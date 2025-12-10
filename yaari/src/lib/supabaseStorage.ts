// @ts-nocheck - Supabase types are regenerating after migration
import { supabase } from "@/integrations/supabase/client";
import type { Product, Routine, ProductHistory, RoutineHistory } from "@/types/product";

export interface CatalogueProduct {
  id: string;
  barcode?: string;
  name: string;
  brand?: string;
  category?: string;
  ingredients?: string[];
  image_url?: string;
  description?: string;
  pao?: number;
  source?: string;
  created_at?: string;
  updated_at?: string;
}

export const supabaseStorage = {
  // Product Catalogue (shared across users)
  async getCatalogueProducts(): Promise<CatalogueProduct[]> {
    const { data, error } = await supabase
      .from('product_catalog')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []) as CatalogueProduct[];
  },

  async getCatalogueProductByBarcode(barcode: string): Promise<CatalogueProduct | null> {
    const { data, error } = await supabase
      .from('product_catalog')
      .select('*')
      .eq('barcode', barcode)
      .maybeSingle();

    if (error) throw error;
    return data as CatalogueProduct | null;
  },

  async addCatalogueProduct(product: Omit<CatalogueProduct, 'id' | 'created_at' | 'updated_at'>): Promise<CatalogueProduct> {
    const { data, error } = await supabase
      .from('product_catalog')
      .insert(product)
      .select()
      .single();

    if (error) throw error;
    return data as CatalogueProduct;
  },

  // User Products (individual inventory)
  async getProducts(): Promise<Product[]> {
    const { data, error } = await supabase
      .from('user_inventory')
      .select('*')
      .eq('is_archived', false)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []) as Product[];
  },

  async getProductByBarcode(barcode: string): Promise<Product | null> {
    const { data, error } = await supabase
      .from('user_inventory')
      .select('*')
      .eq('barcode', barcode)
      .maybeSingle();

    if (error) throw error;
    return data as Product | null;
  },

  async addProduct(product: Omit<Product, 'id' | 'created_at' | 'updated_at'>): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase
      .from('user_inventory')
      .insert({
        ...product,
        user_id: user.id
      });

    if (error) throw error;
  },

  async updateProduct(id: string, updates: Partial<Product>): Promise<void> {
    const { error } = await supabase
      .from('user_inventory')
      .update(updates)
      .eq('id', id);

    if (error) throw error;
  },

  async deleteProduct(id: string): Promise<void> {
    const { error } = await supabase
      .from('user_inventory')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  async getRoutines(): Promise<Routine[]> {
    const { data, error } = await supabase
      .from('routines')
      .select('*')
      .order('display_order', { ascending: true });

    if (error) throw error;
    return (data || []) as Routine[];
  },

  async addRoutine(routine: Omit<Routine, 'id' | 'created_at' | 'updated_at'>): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase
      .from('routines')
      .insert({
        ...routine,
        user_id: user.id
      });

    if (error) throw error;
  },

  async updateRoutine(id: string, updates: Partial<Routine>): Promise<void> {
    const { error } = await supabase
      .from('routines')
      .update(updates)
      .eq('id', id);

    if (error) throw error;
  },

  async deleteRoutine(id: string): Promise<void> {
    const { error } = await supabase
      .from('routines')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // Product History
  async getProductHistory(): Promise<ProductHistory[]> {
    const { data, error } = await supabase
      .from('product_history')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []) as ProductHistory[];
  },

  async addProductHistory(history: Omit<ProductHistory, 'id' | 'created_at'>): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase
      .from('product_history')
      .insert({
        ...history,
        user_id: user.id
      });

    if (error) throw error;
  },

  // Routine History
  async getRoutineHistory(): Promise<RoutineHistory[]> {
    const { data, error } = await supabase
      .from('routine_history')
      .select('*')
      .order('snapshot_date', { ascending: false });

    if (error) throw error;
    return (data || []) as RoutineHistory[];
  },

  async addRoutineHistory(history: Omit<RoutineHistory, 'id'>): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase
      .from('routine_history')
      .insert({
        ...history,
        user_id: user.id
      });

    if (error) throw error;
  },
};
