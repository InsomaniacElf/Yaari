import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { useTheme } from '@/hooks/useTheme';
import { Bell, LogOut, Trash2, Download, Upload } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabaseStorage } from '@/lib/supabaseStorage';
import { auth } from '@/lib/auth';
import { SkinProfileCard } from '@/components/SkinProfileCard';

export default function Settings() {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    const loadUser = async () => {
      const user = await auth.getCurrentUser();
      if (user) {
        setEmail(user.email || '');
        setDisplayName(user.user_metadata?.full_name || '');
        // Get saved profile data from localStorage
        const profileData = localStorage.getItem('yaari_profile');
        if (profileData) {
          const profile = JSON.parse(profileData);
          setAvatarUrl(profile.avatar_url || '');
        }
      }
    };
    loadUser();
  }, []);

  const handleSaveProfile = async () => {
    try {
      // Save profile data to localStorage
      const profileData = {
        display_name: displayName,
        avatar_url: avatarUrl,
      };
      localStorage.setItem('yaari_profile', JSON.stringify(profileData));

      toast({
        title: 'Profile updated',
        description: 'Your profile has been updated successfully.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const getInitials = () => {
    if (displayName) {
      return displayName.substring(0, 2).toUpperCase();
    }
    if (email) {
      return email.substring(0, 2).toUpperCase();
    }
    return 'U';
  };

  const handleLogout = () => {
    auth.logout();
    navigate('/auth');
    toast({
      title: 'Logged out',
      description: 'You have been logged out successfully.',
    });
  };

  const handleExportData = async () => {
    const products = await supabaseStorage.getProducts();
    const routines = await supabaseStorage.getRoutines();
    const dataStr = JSON.stringify({ 
      products, 
      routines,
      exportDate: new Date().toISOString() 
    }, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `yaari-skincare-backup-${Date.now()}.json`;
    link.click();
    toast({
      title: 'Data exported',
      description: 'Your data has been downloaded successfully.',
    });
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.products) {
          // Import products
          for (const product of data.products) {
            await supabaseStorage.addProduct(product);
          }
          toast({
            title: 'Data imported',
            description: `${data.products.length} products imported successfully.`,
          });
          window.location.reload();
        }
      } catch (error) {
        toast({
          title: 'Import failed',
          description: 'Invalid file format',
          variant: 'destructive',
        });
      }
    };
    reader.readAsText(file);
  };

  const handleClearAllData = async () => {
    if (window.confirm('Are you sure you want to delete all your data from Hasura? This cannot be undone.')) {
      try {
        const products = await supabaseStorage.getProducts();
        const routines = await supabaseStorage.getRoutines();
        
        // Delete all products
        for (const product of products) {
          await supabaseStorage.deleteProduct(product.id);
        }
        
        // Delete all routines
        for (const routine of routines) {
          await supabaseStorage.deleteRoutine(routine.id);
        }
        
        toast({
          title: 'Data cleared',
          description: 'All your data has been deleted.',
          variant: 'destructive',
        });
        window.location.reload();
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to clear data',
          variant: 'destructive',
        });
      }
    }
  };

  return (
    <div className="container mx-auto py-8 px-4 max-w-6xl">
      <h1 className="text-4xl font-bold mb-8">Settings</h1>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2">
          <Tabs defaultValue="profile" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-6">
              <TabsTrigger value="profile">Profile</TabsTrigger>
              <TabsTrigger value="preferences">Preferences</TabsTrigger>
              <TabsTrigger value="data">Data</TabsTrigger>
            </TabsList>

          <TabsContent value="profile" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Profile Information</CardTitle>
                <CardDescription>
                  Update your profile information and manage your account
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-6">
                  <Avatar className="h-20 w-20">
                    <AvatarImage src={avatarUrl} />
                    <AvatarFallback className="text-lg">{getInitials()}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h3 className="font-medium">Profile Picture</h3>
                    <p className="text-sm text-muted-foreground mb-2">
                      Upload a new profile picture
                    </p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setAvatarUrl(reader.result as string);
                            const profileData = {
                              display_name: displayName,
                              avatar_url: reader.result as string,
                            };
                            localStorage.setItem('yaari_profile', JSON.stringify(profileData));
                            toast({ title: 'Profile picture updated!' });
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="text-sm"
                      id="avatar-upload"
                    />
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="displayName">Display Name</Label>
                    <Input
                      id="displayName"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Enter your display name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      disabled
                      className="bg-muted"
                    />
                    <p className="text-xs text-muted-foreground">
                      Email cannot be changed
                    </p>
                  </div>

                  <Button onClick={handleSaveProfile}>
                    Save Changes
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="preferences" className="mt-6">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Appearance</CardTitle>
                  <CardDescription>
                    Customize how Yaari looks
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-4">
                    <Label>Color Theme</Label>
                    <div className="grid grid-cols-3 gap-4">
                      <Button
                        variant={theme === 'peach' ? 'default' : 'outline'}
                        onClick={() => setTheme('peach')}
                        className="flex flex-col items-center gap-2 h-auto py-4"
                      >
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[hsl(350,85%,65%)] to-[hsl(25,95%,90%)]" />
                        <span>Peach Rose</span>
                      </Button>
                      <Button
                        variant={theme === 'default' ? 'default' : 'outline'}
                        onClick={() => setTheme('default')}
                        className="flex flex-col items-center gap-2 h-auto py-4"
                      >
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-black to-gray-400" />
                        <span>Classic</span>
                      </Button>
                      <Button
                        variant={theme === 'violet' ? 'default' : 'outline'}
                        onClick={() => setTheme('violet')}
                        className="flex flex-col items-center gap-2 h-auto py-4"
                      >
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[hsl(270,75%,65%)] to-[hsl(285,80%,88%)]" />
                        <span>Violet</span>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Notifications</CardTitle>
                  <CardDescription>
                    Manage your notification preferences
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="notifications">Expiry Reminders</Label>
                      <p className="text-sm text-muted-foreground">
                        Get notified when products are about to expire
                      </p>
                    </div>
                    <Switch
                      id="notifications"
                      checked={notificationsEnabled}
                      onCheckedChange={setNotificationsEnabled}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Account</CardTitle>
                  <CardDescription>
                    Manage your account settings
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button variant="destructive" onClick={handleLogout} className="w-full">
                    <LogOut className="h-4 w-4 mr-2" />
                    Log Out
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="data" className="mt-6">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Export & Import</CardTitle>
                  <CardDescription>
                    Backup or restore your data
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Button onClick={handleExportData} variant="outline" className="w-full">
                      <Download className="h-4 w-4 mr-2" />
                      Export Data
                    </Button>
                    <p className="text-xs text-muted-foreground">
                      Download all your products and routines as a JSON file
                    </p>
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleImportData}
                      className="hidden"
                      id="import-file"
                    />
                    <Button
                      onClick={() => document.getElementById('import-file')?.click()}
                      variant="outline"
                      className="w-full"
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Import Data
                    </Button>
                    <p className="text-xs text-muted-foreground">
                      Restore your data from a previously exported JSON file
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-destructive">
                <CardHeader>
                  <CardTitle className="text-destructive">Danger Zone</CardTitle>
                  <CardDescription>
                    Irreversible actions
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button 
                    variant="destructive" 
                    onClick={handleClearAllData}
                    className="w-full"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Clear All Data
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2">
                    This will permanently delete all your products, routines, and settings
                  </p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
        </div>

        {/* Right sidebar with skin profile */}
        <div>
          <SkinProfileCard />
        </div>
      </div>
    </div>
  );
}
