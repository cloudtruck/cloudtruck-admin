import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { PhoneLink } from '@/components/common/PhoneLink';

describe('PhoneLink', () => {
  it('dials a bare 10-digit Indian number with +91', () => {
    const { getByRole } = render(<PhoneLink phone="9876543210" />);
    const link = getByRole('link');
    expect(link.getAttribute('href')).toBe('tel:+919876543210');
    expect(link.textContent).toBe('+91 98765 43210');
  });

  it('keeps the + for an already international number', () => {
    const { getByRole } = render(<PhoneLink phone="+15551234567" />);
    expect(getByRole('link').getAttribute('href')).toBe('tel:+15551234567');
  });

  it('renders nothing when there is no phone', () => {
    const { container } = render(<PhoneLink phone={null} />);
    expect(container.innerHTML).toBe('');
  });
});
