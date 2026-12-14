'use client';

import { useState } from 'react';
import { Loader2, RefreshCw, ShieldCheck } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { vehicleApi } from '@/lib/api';
import { logger } from '@/lib/logger';
import { toast } from 'sonner';
import { format } from 'date-fns';
import type { Vehicle, VehicleLookupResult } from '@/types';

// DH BOSS fastag_details biller codes, one per issuing bank (docs.dhboss.com/developer/fastag_details_example)
const FASTAG_BILLERS = [
  { id: 'AIRT00000NATVI', name: 'Airtel Payments Bank' },
  { id: 'AUBA00000NATOF', name: 'AU Bank' },
  { id: 'AXIS00000NAT31', name: 'Axis Bank' },
  { id: 'BAJA00000NAT9J', name: 'Bajaj Finance' },
  { id: 'BAND00000NATEO', name: 'Bandhan Bank' },
  { id: 'BANK00000NATDH', name: 'Bank of Baroda' },
  { id: 'BANK00000NAT4Z', name: 'Bank of Maharashtra' },
  { id: 'CANA00000NATM9', name: 'Canara Bank' },
  { id: 'EQUI00000NATNF', name: 'Equitas' },
  { id: 'HDFC00000NAT5K', name: 'HDFC Bank' },
  { id: 'TOLL00000NAT72', name: 'ICICI Bank' },
  { id: 'IDBI00000NATK7', name: 'IDBI Bank' },
  { id: 'IDFC00000NATXM', name: 'IDFC FIRST Bank' },
  { id: 'INDI00000NATA0', name: 'Indian Bank' },
  { id: 'INDI00000NATTR', name: 'Indian Highways Management Co. (IHMCL)' },
  { id: 'INDU00000NATR2', name: 'IndusInd Bank' },
  { id: 'IOBF00000NATV1', name: 'Indian Overseas Bank' },
  { id: 'JAMM00000NATWB', name: 'Jammu and Kashmir Bank' },
  { id: 'KARN00000NATWS', name: 'Karnataka Bank' },
  { id: 'KOTA00000NATJZ', name: 'Kotak Mahindra Bank' },
  { id: 'LIVQ00000MAHMZ', name: 'LivQuik Technology' },
  { id: 'SBIB00000NAT25', name: 'SBI' },
  { id: 'SOUT00000NAT99', name: 'South Indian Bank' },
  { id: 'THEF00000NATZO', name: 'Federal Bank' },
  { id: 'UCOB00000NATEH', name: 'UCO Bank' },
  { id: 'UNIO00000NATQA', name: 'Union Bank of India' },
  { id: 'YESB00000NATOM', name: 'Yes Bank' },
];

interface VehicleVerificationCardProps {
  vehicle: Vehicle;
  onChanged: () => void;
}

function LookupRow({ label, result }: { label: string; result: VehicleLookupResult }) {
  return (
    <div className="rounded-lg border p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium">{label}</span>
        {result.ok ? (
          <Badge variant="outline" className="text-green-600 border-green-600">
            Found
          </Badge>
        ) : (
          <Badge variant="outline" className="text-destructive border-destructive">
            {result.skipped ? 'Not configured' : 'Failed'}
          </Badge>
        )}
      </div>

      {!result.ok && result.error && (
        <p className="text-xs text-muted-foreground">{result.error}</p>
      )}

      {result.ok && result.data && (
        <details className="text-xs">
          <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
            View details
          </summary>
          <pre className="mt-2 max-h-64 overflow-auto rounded bg-muted p-2 whitespace-pre-wrap break-all">
            {JSON.stringify(result.data, null, 2)}
          </pre>
        </details>
      )}
    </div>
  );
}

/**
 * Runs the paid DH BOSS RC + FASTag lookup for a vehicle and shows what came back.
 * The backend reuses a stored result for 24h, so the default action does not
 * spend a second hit; "Re-fetch" passes force=true.
 */
export function VehicleVerificationCard({ vehicle, onChanged }: VehicleVerificationCardProps) {
  const [fetching, setFetching] = useState(false);
  // Empty means "let the backend use its configured default issuer"
  const [billerId, setBillerId] = useState(vehicle.fastag?.billerId ?? '');

  const stored = vehicle.externalVerification;
  const hasStoredData = Boolean(stored?.rc || stored?.fastag);

  const runLookup = async (force: boolean) => {
    setFetching(true);
    try {
      const response = await vehicleApi.verifyExternal(vehicle._id, force, billerId || undefined);
      const { cached, rc, fastag } = response.data.data;

      if (!rc.ok && !fastag.ok) {
        toast.error(rc.error || fastag.error || 'Verification failed');
      } else if (cached) {
        toast.success('Showing stored verification result');
      } else {
        toast.success('Verification fetched');
      }

      onChanged();
    } catch (error: unknown) {
      logger.error('Failed to fetch external verification:', error);
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Failed to fetch verification');
    } finally {
      setFetching(false);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4" />
          RC &amp; FASTag Verification
        </CardTitle>
        <Button
          variant="outline"
          size="sm"
          disabled={fetching}
          onClick={() => runLookup(hasStoredData)}
        >
          {fetching ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4 mr-2" />
          )}
          {hasStoredData ? 'Re-fetch' : 'Fetch'}
        </Button>
      </CardHeader>

      <CardContent className="space-y-3">
        <Select value={billerId} onValueChange={setBillerId} disabled={fetching}>
          <SelectTrigger aria-label="FASTag issuing bank">
            <SelectValue placeholder="FASTag issuing bank (default)" />
          </SelectTrigger>
          <SelectContent>
            {FASTAG_BILLERS.map((biller) => (
              <SelectItem key={biller.id} value={biller.id}>
                {biller.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {!stored ? (
          <p className="text-sm text-muted-foreground">
            No external lookup has been run for this vehicle yet.
          </p>
        ) : (
          <>
            <p className="text-xs text-muted-foreground">
              Last fetched {stored.fetchedAt ? format(new Date(stored.fetchedAt), 'MMM dd, yyyy HH:mm') : '—'}
              {stored.source ? ` via ${stored.source}` : ''}
            </p>

            {stored.rc !== undefined && (
              <LookupRow
                label="RC / RTO"
                result={
                  stored.rc
                    ? { ok: true, data: stored.rc }
                    : { ok: false, error: stored.errors?.rc || 'Not available' }
                }
              />
            )}

            {stored.fastag !== undefined && (
              <LookupRow
                label="FASTag"
                result={
                  stored.fastag
                    ? { ok: true, data: stored.fastag }
                    : { ok: false, error: stored.errors?.fastag || 'Not available' }
                }
              />
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
