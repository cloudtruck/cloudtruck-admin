import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LRDetails, getBookingLRDocuments } from '@/components/bookings/LRDetails';
import { DocumentsSection } from '@/components/bookings/DocumentsSection';
import type { Booking } from '@/types';

function makeBaseBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    _id: '507f1f77bcf86cd799439011',
    bookingId: 'CT-2026-0001',
    customer: { _id: 'c1', companyName: 'Acme Corp', phone: '9999999999' },
    pickup: { city: 'Mumbai', address: 'Mumbai', latLng: { type: 'Point', coordinates: [72.8777, 19.076] } },
    drop: { city: 'Delhi', address: 'Delhi', latLng: { type: 'Point', coordinates: [77.209, 28.6139] } },
    materialType: 'Steel',
    weight: { value: 10, unit: 'tons' },
    truckTypeNeeded: '32ft MXL',
    loadDateTime: '2026-12-01T10:00:00.000Z',
    status: 'pod-received',
    paymentStatus: 'unpaid',
    expectedAmount: 50000,
    advanceRequired: 0,
    isHazardous: false,
    isFragile: false,
    requiresTemperatureControl: false,
    statusHistory: [],
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-02T10:00:00.000Z',
    ...overrides,
  };
}

describe('Booking LR & Document rendering', () => {
  it('getBookingLRDocuments merges and deduplicates lrDetails.documents and lrCopyDocuments', () => {
    const booking = makeBaseBooking({
      lrDetails: {
        lrNumber: 'LR-100',
        documents: [
          { _id: 'doc1', url: 'https://res.cloudinary.com/demo/image/upload/lr1.jpg', format: 'jpg' },
        ],
      },
      lrCopyDocuments: [
        { _id: 'doc1', url: 'https://res.cloudinary.com/demo/image/upload/lr1.jpg', format: 'jpg' },
        { _id: 'doc2', url: 'https://res.cloudinary.com/demo/image/upload/lr2.pdf', format: 'pdf' },
      ],
    });

    const docs = getBookingLRDocuments(booking);
    expect(docs).toHaveLength(2);
    expect(docs.map((d) => d._id)).toEqual(['doc1', 'doc2']);
  });

  it('LRDetails renders driver-uploaded LR from lrCopyDocuments even when lrDetails.documents is empty', () => {
    const booking = makeBaseBooking({
      lrDetails: {
        lrNumber: 'CT-2026-0001',
        documents: [],
      },
      lrCopyDocuments: [
        {
          _id: 'lrcopy1',
          url: 'https://res.cloudinary.com/demo/image/upload/driver-lr-copy.jpg',
          format: 'jpg',
        },
      ],
    });

    render(<LRDetails booking={booking} />);
    expect(screen.getByText('LR Documents (1)')).toBeTruthy();
    const link = screen.getByRole('link', { name: /LR Document\.jpg/i });
    expect(link.getAttribute('href')).toBe('https://res.cloudinary.com/demo/image/upload/driver-lr-copy.jpg');
  });

  it('DocumentsSection renders real LR, POD, and loading documents instead of hardcoded placeholders', () => {
    const booking = makeBaseBooking({
      lrDetails: {
        lrNumber: 'LR-200',
        documents: [
          { _id: 'lr1', url: 'https://res.cloudinary.com/demo/image/upload/lr1.jpg', format: 'jpg' },
        ],
      },
      podDocuments: [
        { _id: 'pod1', url: 'https://res.cloudinary.com/demo/image/upload/pod1.jpg', format: 'jpg' },
      ],
      loadingDocuments: [
        { _id: 'load1', url: 'https://res.cloudinary.com/demo/image/upload/load1.jpg', format: 'jpg' },
      ],
    });

    render(<DocumentsSection booking={booking} />);
    expect(screen.getByText('LR Document 1.jpg')).toBeTruthy();
    expect(screen.getByText('POD 1.jpg')).toBeTruthy();
    expect(screen.getByText('Loading Image 1.jpg')).toBeTruthy();
  });
});
