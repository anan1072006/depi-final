'use client';

import { CalendarCheck2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/features/patient/components/EmptyState';
import { PageHeader } from '@/features/patient/components/PageHeader';
import { Skeleton } from '@/components/ui/Skeleton';
import { tokens } from '@/components/ui/tokens';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';
import { CATALOG_ROUTES } from '@/features/patient/constants/routes';
import { visitGroup } from '@/features/patient/constants/statuses';
import { useBookings } from '@/features/patient/hooks/useBookings';
import { useVisits } from '@/features/patient/hooks/useVisits';
import { VisitCard } from './VisitCard';

const TABS = ['upcoming', 'active', 'past'];

/** /patient/bookings — visits the provider confirms, plus bookings created from an accepted offer. */
export function VisitsView() {
  const t = useTranslations('patient.bookings');
  const tc = useTranslations('patient.common');
  const [tab, setTab] = useState('upcoming');
  const { data, isLoading, isError, refetch } = useVisits();
  const { data: bookings, isDemo: bookingsAreDemo } = useBookings();
  // Sample bookings only when there are no real visits either.
  const isDemo = Boolean(bookingsAreDemo) && (data?.items ?? []).length === 0;

  // Visits booked on a service and bookings made from an accepted offer are the same thing to the patient.
  const visits = useMemo(() => {
    const list = [...(data?.items ?? []), ...(bookingsAreDemo && !isDemo ? [] : (bookings?.items ?? []))];
    return list.sort((a, b) => new Date(b.scheduledAt ?? 0) - new Date(a.scheduledAt ?? 0));
  }, [data, bookings, bookingsAreDemo, isDemo]);

  const filtered = useMemo(() => visits.filter((visit) => visitGroup(visit.status) === tab), [visits, tab]);

  return (
    <>
      <PageHeader
        demo={isDemo}
        title={t('title')}
        subtitle={t('subtitle')}
        actions={
          <Link href={CATALOG_ROUTES.services} className={cn('text-sm font-medium', tokens.textBrand, tokens.focusRing)}>
            {tc('browseServices')}
          </Link>
        }
      />

      <div role="tablist" aria-label={t('title')} className={cn('mb-4 flex gap-1 rounded-xl p-1', tokens.surfaceAlt)}>
        {TABS.map((key) => {
          const active = tab === key;
          const count = visits.filter((visit) => visitGroup(visit.status) === key).length;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(key)}
              className={cn(
                'flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg text-sm font-medium transition-colors',
                active ? cn(tokens.surface, tokens.text, 'shadow-sm') : tokens.textSecondary,
                tokens.focusRing,
              )}
            >
              {t(`tab${key[0].toUpperCase()}${key.slice(1)}`)}
              {count > 0 ? <span className={cn('text-xs tabular-nums', tokens.textMuted)}>{count}</span> : null}
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[0, 1, 2, 3].map((key) => (
            <Skeleton key={key} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <EmptyState
          title={tc('errorTitle')}
          body={tc('errorBody')}
          action={
            <Button variant="secondary" size="md" onClick={() => refetch()}>
              {tc('retry')}
            </Button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={CalendarCheck2}
          title={t('empty')}
          body={t('emptyBody')}
          action={
            <Link
              href={CATALOG_ROUTES.services}
              className={cn('inline-flex h-10 items-center rounded-lg px-3.5 text-sm font-semibold', tokens.primaryButton, tokens.focusRing)}
            >
              {tc('browseServices')}
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((visit) => (
            <VisitCard key={visit.id} visit={visit} />
          ))}
        </div>
      )}

    </>
  );
}
