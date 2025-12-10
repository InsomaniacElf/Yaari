import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { barcode } = await req.json();
    
    // Validate barcode input
    if (!barcode || typeof barcode !== 'string') {
      return new Response(JSON.stringify({ error: 'Barcode is required and must be a string' }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Validate barcode format and length
    if (barcode.length > 50 || !/^[A-Z0-9\s]+$/i.test(barcode)) {
      return new Response(JSON.stringify({ error: 'Invalid barcode format (alphanumeric only, max 50 chars)' }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const BARCODELOOKUP_API_KEY = Deno.env.get("BARCODELOOKUP_API_KEY");
    if (!BARCODELOOKUP_API_KEY) {
      throw new Error("BARCODELOOKUP_API_KEY is not configured");
    }

    // Normalize barcode - remove "EAN " prefix if present and trim
    const normalizedBarcode = barcode.replace(/^EAN\s+/i, '').trim();
    
    console.log('Looking up barcode:', normalizedBarcode);
    
    const url = `https://api.barcodelookup.com/v3/products?barcode=${encodeURIComponent(normalizedBarcode)}&key=${BARCODELOOKUP_API_KEY}`;
    console.log('Fetching from BarcodeLookup API...');
    
    const response = await fetch(url);
    
    console.log('Response status:', response.status);
    
    // Handle 404 as "product not found" rather than an error
    if (response.status === 404) {
      console.log('Product not found in BarcodeLookup database');
      return new Response(JSON.stringify({ product: null }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('BarcodeLookup API Error:', errorText);
      return new Response(JSON.stringify({ 
        error: `BarcodeLookup API returned ${response.status}: ${errorText}` 
      }), {
        status: response.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    
    const data = await response.json();
    console.log('API Response received');
    
    if (data.products && data.products.length > 0) {
      return new Response(JSON.stringify({ product: data.products[0] }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    
    return new Response(JSON.stringify({ product: null }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error('Error in barcode-lookup:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
