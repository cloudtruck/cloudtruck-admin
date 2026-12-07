import { formatPhone, toTelHref } from '@/lib/phone';
import { cn } from '@/lib/utils';

interface PhoneLinkProps {
  phone?: string | null;
  className?: string;
}

/** Compact tappable number for dense tables; tapping dials via tel: */
export function PhoneLink({ phone, className }: PhoneLinkProps) {
  if (!phone) return null;
  return (
    <a
      href={toTelHref(phone)}
      className={cn('block text-[10px] text-blue-600 hover:underline', className)}
    >
      {formatPhone(phone)}
    </a>
  );
}
