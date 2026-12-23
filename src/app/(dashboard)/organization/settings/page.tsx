'use client';

import { PanAutofill } from '@/components/common/PanAutofill';
import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { Building, FileText, Settings as SettingsIcon, Save, Loader2, Receipt } from 'lucide-react';
import { useOrganizationSettings } from '@/hooks/useOrganizationSettings';
import { Skeleton } from '@/components/ui/skeleton';

type SettingsFormState = {
  companyName: string;
  gstNumber: string;
  panNumber: string;
  bookingSeriesPrefix: string;
  advancePaymentPercentage: number;
  podMandatory: boolean;
  gstEnabled: boolean;
  cgstRate: number;
  sgstRate: number;
  igstRate: number;
};

export default function OrganizationSettingsPage() {
  const { 
    settings, 
    loading, 
    updateCompanyInfo, 
    updateBookingConfig, 
    updateOperationalSettings,
    updateTaxSettings
  } = useOrganizationSettings();

  const [savingCompany, setSavingCompany] = useState(false);
  const [savingBooking, setSavingBooking] = useState(false);
  const [savingOperational, setSavingOperational] = useState(false);
  const [savingTax, setSavingTax] = useState(false);
  const [localSettings, setLocalSettings] = useState<SettingsFormState>({
    companyName: '',
    gstNumber: '',
    panNumber: '',
    bookingSeriesPrefix: '',
    advancePaymentPercentage: 30,
    podMandatory: false,
    gstEnabled: true,
    cgstRate: 9,
    sgstRate: 9,
    igstRate: 18,
  });
  const [lastSavedSettings, setLastSavedSettings] = useState<SettingsFormState | null>(null);

  // Update local settings when API data loads
  useEffect(() => {
    if (settings) {
      const tax = settings.taxSettings || {};
      const newSettings: SettingsFormState = {
        companyName: settings.companyName || '',
        gstNumber: settings.gstNumber || '',
        panNumber: settings.panNumber || '',
        bookingSeriesPrefix: settings.bookingSeriesPrefix || '',
        advancePaymentPercentage: settings.advancePaymentPercentage || 30,
        podMandatory: settings.podMandatory || false,
        gstEnabled: tax.gstEnabled ?? true,
        cgstRate: tax.cgstRate ?? 9,
        sgstRate: tax.sgstRate ?? 9,
        igstRate: tax.igstRate ?? 18,
      };
      // eslint-disable-next-line react-hooks/set-state-in-effect -- copy loaded settings into editable local state; deriving would discard unsaved edits
      setLocalSettings(newSettings);
      setLastSavedSettings(newSettings);
    }
  }, [settings]);

  const handleSaveCompanyInfo = async () => {
    setSavingCompany(true);
    const success = await updateCompanyInfo({
      companyName: localSettings.companyName,
      gstNumber: localSettings.gstNumber,
      panNumber: localSettings.panNumber,
    });
    if (success) {
      setLastSavedSettings((prev) =>
        prev
          ? {
              ...prev,
              companyName: localSettings.companyName,
              gstNumber: localSettings.gstNumber,
              panNumber: localSettings.panNumber,
            }
          : prev
      );
    }
    setSavingCompany(false);
  };

  const handleSaveBookingConfig = async () => {
    setSavingBooking(true);
    const success = await updateBookingConfig({
      bookingSeriesPrefix: localSettings.bookingSeriesPrefix,
      advancePaymentPercentage: localSettings.advancePaymentPercentage,
    });
    if (success) {
      setLastSavedSettings((prev) =>
        prev
          ? {
              ...prev,
              bookingSeriesPrefix: localSettings.bookingSeriesPrefix,
              advancePaymentPercentage: localSettings.advancePaymentPercentage,
            }
          : prev
      );
    }
    setSavingBooking(false);
  };

  const handleSaveOperational = async () => {
    setSavingOperational(true);
    const success = await updateOperationalSettings({
      podMandatory: localSettings.podMandatory,
    });
    if (success) {
      setLastSavedSettings((prev) =>
        prev
          ? {
              ...prev,
              podMandatory: localSettings.podMandatory,
            }
          : prev
      );
    }
    setSavingOperational(false);
  };

  const handleSaveTax = async () => {
    setSavingTax(true);
    const success = await updateTaxSettings({
      gstEnabled: localSettings.gstEnabled,
      cgstRate: localSettings.cgstRate,
      sgstRate: localSettings.sgstRate,
      igstRate: localSettings.igstRate,
    });
    if (success) {
      setLastSavedSettings((prev) =>
        prev
          ? {
              ...prev,
              gstEnabled: localSettings.gstEnabled,
              cgstRate: localSettings.cgstRate,
              sgstRate: localSettings.sgstRate,
              igstRate: localSettings.igstRate,
            }
          : prev
      );
    }
    setSavingTax(false);
  };

  const isCompanyDirty = Boolean(
    lastSavedSettings &&
      (localSettings.companyName !== lastSavedSettings.companyName ||
        localSettings.gstNumber !== lastSavedSettings.gstNumber ||
        localSettings.panNumber !== lastSavedSettings.panNumber)
  );
  const isBookingDirty = Boolean(
    lastSavedSettings &&
      (localSettings.bookingSeriesPrefix !== lastSavedSettings.bookingSeriesPrefix ||
        localSettings.advancePaymentPercentage !== lastSavedSettings.advancePaymentPercentage)
  );
  const isOperationalDirty = Boolean(
    lastSavedSettings && localSettings.podMandatory !== lastSavedSettings.podMandatory
  );
  const isTaxDirty = Boolean(
    lastSavedSettings &&
      (localSettings.gstEnabled !== lastSavedSettings.gstEnabled ||
        localSettings.cgstRate !== lastSavedSettings.cgstRate ||
        localSettings.sgstRate !== lastSavedSettings.sgstRate ||
        localSettings.igstRate !== lastSavedSettings.igstRate)
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Organization Settings"
          description="Configure system-wide settings and preferences"
        />
        <div className="grid grid-cols-1 gap-6">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-48" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Organization Settings"
          description="Configure system-wide settings and preferences"
        />
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-gray-500">No settings found</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Organization Settings"
        description="Configure system-wide settings and preferences"
      />

      <div className="grid grid-cols-1 gap-6">
        {/* Company Profile */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5" />
              Company Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="companyName">Company Name</Label>
                <Input
                  id="companyName"
                  value={localSettings.companyName}
                  onChange={(e) =>
                    setLocalSettings({ ...localSettings, companyName: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="gstNumber">GST Number</Label>
                <Input
                  id="gstNumber"
                  value={localSettings.gstNumber}
                  onChange={(e) => 
                    setLocalSettings({ ...localSettings, gstNumber: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="panNumber">PAN Number</Label>
                <Input
                  id="panNumber"
                  value={localSettings.panNumber}
                  maxLength={10}
                  onChange={(e) =>
                    setLocalSettings({ ...localSettings, panNumber: e.target.value.toUpperCase() })
                  }
                />
                <PanAutofill
                  gstin={localSettings.gstNumber}
                  pan={localSettings.panNumber}
                  onFill={(panNumber) => setLocalSettings((prev) => ({ ...prev, panNumber }))}
                />
              </div>
            </div>
            <div className="flex justify-end">
              <Button onClick={handleSaveCompanyInfo} disabled={!isCompanyDirty || savingCompany}>
                {savingCompany && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                <Save className="h-4 w-4 mr-2" />
                Save Company Info
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Tax Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="h-5 w-5" />
              Tax Configuration (GST)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between border-b pb-4">
              <div className="space-y-0.5">
                <Label htmlFor="enableGst" className="text-base font-semibold cursor-pointer">
                  Enable GST on Invoices
                </Label>
                <p className="text-sm text-gray-500">
                  When enabled, tax rates (CGST/SGST/IGST) will automatically be calculated on generated invoices.
                </p>
              </div>
              <Switch
                id="enableGst"
                checked={localSettings.gstEnabled}
                onCheckedChange={(checked) =>
                  setLocalSettings({ ...localSettings, gstEnabled: checked })
                }
              />
            </div>

            {localSettings.gstEnabled && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div className="space-y-2">
                  <Label htmlFor="cgstRate">CGST Rate (%)</Label>
                  <Input
                    id="cgstRate"
                    type="number"
                    step="0.1"
                    value={localSettings.cgstRate}
                    onChange={(e) =>
                      setLocalSettings({ ...localSettings, cgstRate: parseFloat(e.target.value) || 0 })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sgstRate">SGST Rate (%)</Label>
                  <Input
                    id="sgstRate"
                    type="number"
                    step="0.1"
                    value={localSettings.sgstRate}
                    onChange={(e) =>
                      setLocalSettings({ ...localSettings, sgstRate: parseFloat(e.target.value) || 0 })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="igstRate">IGST Rate (%)</Label>
                  <Input
                    id="igstRate"
                    type="number"
                    step="0.1"
                    value={localSettings.igstRate}
                    onChange={(e) =>
                      setLocalSettings({ ...localSettings, igstRate: parseFloat(e.target.value) || 0 })
                    }
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end">
              <Button onClick={handleSaveTax} disabled={!isTaxDirty || savingTax}>
                {savingTax && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                <Save className="h-4 w-4 mr-2" />
                Save Tax Settings
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Billing Rules */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Billing Rules
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="bookingSeriesPrefix">Booking Series Prefix</Label>
              <Input
                id="bookingSeriesPrefix"
                value={localSettings.bookingSeriesPrefix}
                onChange={(e) =>
                  setLocalSettings({ ...localSettings, bookingSeriesPrefix: e.target.value })
                }
                className="max-w-xs"
              />
              <p className="text-sm text-gray-500">
                Booking IDs will be generated as {localSettings.bookingSeriesPrefix || 'BK'}-XXXXXX
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="advancePaymentPercentage">
                Advance Payment Percentage
              </Label>
              <div className="flex items-center gap-2 max-w-xs">
                <Input
                  id="advancePaymentPercentage"
                  type="number"
                  min="0"
                  max="100"
                  value={localSettings.advancePaymentPercentage}
                  onChange={(e) =>
                    setLocalSettings({ 
                      ...localSettings,
                      advancePaymentPercentage: parseInt(e.target.value) || 0
                    })
                  }
                />
                <span className="text-gray-600">%</span>
              </div>
            </div>
            <div className="flex justify-end">
              <Button onClick={handleSaveBookingConfig} disabled={!isBookingDirty || savingBooking}>
                {savingBooking && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                <Save className="h-4 w-4 mr-2" />
                Save Booking Config
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Operational Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <SettingsIcon className="h-5 w-5" />
              Operational Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="podMandatory"
                checked={localSettings.podMandatory}
                onCheckedChange={(checked) =>
                  setLocalSettings({ ...localSettings, podMandatory: checked as boolean })
                }
              />
              <Label htmlFor="podMandatory" className="cursor-pointer">
                POD (Proof of Delivery) is mandatory for booking completion
              </Label>
            </div>
            <div className="flex justify-end">
              <Button onClick={handleSaveOperational} disabled={!isOperationalDirty || savingOperational}>
                {savingOperational && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                <Save className="h-4 w-4 mr-2" />
                Save Operational Settings
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
