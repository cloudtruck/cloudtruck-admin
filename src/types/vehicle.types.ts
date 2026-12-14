export interface Vehicle {
  _id: string;
  vehicleNumber: string;
  truckType: string;
  length: {
    value: number;
    unit: 'ft' | 'meter';
  };
  capacity: {
    value: number;
    unit: 'kg' | 'tons';
  };
  bodyType: string;
  rcDocument?: string;
  expiryDates?: {
    insurance?: string;
    fitness?: string;
    permit?: string;
    pollution?: string;
  };
  isVerified?: boolean;
  hasGPS?: boolean;
  hasFASTag?: boolean;
  ownerRef?: {
    kind: 'Driver' | 'Supplier';
    item:
      | string
      | {
          _id: string;
          name?: string;
          displayName?: string;
          companyName?: string;
          phone?: string;
        };
  };
  owner?:
    | string
    | {
        _id: string;
        name: string;
        phone?: string;
      };
  driver?:
    | string
    | {
        _id: string;
        name: string;
        phone?: string;
      };
  /** Driver currently operating this truck, independent of legal ownership (own/leased trucks) */
  currentDriver?:
    | string
    | {
        _id: string;
        name: string;
        phone?: string;
      }
    | null;
  supplierOwner?: string | { _id: string };
  ownershipType?: 'own' | 'leased' | 'attached';
  registrationCity?: string;
  lastKnownLocation?: { type: 'Point'; coordinates: [number, number] };
  stats?: {
    totalTrips?: number;
    completedTrips?: number;
    lastTripDate?: string;
  };
  supplierCount?: number;
  region?: string;
  remarks?: string;
  status: 'active' | 'inactive' | 'under-maintenance' | 'retired';
  availability: 'available' | 'on-trip' | 'maintenance' | 'offline';
  verificationStatus: 'pending' | 'verified' | 'rejected' | 'expired';
  /** billerId: DH BOSS code of the bank that issued the tag */
  fastag?: { tagId?: string; provider?: string; billerId?: string };
  /** Raw DH BOSS RC + FASTag lookup payload, stored verbatim by the backend */
  externalVerification?: {
    source?: string;
    fetchedAt?: string;
    rc?: Record<string, unknown> | null;
    fastag?: Record<string, unknown> | null;
    errors?: { rc?: string; fastag?: string };
  };
  createdAt: string;
  updatedAt: string;
}

/** Result of one paid lookup inside POST /vehicles/:id/verify-external */
export interface VehicleLookupResult {
  ok: boolean;
  cached?: boolean;
  skipped?: boolean;
  source?: string;
  fetchedAt?: string;
  data?: Record<string, unknown>;
  error?: string;
}

export interface VehicleVerifyExternalResponse {
  vehicle: Vehicle;
  cached: boolean;
  rc: VehicleLookupResult;
  fastag: VehicleLookupResult;
}

export interface VehicleFilters {
  status?: string;
  truckType?: string;
  bodyType?: string;
  minCapacity?: number;
  search?: string;
  isVerified?: boolean;
  verificationStatus?: string;
  ownershipType?: 'own' | 'leased' | 'attached' | ('own' | 'leased' | 'attached')[];
}
