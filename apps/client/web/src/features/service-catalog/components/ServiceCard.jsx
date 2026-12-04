import { Clock, MapPin, Star } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { tokens } from '@/components/ui/tokens';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';
import { formatDuration, formatMoney } from '@/features/patient/lib/format';
import { serviceRoute } from '@/features/patient/constants/routes';

/** One published service in the catalog. */
export function ServiceCard({ service }) {
  const t = useTranslations('patient.service');
  const locale = useLocale();
  const area = service.serviceAreas?.[0];
  const areaLabel = area ? [area.city, area.governorate].filter(Boolean).join(', ') : null;

  return (
    <Link
      href={serviceRoute(service.id)}
      className={cn(
        'group flex h-full flex-col gap-3 rounded-2xl border p-5 transition-colors',
        tokens.surface,
        tokens.border,
        tokens.hoverCard,
        tokens.focusRing,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {service.profession?.name ? (
            <p className={cn('text-xs leading-5 font-medium', tokens.textBrand)}>{service.profession.name}</p>
          ) : null}
          <h3 className={cn('truncate text-base leading-6 font-semibold', tokens.text)}>{service.title}</h3>
          {service.provider?.fullName ? (
            <p className={cn('mt-0.5 truncate text-sm leading-5', tokens.textSecondary)}>{service.provider.fullName}</p>
          ) : null}
        </div>
        {service.ratingCount > 0 ? (
          <span className={cn('inline-flex shrink-0 items-center gap-1 text-sm font-semibold', tokens.textSecondary)}>
            <Star aria-hidden="true" className="size-4 fill-current" strokeWidth={0} />
            {Number(service.ratingAvg ?? 0).toFixed(1)}
          </span>
        ) : null}
      </div>

      {service.description ? (
        <p className={cn('line-clamp-2 text-sm leading-6', tokens.textSecondary)}>{service.description}</p>
      ) : null}

      <div className={cn('mt-auto flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm', tokens.textMuted)}>
        {service.durationMinutes ? (
          <span className="inline-flex items-center gap-1.5">
            <Clock aria-hidden="true" className="size-4" strokeWidth={1.75} />
            {formatDuration(service.durationMinutes, locale)}
          </span>
        ) : null}
        {areaLabel ? (
          <span className="inline-flex items-center gap-1.5">
            <MapPin aria-hidden="true" className="size-4" strokeWidth={1.75} />
            {areaLabel}
          </span>
        ) : null}
      </div>

      <div className={cn('flex items-center justify-between border-t pt-3', tokens.border)}>
        <span className={cn('text-base leading-6 font-semibold', tokens.text)}>
          {formatMoney(service.price, service.currency, locale)}
        </span>
        <span className={cn('text-sm font-medium', tokens.textBrand)}>{t('book')}</span>
      </div>
    </Link>
  );
}
