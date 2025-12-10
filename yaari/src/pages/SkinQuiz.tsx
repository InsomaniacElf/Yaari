import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Droplets, Sun, Wind, Snowflake } from "lucide-react";

export default function SkinQuiz() {
  const navigate = useNavigate();
  const [skinType, setSkinType] = useState("");
  const [location, setLocation] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const skinTypes = [
    { value: "oily", label: "Oily", icon: Droplets, description: "Shiny, prone to breakouts" },
    { value: "dry", label: "Dry", icon: Sun, description: "Tight, flaky, rough texture" },
    { value: "combination", label: "Combination", icon: Wind, description: "Oily T-zone, dry cheeks" },
    { value: "normal", label: "Normal", icon: Snowflake, description: "Balanced, few imperfections" },
    { value: "sensitive", label: "Sensitive", icon: Droplets, description: "Easily irritated, reactive" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!skinType || !location) {
      toast.error("Please complete all fields");
      return;
    }

    setIsLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast.error("Please sign in first");
        navigate("/auth");
        return;
      }

      // Determine climate based on location (simplified - in production use a geocoding API)
      const climate = "temperate"; // Default, could be enhanced with actual climate detection

      // Save skin profile
      const { error } = await supabase
        .from('skin_profiles')
        .insert({
          user_id: user.id,
          skin_type: skinType,
          location,
          climate,
        });

      if (error) throw error;

      toast.success("Profile saved! Let's explore your skincare journey.");
      navigate("/dashboard");
    } catch (error: any) {
      console.error("Error saving skin profile:", error);
      toast.error(error.message || "Failed to save profile");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent/20 to-secondary/30 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-xl">
        <CardHeader className="text-center space-y-2">
          <CardTitle className="text-3xl">Let's Get to Know Your Skin</CardTitle>
          <CardDescription className="text-base">
            Help us personalize your skincare recommendations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-4">
              <Label className="text-lg font-semibold">What's your skin type?</Label>
              <RadioGroup value={skinType} onValueChange={setSkinType} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {skinTypes.map((type) => {
                  const Icon = type.icon;
                  return (
                    <Label
                      key={type.value}
                      htmlFor={type.value}
                      className={`flex flex-col items-center gap-3 p-6 border-2 rounded-xl cursor-pointer transition-all hover:border-primary/50 ${
                        skinType === type.value ? "border-primary bg-primary/5" : "border-border"
                      }`}
                    >
                      <RadioGroupItem value={type.value} id={type.value} className="sr-only" />
                      <Icon className={`h-8 w-8 ${skinType === type.value ? "text-primary" : "text-muted-foreground"}`} />
                      <div className="text-center">
                        <div className="font-semibold">{type.label}</div>
                        <div className="text-xs text-muted-foreground mt-1">{type.description}</div>
                      </div>
                    </Label>
                  );
                })}
              </RadioGroup>
            </div>

            <div className="space-y-3">
              <Label htmlFor="location" className="text-lg font-semibold">
                Where are you located?
              </Label>
              <Input
                id="location"
                type="text"
                placeholder="e.g., Los Angeles, CA or Mumbai, India"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
                className="text-base py-6"
              />
              <p className="text-xs text-muted-foreground">
                Climate affects your skincare needs. We'll provide location-specific recommendations.
              </p>
            </div>

            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/dashboard")}
                className="flex-1"
                disabled={isLoading}
              >
                Skip for Now
              </Button>
              <Button type="submit" className="flex-1" disabled={isLoading}>
                {isLoading ? "Saving..." : "Continue"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
