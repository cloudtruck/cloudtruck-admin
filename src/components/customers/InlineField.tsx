'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Pencil } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface InlineFieldProps {
  label: string;
  value?: string | null;
  onSave?: (v: string) => Promise<void>;
  // When set and the value changes, Save asks for confirmation showing this text first.
  warning?: string;
}

export function InlineField({ label, value, onSave, warning }: InlineFieldProps) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(value || '');
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  async function commit() {
    if (!onSave) return;
    setSaving(true);
    try {
      await onSave(val);
      setEditing(false);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      toast.error(e.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  }

  function save() {
    if (warning && val !== (value || '')) {
      setConfirmOpen(true);
      return;
    }
    commit();
  }

  return (
    <div className="min-w-0 overflow-hidden">
      <p className="text-[9px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5 truncate">
        {label}
      </p>
      {editing ? (
        <div className="flex items-center gap-1">
          <input
            autoFocus
            value={val}
            onChange={(e) => setVal(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && save()}
            className="border border-blue-400 rounded px-1.5 py-0.5 text-sm outline-none w-28"
          />
          <button
            onClick={save}
            disabled={saving}
            className="text-[10px] text-blue-600 font-medium"
          >
            {saving ? '...' : 'Save'}
          </button>
          <button onClick={() => setEditing(false)} className="text-[10px] text-gray-400">
            ✕
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-sm text-gray-800 truncate" title={value || undefined}>
            {value || '—'}
          </span>
          {onSave && (
            <button onClick={() => setEditing(true)} className="text-blue-400 hover:text-blue-600">
              <Pencil className="h-3 w-3" />
            </button>
          )}
        </div>
      )}

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm change</AlertDialogTitle>
            <AlertDialogDescription>{warning}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={commit}>Confirm</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
