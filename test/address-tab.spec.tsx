import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AddressTab } from '../src/components/organization/AddressTab';
import type { OrgAddress } from '../src/types';

const addresses: OrgAddress[] = [
  {
    _id: 'addr1',
    name: 'Head Office',
    address: '1 Road',
    isPrimary: true,
    isActive: true,
    accountNo: '001',
    gstin: 'GST1',
    pan: 'PAN1',
    series: 'S1',
    city: 'CityA',
    state: 'StateA',
    pincode: '560001',
  },
];

const handlers = () => ({
  onEdit: vi.fn(),
  onDelete: vi.fn(),
  onSetPrimary: vi.fn(),
});

describe('AddressTab role gating (RBAC Phase 1 follow-up)', () => {
  it('shows edit, delete and set-primary controls to a super-admin (canManage)', () => {
    const h = handlers();
    render(<AddressTab addresses={addresses} canManage onEdit={h.onEdit} onDelete={h.onDelete} onSetPrimary={h.onSetPrimary} />);

    expect(screen.getByRole('button', { name: 'Edit address' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Delete address' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Set primary address' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Edit address' }));
    expect(h.onEdit).toHaveBeenCalledWith(addresses[0]);
  });

  it('hides edit, delete and set-primary controls from non-super-admin users', () => {
    const h = handlers();
    render(<AddressTab addresses={addresses} canManage={false} onEdit={h.onEdit} onDelete={h.onDelete} onSetPrimary={h.onSetPrimary} />);

    expect(screen.queryByRole('button', { name: 'Edit address' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Delete address' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Set primary address' })).toBeNull();
    // Data is still visible to everyone who can open the page.
    expect(screen.getByText('Head Office')).toBeTruthy();
  });
});
