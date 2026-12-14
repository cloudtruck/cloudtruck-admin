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

export default function VehicleRatesPage() {
  const { rates, loading, saveRate } = useVehicleRates();
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  const draftFor = (r: VehicleRate) =>
    r.truckType in drafts ? drafts[r.truckType] : r.ratePerKm !== null ? String(r.ratePerKm) : '';

  const setDraft = (truckType: string, value: string) =>
    setDrafts((prev) => ({ ...prev, [truckType]: value }));

  const commitRate = async (r: VehicleRate) => {
    const raw = draftFor(r).trim();
    const value = Number(raw);
    if (raw === '' || !Number.isFinite(value) || value < RATE_MIN || value > RATE_MAX) {
      toast.error(`Rate for ${r.displayName} must be a number between ${RATE_MIN} and ${RATE_MAX}`);
      return;
    }
    // Unchanged: blur fires before click, so an edited-then-saved row would otherwise PUT twice.
    if (value === r.ratePerKm) return;
    // Typo guard: warn before overwriting a much larger rate.
    if (r.ratePerKm !== null && value > 3 * r.ratePerKm) {
      if (!window.confirm(`Change the rate for ${r.displayName} from ${r.ratePerKm} to ${value}?`)) {
        return;
      }
    }
    const ok = await saveRate(r.truckType, { ratePerKm: value, isActive: r.isActive });
    if (ok) setDrafts((prev) => {
      const next = { ...prev };
      delete next[r.truckType];
      return next;
    });
  };

  const handleToggle = async (r: VehicleRate, checked: boolean) => {
    // An upsert needs a ratePerKm, so unconfigured rows cannot be deactivated.
    if (r.ratePerKm === null) return;
    await saveRate(r.truckType, { ratePerKm: r.ratePerKm as number, isActive: checked });
  };

  const updatedByLabel = (r: VehicleRate) => {
    if (!r.updatedBy) return '—';
    return [r.updatedBy.phone, r.updatedBy.email].filter(Boolean).join(' · ') || '—';
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vehicle Rates"
        description="Per-km rate for each vehicle type. Super admin only."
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
                          value={draftFor(r)}
                          onChange={(e) => setDraft(r.truckType, e.target.value)}
                          onBlur={() => commitRate(r)}
                          className="w-24"
                        />
                        <Button variant="ghost" size="sm" onClick={() => commitRate(r)}>
                          Save
                        </Button>
                      </div>
                      {r.ratePerKm === null && <span className="text-xs text-gray-400">Not configured</span>}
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
