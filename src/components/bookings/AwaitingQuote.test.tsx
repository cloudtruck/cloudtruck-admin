import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import type { Booking } from '@/types';
import { PricingDetails } from './PricingDetails';
import { BookingCard } from './BookingCard';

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

  it('BookingCard shows an AWAITING QUOTE badge when customer price is 0', () => {
    render(<BookingCard booking={makeBooking({ customerPrice: 0 })} />);
    expect(screen.getByText('AWAITING QUOTE')).toBeTruthy();
  });

  it('BookingCard shows no AWAITING QUOTE badge when a price is set', () => {
    render(<BookingCard booking={makeBooking({ customerPrice: 45000 })} />);
    expect(screen.queryByText('AWAITING QUOTE')).toBeNull();
  });
});
