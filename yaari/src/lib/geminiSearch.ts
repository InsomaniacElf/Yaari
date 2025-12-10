import { supabase } from "@/integrations/supabase/client";

export interface GeminiSearchResult {
  ingredients: string;
  sources?: string[];
}

export async function searchProductIngredients(
  productName: string,
  brand?: string
): Promise<GeminiSearchResult> {
  try {
    const { data, error } = await supabase.functions.invoke('gemini-search', {
      body: { productName, brand }
    });

    if (error) {
      console.error('Gemini search error:', error);
      return { ingredients: '' };
    }

    return data as GeminiSearchResult;
  } catch (e) {
    console.error('searchProductIngredients error:', e);
    return { ingredients: '' };
  }
}
