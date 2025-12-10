import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Share2, Copy, Download } from 'lucide-react';
import { Product } from '@/types/product';

interface ShareRoutineDialogProps {
  open: boolean;
  onClose: () => void;
  routineName: string;
  products: Product[];
}

export function ShareRoutineDialog({ open, onClose, routineName, products }: ShareRoutineDialogProps) {
  const { toast } = useToast();
  const [generating, setGenerating] = useState(false);

  const generateShareableText = () => {
    let text = `✨ ${routineName} ✨\n\n`;
    products.forEach((product, index) => {
      text += `${index + 1}. ${product.name} - ${product.brand}\n`;
      text += `   Category: ${product.category}\n\n`;
    });
    return text;
  };

  const copyToClipboard = async () => {
    const text = generateShareableText();
    try {
      await navigator.clipboard.writeText(text);
      toast({ title: 'Copied to clipboard!' });
    } catch (error) {
      toast({ title: 'Failed to copy', variant: 'destructive' });
    }
  };

  const downloadAsText = () => {
    const text = generateShareableText();
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${routineName.replace(/\s+/g, '-')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({ title: 'Downloaded!' });
  };

  const shareUrl = () => {
    const text = generateShareableText();
    if (navigator.share) {
      navigator.share({
        title: routineName,
        text: text,
      }).then(() => {
        toast({ title: 'Shared successfully!' });
      }).catch(() => {
        // User cancelled
      });
    } else {
      copyToClipboard();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Share Routine</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <Label>Preview</Label>
            <div className="mt-2 p-4 bg-secondary rounded-lg text-sm whitespace-pre-wrap max-h-60 overflow-y-auto">
              {generateShareableText()}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <Button onClick={copyToClipboard} variant="outline" className="w-full">
              <Copy className="h-4 w-4 mr-2" />
              Copy
            </Button>
            <Button onClick={downloadAsText} variant="outline" className="w-full">
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
            <Button onClick={shareUrl} className="w-full">
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
