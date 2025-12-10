export interface SkinAnalysisResult {
  skinType: string;
  concerns: {
    issue: string;
    description: string;
    severity: 'Low' | 'Medium' | 'High';
  }[];
  metrics: {
    hydration: number;
    elasticity: number;
    texture: number;
    radiance: number;
  };
  geminiSuggestions: string;
}

// Real AI-powered skin analysis using AILabTools
async function callAILabSkinAnalysis(imageData: string): Promise<Omit<SkinAnalysisResult, 'geminiSuggestions'>> {
  try {
    const { supabase } = await import("@/integrations/supabase/client");
    
    const { data, error } = await supabase.functions.invoke('ailab-skin-analysis', {
      body: { imageData }
    });

    if (error) {
      console.error('AILab skin analysis error:', error);
      throw new Error('Unable to analyze skin. Please try again.');
    }

    if (data.error) {
      console.error('AILab API error:', data.error);
      throw new Error(data.error);
    }

    return {
      skinType: data.skinType,
      concerns: data.concerns,
      metrics: data.metrics,
    };
  } catch (error) {
    console.error('Skin analysis error:', error);
    throw error;
  }
}

async function getGeminiRecommendations(analysisData: Omit<SkinAnalysisResult, 'geminiSuggestions'>): Promise<string> {
  try {
    const { supabase } = await import("@/integrations/supabase/client");
    
    const { data, error } = await supabase.functions.invoke('ai-recommendations', {
      body: {
        mode: 'skinRecommendations',
        analysis: analysisData
      }
    });

    if (error) {
      if (error.message?.includes('429')) {
        return 'Rate limit exceeded. Please wait a minute and retry.';
      }
      return 'Unable to generate recommendations. Please try again.';
    }

    return data?.suggestions || 'Unable to generate recommendations at this time.';
  } catch (error) {
    console.error('Skin analysis error:', error);
    return 'Unable to generate recommendations. Please try again.';
  }
}

// Split into two functions for separate loading
export async function analyzeBasicSkin(imageData: string): Promise<Omit<SkinAnalysisResult, 'geminiSuggestions'>> {
  return await callAILabSkinAnalysis(imageData);
}

export async function getAIRecommendations(basicAnalysis: Omit<SkinAnalysisResult, 'geminiSuggestions'>): Promise<string> {
  return await getGeminiRecommendations(basicAnalysis);
}
