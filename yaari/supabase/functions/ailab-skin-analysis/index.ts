import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const AILAB_API_KEY = Deno.env.get("AILAB_API_KEY");
    if (!AILAB_API_KEY) throw new Error("AILAB_API_KEY is not configured");

    const { imageData } = await req.json();
    
    if (!imageData) {
      return new Response(JSON.stringify({ error: "Image data is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Convert base64 to blob for multipart/form-data
    const base64Data = imageData.split(',')[1] || imageData;
    const binaryData = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));
    const blob = new Blob([binaryData], { type: 'image/jpeg' });

    // Create FormData
    const formData = new FormData();
    formData.append('image', blob, 'skin-image.jpg');

    console.log('Calling AILabTools API...');

    const response = await fetch('https://www.ailabapi.com/api/portrait/analysis/skin-analysis', {
      method: 'POST',
      headers: {
        'ailabapi-api-key': AILAB_API_KEY,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AILabTools API error:', response.status, errorText);
      
      let errorMessage = `AILabTools API error: ${response.status}`;
      
      try {
        const errorData = JSON.parse(errorText);
        if (errorData.error_detail?.code === 'ERROR_FACE_UNRECOGNIZABLE') {
          errorMessage = 'Unable to detect a face in the image. Please ensure:\n• Your face is clearly visible\n• Good lighting conditions\n• Face is centered and not at extreme angles\n• No heavy occlusions (hair, hands, sunglasses)';
        } else if (errorData.error_msg) {
          errorMessage = errorData.error_msg;
        }
      } catch (e) {
        // Use default error message if parsing fails
      }
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      
      return new Response(JSON.stringify({ error: errorMessage }), {
        status: response.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    console.log('AILabTools response received');

    // Check for API errors in response
    if (data.error_code !== 0) {
      console.error('AILabTools error in response:', data.error_msg);
      return new Response(JSON.stringify({ 
        error: data.error_msg || 'Analysis failed',
        details: data.error_detail 
      }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Transform AILabTools response to our format
    const result = data.result;
    
    // Determine skin type
    const skinTypeMap = ['Oily', 'Dry', 'Normal', 'Combination'];
    const skinType = skinTypeMap[result.skin_type?.skin_type ?? 2] || 'Normal';

    // Collect concerns
    const concerns = [];
    
    if (result.acne?.value === 1) {
      concerns.push({
        issue: 'Acne',
        description: 'Active breakouts detected',
        severity: result.acne.confidence > 0.7 ? 'High' : 'Medium'
      });
    }
    
    if (result.dark_circle?.value === 1) {
      concerns.push({
        issue: 'Dark Circles',
        description: 'Pigmentation around eye area',
        severity: result.dark_circle.confidence > 0.7 ? 'Medium' : 'Low'
      });
    }
    
    if (result.forehead_wrinkle?.value === 1 || result.crows_feet?.value === 1 || result.eye_finelines?.value === 1) {
      concerns.push({
        issue: 'Fine Lines & Wrinkles',
        description: 'Signs of aging detected',
        severity: 'Medium'
      });
    }
    
    if (result.pores_forehead?.value === 1 || result.pores_left_cheek?.value === 1 || result.pores_right_cheek?.value === 1) {
      concerns.push({
        issue: 'Enlarged Pores',
        description: 'Visible pores detected',
        severity: 'Low'
      });
    }
    
    if (result.skin_spot?.value === 1) {
      concerns.push({
        issue: 'Hyperpigmentation',
        description: 'Dark spots detected',
        severity: 'Medium'
      });
    }
    
    if (result.blackhead?.value === 1) {
      concerns.push({
        issue: 'Blackheads',
        description: 'Blackheads detected',
        severity: 'Low'
      });
    }
    
    if (result.eye_pouch?.value === 1) {
      concerns.push({
        issue: 'Eye Bags',
        description: 'Puffiness under eyes',
        severity: 'Low'
      });
    }

    // If no concerns detected, add a positive note
    if (concerns.length === 0) {
      concerns.push({
        issue: 'Healthy Skin',
        description: 'No major concerns detected',
        severity: 'Low'
      });
    }

    // Calculate metrics (0-100 scale)
    // Higher is better for these metrics
    const metrics = {
      hydration: result.skin_type?.skin_type === 1 ? 40 : 75, // Dry skin = low hydration
      elasticity: result.forehead_wrinkle?.value === 1 ? 60 : 80,
      texture: result.pores_forehead?.value === 1 ? 65 : 85,
      radiance: result.skin_spot?.value === 1 ? 60 : 80,
    };

    return new Response(JSON.stringify({ 
      skinType,
      concerns,
      metrics,
      rawData: result // Include raw data for debugging
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (e) {
    console.error("ailab-skin-analysis error:", e);
    return new Response(JSON.stringify({ 
      error: e instanceof Error ? e.message : "Unknown error" 
    }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
