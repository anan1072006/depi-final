import { CalendarClock, Clock } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { StatusBadge } from '@/features/patient/components/StatusBadge';
import { VISIT_TONE } from '@/features/patient/constants/statuses';
import { bookingRoute } from '@/features/patient/constants/routes';
import { formatDateTime, formatDuration, formatMoney } from '@/features/patient/lib/format';
import { tokens } from '@/components/ui/tokens';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';

/** One visit in the patient's bookings list. */
export function VisitCard({ visit }) {
  const t = useTranslations('patient');
  const locale = useLocale();

  return (
    <Link
      href={bookingRoute(visit.id)}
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
          <h3 className={cn('truncate text-base leading-6 font-semibold', tokens.text)}>{visit.title || t('common.provider')}</h3>
          {visit.provider?.fullName ? (
            <p className={cn('truncate text-sm leading-5', tokens.textSecondary)}>{visit.provider.fullName}</p>
          ) : null}
        </div>
        <StatusBadge tone={VISIT_TONE[visit.status] ?? 'neutral'}>{t(`status.visit.${visit.status}`)}</StatusBadge>
      </div>

      <div className={cn('flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm', tokens.textSecondary)}>
        <span className="inline-flex items-center gap-1.5">
          <CalendarClock aria-hidden="true" className="size-4" strokeWidth={1.75} />
          {formatDateTime(visit.scheduledAt, locale)}
        </span>
        {visit.durationMinutes ? (
          <span className="inline-flex items-center gap-1.5">
            <Clock aria-hidden="true" className="size-4" strokeWidth={1.75} />
            {formatDuration(visit.durationMinutes, locale)}
          </span>
        ) : null}
      </div>

      <div className={cn('flex items-center justify-between border-t pt-3 text-sm', tokens.border)}>
        <span className={cn('font-semibold', tokens.text)}>{formatMoney(visit.price, visit.currency, locale)}</span>
        {visit.address?.city ? (
          <span className={cn('truncate', tokens.textMuted)}>
            {[visit.address.city, visit.address.governorate].filter(Boolean).join(', ')}
          </span>
        ) : null}
      </div>
    </Link>
  );
}
