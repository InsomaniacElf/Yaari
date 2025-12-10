import { Product } from '@/types/product';

export interface NotificationItem {
  id: string;
  type: 'expiring' | 'expired' | 'pao';
  product: Product;
  message: string;
  daysUntilExpiry?: number;
}

export function getProductNotifications(products: Product[]): NotificationItem[] {
  const notifications: NotificationItem[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  products.forEach((product) => {
    const expiryDate = new Date(product.expiry_date);
    expiryDate.setHours(0, 0, 0, 0);
    
    const daysUntilExpiry = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    // Already expired
    if (daysUntilExpiry < 0) {
      notifications.push({
        id: `${product.id}-expired`,
        type: 'expired',
        product,
        message: `${product.name} has expired`,
        daysUntilExpiry: 0,
      });
    }
    // Expiring within 30 days
    else if (daysUntilExpiry <= 30) {
      notifications.push({
        id: `${product.id}-expiring`,
        type: 'expiring',
        product,
        message: `${product.name} expires in ${daysUntilExpiry} days`,
        daysUntilExpiry,
      });
    }

    // PAO warnings (Period After Opening)
    if (product.open_date && product.pao) {
      const openDate = new Date(product.open_date);
      openDate.setHours(0, 0, 0, 0);
      
      const paoExpiryDate = new Date(openDate);
      paoExpiryDate.setMonth(paoExpiryDate.getMonth() + product.pao);
      
      const daysUntilPaoExpiry = Math.ceil((paoExpiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

      if (daysUntilPaoExpiry < 0) {
        notifications.push({
          id: `${product.id}-pao-expired`,
          type: 'pao',
          product,
          message: `${product.name} exceeded ${product.pao} month PAO`,
          daysUntilExpiry: 0,
        });
      } else if (daysUntilPaoExpiry <= 14) {
        notifications.push({
          id: `${product.id}-pao-warning`,
          type: 'pao',
          product,
          message: `${product.name} PAO expires in ${daysUntilPaoExpiry} days`,
          daysUntilExpiry: daysUntilPaoExpiry,
        });
      }
    }
  });

  // Sort by urgency
  return notifications.sort((a, b) => {
    if (a.daysUntilExpiry === undefined) return 1;
    if (b.daysUntilExpiry === undefined) return -1;
    return a.daysUntilExpiry - b.daysUntilExpiry;
  });
}
