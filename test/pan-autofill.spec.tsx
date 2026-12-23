import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PanAutofill } from '@/components/common/PanAutofill';

const GSTIN = '27ABCDE1234F1Z5';
const button = () => screen.queryByRole('button', { name: 'Autofill PAN from GSTIN' });

describe('PanAutofill', () => {
  afterEach(cleanup);

  it('fills the PAN from the GSTIN only when clicked', () => {
    const onFill = vi.fn();
    render(<PanAutofill gstin={GSTIN} pan="" onFill={onFill} />);
    expect(screen.queryByRole('alert')).toBeNull();
    expect(onFill).not.toHaveBeenCalled();
    fireEvent.click(button()!);
    expect(onFill).toHaveBeenCalledWith('ABCDE1234F');
  });

  it('warns when a different PAN is already there', () => {
    render(<PanAutofill gstin={GSTIN} pan="XYZPQ5678R" onFill={() => {}} />);
    expect(screen.getByRole('alert').textContent).toContain('will replace it with ABCDE1234F');
    expect(button()).not.toBeNull();
  });

  it('shows nothing without a full GSTIN or when the PAN matches', () => {
    const { rerender } = render(<PanAutofill gstin="27ABC" pan="" onFill={() => {}} />);
    expect(button()).toBeNull();
    rerender(<PanAutofill gstin={GSTIN} pan="ABCDE1234F" onFill={() => {}} />);
    expect(button()).toBeNull();
  });
});
