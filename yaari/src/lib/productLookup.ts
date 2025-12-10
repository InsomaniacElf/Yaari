import { supabaseStorage } from "./supabaseStorage";
import { lookupBarcode } from "./barcodeApi";
import { lookupOpenBeautyFacts } from "./openBeautyFacts";

export interface ProductLookupResult {
  name: string;
  brand?: string;
  category?: string;
  ingredients?: string[];
  image_url?: string;
  description?: string;
  pao?: number;
  source: 'catalogue' | 'open_beauty_facts' | 'barcode_api' | 'not_found';
}

/**
 * Looks up product information in this order:
 * 1. Check product catalogue (shared database)
 * 2. Try Open Beauty Facts API
 * 3. Try Barcode Lookup API
 * 
 * If found via external API, saves to catalogue for future use
 */
export async function lookupProduct(barcode: string): Promise<ProductLookupResult> {
  // First, check our product catalogue
  const catalogueProduct = await supabaseStorage.getCatalogueProductByBarcode(barcode);
  
  if (catalogueProduct) {
    return {
      name: catalogueProduct.name,
      brand: catalogueProduct.brand,
      category: catalogueProduct.category,
      ingredients: catalogueProduct.ingredients,
      image_url: catalogueProduct.image_url,
      description: catalogueProduct.description,
      pao: catalogueProduct.pao,
      source: 'catalogue'
    };
  }

  // Try Open Beauty Facts
  const openBeautyProduct = await lookupOpenBeautyFacts(barcode);
  
  if (openBeautyProduct?.product_name) {
    const result: ProductLookupResult = {
      name: openBeautyProduct.product_name,
      brand: openBeautyProduct.brands,
      category: openBeautyProduct.categories,
      ingredients: openBeautyProduct.ingredients_text 
        ? openBeautyProduct.ingredients_text.split(',').map(i => i.trim())
        : [],
      image_url: openBeautyProduct.image_url,
      source: 'open_beauty_facts'
    };

    // Save to catalogue for future use
    try {
      await supabaseStorage.addCatalogueProduct({
        barcode,
        name: result.name,
        brand: result.brand,
        category: result.category,
        ingredients: result.ingredients,
        image_url: result.image_url
      });
    } catch (error) {
      console.error('Failed to save to catalogue:', error);
    }

    return result;
  }

  // Try Barcode Lookup API
  try {
    const barcodeProduct = await lookupBarcode(barcode);
    
    if (barcodeProduct?.title) {
      const result: ProductLookupResult = {
        name: barcodeProduct.title,
        brand: barcodeProduct.brand || barcodeProduct.manufacturer,
        category: barcodeProduct.category,
        ingredients: barcodeProduct.ingredients 
          ? barcodeProduct.ingredients.split(',').map(i => i.trim())
          : [],
        image_url: barcodeProduct.images?.[0],
        description: barcodeProduct.description,
        source: 'barcode_api'
      };

      // Save to catalogue
      try {
        await supabaseStorage.addCatalogueProduct({
          barcode,
          name: result.name,
          brand: result.brand,
          category: result.category,
          ingredients: result.ingredients,
          image_url: result.image_url,
          description: result.description
        });
      } catch (error) {
        console.error('Failed to save to catalogue:', error);
      }

      return result;
    }
  } catch (error) {
    console.error('Barcode API failed:', error);
  }

  // Not found anywhere
  return {
    name: 'Unknown Product',
    source: 'not_found'
  };
}
