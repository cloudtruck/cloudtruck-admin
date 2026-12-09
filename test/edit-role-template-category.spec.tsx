import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

// src/lib/env.ts validates these at import time; vitest does not load .env.
vi.hoisted(() => {
  process.env.NEXT_PUBLIC_API_URL = 'http://localhost:5000/api/v1';
  process.env.NEXT_PUBLIC_WS_URL = 'http://localhost:5000';
});

// Radix Select measures its trigger with ResizeObserver, which jsdom does not provide.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal('ResizeObserver', ResizeObserverStub);
Element.prototype.hasPointerCapture = () => false;
Element.prototype.releasePointerCapture = () => {};
Element.prototype.scrollIntoView = () => {};

const permissions = [
  { _id: 'b1', key: 'booking.read', name: 'View Bookings', resource: 'booking', action: 'read' },
  { _id: 'p1', key: 'payment.read', name: 'View Payments', resource: 'payment', action: 'read' },
  { _id: 'p2', key: 'account.read', name: 'View Accounts', resource: 'account', action: 'read' },
];

vi.mock('../src/hooks/usePermissions', () => ({
  usePermissions: () => ({ permissions, loading: false }),
}));

import { EditRoleTemplateModal } from '../src/components/organization/EditRoleTemplateModal';
import type { RoleTemplate } from '../src/types';

const template = {
  _id: 't1',
  templateName: 'Accountant',
  description: 'Books and payments',
  category: 'custom',
  isActive: true,
  employeeCount: 0,
  permissions: ['b1'],
} as unknown as RoleTemplate;

function chooseCategory(label: string) {
  // The Edit modal's only combobox is the category select.
  fireEvent.pointerDown(screen.getByRole('combobox'), {
    button: 0,
    ctrlKey: false,
    pointerType: 'mouse',
  });
  fireEvent.click(screen.getByRole('option', { name: label }));
}

describe('EditRoleTemplateModal category auto-selection', () => {
  it('selecting Finance replaces the selection with the finance permissions', () => {
    render(<EditRoleTemplateModal template={template} onClose={() => {}} onSuccess={() => {}} />);

    expect(screen.getByText('Selected: 1 permission(s)')).toBeTruthy();

    chooseCategory('Finance');

    // payment.read and account.read are the finance resources; booking.read is replaced.
    expect(screen.getByText('Selected: 2 permission(s)')).toBeTruthy();
  });

  it('selecting Custom clears the selection', () => {
    render(
      <EditRoleTemplateModal
        template={{ ...template, category: 'finance', permissions: ['p1'] } as RoleTemplate}
        onClose={() => {}}
        onSuccess={() => {}}
      />
    );

    chooseCategory('Custom');

    expect(screen.getByText('Selected: 0 permission(s)')).toBeTruthy();
  });
});
