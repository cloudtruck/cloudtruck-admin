'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { bookingApi } from '@/lib/api';
import { toast } from 'sonner';
import { CheckCircle2, Loader2 } from 'lucide-react';
import type { Booking } from '@/types';

/** Bid row as returned in booking.interestedDrivers (staff view) */
export interface Bid {
  driver?: string | null;
  supplier?: string | null;
  name?: string | null;
  phone?: string | null;
  offeredPrice?: number | null;
}

interface AssignBidderButtonProps {
  booking: Booking;
  bid: Bid;
  onAssigned: () => void;
}

/** Green tick + confirm dialog: assigns the indent to the bidder; driver/truck are confirmed by phone. */
export function AssignBidderButton({ booking, bid, onAssigned }: AssignBidderButtonProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    try {
      setLoading(true);
      await bookingApi.assignBidder(
        booking._id,
        bid.driver ? { driverId: bid.driver } : { supplierId: bid.supplier! }
      );
      toast.success('Assigned successfully');
      setOpen(false);
      onAssigned();
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Assignment failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center justify-center h-6 w-6 rounded-full bg-green-100 hover:bg-green-200 text-green-600 transition-colors"
        title="Assign"
      >
        <CheckCircle2 className="h-3.5 w-3.5" />
      </button>
      <Dialog open={open} onOpenChange={(o) => !loading && setOpen(o)}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle>Confirm Assignment</DialogTitle>
            <DialogDescription>
              Assign {booking.bookingId || booking._id} ({booking.pickup?.city || '—'} →{' '}
              {booking.drop?.city || '—'}) to {bid.name || 'this bidder'}
              {bid.phone ? ` (${bid.phone})` : ''}. Confirm the driver and truck with them by phone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>
              Cancel
            </Button>
            <Button onClick={handleConfirm} disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Confirm & Assign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
