import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useAuth } from '@/hooks/useAuth';
import DashboardLayout from './layout';

vi.mock('@/hooks/useAuth', () => ({ useAuth: vi.fn() }));
vi.mock('@/components/layout/TopNav', () => ({ TopNav: () => null }));
vi.mock('@/components/layout/PermissionGuard', () => ({
  PermissionGuard: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock('@/contexts/PermissionsContext', () => ({
  PermissionsProvider: ({ children }: { children: React.ReactNode }) => children,
}));

const mockedUseAuth = vi.mocked(useAuth);

const baseAuth = {
  user: { _id: 'u1' },
  isHydrated: true,
  isRestoring: false,
  isAuthenticated: true,
  logout: vi.fn(),
};

describe('DashboardLayout', () => {
  beforeEach(() => {
    mockedUseAuth.mockReset();
  });

  it('shows the loader while a persisted user exists but the session is not authenticated', () => {
    mockedUseAuth.mockReturnValue({ ...baseAuth, isAuthenticated: false } as never);

    render(<DashboardLayout>{<div>dashboard-content</div>}</DashboardLayout>);

    expect(screen.getByText('Loading...')).toBeTruthy();
    expect(screen.queryByText('dashboard-content')).toBeNull();
  });

  it('renders children once the session is authenticated', () => {
    mockedUseAuth.mockReturnValue(baseAuth as never);

    render(<DashboardLayout>{<div>dashboard-content</div>}</DashboardLayout>);

    expect(screen.getByText('dashboard-content')).toBeTruthy();
    expect(screen.queryByText('Loading...')).toBeNull();
  });
});
