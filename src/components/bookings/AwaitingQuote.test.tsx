import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import type { Booking } from '@/types';
import { PricingDetails } from './PricingDetails';
import { BookingCard } from './BookingCard';
import { SendQuoteModal } from './SendQuoteModal';
import { bookingApi } from '@/lib/api';
import { BookingFilters } from './BookingFilters';
import { PaymentInfo } from './PaymentInfo';
import { QuoteButton } from './QuoteButton';
import { usePermissions } from '@/contexts/PermissionsContext';

vi.mock('@/lib/api', () => ({ bookingApi: { sendQuote: vi.fn() } }));
vi.mock('@/hooks/useMasterData', () => ({ useMasterData: () => ({ data: [], loading: false }) }));

vi.mock('@/contexts/PermissionsContext', () => ({ usePermissions: vi.fn() }));
const asUser = (perms: string[], isSuperAdmin = false) =>
  vi.mocked(usePermissions).mockReturnValue({ hasPermission: (k: string) => perms.includes(k), isSuperAdmin } as never);

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

function makeBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    _id: 'b1',
    bookingId: 'BK261216000001',
    status: 'created',
    paymentStatus: 'unpaid',
    createdAt: '2026-12-16T10:00:00.000Z',
    updatedAt: '2026-12-16T10:00:00.000Z',
    customer: { companyName: 'Acme' },
    pickup: { city: 'Mumbai' },
    drop: { city: 'Pune' },
    customerPrice: 0,
    ...overrides,
  } as Booking;
}

describe('awaiting quote display', () => {
  it('PricingDetails shows "Awaiting quote" instead of ₹0 when customer price is 0', () => {
    render(<PricingDetails booking={makeBooking({ customerPrice: 0 })} />);
    expect(screen.getByText('Awaiting quote')).toBeTruthy();
    expect(screen.queryByText('₹0')).toBeNull();
  });

  it('PricingDetails shows the price, not "Awaiting quote", once a price is set', () => {
    render(<PricingDetails booking={makeBooking({ customerPrice: 45000 })} />);
    expect(screen.queryByText('Awaiting quote')).toBeNull();
    expect(screen.getByText('₹45,000')).toBeTruthy();
  });

  it('PricingDetails shows who sent the quote and when', () => {
    render(<PricingDetails booking={makeBooking({ customerPrice: 45000, quote: { quotedBy: { name: 'A Staff' }, quotedAt: '2026-12-16T10:00:00.000Z' } } as Partial<Booking>)} />);
    expect(screen.getByText(/Quoted by A Staff on/)).toBeTruthy();
  });

  it('PricingDetails shows the customer response to the quote', () => {
    const quote = { quotedBy: { name: 'A Staff' }, quotedAt: '2026-12-16T10:00:00.000Z' };
    const { unmount } = render(<PricingDetails booking={makeBooking({ customerPrice: 45000, quote } as Partial<Booking>)} />);
    expect(screen.getByText('Awaiting customer')).toBeTruthy();
    unmount();
    render(<PricingDetails booking={makeBooking({ customerPrice: 45000, quote: { ...quote, acceptedAt: '2026-12-17T09:30:00.000Z' } } as Partial<Booking>)} />);
    expect(screen.getByText(/^Accepted on 17 Dec 2026/)).toBeTruthy();
  });

  it('BookingCard shows QUOTE ACCEPTED only when the customer accepted', () => {
    const { unmount } = render(<BookingCard booking={makeBooking({ customerPrice: 45000, quoteStatus: 'accepted' })} />);
    expect(screen.getByText('QUOTE ACCEPTED')).toBeTruthy();
    unmount();
    render(<BookingCard booking={makeBooking({ customerPrice: 45000, quoteStatus: 'quoted' })} />);
    expect(screen.queryByText('QUOTE ACCEPTED')).toBeNull();
  });

  it('BookingCard hides QUOTE ACCEPTED once the booking is cancelled', () => {
    render(<BookingCard booking={makeBooking({ customerPrice: 45000, quoteStatus: 'accepted', status: 'cancelled' } as Partial<Booking>)} />);
    expect(screen.queryByText('QUOTE ACCEPTED')).toBeNull();
  });

  it('BookingFilters sets quoteAccepted when toggled on', () => {
    const onFiltersChange = vi.fn();
    render(<BookingFilters filters={{}} onFiltersChange={onFiltersChange} onClearFilters={vi.fn()} />);
    fireEvent.click(screen.getByRole('checkbox', { name: 'Customer accepted' }));
    expect(onFiltersChange).toHaveBeenCalledWith({ quoteAccepted: true });
  });

  it('requires a positive price and sends the entered quote', async () => {
    vi.mocked(bookingApi.sendQuote).mockResolvedValue({} as never);
    render(<SendQuoteModal isOpen onClose={vi.fn()} booking={makeBooking()} onSuccess={vi.fn()} />);
    const price = screen.getByLabelText('Price (₹)');
    fireEvent.click(screen.getByRole('button', { name: 'Send quote' }));
    expect(await screen.findByText('Price must be greater than 0')).toBeTruthy();
    expect(bookingApi.sendQuote).not.toHaveBeenCalled();
    fireEvent.change(price, { target: { value: '0' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send quote' }));
    expect(bookingApi.sendQuote).not.toHaveBeenCalled();
    fireEvent.change(price, { target: { value: '45000' } });
    fireEvent.change(screen.getByLabelText('Note (optional)'), { target: { value: 'Includes tolls' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send quote' }));
    await waitFor(() => expect(bookingApi.sendQuote).toHaveBeenCalledWith('b1', { price: 45000, note: 'Includes tolls' }));
  });

  it('BookingCard shows an AWAITING QUOTE badge when customer price is 0', () => {
    render(<BookingCard booking={makeBooking({ customerPrice: 0 })} />);
    expect(screen.getByText('AWAITING QUOTE')).toBeTruthy();
  });

  it('BookingCard shows no AWAITING QUOTE badge when a price is set', () => {
    render(<BookingCard booking={makeBooking({ customerPrice: 45000 })} />);
    expect(screen.queryByText('AWAITING QUOTE')).toBeNull();
  });

  it('BookingFilters sets awaitingQuote when toggled on', () => {
    const onFiltersChange = vi.fn();
    render(<BookingFilters filters={{}} onFiltersChange={onFiltersChange} onClearFilters={vi.fn()} />);
    fireEvent.click(screen.getByRole('checkbox', { name: 'Awaiting quote' }));
    expect(onFiltersChange).toHaveBeenCalledWith({ awaitingQuote: true });
  });

  it('PaymentInfo shows "Awaiting quote" instead of ₹0 for an unpriced booking', () => {
    render(<PaymentInfo booking={makeBooking({ customerPrice: 0 })} />);
    expect(screen.getByText('Awaiting quote')).toBeTruthy();
    expect(screen.queryByText('₹0')).toBeNull();
  });

  it('PaymentInfo shows the price once set', () => {
    render(<PaymentInfo booking={makeBooking({ customerPrice: 45000 })} />);
    expect(screen.queryByText('Awaiting quote')).toBeNull();
    expect(screen.getByText('₹45,000')).toBeTruthy();
  });

  describe('QuoteButton', () => {
    const quoted = { quote: { quotedBy: { name: 'A' }, quotedAt: '2026-12-16T10:00:00.000Z' } } as Partial<Booking>;
    it('shows "Send quote" for an unpriced booking with booking.update', () => {
      asUser(['booking.update']);
      render(<QuoteButton booking={makeBooking()} onClick={vi.fn()} />);
      expect(screen.getByRole('button', { name: 'Send quote' })).toBeTruthy();
    });
    it('shows "Revise quote" once quoted', () => {
      asUser(['booking.update']);
      render(<QuoteButton booking={makeBooking({ customerPrice: 45000, ...quoted })} onClick={vi.fn()} />);
      expect(screen.getByRole('button', { name: 'Revise quote' })).toBeTruthy();
    });
    it('is hidden for a priced, never-quoted booking', () => {
      asUser(['booking.update']);
      render(<QuoteButton booking={makeBooking({ customerPrice: 45000 })} onClick={vi.fn()} />);
      expect(screen.queryByRole('button')).toBeNull();
    });
    it('is hidden once the booking has moved past review', () => {
      asUser(['booking.update']);
      render(<QuoteButton booking={makeBooking({ status: 'confirmed' } as Partial<Booking>)} onClick={vi.fn()} />);
      expect(screen.queryByRole('button')).toBeNull();
    });
    it('is hidden without booking.update, shown for super-admin', () => {
      asUser([]);
      const { unmount } = render(<QuoteButton booking={makeBooking()} onClick={vi.fn()} />);
      expect(screen.queryByRole('button')).toBeNull();
      unmount();
      asUser([], true);
      render(<QuoteButton booking={makeBooking()} onClick={vi.fn()} />);
      expect(screen.getByRole('button', { name: 'Send quote' })).toBeTruthy();
    });
  });
});
