'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useVehicleRates } from '@/hooks/useVehicleRates';
import { formatDate } from '@/lib/date-utils';
import { toast } from 'sonner';
import type { VehicleRate } from '@/types';

const RATE_MIN = 1;
const RATE_MAX = 500;
const MIN_FARE_MAX = 100000;

export default function VehicleRatesPage() {
  const { rates, loading, saveRate } = useVehicleRates();
  const [rateDrafts, setRateDrafts] = useState<Record<string, string>>({});
  const [minDrafts, setMinDrafts] = useState<Record<string, string>>({});

  const rateDraftFor = (r: VehicleRate) =>
    r.truckType in rateDrafts ? rateDrafts[r.truckType] : r.ratePerKm !== null ? String(r.ratePerKm) : '';

  // 0 is a real value ("no floor"), so only an unconfigured type starts blank.
  const minDraftFor = (r: VehicleRate) =>
    r.truckType in minDrafts ? minDrafts[r.truckType] : r.minimumFare !== null ? String(r.minimumFare) : '';

  const clearDrafts = (truckType: string) => {
    const drop = (prev: Record<string, string>) => {
      const next = { ...prev };
      delete next[truckType];
      return next;
    };
    setRateDrafts(drop);
    setMinDrafts(drop);
  };

  // One PUT for the whole row: the rate and its floor are read together.
  const commitRow = async (r: VehicleRate) => {
    const rawRate = rateDraftFor(r).trim();
    const ratePerKm = Number(rawRate);
    if (rawRate === '' || !Number.isFinite(ratePerKm) || ratePerKm < RATE_MIN || ratePerKm > RATE_MAX) {
      toast.error(`Rate for ${r.displayName} must be a number between ${RATE_MIN} and ${RATE_MAX}`);
      return;
    }

    const rawMin = minDraftFor(r).trim();
    const minimumFare = rawMin === '' ? 0 : Number(rawMin);
    if (!Number.isFinite(minimumFare) || minimumFare < 0 || minimumFare > MIN_FARE_MAX) {
      toast.error(`Minimum fare for ${r.displayName} must be a number between 0 and ${MIN_FARE_MAX}`);
      return;
    }

    // Unchanged: blur fires before click, so an edited-then-saved row would otherwise PUT twice.
    if (ratePerKm === r.ratePerKm && minimumFare === (r.minimumFare ?? 0)) return;

    // Typo guard: an extra zero on either number is the only way this page harms pricing.
    const jumped = (prev: number | null, next: number) => prev !== null && prev > 0 && next > 3 * prev;
    if (jumped(r.ratePerKm, ratePerKm) || jumped(r.minimumFare, minimumFare)) {
      const ok = window.confirm(
        `Change ${r.displayName} from ₹${r.ratePerKm}/km (min ₹${r.minimumFare}) to ₹${ratePerKm}/km (min ₹${minimumFare})?`
      );
      if (!ok) return;
    }

    const saved = await saveRate(r.truckType, { ratePerKm, minimumFare, isActive: r.isActive });
    if (saved) clearDrafts(r.truckType);
  };

  const handleToggle = async (r: VehicleRate, checked: boolean) => {
    // An upsert needs a ratePerKm, so unconfigured rows cannot be deactivated.
    if (r.ratePerKm === null) return;
    await saveRate(r.truckType, {
      ratePerKm: r.ratePerKm,
      minimumFare: r.minimumFare ?? 0,
      isActive: checked
    });
  };

  const updatedByLabel = (r: VehicleRate) => {
    if (!r.updatedBy) return '—';
    return [r.updatedBy.phone, r.updatedBy.email].filter(Boolean).join(' · ') || '—';
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vehicle Rates"
        description="Per-km rate for each vehicle type. A trip is billed at distance × ₹/km, but never below the minimum. Super admin only."
      />

      <Card>
        <CardContent className="pt-6">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : rates.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-gray-500">No vehicle types found.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Display name</TableHead>
                  <TableHead>Key</TableHead>
                  <TableHead>₹/km</TableHead>
                  <TableHead>Min ₹</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Updated by</TableHead>
                  <TableHead>Updated at</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rates.map((r) => (
                  <TableRow key={r.truckType}>
                    <TableCell className="font-medium">{r.displayName}</TableCell>
                    <TableCell>{r.truckType}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          min={RATE_MIN}
                          max={RATE_MAX}
                          value={rateDraftFor(r)}
                          onChange={(e) => setRateDrafts((prev) => ({ ...prev, [r.truckType]: e.target.value }))}
                          onBlur={() => commitRow(r)}
                          className="w-24"
                        />
                        <Button variant="ghost" size="sm" onClick={() => commitRow(r)}>
                          Save
                        </Button>
                      </div>
                      {r.ratePerKm === null && <span className="text-xs text-gray-400">Not configured</span>}
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        min={0}
                        max={MIN_FARE_MAX}
                        step={500}
                        value={minDraftFor(r)}
                        disabled={r.ratePerKm === null}
                        onChange={(e) => setMinDrafts((prev) => ({ ...prev, [r.truckType]: e.target.value }))}
                        onBlur={() => commitRow(r)}
                        className="w-28"
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={r.isActive}
                          disabled={r.ratePerKm === null}
                          onCheckedChange={(checked) => handleToggle(r, checked)}
                        />
                        <Badge variant={r.isActive ? 'default' : 'secondary'}>
                          {r.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>{updatedByLabel(r)}</TableCell>
                    <TableCell>{formatDate(r.updatedAt, 'dd MMM yyyy', '—')}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
