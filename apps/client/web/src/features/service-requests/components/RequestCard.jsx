import { CalendarClock, Wallet } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { StatusBadge } from '@/features/patient/components/StatusBadge';
import { REQUEST_TONE } from '@/features/patient/constants/statuses';
import { requestRoute } from '@/features/patient/constants/routes';
import { formatDateTime, formatMoney } from '@/features/patient/lib/format';
import { tokens } from '@/components/ui/tokens';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';

/** One open care request in the patient's requests list. */
export function RequestCard({ request }) {
  const t = useTranslations('patient.requests');
  const tp = useTranslations('patient');
  const locale = useLocale();

  return (
    <Link
      href={requestRoute(request.id)}
      className={cn(
        'flex flex-col gap-3 rounded-2xl border p-5 transition-colors',
        tokens.surface,
        tokens.border,
        tokens.hoverCard,
        tokens.focusRing,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {request.catalog?.name ? (
            <p className={cn('text-xs leading-5 font-medium', tokens.textBrand)}>{request.catalog.name}</p>
          ) : null}
          <h3 className={cn('line-clamp-2 text-base leading-6 font-semibold', tokens.text)}>{request.description}</h3>
        </div>
        <StatusBadge tone={REQUEST_TONE[request.status] ?? 'neutral'}>{tp(`status.request.${request.status}`)}</StatusBadge>
      </div>

      <div className={cn('flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm', tokens.textSecondary)}>
        <span className="inline-flex items-center gap-1.5">
          <CalendarClock aria-hidden="true" className="size-4" strokeWidth={1.75} />
          {formatDateTime(request.preferredTime?.from, locale)}
        </span>
        {request.budget ? (
          <span className="inline-flex items-center gap-1.5">
            <Wallet aria-hidden="true" className="size-4" strokeWidth={1.75} />
            {formatMoney(request.budget, 'EGP', locale)}
          </span>
        ) : null}
      </div>

      <div className={cn('flex items-center justify-between border-t pt-3 text-sm', tokens.border)}>
        <span className={cn('font-medium', tokens.textBrand)}>{tp('common.offersCount', { count: request.offersCount })}</span>
        {request.address?.city ? (
          <span className={cn('truncate', tokens.textMuted)}>
            {[request.address.city, request.address.governorate].filter(Boolean).join(', ')}
          </span>
        ) : null}
      </div>
    </Link>
  );
}
