import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { useVehicleRates } from './useVehicleRates';
import { vehicleRateApi } from '@/lib/api';
import { toast } from 'sonner';

vi.mock('@/lib/api', () => ({
  vehicleRateApi: {
    list: vi.fn(),
    upsert: vi.fn(),
  },
}));

vi.mock('@/lib/logger', () => ({
  logger: { error: vi.fn(), info: vi.fn(), warn: vi.fn(), debug: vi.fn() },
}));

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

const makeRate = (overrides: Record<string, unknown> = {}) => ({
  truckType: 'tata-ace',
  displayName: 'Tata Ace',
  description: '',
  imageUrl: '',
  displayOrder: 1,
  masterDataActive: true,
  ratePerKm: null,
  minimumFare: null,
  isActive: true,
  updatedBy: null,
  updatedAt: null,
  ...overrides,
});

describe('useVehicleRates', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads the rate list on mount', async () => {
    vi.mocked(vehicleRateApi.list).mockResolvedValue({
      data: { success: true, data: [makeRate({ ratePerKm: 29 })] },
    } as any);

    const { result } = renderHook(() => useVehicleRates());

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(vehicleRateApi.list).toHaveBeenCalled();
    expect(result.current.rates).toHaveLength(1);
    expect(result.current.rates[0].truckType).toBe('tata-ace');
  });

  it('saves via upsert and toasts success', async () => {
    vi.mocked(vehicleRateApi.upsert).mockResolvedValue({
      data: { success: true, data: makeRate({ ratePerKm: 29 }) },
    } as any);
    vi.mocked(vehicleRateApi.list).mockResolvedValue({
      data: { success: true, data: [makeRate({ ratePerKm: 29 })] },
    } as any);

    const { result } = renderHook(() => useVehicleRates());
    await waitFor(() => expect(result.current.loading).toBe(false));

    let ok: boolean | undefined;
    await act(async () => {
      ok = await result.current.saveRate('tata-ace', { ratePerKm: 14, minimumFare: 5000 });
    });

    expect(vehicleRateApi.upsert).toHaveBeenCalledWith('tata-ace', { ratePerKm: 14, minimumFare: 5000 });
    expect(ok).toBe(true);
    expect(toast.success).toHaveBeenCalledWith('Vehicle rate saved');
  });

  it('surfaces upsert errors', async () => {
    vi.mocked(vehicleRateApi.upsert).mockRejectedValue({
      response: { data: { message: 'Rate out of range' } },
    } as any);

    const { result } = renderHook(() => useVehicleRates());
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.saveRate('tata-ace', { ratePerKm: 999 });
    });

    expect(toast.error).toHaveBeenCalledWith('Rate out of range');
  });

  it('surfaces fetch errors', async () => {
    vi.mocked(vehicleRateApi.list).mockRejectedValue({
      response: { data: { message: 'boom' } },
    } as any);

    renderHook(() => useVehicleRates());

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('boom'));
  });
});
