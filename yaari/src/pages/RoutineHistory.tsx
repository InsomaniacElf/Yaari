import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { History, Sun, Moon } from 'lucide-react';

export default function RoutineHistoryPage() {
  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Routine History</h1>
        <p className="text-muted-foreground">View snapshots of your past routines</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Past Routines
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="flex gap-4 mb-4">
              <Sun className="h-12 w-12 text-muted-foreground" />
              <Moon className="h-12 w-12 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No Routine History</h3>
            <p className="text-muted-foreground max-w-md">
              Create and modify routines to see their history here. 
              Every version will be saved automatically.
            </p>
            <Badge variant="outline" className="mt-4">Coming Soon</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
