import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import type { Booking } from '@/types';
import { IndentList } from './IndentList';

vi.mock('@/lib/api', () => ({
  bookingApi: {
    update: vi.fn(),
    getById: vi.fn(),
    getAuditLogs: vi.fn(),
    addNote: vi.fn(),
    cancel: vi.fn(),
  },
  documentApi: {
    uploadLR: vi.fn(),
    uploadPOD: vi.fn(),
    uploadLoadingMemo: vi.fn(),
    uploadOtherDocuments: vi.fn(),
    deleteDocument: vi.fn(),
    deleteLR: vi.fn(),
  },
  staffApi: { getAll: vi.fn() },
}));

vi.mock('@/components/bookings/UpdateStatusModal', () => ({
  UpdateStatusModal: () => null,
}));

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

function makeBookings(count: number): Booking[] {
  return Array.from({ length: count }, (_, i) => ({
    _id: `booking-${i}`,
    bookingId: `BK26120000${String(i).padStart(2, '0')}`,
    createdAt: '2026-12-11T10:00:00.000Z',
    updatedAt: '2026-12-11T11:00:00.000Z',
    customer: { companyName: 'New Customer' },
    pickup: { city: 'Mumbai' },
    drop: { city: 'Pune' },
    statusHistory: [],
  })) as unknown as Booking[];
}

const rowCount = (container: HTMLElement) => container.querySelectorAll('tbody tr').length;
const button = (name: string) =>
  screen.getByRole('button', { name }) as HTMLButtonElement;

describe('IndentList pagination', () => {
  it('shows 20 rows per page and navigates with Previous/Next', () => {
    const { container } = render(
      <IndentList bookings={makeBookings(25)} stageTitle="Indents" showActions={false} />
    );

    expect(rowCount(container)).toBe(20);
    expect(screen.getByText('Showing 1 to 20 of 25 results')).toBeTruthy();
    expect(screen.getByText('Page 1 of 2')).toBeTruthy();
    expect(button('Previous').disabled).toBe(true);
    expect(button('Next').disabled).toBe(false);

    fireEvent.click(button('Next'));

    expect(rowCount(container)).toBe(5);
    expect(screen.getByText('Showing 21 to 25 of 25 results')).toBeTruthy();
    expect(screen.getByText('Page 2 of 2')).toBeTruthy();
    expect(button('Next').disabled).toBe(true);
    expect(button('Previous').disabled).toBe(false);
    expect(container.querySelector('tbody tr')?.textContent).toContain('BK2612000020');

    fireEvent.click(button('Previous'));

    expect(rowCount(container)).toBe(20);
    expect(screen.getByText('Page 1 of 2')).toBeTruthy();
  });

  it('hides pagination when all rows fit on one page', () => {
    const { container } = render(
      <IndentList bookings={makeBookings(5)} stageTitle="Indents" showActions={false} />
    );

    expect(rowCount(container)).toBe(5);
    expect(screen.queryByText(/Showing/)).toBeNull();
    expect(screen.queryByRole('button', { name: 'Next' })).toBeNull();
  });

  it('resets to the first page when the stage changes', () => {
    const bookings = makeBookings(25);
    const { container, rerender } = render(
      <IndentList bookings={bookings} stageTitle="Indents" showActions={false} />
    );

    fireEvent.click(button('Next'));
    expect(screen.getByText('Page 2 of 2')).toBeTruthy();

    rerender(<IndentList bookings={bookings} stageTitle="Confirmed" showActions={false} />);

    expect(rowCount(container)).toBe(20);
    expect(screen.getByText('Page 1 of 2')).toBeTruthy();
  });

  it('clamps to a valid page when the list shrinks', () => {
    const { container, rerender } = render(
      <IndentList bookings={makeBookings(25)} stageTitle="Indents" showActions={false} />
    );

    fireEvent.click(button('Next'));
    expect(screen.getByText('Page 2 of 2')).toBeTruthy();

    rerender(
      <IndentList bookings={makeBookings(10)} stageTitle="Indents" showActions={false} />
    );

    expect(rowCount(container)).toBe(10);
    expect(screen.queryByText(/Showing/)).toBeNull();
  });
});
