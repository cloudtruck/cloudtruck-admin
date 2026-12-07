import { describe, it, expect } from 'vitest';
import { buildMatchedTruckParams, splitMatchedVehicles } from '@/lib/matched-trucks';

describe('buildMatchedTruckParams', () => {
  it('converts kg weight to tons for minCapacity', () => {
    const params = buildMatchedTruckParams({
      truckTypeNeeded: 'Open',
      weight: { value: 9000, unit: 'kg' },
    });
    expect(params.minCapacity).toBe(9);
  });

  it('passes tons weight through unchanged', () => {
    const params = buildMatchedTruckParams({
      truckTypeNeeded: 'Open',
      weight: { value: 12, unit: 'tons' },
    });
    expect(params.minCapacity).toBe(12);
  });

  it('omits minCapacity when weight is missing or zero', () => {
    expect(buildMatchedTruckParams({ truckTypeNeeded: 'Open' })).not.toHaveProperty('minCapacity');
    expect(
      buildMatchedTruckParams({ truckTypeNeeded: 'Open', weight: { value: 0, unit: 'tons' } })
    ).not.toHaveProperty('minCapacity');
  });

  it('includes truckType and bodyType only when set', () => {
    const full = buildMatchedTruckParams({
      truckTypeNeeded: 'Container',
      bodyType: 'Closed',
      weight: { value: 5, unit: 'tons' },
    });
    expect(full).toMatchObject({ truckType: 'Container', bodyType: 'Closed' });

    const bare = buildMatchedTruckParams({ weight: { value: 5, unit: 'tons' } });
    expect(bare).not.toHaveProperty('truckType');
    expect(bare).not.toHaveProperty('bodyType');
  });

  it('uses the shared limit', () => {
    expect(buildMatchedTruckParams({}).limit).toBe(50);
  });
});

describe('splitMatchedVehicles', () => {
  it('splits own from market and excludes unavailable trucks', () => {
    const vehicles = [
      { _id: 'a', ownershipType: 'own', availability: 'available' },
      { _id: 'b', ownershipType: 'own', availability: 'on-trip' },
      { _id: 'c', ownershipType: 'leased', availability: 'available' },
      { _id: 'd', ownershipType: 'attached', availability: 'available' },
      { _id: 'e', availability: 'available' },
      { _id: 'f', ownershipType: 'leased', availability: 'maintenance' },
    ];

    const { own, market } = splitMatchedVehicles(vehicles);

    expect(own.map((v) => v._id)).toEqual(['a']);
    expect(market.map((v) => v._id)).toEqual(['c', 'd', 'e']);
  });

  it('returns empty lists for no vehicles', () => {
    expect(splitMatchedVehicles([])).toEqual({ own: [], market: [] });
  });
});
