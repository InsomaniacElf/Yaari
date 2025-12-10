import { supabase } from "@/integrations/supabase/client";
import { IngredientIssue } from "@/types/product";
import { toast } from "sonner";

export async function analyzeIngredients(ingredients: string[]): Promise<IngredientIssue[]> {
  try {
    const { data, error } = await supabase.functions.invoke('ai-recommendations', {
      body: { mode: "analyzeIngredients", ingredients }
    });

    if (error) {
      throw error;
    }

    return (data as IngredientIssue[]) ?? [];
  } catch (e) {
    console.error("analyzeIngredients error:", e);
    toast.error("Analysis Error", {
      description: e instanceof Error ? e.message : "An unexpected error occurred",
    });
    return [];
  }
}

export async function checkRoutineConflicts(productNames: string[]): Promise<string[]> {
  try {
    const { data, error } = await supabase.functions.invoke('ai-recommendations', {
      body: { mode: "checkRoutineConflicts", productNames }
    });

    if (error) {
      throw error;
    }

    return (data as string[]) ?? [];
  } catch (e) {
    console.error("checkRoutineConflicts error:", e);
    toast.error("Analysis Error", {
      description: e instanceof Error ? e.message : "An unexpected error occurred",
    });
    return [];
  }
}

