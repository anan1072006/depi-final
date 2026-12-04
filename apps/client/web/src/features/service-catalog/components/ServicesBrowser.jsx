'use client';

import { DemoBadge } from '@/components/ui/DemoBadge';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/features/patient/components/EmptyState';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { tokens } from '@/components/ui/tokens';
import { usePathname, useRouter } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';
import { useCategories, useProfessions } from '@/features/patient/hooks/useCatalog';
import { useDiscoverServices } from '@/features/patient/hooks/useServices';
import { ServiceCard } from './ServiceCard';

const FILTER_KEYS = ['search', 'professionId', 'categoryId', 'governorate', 'page'];

/** Catalog grid. Every filter lives in the URL, so a filtered view can be shared and reloaded. */
export function ServicesBrowser({ searchParams }) {
  const t = useTranslations('patient.services');
  const tc = useTranslations('patient.common');
  const router = useRouter();
  const pathname = usePathname();
  const { data: professions = [] } = useProfessions();
  const { data: categories = [] } = useCategories();

  const query = useMemo(
    () => ({
      search: searchParams?.search ?? '',
      professionId: searchParams?.professionId ?? '',
      categoryId: searchParams?.categoryId ?? '',
      governorate: searchParams?.governorate ?? '',
      page: searchParams?.page ?? '1',
    }),
    [searchParams],
  );

  const { data, isLoading, isError, refetch, isDemo } = useDiscoverServices({
    ...(query.search ? { search: query.search } : {}),
    ...(query.professionId ? { professionId: query.professionId } : {}),
    ...(query.categoryId ? { categoryId: query.categoryId } : {}),
    ...(query.governorate ? { governorate: query.governorate } : {}),
    page: query.page,
  });

  const setParam = useCallback(
    (key, value) => {
      const next = { ...query, [key]: value, ...(key === 'page' ? {} : { page: '1' }) };
      const params = new URLSearchParams();
      for (const filter of FILTER_KEYS) {
        const v = next[filter];
        if (v && !(filter === 'page' && v === '1')) params.set(filter, v);
      }
      const search = params.toString();
      router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false });
    },
    [pathname, query, router],
  );

  const services = data?.items ?? [];
  const pagination = data?.pagination;
  const hasFilters = Boolean(query.search || query.professionId || query.categoryId || query.governorate);

  return (
    <div className="flex flex-col gap-5">
      <div className={cn('rounded-2xl border p-4 sm:p-5', tokens.surface, tokens.border)}>
        <div className="flex flex-col gap-3">
          <label className="relative block">
            <span className="sr-only">{tc('search')}</span>
            <Search
              aria-hidden="true"
              className={cn('pointer-events-none absolute inset-y-0 start-3 my-auto size-4', tokens.textMuted)}
              strokeWidth={2}
            />
            <Input
              value={query.search}
              onChange={(event) => setParam('search', event.target.value)}
              placeholder={t('searchPlaceholder')}
              className="ps-9"
              type="search"
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-3">
            <Select
              aria-label={t('profession')}
              value={query.professionId}
              onChange={(event) => setParam('professionId', event.target.value)}
              options={[
                { value: '', label: t('allProfessions') },
                ...professions.map((item) => ({ value: item.id, label: item.name })),
              ]}
            />
            <Select
              aria-label={t('category')}
              value={query.categoryId}
              onChange={(event) => setParam('categoryId', event.target.value)}
              options={[
                { value: '', label: t('allCategories') },
                ...categories.map((item) => ({ value: item.id, label: item.name })),
              ]}
            />
            <Input
              aria-label={t('governorate')}
              value={query.governorate}
              onChange={(event) => setParam('governorate', event.target.value)}
              placeholder={t('allGovernorates')}
            />
          </div>

          {hasFilters ? (
            <div className="flex justify-end">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.replace(pathname, { scroll: false })}
                className="gap-1.5"
              >
                <SlidersHorizontal aria-hidden="true" className="size-4" strokeWidth={1.75} />
                {t('reset')}
              </Button>
            </div>
          ) : null}
        </div>
      </div>

      {isDemo ? (
        <div className="mb-3">
          <DemoBadge />
        </div>
      ) : null}

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((key) => (
            <Skeleton key={key} className="h-56 rounded-2xl" />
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
      ) : services.length === 0 ? (
        <EmptyState title={t('empty')} body={t('emptyBody')} />
      ) : (
        <>
          <p className={cn('text-sm', tokens.textMuted)}>{tc('resultsCount', { count: pagination?.total ?? services.length })}</p>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
          {pagination && pagination.pages > 1 ? (
            <div className="flex items-center justify-between gap-3">
              <Button
                variant="secondary"
                size="md"
                disabled={Number(query.page) <= 1}
                onClick={() => setParam('page', String(Math.max(1, Number(query.page) - 1)))}
              >
                {tc('previous')}
              </Button>
              <span className={cn('text-sm', tokens.textMuted)}>
                {tc('page', { page: pagination.page, pages: pagination.pages })}
              </span>
              <Button
                variant="secondary"
                size="md"
                disabled={Number(query.page) >= pagination.pages}
                onClick={() => setParam('page', String(Math.min(pagination.pages, Number(query.page) + 1)))}
              >
                {tc('next')}
              </Button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
