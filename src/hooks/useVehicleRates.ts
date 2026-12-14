import { useState, useEffect, useCallback } from 'react';
import { logger } from '@/lib/logger';
import { vehicleRateApi } from '@/lib/api';
import { toast } from 'sonner';
import type { VehicleRate, ApiErrorResponse } from '@/types';

const errorMessage = (error: unknown, fallback: string) =>
  (error as ApiErrorResponse).response?.data?.message || fallback;

export function useVehicleRates() {
  const [rates, setRates] = useState<VehicleRate[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchRates = useCallback(async () => {
    try {
      setLoading(true);
      const response = await vehicleRateApi.list();
      if (response.data.success) setRates(response.data.data || []);
    } catch (error: unknown) {
      toast.error(errorMessage(error, 'Failed to fetch vehicle rates'));
      logger.error('Error fetching vehicle rates:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRates();
  }, [fetchRates]);

  // Runs the call, toasts success/failure, refreshes the list; returns whether it worked
  const run = async (call: () => Promise<unknown>, successMsg: string, failMsg: string) => {
    try {
      await call();
      toast.success(successMsg);
      await fetchRates();
      return true;
    } catch (error: unknown) {
      toast.error(errorMessage(error, failMsg));
      return false;
    }
  };

  const saveRate = (
    truckType: string,
    data: { ratePerKm: number; minimumFare?: number; isActive?: boolean }
  ) =>
    run(
      () => vehicleRateApi.upsert(truckType, data),
      'Vehicle rate saved',
      'Failed to save vehicle rate'
    );

  return { rates, loading, refresh: fetchRates, saveRate };
}
