import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Palette } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon">
          <Palette className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme('peach')}>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-gradient-to-r from-rose-300 to-orange-200" />
            <span>Delight</span>
            {theme === 'peach' && <span className="ml-auto">✓</span>}
          </div>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme('default')}>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-gradient-to-r from-gray-800 to-gray-200" />
            <span>Default</span>
            {theme === 'default' && <span className="ml-auto">✓</span>}
          </div>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme('violet')}>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-gradient-to-r from-violet-400 to-purple-300" />
            <span>Dream</span>
            {theme === 'violet' && <span className="ml-auto">✓</span>}
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
