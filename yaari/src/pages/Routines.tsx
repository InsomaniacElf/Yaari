import { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { Product, Routine } from '@/types/product';
import { supabaseStorage } from '@/lib/supabaseStorage';
import { checkRoutineConflicts } from '@/lib/gemini';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Plus, Trash2, AlertTriangle, Loader2, Share2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ShareRoutineDialog } from '@/components/ShareRoutineDialog';

export default function Routines() {
  const [products, setProducts] = useState<Product[]>([]);
  const [amRoutine, setAmRoutine] = useState<string[]>([]);
  const [pmRoutine, setPmRoutine] = useState<string[]>([]);
  const [conflicts, setConflicts] = useState<string[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [shareRoutineType, setShareRoutineType] = useState<'AM' | 'PM'>('AM');
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const loadedProducts = await supabaseStorage.getProducts();
    setProducts(loadedProducts);

    const routines = await supabaseStorage.getRoutines();
    const am = routines.find((r) => r.time_of_day === 'AM');
    const pm = routines.find((r) => r.time_of_day === 'PM');

    setAmRoutine(am?.product_ids || []);
    setPmRoutine(pm?.product_ids || []);
  };

  const saveRoutine = async (time_of_day: 'AM' | 'PM', product_ids: string[]) => {
    const routines = await supabaseStorage.getRoutines();
    const existing = routines.find((r) => r.time_of_day === time_of_day);

    if (existing) {
      await supabaseStorage.updateRoutine(existing.id, { product_ids });
    } else {
      await supabaseStorage.addRoutine({
        user_id: '',
        name: `${time_of_day} Routine`,
        time_of_day,
        product_ids,
        display_order: 0,
      });
    }
  };

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const { source, destination } = result;

    // Don't allow reordering in available list
    if (source.droppableId === 'available' && destination.droppableId === 'available') {
      return;
    }

    // Moving from available to routine
    if (source.droppableId === 'available') {
      const productId = availableProducts[source.index].id;
      
      if (destination.droppableId === 'am') {
        const newAmRoutine = [...amRoutine];
        newAmRoutine.splice(destination.index, 0, productId);
        setAmRoutine(newAmRoutine);
        saveRoutine('AM', newAmRoutine);
      } else if (destination.droppableId === 'pm') {
        const newPmRoutine = [...pmRoutine];
        newPmRoutine.splice(destination.index, 0, productId);
        setPmRoutine(newPmRoutine);
        saveRoutine('PM', newPmRoutine);
      }
      return;
    }

    if (source.droppableId === destination.droppableId) {
      // Reordering within the same list
      const items = source.droppableId === 'am' ? [...amRoutine] : [...pmRoutine];
      const [removed] = items.splice(source.index, 1);
      items.splice(destination.index, 0, removed);

      if (source.droppableId === 'am') {
        setAmRoutine(items);
        saveRoutine('AM', items);
      } else {
        setPmRoutine(items);
        saveRoutine('PM', items);
      }
    } else {
      // Moving between AM and PM lists
      const sourceItems = source.droppableId === 'am' ? [...amRoutine] : [...pmRoutine];
      const destItems = destination.droppableId === 'am' ? [...amRoutine] : [...pmRoutine];

      const [removed] = sourceItems.splice(source.index, 1);
      destItems.splice(destination.index, 0, removed);

      if (source.droppableId === 'am') {
        setAmRoutine(sourceItems);
        setPmRoutine(destItems);
        saveRoutine('AM', sourceItems);
        saveRoutine('PM', destItems);
      } else {
        setAmRoutine(destItems);
        setPmRoutine(sourceItems);
        saveRoutine('AM', destItems);
        saveRoutine('PM', sourceItems);
      }
    }
  };

  const analyzeRoutine = async (timeOfDay: 'AM' | 'PM') => {
    const routine = timeOfDay === 'AM' ? amRoutine : pmRoutine;
    if (routine.length < 2) {
      toast({ title: 'Add at least 2 products to analyze conflicts' });
      return;
    }

    setAnalyzing(true);
    const productNames = routine
      .map((id) => products.find((p) => p.id === id)?.name)
      .filter(Boolean) as string[];

    try {
      const detectedConflicts = await checkRoutineConflicts(productNames);
      setConflicts(detectedConflicts);
      
      if (detectedConflicts.length === 0) {
        toast({ title: 'No conflicts detected!', description: 'Your routine looks good.' });
      }
    } catch (error) {
      toast({ 
        title: 'Analysis failed', 
        description: 'Could not analyze routine. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const removeFromRoutine = (timeOfDay: 'AM' | 'PM', productId: string) => {
    if (timeOfDay === 'AM') {
      const updated = amRoutine.filter((id) => id !== productId);
      setAmRoutine(updated);
      saveRoutine('AM', updated);
    } else {
      const updated = pmRoutine.filter((id) => id !== productId);
      setPmRoutine(updated);
      saveRoutine('PM', updated);
    }
  };

  const availableProducts = products; // Allow products to be used in multiple routines

  const renderProduct = (productId: string, index: number, timeOfDay: 'AM' | 'PM') => {
    const product = products.find((p) => p.id === productId);
    if (!product) return null;

    return (
      <Draggable draggableId={productId} index={index} key={productId}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.draggableProps}
            {...provided.dragHandleProps}
            className={`flex items-center justify-between p-3 bg-card border rounded-lg mb-2 ${
              snapshot.isDragging ? 'shadow-lg' : ''
            }`}
          >
            <div className="flex-1">
              <p className="font-medium">{product.name}</p>
              <p className="text-sm text-muted-foreground">{product.category}</p>
            </div>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => removeFromRoutine(timeOfDay, productId)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        )}
      </Draggable>
    );
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Routine Designer</h1>

      {conflicts.length > 0 && (
        <Alert className="mb-6 border-orange-500">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <p className="font-medium mb-2">Potential Conflicts Detected:</p>
            <ul className="list-disc list-inside space-y-1">
              {conflicts.map((conflict, idx) => (
                <li key={idx} className="text-sm">
                  {conflict}
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Morning Routine</CardTitle>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => analyzeRoutine('AM')}
                    disabled={analyzing || amRoutine.length < 2}
                  >
                    {analyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Analyze'}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => { setShareRoutineType('AM'); setShareDialogOpen(true); }}
                    disabled={amRoutine.length === 0}
                  >
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Droppable droppableId="am">
                {(provided) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className="min-h-[200px]"
                  >
                    {amRoutine.length === 0 ? (
                      <p className="text-center text-muted-foreground py-8">
                        Drag products here
                      </p>
                    ) : (
                      amRoutine.map((productId, index) => renderProduct(productId, index, 'AM'))
                    )}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Evening Routine</CardTitle>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => analyzeRoutine('PM')}
                    disabled={analyzing || pmRoutine.length < 2}
                  >
                    {analyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Analyze'}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => { setShareRoutineType('PM'); setShareDialogOpen(true); }}
                    disabled={pmRoutine.length === 0}
                  >
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Droppable droppableId="pm">
                {(provided) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className="min-h-[200px]"
                  >
                    {pmRoutine.length === 0 ? (
                      <p className="text-center text-muted-foreground py-8">
                        Drag products here
                      </p>
                    ) : (
                      pmRoutine.map((productId, index) => renderProduct(productId, index, 'PM'))
                    )}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </CardContent>
          </Card>
        </div>

        <Card>
        <CardHeader>
          <CardTitle>Available Products</CardTitle>
        </CardHeader>
        <CardContent>
          <Droppable droppableId="available">
            {(provided) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className="grid grid-cols-1 md:grid-cols-3 gap-3"
              >
                {availableProducts.length === 0 ? (
                  <p className="text-muted-foreground col-span-3 text-center py-4">
                    All products are in routines
                  </p>
                ) : (
                  availableProducts.map((product, index) => (
                    <Draggable draggableId={product.id} index={index} key={product.id}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className={`p-3 bg-secondary rounded-lg cursor-move ${
                            snapshot.isDragging ? 'opacity-50' : ''
                          }`}
                        >
                          <p className="font-medium">{product.name}</p>
                          <Badge variant="outline" className="mt-1">
                            {product.category}
                          </Badge>
                        </div>
                      )}
                    </Draggable>
                  ))
                )}
                {provided.placeholder}
          </div>
        )}
      </Droppable>
    </CardContent>
  </Card>
      </DragDropContext>

      <ShareRoutineDialog
        open={shareDialogOpen}
        onClose={() => setShareDialogOpen(false)}
        routineName={shareRoutineType === 'AM' ? 'Morning Routine' : 'Evening Routine'}
        products={(shareRoutineType === 'AM' ? amRoutine : pmRoutine)
          .map(id => products.find(p => p.id === id))
          .filter(Boolean) as Product[]}
      />
    </div>
  );
}
