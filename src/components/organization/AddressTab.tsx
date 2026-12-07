'use client';

import { Pencil, XCircle, Inbox } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { OrgAddress } from '@/types';
import { Tooltip } from './Tooltip';

interface AddressTabProps {
  addresses: OrgAddress[];
  loading?: boolean;
  /** Only super-admin may edit, delete, or change the primary address. */
  canManage: boolean;
  onEdit: (addr: OrgAddress) => void;
  onDelete: (id: string) => void;
  onSetPrimary: (id: string) => void;
}

export function AddressTab({
  addresses,
  loading,
  canManage,
  onEdit,
  onDelete,
  onSetPrimary,
}: AddressTabProps) {
  if (loading) {
    return (
      <div className="bg-white rounded border p-8 text-center text-sm text-gray-400">
        Loading...
      </div>
    );
  }

  return (
    <div className="bg-white rounded border overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="bg-white border-b">
            <TableHead className="text-xs font-semibold text-gray-600 w-16">Primary</TableHead>
            {canManage && (
              <TableHead className="text-xs font-semibold text-gray-600 w-20">Action</TableHead>
            )}
            <TableHead className="text-xs font-semibold text-gray-600">Name</TableHead>
            <TableHead className="text-xs font-semibold text-gray-600">Address</TableHead>
            <TableHead className="text-xs font-semibold text-gray-600">Account No</TableHead>
            <TableHead className="text-xs font-semibold text-gray-600">GSTIN</TableHead>
            <TableHead className="text-xs font-semibold text-gray-600">PAN</TableHead>
            <TableHead className="text-xs font-semibold text-gray-600">Series</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {addresses.length === 0 ? (
            <TableRow>
              <TableCell colSpan={canManage ? 8 : 7} className="py-16">
                <div className="flex flex-col items-center gap-2 text-gray-400">
                  <Inbox className="h-8 w-8 opacity-30" />
                  <span className="text-sm">No data</span>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            addresses.map((addr) => (
              <TableRow key={addr._id} className="hover:bg-gray-50">
                <TableCell className="py-2">
                  {canManage ? (
                    <button
                      aria-label="Set primary address"
                      onClick={() => onSetPrimary(addr._id)}
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors
                      ${addr.isPrimary ? 'border-blue-500 bg-blue-500' : 'border-gray-300 hover:border-blue-400'}`}
                    >
                      {addr.isPrimary && <span className="w-2 h-2 rounded-full bg-white" />}
                    </button>
                  ) : (
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center
                      ${addr.isPrimary ? 'border-blue-500 bg-blue-500' : 'border-gray-300'}`}
                    >
                      {addr.isPrimary && <span className="w-2 h-2 rounded-full bg-white" />}
                    </span>
                  )}
                </TableCell>
                {canManage && (
                  <TableCell className="py-2">
                    <div className="flex items-center gap-1">
                      <Tooltip label="Edit">
                        <button
                          aria-label="Edit address"
                          className="text-blue-400 hover:text-blue-600 p-0.5"
                          onClick={() => onEdit(addr)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                      </Tooltip>
                      <Tooltip label="Delete">
                        <button
                          aria-label="Delete address"
                          className="text-red-400 hover:text-red-600 p-0.5"
                          onClick={() => onDelete(addr._id)}
                        >
                          <XCircle className="h-3.5 w-3.5" />
                        </button>
                      </Tooltip>
                    </div>
                  </TableCell>
                )}
                <TableCell className="text-sm font-medium text-gray-800">{addr.name}</TableCell>
                <TableCell className="text-sm text-gray-700 max-w-xs truncate">
                  {addr.address}
                </TableCell>
                <TableCell className="text-sm text-gray-700">{addr.accountNo || '—'}</TableCell>
                <TableCell className="text-sm text-gray-700">{addr.gstin || '—'}</TableCell>
                <TableCell className="text-sm text-gray-700">{addr.pan || '—'}</TableCell>
                <TableCell className="text-sm text-gray-700">{addr.series || '—'}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
