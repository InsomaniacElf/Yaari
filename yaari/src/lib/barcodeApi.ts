import { supabase } from "@/integrations/supabase/client";

export interface BarcodeProduct {
  barcode_number: string;
  barcode_type: string;
  barcode_formats: string;
  mpn: string;
  model: string;
  asin: string;
  title: string;
  category: string;
  manufacturer: string;
  brand: string;
  contributors: string[];
  age_group: string;
  ingredients: string;
  nutrition_facts: string;
  color: string;
  gender: string;
  material: string;
  pattern: string;
  size: string;
  length: string;
  width: string;
  height: string;
  weight: string;
  release_date: string;
  description: string;
  features: string[];
  images: string[];
  stores: any[];
  reviews: any[];
}

export async function lookupBarcode(barcode: string): Promise<BarcodeProduct | null> {
  try {
    console.log('Looking up barcode via Supabase edge function');
    const { data, error } = await supabase.functions.invoke('barcode-lookup', {
      body: { barcode }
    });

    if (error) {
      console.error('Barcode API error:', error);
      throw error;
    }

    console.log('Barcode response received:', data);
    return data?.product || null;
  } catch (error) {
    console.error('Error looking up barcode:', error);
    throw error;
  }
}
