import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Package, Sparkles, FlaskConical, LogOut, Scan, Bell, Settings, Menu, X, History } from 'lucide-react';
import { Button } from '@/components/ui/button';
import logo from '@/assets/yaari-logo.svg';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { ThemeToggle } from './ThemeToggle';
import { supabaseStorage } from '@/lib/supabaseStorage';
import { getExpiryStatus } from '@/lib/dateUtils';
import { useEffect, useState } from 'react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

export function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [notificationCount, setNotificationCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const updateNotifications = async () => {
      const products = await supabaseStorage.getProducts();
      const expiring = products.filter((p) => {
        const { status } = getExpiryStatus(p.expiry_date, p.open_date, p.pao);
        return status === 'expired' || status === 'expiring-soon';
      });
      setNotificationCount(expiring.length);
    };

    updateNotifications();
    const interval = setInterval(updateNotifications, 60000);
    return () => clearInterval(interval);
  }, []);
  
  const isActive = (path: string) => location.pathname === path;
  
  const handleLogout = () => {
    localStorage.removeItem('yaari_user');
    toast.success('Logged out successfully');
    navigate('/');
  };
  
  const NavLinks = () => (
    <>
      <Link
        to="/dashboard"
        onClick={() => setMobileMenuOpen(false)}
        className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-colors text-sm ${
          isActive('/dashboard') 
            ? 'bg-primary text-primary-foreground' 
            : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
        }`}
      >
        <Package className="h-4 w-4" />
        <span>Inventory</span>
      </Link>
      
      <Link
        to="/routines"
        onClick={() => setMobileMenuOpen(false)}
        className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-colors text-sm ${
          isActive('/routines') 
            ? 'bg-primary text-primary-foreground' 
            : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
        }`}
      >
        <Sparkles className="h-4 w-4" />
        <span>Routines</span>
      </Link>
      
      <Link
        to="/analysis"
        onClick={() => setMobileMenuOpen(false)}
        className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-colors text-sm ${
          isActive('/analysis') 
            ? 'bg-primary text-primary-foreground' 
            : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
        }`}
      >
        <FlaskConical className="h-4 w-4" />
        <span>Analysis</span>
      </Link>
      
      <Link
        to="/skin-analyzer"
        onClick={() => setMobileMenuOpen(false)}
        className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-colors text-sm ${
          isActive('/skin-analyzer') 
            ? 'bg-primary text-primary-foreground' 
            : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
        }`}
      >
        <Scan className="h-4 w-4" />
        <span className="hidden sm:inline">Skin Analyzer</span>
        <span className="sm:hidden">Analyzer</span>
      </Link>
      
      <Link
        to="/notifications"
        onClick={() => setMobileMenuOpen(false)}
        className={`relative flex items-center space-x-2 px-3 py-2 rounded-md transition-colors text-sm ${
          isActive('/notifications') 
            ? 'bg-primary text-primary-foreground' 
            : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
        }`}
      >
        <Bell className="h-4 w-4" />
        <span className="hidden md:inline">Notifications</span>
        {notificationCount > 0 && (
          <Badge 
            variant="destructive" 
            className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
          >
            {notificationCount}
          </Badge>
        )}
      </Link>
      
      
      <Link
        to="/history"
        onClick={() => setMobileMenuOpen(false)}
        className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-colors text-sm ${
          isActive('/history') 
            ? 'bg-primary text-primary-foreground' 
            : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
        }`}
      >
        <History className="h-4 w-4" />
        <span className="hidden md:inline">History</span>
      </Link>
      
      <Link
        to="/settings"
        onClick={() => setMobileMenuOpen(false)}
        className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-colors text-sm ${
          isActive('/settings') 
            ? 'bg-primary text-primary-foreground' 
            : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
        }`}
      >
        <Settings className="h-4 w-4" />
        <span className="hidden md:inline">Settings</span>
      </Link>
    </>
  );
  
  return (
    <nav className="border-b border-border bg-card">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/dashboard" className="flex items-center space-x-3">
            <img 
              src={logo} 
              alt="Yaari Logo" 
              className="h-8 w-8 sm:h-10 sm:w-10 logo-dynamic"
            />
            <span className="text-lg sm:text-xl font-bold text-foreground">Yaari</span>
          </Link>
          
          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-1">
            <NavLinks />
            <ThemeToggle />
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="ml-2"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>

          {/* Mobile Navigation */}
          <div className="flex lg:hidden items-center space-x-2">
            <ThemeToggle />
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-64">
                <div className="flex flex-col space-y-2 mt-8">
                  <NavLinks />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      handleLogout();
                      setMobileMenuOpen(false);
                    }}
                    className="justify-start"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}
