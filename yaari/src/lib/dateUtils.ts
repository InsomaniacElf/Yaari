export function getExpiryStatus(expiryDate: string, openDate?: string, pao?: number): {
  status: 'expired' | 'expiring-soon' | 'good';
  daysLeft: number;
} {
  const today = new Date();
  const expiry = new Date(expiryDate);
  
  // If opened and has PAO, calculate based on opening date
  if (openDate && pao) {
    const opened = new Date(openDate);
    const paoExpiry = new Date(opened);
    paoExpiry.setMonth(paoExpiry.getMonth() + pao);
    
    // Use whichever expires first
    const effectiveExpiry = paoExpiry < expiry ? paoExpiry : expiry;
    const daysLeft = Math.floor((effectiveExpiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysLeft < 0) return { status: 'expired', daysLeft };
    if (daysLeft <= 30) return { status: 'expiring-soon', daysLeft };
    return { status: 'good', daysLeft };
  }
  
  // Otherwise use regular expiry date
  const daysLeft = Math.floor((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  
  if (daysLeft < 0) return { status: 'expired', daysLeft };
  if (daysLeft <= 30) return { status: 'expiring-soon', daysLeft };
  return { status: 'good', daysLeft };
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric' 
  });
}
