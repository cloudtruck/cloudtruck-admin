'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { bookingApi } from '@/lib/api';
import { toast } from 'sonner';
import type { Booking } from '@/types';

const schema = z.object({ price: z.coerce.number().positive('Price must be greater than 0'), note: z.string().max(500).optional() });
type FormInput = z.input<typeof schema>;
type FormValues = z.output<typeof schema>;

export function SendQuoteModal({ isOpen, onClose, booking, onSuccess }: {
  isOpen: boolean;
  onClose: () => void;
  booking: Booking;
  onSuccess: () => void;
}) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormInput, unknown, FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { price: '', note: '' },
  });

  const submit = async (values: FormValues) => {
    try {
      await bookingApi.sendQuote(booking._id, { price: values.price, ...(values.note ? { note: values.note } : {}) });
      toast.success('Quote sent successfully');
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message || 'Failed to send quote');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader><DialogTitle>Send quote</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(submit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="quote-price">Price (₹)</Label>
            <Input id="quote-price" type="number" min="0.01" step="0.01" {...register('price')} />
            {errors.price && <p className="text-sm text-destructive">{errors.price.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="quote-note">Note (optional)</Label>
            <Textarea id="quote-note" maxLength={500} {...register('note')} />
            {errors.note && <p className="text-sm text-destructive">{errors.note.message}</p>}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>Send quote</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
