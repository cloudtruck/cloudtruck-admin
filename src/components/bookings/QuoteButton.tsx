'use client';

import { Button } from '@/components/ui/button';
import { usePermissions } from '@/contexts/PermissionsContext';
import { Booking } from '@/types';

interface QuoteButtonProps {
  booking: Booking;
  onClick: () => void;
}

// Shown only while a booking is quotable (unpriced, or already quoted and still under review).
export function QuoteButton({ booking, onClick }: QuoteButtonProps) {
  const { hasPermission, isSuperAdmin } = usePermissions();
  const quotable =
    (!booking.customerPrice || !!booking.quote) &&
    ['created', 'under-review'].includes(booking.status);
  if (!quotable || !(isSuperAdmin || hasPermission('booking.update'))) return null;
  return (
    <Button variant="outline" onClick={onClick}>
      {booking.quote ? 'Revise quote' : 'Send quote'}
    </Button>
  );
}
