'use client';

/** The PAN is characters 3-12 of a GSTIN. Null until the whole GSTIN is valid. */
export const panFromGstin = (gstin?: string | null) =>
  /^\d{2}([A-Z]{5}\d{4}[A-Z])[1-9A-Z]Z[0-9A-Z]$/.exec(gstin?.trim().toUpperCase() ?? '')?.[1] ?? null;

interface PanAutofillProps {
  gstin?: string | null;
  pan?: string | null;
  onFill: (pan: string) => void;
  className?: string;
}

/** Offers the PAN inside the GSTIN; never fills it by itself. */
export function PanAutofill({ gstin, pan, onFill, className = '' }: PanAutofillProps) {
  const suggestion = panFromGstin(gstin);
  if (!suggestion || suggestion === pan) return null;

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {pan && (
        <p role="alert" className="text-xs text-amber-700">
          This already has PAN {pan}. Autofill will replace it with {suggestion}.
        </p>
      )}
      <button
        type="button"
        onClick={() => onFill(suggestion)}
        className="text-xs font-medium text-blue-600 border border-blue-600 rounded px-2 py-1 hover:bg-blue-50"
      >
        Autofill PAN from GSTIN
      </button>
    </div>
  );
}
