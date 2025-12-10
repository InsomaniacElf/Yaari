import { supabaseStorage } from './supabaseStorage';
import { Product } from '@/types/product';

interface SkinConcern {
  issue: string;
  description: string;
  severity: 'Low' | 'Medium' | 'High';
}

export async function getSuggestedProductsFromInventory(
  skinType: string,
  concerns: SkinConcern[]
): Promise<Product[]> {
  try {
    const allProducts = await supabaseStorage.getProducts();
    
    // Filter out archived and wishlist items
    const activeProducts = allProducts.filter(
      p => !p.is_archived && !p.is_wishlist
    );

    // Create concern keywords for matching
    const concernKeywords = concerns.map(c => c.issue.toLowerCase());
    const skinTypeKeyword = skinType.toLowerCase();

    // Score products based on relevance
    const scoredProducts = activeProducts.map(product => {
      let score = 0;
      
      // Category matching
      const category = product.category?.toLowerCase() || '';
      
      // Skintype-based scoring
      if (skinTypeKeyword === 'oily' && (category.includes('cleanser') || category.includes('toner'))) score += 3;
      if (skinTypeKeyword === 'dry' && (category.includes('moisturizer') || category.includes('serum'))) score += 3;
      if (skinTypeKeyword === 'sensitive' && category.includes('gentle')) score += 3;
      
      // Concern-based scoring
      concernKeywords.forEach(concern => {
        if (product.name.toLowerCase().includes(concern)) score += 5;
        if (category.includes(concern)) score += 3;
        
        // Check ingredients
        product.ingredients?.forEach(ing => {
          if (ing.toLowerCase().includes(concern)) score += 2;
        });
      });

      // Common beneficial matches
      if (concernKeywords.includes('acne') && (
        category.includes('cleanser') || 
        category.includes('treatment')
      )) score += 2;

      if (concernKeywords.includes('dryness') && (
        category.includes('moisturizer') || 
        category.includes('serum') ||
        category.includes('oil')
      )) score += 2;

      if (concernKeywords.includes('aging') && (
        category.includes('serum') || 
        category.includes('eye')
      )) score += 2;

      return { product, score };
    });

    // Sort by score and return top 5
    const suggested = scoredProducts
      .filter(p => p.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map(p => p.product);

    // Fallback: if no scored matches, return most recent active products
    if (suggested.length === 0) {
      return activeProducts.slice(0, 5);
    }

    return suggested;
  } catch (error) {
    console.error('Error getting product suggestions:', error);
    return [];
  }
}
