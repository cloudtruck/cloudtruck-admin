'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Calendar as CalendarIcon, X } from 'lucide-react';
import { BookingFilters as BookingFiltersType } from '@/types';
import { BOOKING_STATUSES, PAYMENT_STATUSES } from '@/lib/constants';
import { useMasterData } from '@/hooks/useMasterData';
import { Checkbox } from '@/components/ui/checkbox';

interface BookingFiltersProps {
  filters: BookingFiltersType;
  onFiltersChange: (filters: BookingFiltersType) => void;
  onClearFilters: () => void;
}

export function BookingFilters({ filters, onFiltersChange, onClearFilters }: BookingFiltersProps) {
  // Fetch master data
  const { data: truckTypes, loading: truckTypesLoading } = useMasterData('truck-type');
  
  const [dateFrom, setDateFrom] = useState<Date | undefined>(
    filters.dateFrom ? new Date(filters.dateFrom) : undefined
  );
  const [dateTo, setDateTo] = useState<Date | undefined>(
    filters.dateTo ? new Date(filters.dateTo) : undefined
  );

  const handleFilterChange = (key: keyof BookingFiltersType, value: string) => {
    onFiltersChange({
      ...filters,
      [key]: value || undefined,
    });
  };

  const handleDateFromChange = (date: Date | undefined) => {
    setDateFrom(date);
    onFiltersChange({
      ...filters,
      dateFrom: date ? date.toISOString() : undefined,
    });
  };

  const handleDateToChange = (date: Date | undefined) => {
    setDateTo(date);
    onFiltersChange({
      ...filters,
      dateTo: date ? date.toISOString() : undefined,
    });
  };

  const handleClearFilters = () => {
    setDateFrom(undefined);
    setDateTo(undefined);
    onClearFilters();
  };

  const hasActiveFilters =
    filters.status ||
    filters.paymentStatus ||
    filters.truckType ||
    filters.search ||
    filters.dateFrom ||
    filters.dateTo;
  const hasAnyActiveFilters = hasActiveFilters || filters.awaitingQuote || filters.quoteAccepted;

  return (
    <div className="space-y-4 p-4 border rounded-lg bg-card">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Filters</h3>
        {hasAnyActiveFilters && (
          <Button variant="ghost" size="sm" onClick={handleClearFilters}>
            <X className="h-4 w-4 mr-1" />
            Clear All
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="flex items-center gap-2">
          <Checkbox id="awaiting-quote" checked={filters.awaitingQuote || false} onCheckedChange={(checked) => onFiltersChange({ ...filters, awaitingQuote: checked ? true : undefined })} />
          <Label htmlFor="awaiting-quote">Awaiting quote</Label>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox id="quote-accepted" checked={filters.quoteAccepted || false} onCheckedChange={(checked) => onFiltersChange({ ...filters, quoteAccepted: checked ? true : undefined })} />
          <Label htmlFor="quote-accepted">Customer accepted</Label>
        </div>
        {/* Search */}
        <div className="space-y-2">
          <Label>Search</Label>
          <Input
            placeholder="Booking ID, customer..."
            value={filters.search || ''}
            onChange={(e) => handleFilterChange('search', e.target.value)}
          />
        </div>

        {/* Status */}
        <div className="space-y-2">
          <Label>Status</Label>
          <Select
            value={filters.status || 'all'}
            onValueChange={(value) => handleFilterChange('status', value === 'all' ? '' : value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              {BOOKING_STATUSES.map((status) => (
                <SelectItem key={status.value} value={status.value}>
                  {status.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Payment Status */}
        <div className="space-y-2">
          <Label>Payment Status</Label>
          <Select
            value={filters.paymentStatus || 'all'}
            onValueChange={(value) =>
              handleFilterChange('paymentStatus', value === 'all' ? '' : value)
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="All payment statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Payment Statuses</SelectItem>
              {PAYMENT_STATUSES.map((status) => (
                <SelectItem key={status.value} value={status.value}>
                  {status.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Truck Type */}
        <div className="space-y-2">
          <Label>Truck Type</Label>
          <Select
            value={filters.truckType || 'all'}
            onValueChange={(value) => handleFilterChange('truckType', value === 'all' ? '' : value)}
            disabled={truckTypesLoading}
          >
            <SelectTrigger>
              <SelectValue placeholder={truckTypesLoading ? "Loading..." : "All truck types"} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Truck Types</SelectItem>
              {truckTypes
                .filter(type => type.isActive)
                .map((type) => (
                  <SelectItem key={type._id} value={type.key}>
                    {type.displayName}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>

        {/* Date From */}
        <div className="space-y-2">
          <Label>Date From</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  'w-full justify-start text-left font-normal',
                  !dateFrom && 'text-muted-foreground'
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateFrom ? format(dateFrom, 'PPP') : <span>Pick a date</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={dateFrom}
                onSelect={handleDateFromChange}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* Date To */}
        <div className="space-y-2">
          <Label>Date To</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  'w-full justify-start text-left font-normal',
                  !dateTo && 'text-muted-foreground'
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateTo ? format(dateTo, 'PPP') : <span>Pick a date</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar mode="single" selected={dateTo} onSelect={handleDateToChange} initialFocus />
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </div>
  );
}
