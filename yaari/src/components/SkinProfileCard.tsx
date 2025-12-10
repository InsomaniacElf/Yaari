import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Droplets, MapPin, Calendar, Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";

export function SkinProfileCard() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('skin_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      setProfile(data);
    } catch (error) {
      console.error('Error loading skin profile:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-muted rounded w-3/4"></div>
            <div className="h-4 bg-muted rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!profile) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Skin Profile</CardTitle>
          <CardDescription>Complete your skin profile for personalized recommendations</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={() => navigate('/skin-quiz')} className="w-full">
            Complete Skin Quiz
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Eye className="h-5 w-5" />
          Your Skin Profile
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2">
          <Droplets className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Skin Type:</span>
          <Badge variant="secondary" className="capitalize">{profile.skin_type}</Badge>
        </div>

        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Location:</span>
          <span className="text-sm font-medium">{profile.location}</span>
        </div>

        {profile.latest_analysis && (
          <div className="pt-3 border-t">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Latest Analysis</span>
            </div>
            <div className="text-sm">
              <p className="font-medium">Type: {profile.latest_analysis.skinType}</p>
              {profile.latest_analysis.concerns && profile.latest_analysis.concerns.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {profile.latest_analysis.concerns.slice(0, 3).map((concern: any, idx: number) => (
                    <Badge key={idx} variant="outline" className="text-xs">
                      {concern.issue}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/skin-analyzer')}
          className="w-full mt-2"
        >
          Update Analysis
        </Button>
      </CardContent>
    </Card>
  );
}
