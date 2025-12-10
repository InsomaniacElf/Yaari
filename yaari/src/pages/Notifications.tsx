import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Bell, Package, AlertTriangle, Clock } from 'lucide-react';
import { useState, useEffect } from 'react';
import { supabaseStorage } from '@/lib/supabaseStorage';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { getProductNotifications, NotificationItem } from '@/lib/notifications';

export default function Notifications() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    const loadNotifications = async () => {
      const products = await supabaseStorage.getProducts();
      const notifs = getProductNotifications(products);
      setNotifications(notifs);
    };
    loadNotifications();
  }, []);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'expired':
        return <AlertTriangle className="h-5 w-5 text-destructive" />;
      case 'expiring':
        return <Clock className="h-5 w-5 text-warning" />;
      case 'pao':
        return <Package className="h-5 w-5 text-secondary" />;
      default:
        return <Bell className="h-5 w-5" />;
    }
  };

  const getNotificationVariant = (type: string) => {
    switch (type) {
      case 'expired':
        return 'destructive';
      case 'expiring':
        return 'default';
      case 'pao':
        return 'secondary';
      default:
        return 'default';
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Bell className="h-8 w-8" />
          Notifications
        </h1>
        {notifications.length > 0 && (
          <Badge variant="secondary" className="text-lg px-3 py-1">
            {notifications.length}
          </Badge>
        )}
      </div>

      <div className="space-y-4">
        {notifications.length === 0 ? (
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <Bell className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                <p className="text-lg font-medium">All clear!</p>
                <p className="text-muted-foreground">
                  No products expiring soon. Keep up the great skincare routine! ✨
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          notifications.map(notification => (
            <Alert key={notification.id} variant={getNotificationVariant(notification.type) as any}>
              <div className="flex items-start gap-3">
                {getNotificationIcon(notification.type)}
                <div className="flex-1">
                  <AlertDescription>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <p className="font-medium">{notification.message}</p>
                        <div className="mt-1 text-sm text-muted-foreground">
                          <p className="font-medium">{notification.product.name}</p>
                          <p>{notification.product.brand} • {notification.product.category}</p>
                          {notification.type === 'pao' && notification.product.open_date && (
                            <p className="mt-1">
                              Opened: {new Date(notification.product.open_date).toLocaleDateString()}
                            </p>
                          )}
                          {notification.type !== 'pao' && (
                            <p className="mt-1">
                              Expires: {new Date(notification.product.expiry_date).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      </div>
                      {notification.daysUntilExpiry !== undefined && notification.daysUntilExpiry > 0 && (
                        <Badge 
                          variant={notification.daysUntilExpiry <= 7 ? 'destructive' : 'secondary'}
                        >
                          {notification.daysUntilExpiry} days
                        </Badge>
                      )}
                      {notification.daysUntilExpiry === 0 && (
                        <Badge variant="destructive">
                          Expired
                        </Badge>
                      )}
                    </div>
                  </AlertDescription>
                </div>
              </div>
            </Alert>
          ))
        )}
      </div>
    </div>
  );
}
