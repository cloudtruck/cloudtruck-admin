import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

vi.hoisted(() => {
  process.env.NEXT_PUBLIC_API_URL = 'http://localhost:5000/api/v1';
  process.env.NEXT_PUBLIC_WS_URL = 'http://localhost:5000';
});

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal('ResizeObserver', ResizeObserverStub);
Element.prototype.hasPointerCapture = () => false;
Element.prototype.releasePointerCapture = () => {};
Element.prototype.scrollIntoView = () => {};

const updateMock = vi.fn().mockResolvedValue({ data: { success: true } });
const listTemplatesMock = vi.fn().mockResolvedValue({ data: { success: true, data: [] } });

vi.mock('@/lib/api', () => ({
  employeeApi: {
    update: (...args: unknown[]) => updateMock(...args),
  },
  roleTemplateApi: {
    list: (...args: unknown[]) => listTemplatesMock(...args),
  },
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

import { EditEmployeeModal } from '../src/components/organization/EditEmployeeModal';
import type { Staff } from '../src/types';

const baseEmployee = {
  _id: 'emp-1',
  name: 'Alice',
  email: 'alice@example.com',
  phone: '9876543210',
  department: 'operations',
  status: 'active',
  isActive: true,
} as unknown as Staff;

describe('EditEmployeeModal status submission', () => {
  beforeEach(() => {
    updateMock.mockClear();
    listTemplatesMock.mockClear();
  });

  it('sends status alongside isActive when status is blocked, inactive, or active', async () => {
    for (const [status, expectedIsActive] of [
      ['blocked', false],
      ['inactive', false],
      ['active', true],
    ] as const) {
      updateMock.mockClear();
      const { unmount } = render(
        <EditEmployeeModal
          isOpen
          onClose={() => {}}
          onSuccess={() => {}}
          employee={{ ...baseEmployee, status }}
        />
      );

      fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

      await waitFor(() => expect(updateMock).toHaveBeenCalledTimes(1));
      expect(updateMock).toHaveBeenCalledWith(
        'emp-1',
        expect.objectContaining({
          status,
          isActive: expectedIsActive,
        })
      );
      unmount();
    }
  });
});
