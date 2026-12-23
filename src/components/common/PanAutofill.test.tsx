import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PanAutofill, panFromGstin } from './PanAutofill';

const GSTIN = '27AAPFU0939F1ZV';
const PAN = 'AAPFU0939F';

describe('panFromGstin', () => {
  it('returns characters 3-12 of a valid GSTIN', () => {
    expect(panFromGstin(GSTIN)).toBe(PAN);
    expect(panFromGstin(' 27aapfu0939f1zv ')).toBe(PAN);
  });

  it('returns null for missing or invalid GSTIN', () => {
    expect(panFromGstin(undefined)).toBeNull();
    expect(panFromGstin('')).toBeNull();
    expect(panFromGstin('27AAPFU0939F1AV')).toBeNull();
  });
});

describe('PanAutofill', () => {
  it('renders nothing without a valid GSTIN', () => {
    const { container } = render(<PanAutofill gstin="bad" onFill={vi.fn()} />);
    expect(container.innerHTML).toBe('');
  });

  it('renders nothing when the PAN already matches the GSTIN', () => {
    const { container } = render(<PanAutofill gstin={GSTIN} pan={PAN} onFill={vi.fn()} />);
    expect(container.innerHTML).toBe('');
  });

  it('offers the PAN from the GSTIN and fills it on click', () => {
    const onFill = vi.fn();
    render(<PanAutofill gstin={GSTIN} onFill={onFill} className="mt-1" />);
    expect(screen.queryByRole('alert')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Autofill PAN from GSTIN' }));
    expect(onFill).toHaveBeenCalledWith(PAN);
  });

  it('warns before replacing a different existing PAN', () => {
    render(<PanAutofill gstin={GSTIN} pan="ZZZZZ9999Z" onFill={vi.fn()} />);
    expect(screen.getByRole('alert').textContent).toBe(
      `This already has PAN ZZZZZ9999Z. Autofill will replace it with ${PAN}.`
    );
  });
});
