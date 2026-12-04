import { Clock, MapPin, Star, UserRound } from 'lucide-react';
import { DemoBadge } from '@/components/ui/DemoBadge';
import { DEMO_ENABLED, isDemoId } from '@/lib/demo';
import { useLocale, useTranslations } from 'next-intl';
import { buttonVariants } from '@/components/ui/Button';
import { tokens } from '@/components/ui/tokens';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';
import { bookServiceRoute } from '@/features/patient/constants/routes';
import { formatDuration, formatMoney } from '@/features/patient/lib/format';

/** Public service page body: the service, its provider and the booking call to action. */
export function ServiceDetail({ service }) {
  const t = useTranslations('patient.service');
  const locale = useLocale();
  const provider = service.provider;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          {service.profession?.name ? (
            <p className={cn('text-sm leading-5 font-medium', tokens.textBrand)}>{service.profession.name}</p>
          ) : null}
          {DEMO_ENABLED && isDemoId(service.id) ? <DemoBadge className="mb-1.5" /> : null}
            <h1 className={cn('text-2xl leading-8 font-semibold sm:text-3xl sm:leading-10', tokens.text)}>{service.title}</h1>
          <div className={cn('flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm', tokens.textSecondary)}>
            {service.durationMinutes ? (
              <span className="inline-flex items-center gap-1.5">
                <Clock aria-hidden="true" className="size-4" strokeWidth={1.75} />
                {formatDuration(service.durationMinutes, locale)}
              </span>
            ) : null}
            {service.ratingCount > 0 ? (
              <span className="inline-flex items-center gap-1.5">
                <Star aria-hidden="true" className="size-4 fill-current" strokeWidth={0} />
                {Number(service.ratingAvg ?? 0).toFixed(1)}
                <span className={tokens.textMuted}>({t('reviews', { count: service.ratingCount })})</span>
              </span>
            ) : null}
          </div>
        </header>

        {service.description ? (
          <section className={cn('rounded-2xl border p-5 sm:p-6', tokens.surface, tokens.border)}>
            <h2 className={cn('mb-2 text-base leading-6 font-semibold', tokens.text)}>{t('about')}</h2>
            <p className={cn('whitespace-pre-line text-sm leading-6', tokens.textSecondary)}>{service.description}</p>
          </section>
        ) : null}

        {service.serviceAreas?.length ? (
          <section className={cn('rounded-2xl border p-5 sm:p-6', tokens.surface, tokens.border)}>
            <h2 className={cn('mb-3 text-base leading-6 font-semibold', tokens.text)}>{t('areas')}</h2>
            <ul className="flex flex-wrap gap-2">
              {service.serviceAreas.map((area, index) => (
                <li
                  key={`${area.governorate}-${area.city}-${index}`}
                  className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm', tokens.surfaceAlt, tokens.textSecondary)}
                >
                  <MapPin aria-hidden="true" className="size-4" strokeWidth={1.75} />
                  {[area.city, area.governorate].filter(Boolean).join(', ')}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>

      <aside className="flex flex-col gap-4 lg:sticky lg:top-6 lg:self-start">
        <div className={cn('rounded-2xl border p-5 sm:p-6', tokens.surface, tokens.border)}>
          <p className={cn('text-sm', tokens.textMuted)}>{t('priceLabel')}</p>
          <p className={cn('mt-1 text-2xl leading-8 font-semibold', tokens.text)}>
            {formatMoney(service.price, service.currency, locale)}
          </p>
          <Link
            href={bookServiceRoute(service.id)}
            className={cn(buttonVariants({ variant: 'primary', size: 'lg' }), 'mt-4 w-full')}
          >
            {t('book')}
          </Link>
          <p className={cn('mt-2 text-xs leading-5', tokens.textMuted)}>{t('bookHint')}</p>
        </div>

        {provider?.fullName ? (
          <div className={cn('rounded-2xl border p-5', tokens.surface, tokens.border)}>
            <h2 className={cn('mb-3 text-sm font-semibold', tokens.textMuted)}>{t('providerTitle')}</h2>
            <div className="flex items-center gap-3">
              <span className={cn('flex size-11 items-center justify-center rounded-full', tokens.fillBrandSoft, tokens.textBrand)}>
                <UserRound aria-hidden="true" className="size-5" strokeWidth={1.75} />
              </span>
              <div className="min-w-0">
                <p className={cn('truncate text-sm font-semibold', tokens.text)}>{provider.fullName}</p>
                {provider.yearsOfExperience ? (
                  <p className={cn('text-xs', tokens.textMuted)}>{t('years', { count: provider.yearsOfExperience })}</p>
                ) : null}
              </div>
            </div>
            {provider.bio ? (
              <p className={cn('mt-3 line-clamp-4 text-sm leading-6', tokens.textSecondary)}>{provider.bio}</p>
            ) : null}
          </div>
        ) : null}
      </aside>
    </div>
  );
}
