import type { VehicleFilters } from '@/types/vehicle.types';

/**
 * Shared definition of "matched trucks" for an indent/booking.
 * Used by the row counts and the Matched Trucks modal so they always agree.
 */

export const MATCHED_TRUCKS_LIMIT = 50;

export interface MatchedTruckBooking {
  truckTypeNeeded?: string;
  bodyType?: string;
  weight?: { value: number; unit: string };
}

export interface MatchableVehicle {
  ownershipType?: string;
  availability?: string;
}

export type MatchedTruckParams = VehicleFilters & { limit: number };

/** Query params for GET /vehicles that describe the trucks matching a booking. */
export function buildMatchedTruckParams(booking: MatchedTruckBooking): MatchedTruckParams {
  const weightValue = booking.weight?.value;
  return {
    limit: MATCHED_TRUCKS_LIMIT,
    ...(booking.truckTypeNeeded ? { truckType: booking.truckTypeNeeded } : {}),
    ...(booking.bodyType ? { bodyType: booking.bodyType } : {}),
    ...(weightValue
      ? {
          // Backend capacity is in tons; booking weight may be in kg.
          minCapacity: booking.weight?.unit === 'kg' ? weightValue / 1000 : weightValue,
        }
      : {}),
  };
}

/** Splits fetched vehicles into own and market, keeping only available trucks. */
export function splitMatchedVehicles<V extends MatchableVehicle>(
  vehicles: V[]
): { own: V[]; market: V[] } {
  const available = vehicles.filter((v) => v.availability === 'available');
  return {
    own: available.filter((v) => v.ownershipType === 'own'),
    market: available.filter((v) => v.ownershipType !== 'own'),
  };
}
