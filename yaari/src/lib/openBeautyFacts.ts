export interface OpenBeautyProduct {
  product_name?: string;
  brands?: string;
  categories?: string;
  ingredients_text?: string;
  image_url?: string;
  code?: string;
}

export async function lookupOpenBeautyFacts(barcode: string): Promise<OpenBeautyProduct | null> {
  try {
    const response = await fetch(`https://world.openbeautyfacts.org/api/v2/product/${barcode}.json`);
    
    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    
    if (data.status === 1 && data.product) {
      return data.product;
    }
    
    return null;
  } catch (error) {
    console.error('Error looking up Open Beauty Facts:', error);
    return null;
  }
}
