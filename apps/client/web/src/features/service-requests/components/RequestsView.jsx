'use client';

import { Inbox } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/features/patient/components/EmptyState';
import { PageHeader } from '@/features/patient/components/PageHeader';
import { Skeleton } from '@/components/ui/Skeleton';
import { tokens } from '@/components/ui/tokens';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';
import { PATIENT_ROUTES } from '@/features/patient/constants/routes';
import { useRequests } from '@/features/patient/hooks/useRequests';
import { RequestCard } from './RequestCard';

const TABS = ['all', 'open', 'assigned', 'cancelled', 'expired'];

/** /patient/requests — the open care requests, with the offers each one received. */
export function RequestsView() {
  const t = useTranslations('patient.requests');
  const tp = useTranslations('patient');
  const tc = useTranslations('patient.common');
  const [tab, setTab] = useState('all');
  const { data, isLoading, isError, refetch, isDemo } = useRequests();

  const items = useMemo(() => data?.items ?? [], [data]);
  const filtered = useMemo(() => (tab === 'all' ? items : items.filter((item) => item.status === tab)), [items, tab]);

  return (
    <>
      <PageHeader
        demo={Boolean(isDemo)}
        title={t('title')}
        subtitle={t('subtitle')}
        actions={
          <Link
            href={PATIENT_ROUTES.newRequest}
            className={cn('inline-flex h-10 items-center rounded-lg px-3.5 text-sm font-semibold', tokens.primaryButton, tokens.focusRing)}
          >
            {t('new')}
          </Link>
        }
      />

      <div role="tablist" aria-label={t('title')} className={cn('mb-4 flex flex-wrap gap-1 rounded-xl p-1', tokens.surfaceAlt)}>
        {TABS.map((key) => {
          const active = tab === key;
          const count = key === 'all' ? items.length : items.filter((item) => item.status === key).length;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(key)}
              className={cn(
                'flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-medium whitespace-nowrap transition-colors',
                active ? cn(tokens.surface, tokens.text, 'shadow-sm') : tokens.textSecondary,
                tokens.focusRing,
              )}
            >
              {key === 'all' ? tc('all') : tp(`status.request.${key}`)}
              {count > 0 ? <span className={cn('text-xs tabular-nums', tokens.textMuted)}>{count}</span> : null}
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[0, 1, 2, 3].map((key) => (
            <Skeleton key={key} className="h-40 rounded-2xl" />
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
          icon={Inbox}
          title={t('empty')}
          body={t('emptyBody')}
          action={
            <Link
              href={PATIENT_ROUTES.newRequest}
              className={cn('inline-flex h-10 items-center rounded-lg px-3.5 text-sm font-semibold', tokens.primaryButton, tokens.focusRing)}
            >
              {t('new')}
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((request) => (
            <RequestCard key={request.id} request={request} />
          ))}
        </div>
      )}
    </>
  );
}
