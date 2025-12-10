import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Trash2, Sparkles } from 'lucide-react';
import { format } from 'date-fns';

interface SavedAnalysis {
  id: string;
  timestamp: number;
  imagePreview: string;
  result: any;
  suggestions: string;
}

export default function History() {
  const [savedAnalyses, setSavedAnalyses] = useState<SavedAnalysis[]>([]);

  useEffect(() => {
    loadAnalyses();
  }, []);

  const loadAnalyses = () => {
    const saved = localStorage.getItem('savedSkinAnalyses');
    if (saved) {
      setSavedAnalyses(JSON.parse(saved));
    }
  };

  const deleteAnalysis = (id: string) => {
    const filtered = savedAnalyses.filter(a => a.id !== id);
    setSavedAnalyses(filtered);
    localStorage.setItem('savedSkinAnalyses', JSON.stringify(filtered));
  };

  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'high':
      case 'severe':
        return 'destructive';
      case 'medium':
      case 'moderate':
        return 'secondary';
      default:
        return 'default';
    }
  };

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Skin Analysis History</h1>
        <p className="text-muted-foreground">View your saved skin analyses</p>
      </div>

      {savedAnalyses.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="flex flex-col items-center justify-center text-center">
              <Calendar className="h-16 w-16 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Saved Analyses</h3>
              <p className="text-muted-foreground max-w-md">
                Go to the Skin Analyzer page to analyze your skin and save results here.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {savedAnalyses.map((analysis) => (
            <Card key={analysis.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    {format(new Date(analysis.timestamp), 'PPpp')}
                  </CardTitle>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => deleteAnalysis(analysis.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <img
                      src={analysis.imagePreview}
                      alt="Skin analysis"
                      className="w-full rounded-lg mb-4"
                    />
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-semibold mb-2">Skin Type</h3>
                      <Badge variant="secondary">{analysis.result.skinType}</Badge>
                    </div>

                    <div>
                      <h3 className="font-semibold mb-2">Detected Concerns</h3>
                      <div className="space-y-2">
                        {analysis.result.concerns.map((concern: any, idx: number) => (
                          <div key={idx} className="text-sm p-2 bg-secondary rounded">
                            <div className="flex items-start justify-between">
                              <div>
                                <p className="font-medium">{concern.issue}</p>
                                <p className="text-muted-foreground">
                                  {concern.description}
                                </p>
                              </div>
                              <Badge variant={getSeverityColor(concern.severity)} className="ml-2">
                                {concern.severity}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="font-semibold mb-2">Skin Metrics</h3>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="p-2 bg-secondary rounded">
                          <p className="text-muted-foreground">Hydration</p>
                          <p className="font-semibold">{analysis.result.metrics.hydration}%</p>
                        </div>
                        <div className="p-2 bg-secondary rounded">
                          <p className="text-muted-foreground">Elasticity</p>
                          <p className="font-semibold">{analysis.result.metrics.elasticity}%</p>
                        </div>
                        <div className="p-2 bg-secondary rounded">
                          <p className="text-muted-foreground">Texture</p>
                          <p className="font-semibold">{analysis.result.metrics.texture}%</p>
                        </div>
                        <div className="p-2 bg-secondary rounded">
                          <p className="text-muted-foreground">Radiance</p>
                          <p className="font-semibold">{analysis.result.metrics.radiance}%</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {analysis.suggestions && (
                  <div className="mt-6">
                    <h3 className="font-semibold mb-2 flex items-center gap-2">
                      <Sparkles className="h-4 w-4" />
                      AI Recommendations
                    </h3>
                    <div className="p-4 bg-secondary rounded-lg">
                      <div className="text-sm whitespace-pre-wrap leading-relaxed">
                        {analysis.suggestions}
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
