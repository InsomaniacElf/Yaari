import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Camera, Upload, Loader2, Sparkles, X, Save, Package } from 'lucide-react';
import { analyzeBasicSkin, getAIRecommendations } from '@/lib/skinAnalysis';
import { getSuggestedProductsFromInventory } from '@/lib/productSuggestions';
import { supabaseStorage } from '@/lib/supabaseStorage';
import { Product } from '@/types/product';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface SavedAnalysis {
  id: string;
  timestamp: number;
  imagePreview: string;
  result: any;
  suggestions: string;
}

export default function SkinAnalyzer() {
  const [analyzing, setAnalyzing] = useState(false);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [geminiSuggestions, setGeminiSuggestions] = useState<string>('');
  const [suggestedProducts, setSuggestedProducts] = useState<Product[]>([]);
  const [showRoutineDialog, setShowRoutineDialog] = useState(false);
  const [selectedProductForRoutine, setSelectedProductForRoutine] = useState<Product | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('currentSkinAnalysis');
    if (saved) {
      const data = JSON.parse(saved);
      setImagePreview(data.imagePreview);
      setAnalysisResult(data.result);
      setGeminiSuggestions(data.suggestions || '');
      setSuggestedProducts(data.suggestedProducts || []);
    }
  }, []);

  // Save to localStorage whenever analysis changes
  useEffect(() => {
    if (analysisResult) {
      localStorage.setItem('currentSkinAnalysis', JSON.stringify({
        imagePreview,
        result: analysisResult,
        suggestions: geminiSuggestions,
        suggestedProducts
      }));
    }
  }, [analysisResult, geminiSuggestions, imagePreview, suggestedProducts]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        // Validate minimum resolution as required by API
        if (img.width < 200 || img.height < 200) {
          toast.error('Image too small. Please use a photo at least 200x200px.');
          return;
        }

        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0);

        // Convert to JPEG and keep under 2MB
        let quality = 0.9;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        const maxBytes = 2 * 1024 * 1024;
        while (((dataUrl.length * 3) / 4) > maxBytes && quality > 0.6) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        setImagePreview(dataUrl);
        analyzeImage(dataUrl);
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    img.onerror = () => {
      toast.error('Invalid image file.');
      URL.revokeObjectURL(objectUrl);
    };
    img.src = objectUrl;
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });

      streamRef.current = stream;
      setCameraActive(true);
      // Wait for the next tick to ensure video is in DOM
      setTimeout(async () => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.muted = true;
          videoRef.current.playsInline = true;
          videoRef.current.setAttribute('playsinline', 'true');
          videoRef.current.setAttribute('webkit-playsinline', 'true');
          try {
            await videoRef.current.play();
            console.log("Camera stream playing ✅");
          } catch (err) {
            console.error("Play error:", err);
          }
        }
      }, 100); // slight delay fixes black screen
    } catch (err: any) {
      console.error("Camera access error:", err);
      toast.error("Unable to access camera. Please check your permissions.");
    }
  };

  const captureImage = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(videoRef.current, 0, 0);
      // Use high quality JPEG compression (0.95)
      const imageData = canvas.toDataURL('image/jpeg', 0.95);
      setImagePreview(imageData);
      
      // Stop camera
      const stream = videoRef.current.srcObject as MediaStream;
      stream?.getTracks().forEach(track => track.stop());
      setCameraActive(false);
      
      analyzeImage(imageData);
    }
  };

  const processGeminiOutput = (text: string) => {
    const sections: { [key: string]: string[] } = {
      'Chemical Ingredients': [],
      'Natural Ingredients': [],
      'Product Types': [],
      'Lifestyle Tips': [],
      'Avoid': []
    };
    
    const lines = text.split('\n');
    let currentSection = '';
    
    for (let line of lines) {
      line = line.trim();
      if (!line) continue;
      
      if (line.includes('Chemical Ingredients') && !line.includes('Natural')) {
        currentSection = 'Chemical Ingredients';
      } else if (line.includes('Natural Ingredients')) {
        currentSection = 'Natural Ingredients';
      } else if (line.includes('Product Types')) {
        currentSection = 'Product Types';
      } else if (line.includes('Lifestyle')) {
        currentSection = 'Lifestyle Tips';
      } else if (line.includes('Avoid') || line.includes('Ingredients to Avoid')) {
        currentSection = 'Avoid';
      }
      
      if (currentSection && (line.match(/^[•\-\*]\s/) || line.match(/^\d+\./))) {
        const cleanLine = line
          .replace(/\*\*/g, '')
          .replace(/^[•\-\*]\s*/, '')
          .replace(/^\d+\.\s*/, '')
          .trim();
        if (cleanLine.length > 10 && cleanLine.length < 200) {
          sections[currentSection].push(cleanLine);
        }
      }
    }
    
    return sections;
  };

  const analyzeImage = async (imageData: string) => {
    setAnalyzing(true);
    setGeminiSuggestions('');
    setSuggestedProducts([]);
    
    try {
      // Phase 1: Get basic analysis first
      const basicResult = await analyzeBasicSkin(imageData);
      setAnalysisResult(basicResult);
      
      // Save to skin profile
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase
          .from('skin_profiles')
          .upsert({
            user_id: user.id,
            latest_analysis: basicResult,
          }, { 
            onConflict: 'user_id' 
          });
      }
      
      toast.success('Basic skin analysis complete!');
      setAnalyzing(false);
      
      // Phase 2: Get AI recommendations separately
      setLoadingRecommendations(true);
      const suggestions = await getAIRecommendations(basicResult);
      setGeminiSuggestions(suggestions);
      
      // Phase 3: Get product suggestions from inventory
      const products = await getSuggestedProductsFromInventory(
        basicResult.skinType,
        basicResult.concerns
      );
      setSuggestedProducts(products);
      
      toast.success('AI recommendations loaded!');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Analysis failed. Please try again.';
      toast.error(message);
    } finally {
      setAnalyzing(false);
      setLoadingRecommendations(false);
    }
  };

  const clearAnalysis = () => {
    setImagePreview('');
    setAnalysisResult(null);
    setGeminiSuggestions('');
    setSuggestedProducts([]);
    localStorage.removeItem('currentSkinAnalysis');
    toast.success('Analysis cleared!');
  };

  const saveAnalysis = () => {
    if (!analysisResult) return;
    
    const savedAnalyses: SavedAnalysis[] = JSON.parse(
      localStorage.getItem('savedSkinAnalyses') || '[]'
    );
    
    const newAnalysis: SavedAnalysis = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      imagePreview,
      result: analysisResult,
      suggestions: geminiSuggestions
    };
    
    savedAnalyses.unshift(newAnalysis);
    localStorage.setItem('savedSkinAnalyses', JSON.stringify(savedAnalyses));
    toast.success('Analysis saved to history!');
  };


  const addToRoutine = async (product: Product, routineType: 'AM' | 'PM') => {
    try {
      const routines = await supabaseStorage.getRoutines();
      const routine = routines.find((r) => r.time_of_day === routineType);
      
      if (routine) {
        if (routine.product_ids.includes(product.id)) {
          toast.error(`${product.name} is already in your ${routineType} routine`);
          return;
        }
        await supabaseStorage.updateRoutine(routine.id, {
          product_ids: [...routine.product_ids, product.id]
        });
      } else {
        await supabaseStorage.addRoutine({
          user_id: '',
          name: `${routineType} Routine`,
          time_of_day: routineType,
          product_ids: [product.id],
          display_order: 0,
        });
      }
      toast.success(`Added ${product.name} to ${routineType} routine!`);
      setShowRoutineDialog(false);
      setSelectedProductForRoutine(null);
    } catch (error) {
      toast.error('Failed to add to routine');
    }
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
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">AI Skin Analyzer</h1>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Upload or Capture Image</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <Sparkles className="h-4 w-4" />
              <AlertDescription>
                <p className="font-medium mb-1">For best results:</p>
                <ul className="text-sm space-y-1 list-disc list-inside">
                  <li>Face clearly visible and centered</li>
                  <li>Good, even lighting (avoid harsh shadows)</li>
                  <li>No sunglasses or heavy face covering</li>
                  <li>Face at a natural angle (not tilted)</li>
                  <li>Clean image (no filters or heavy makeup)</li>
                </ul>
              </AlertDescription>
            </Alert>

            <div className="flex gap-4">
              <Button
                onClick={() => fileInputRef.current?.click()}
                className="flex-1"
                variant="outline"
              >
                <Upload className="h-4 w-4 mr-2" />
                Upload Photo
              </Button>
              <Button
                onClick={cameraActive ? captureImage : startCamera}
                className="flex-1"
              >
                <Camera className="h-4 w-4 mr-2" />
                {cameraActive ? 'Capture' : 'Use Camera'}
              </Button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />

            {cameraActive && (
              <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4 right-4">
                  <Alert className="bg-background/90 backdrop-blur">
                    <Camera className="h-4 w-4" />
                    <AlertDescription>
                      Position your face in the center and ensure good lighting
                    </AlertDescription>
                  </Alert>
                </div>
                <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
                  <Button 
                    onClick={() => {
                      const stream = streamRef.current || (videoRef.current?.srcObject as MediaStream);
                      stream?.getTracks().forEach(track => track.stop());
                      if (videoRef.current) {
                        videoRef.current.srcObject = null;
                      }
                      streamRef.current = null;
                      setCameraActive(false);
                    }}
                    size="lg"
                    variant="outline"
                    className="shadow-lg"
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={captureImage}
                    size="lg"
                    className="shadow-lg"
                  >
                    <Camera className="h-5 w-5 mr-2" />
                    Capture Photo
                  </Button>
                </div>
              </div>
            )}

            {imagePreview && !cameraActive && (
              <div className="relative">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-full rounded-lg"
                />
                {analyzing && (
                  <div className="absolute inset-0 bg-background/80 flex items-center justify-center rounded-lg">
                    <Loader2 className="h-8 w-8 animate-spin" />
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {analysisResult && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Analysis Results</CardTitle>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={saveAnalysis}>
                    <Save className="h-4 w-4 mr-2" />
                    Save
                  </Button>
                  <Button size="sm" variant="outline" onClick={clearAnalysis}>
                    <X className="h-4 w-4 mr-2" />
                    Clear
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Skin Type</h3>
                <Badge variant="secondary">{analysisResult.skinType}</Badge>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Detected Concerns</h3>
                <div className="space-y-2">
                  {analysisResult.concerns.map((concern: any, idx: number) => (
                    <Alert key={idx}>
                      <AlertDescription>
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-medium">{concern.issue}</p>
                            <p className="text-sm text-muted-foreground">
                              {concern.description}
                            </p>
                          </div>
                          <Badge variant={getSeverityColor(concern.severity)}>
                            {concern.severity}
                          </Badge>
                        </div>
                      </AlertDescription>
                    </Alert>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Skin Metrics</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="p-2 bg-secondary rounded">
                    <p className="text-muted-foreground">Hydration</p>
                    <p className="font-semibold">{analysisResult.metrics.hydration}%</p>
                  </div>
                  <div className="p-2 bg-secondary rounded">
                    <p className="text-muted-foreground">Elasticity</p>
                    <p className="font-semibold">{analysisResult.metrics.elasticity}%</p>
                  </div>
                  <div className="p-2 bg-secondary rounded">
                    <p className="text-muted-foreground">Texture</p>
                    <p className="font-semibold">{analysisResult.metrics.texture}%</p>
                  </div>
                  <div className="p-2 bg-secondary rounded">
                    <p className="text-muted-foreground">Radiance</p>
                    <p className="font-semibold">{analysisResult.metrics.radiance}%</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {(geminiSuggestions || loadingRecommendations) && (
        <div className="mt-6">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-bold">AI-Powered Recommendations</h2>
          </div>
          
          {loadingRecommendations ? (
            <Card>
              <CardContent className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin" />
              </CardContent>
            </Card>
          ) : (
            <>
              {(() => {
                const sections = processGeminiOutput(geminiSuggestions);
                return (
                  <>
                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">Chemical Ingredients</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ul className="space-y-2">
                            {sections['Chemical Ingredients']?.slice(0, 5).map((item, idx) => (
                              <li key={idx} className="text-sm flex items-start gap-2">
                                <span className="text-primary mt-1">•</span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">Natural Ingredients</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ul className="space-y-2">
                            {sections['Natural Ingredients']?.slice(0, 5).map((item, idx) => (
                              <li key={idx} className="text-sm flex items-start gap-2">
                                <span className="text-primary mt-1">•</span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </CardContent>
                      </Card>
                    </div>

                    <Card className="mb-4">
                      <CardHeader>
                        <CardTitle className="text-lg">Recommended Product Types</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {sections['Product Types']?.slice(0, 5).map((item, idx) => (
                            <li key={idx} className="text-sm flex items-start gap-2">
                              <span className="text-primary mt-1">•</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>

                    <div className="grid md:grid-cols-2 gap-4">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">Lifestyle Tips</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ul className="space-y-2">
                            {sections['Lifestyle Tips']?.slice(0, 5).map((item, idx) => (
                              <li key={idx} className="text-sm flex items-start gap-2">
                                <span className="text-primary mt-1">•</span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">Ingredients to Avoid</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ul className="space-y-2">
                            {sections['Avoid']?.slice(0, 5).map((item, idx) => (
                              <li key={idx} className="text-sm flex items-start gap-2">
                                <span className="text-destructive mt-1">•</span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </CardContent>
                      </Card>
                    </div>
                  </>
                );
              })()}
            </>
          )}
        </div>
      )}

      {suggestedProducts.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Recommended Products from Your Inventory
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {suggestedProducts.map((product) => (
                <Card key={product.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <h4 className="font-semibold mb-1">{product.name}</h4>
                    <p className="text-sm text-muted-foreground mb-2">{product.brand}</p>
                    <div className="flex items-center justify-between">
                      <Badge variant="secondary" className="text-xs">{product.category}</Badge>
                      <Button 
                        size="sm" 
                        onClick={() => {
                          setSelectedProductForRoutine(product);
                          setShowRoutineDialog(true);
                        }}
                      >
                        Add to Routine
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Routine Selection Dialog */}
      {showRoutineDialog && selectedProductForRoutine && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Add to Routine</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Add <strong>{selectedProductForRoutine.name}</strong> to which routine?
              </p>
              <div className="flex gap-3">
                <Button 
                  className="flex-1" 
                  onClick={() => addToRoutine(selectedProductForRoutine, 'AM')}
                >
                  AM Routine
                </Button>
                <Button 
                  className="flex-1" 
                  onClick={() => addToRoutine(selectedProductForRoutine, 'PM')}
                >
                  PM Routine
                </Button>
              </div>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => {
                  setShowRoutineDialog(false);
                  setSelectedProductForRoutine(null);
                }}
              >
                Cancel
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
