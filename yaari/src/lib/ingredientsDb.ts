import { supabase } from "@/integrations/supabase/client";

export interface Ingredient {
  id: string;
  cosing_ref_no: string | null;
  inci_name: string;
  function: string | null;
  description: string | null;
  cas_no: string | null;
  created_at: string;
}

export async function searchIngredients(query: string, limit: number = 20): Promise<Ingredient[]> {
  try {
    const { data, error } = await supabase
      .from('ingredients')
      .select('*')
      .ilike('inci_name', `%${query}%`)
      .limit(limit);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error searching ingredients:', error);
    return [];
  }
}

export async function getIngredientsByFunction(functionType: string, limit: number = 20): Promise<Ingredient[]> {
  try {
    const { data, error } = await supabase
      .from('ingredients')
      .select('*')
      .ilike('function', `%${functionType}%`)
      .limit(limit);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching ingredients by function:', error);
    return [];
  }
}

export async function getRecommendedIngredients(skinType: string): Promise<Ingredient[]> {
  const functionMap: { [key: string]: string[] } = {
    oily: ['ANTI-SEBUM', 'ASTRINGENT', 'SKIN CONDITIONING'],
    dry: ['EMOLLIENT', 'HUMECTANT', 'SKIN CONDITIONING'],
    combination: ['SKIN CONDITIONING', 'MOISTURISING'],
    normal: ['SKIN PROTECTING', 'ANTIOXIDANT', 'SKIN CONDITIONING'],
    sensitive: ['SOOTHING', 'ANTI-INFLAMMATORY', 'SKIN PROTECTING'],
  };

  const functions = functionMap[skinType.toLowerCase()] || ['SKIN CONDITIONING'];
  const allIngredients: Ingredient[] = [];

  for (const func of functions) {
    const ingredients = await getIngredientsByFunction(func, 10);
    allIngredients.push(...ingredients);
  }

  return allIngredients;
}
