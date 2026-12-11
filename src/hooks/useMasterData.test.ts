import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useMasterData } from './useMasterData';
import { masterDataApi } from '@/lib/api';

vi.mock('@/lib/api', () => ({
  masterDataApi: {
    getByCategory: vi.fn(),
    list: vi.fn(),
  },
}));

vi.mock('@/lib/logger', () => ({
  logger: { error: vi.fn(), info: vi.fn(), warn: vi.fn(), debug: vi.fn() },
}));

describe('useMasterData', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(masterDataApi.getByCategory).mockResolvedValue({
      data: { success: true, data: [] },
    } as any);
  });

  it('requests active-only master data by default', async () => {
    renderHook(() => useMasterData('truck-type'));

    await waitFor(() => expect(masterDataApi.getByCategory).toHaveBeenCalled());
    expect(masterDataApi.getByCategory).toHaveBeenCalledWith('truck-type', false);
  });

  it('requests inactive items when includeInactive is true', async () => {
    renderHook(() => useMasterData('truck-type', { includeInactive: true }));

    await waitFor(() => expect(masterDataApi.getByCategory).toHaveBeenCalled());
    expect(masterDataApi.getByCategory).toHaveBeenCalledWith('truck-type', true);
  });

  it('does not fetch when enabled is false', async () => {
    renderHook(() => useMasterData('truck-type', { enabled: false, includeInactive: true }));

    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(masterDataApi.getByCategory).not.toHaveBeenCalled();
  });
});
