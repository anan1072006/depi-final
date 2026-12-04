'use client';

import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { SectionCard } from '@/features/patient/components/SectionCard';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { tokens } from '@/components/ui/tokens';
import { Link, useRouter } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';
import { toast } from 'sonner';
import { PATIENT_ROUTES, requestRoute } from '@/features/patient/constants/routes';
import { useServiceTypes } from '@/features/patient/hooks/useCatalog';
import { usePatientProfile } from '@/features/patient/hooks/usePatientProfile';
import { useCreateRequest } from '@/features/patient/hooks/useRequests';
import { errorKey } from '@/features/patient/lib/errors';
import { earliestRequestInput } from '@/features/patient/lib/format';

/** /patient/requests/new — POST /requests: catalog type, description, address, preferred time, budget. */
export function NewRequestForm() {
  const t = useTranslations('patient.requests');
  const tp = useTranslations('patient');
  const tc = useTranslations('patient.common');
  const te = useTranslations('patient.errors');
  const router = useRouter();
  const { data: serviceTypes = [] } = useServiceTypes();
  const { data: profile } = usePatientProfile();

  const [catalogId, setCatalogId] = useState('');
  const [description, setDescription] = useState('');
  const [preferredFrom, setPreferredFrom] = useState('');
  const [budget, setBudget] = useState('');
  const profileAddress = useMemo(
    () => ({
      governorate: profile?.location?.governorate ?? '',
      city: profile?.location?.city ?? '',
      street: profile?.location?.address ?? '',
    }),
    [profile],
  );
  const [addressEdit, setAddressEdit] = useState(null);
  const address = addressEdit ?? profileAddress;
  const setAddress = (updater) =>
    setAddressEdit((current) => {
      const base = current ?? profileAddress;
      return typeof updater === 'function' ? updater(base) : updater;
    });
  const [error, setError] = useState(null);

  const create = useCreateRequest({
    onSuccess: (request) => {
      toast.success(t('created'));
      router.push(requestRoute(request.id));
    },
    onError: (err) => setError(te(errorKey(err))),
  });

  const submit = (event) => {
    event.preventDefault();
    setError(null);
    if (!catalogId || !description.trim() || !preferredFrom) {
      setError(te('requiredFields'));
      return;
    }
    const from = new Date(preferredFrom);
    if (Number.isNaN(from.getTime()) || from.getTime() < Date.now() + 2 * 60 * 60 * 1000) {
      setError(te('tooSoon'));
      return;
    }
    if (!address.governorate.trim() || !address.city.trim() || !address.street.trim()) {
      setError(te('addressRequired'));
      return;
    }
    create.mutate({
      catalogId,
      description: description.trim(),
      address: {
        governorate: address.governorate.trim(),
        city: address.city.trim(),
        street: address.street.trim(),
      },
      preferredTime: { from: from.toISOString() },
      budget: budget.trim() ? Number(budget) : undefined,
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-2">
        <Link href={PATIENT_ROUTES.requests} className={cn('inline-flex items-center gap-1.5 text-sm', tokens.textSecondary)}>
          <ArrowRight aria-hidden="true" className="size-4 rotate-180 rtl:rotate-0" />
          {t('title')}
        </Link>
        <h1 className={cn('text-xl leading-7 font-semibold sm:text-2xl', tokens.text)}>{t('newTitle')}</h1>
        <p className={cn('text-sm', tokens.textSecondary)}>{t('newSubtitle')}</p>
      </header>

      {error ? <Alert tone="error">{error}</Alert> : null}

      <form onSubmit={submit} className="flex flex-col gap-5">
        <SectionCard>
          <div className="grid gap-4">
            <Field id="request-type" label={t('serviceType')}>
              {(props) => (
                <Select
                  {...props}
                  value={catalogId}
                  onChange={(event) => setCatalogId(event.target.value)}
                  placeholder={t('serviceTypePlaceholder')}
                  options={serviceTypes.map((item) => ({ value: item.id, label: item.name }))}
                />
              )}
            </Field>
            <Field id="request-description" label={t('description')} hint={t('descriptionHint')}>
              {(props) => (
                <Textarea {...props} rows={4} value={description} onChange={(event) => setDescription(event.target.value)} />
              )}
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="request-time" label={t('preferredTime')} hint={t('preferredTimeHint')}>
                {(props) => (
                  <Input
                    {...props}
                    type="datetime-local"
                    min={earliestRequestInput()}
                    value={preferredFrom}
                    onChange={(event) => setPreferredFrom(event.target.value)}
                  />
                )}
              </Field>
              <Field id="request-budget" label={`${t('budgetLabel')} (${tc('optional')})`} hint={t('budgetHint')}>
                {(props) => (
                  <Input
                    {...props}
                    type="number"
                    min="0"
                    inputMode="numeric"
                    value={budget}
                    onChange={(event) => setBudget(event.target.value)}
                  />
                )}
              </Field>
            </div>
          </div>
        </SectionCard>

        <SectionCard title={tp('common.address')}>
          <div className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="request-governorate" label={tp('common.governorate')}>
                {(props) => (
                  <Input
                    {...props}
                    value={address.governorate}
                    onChange={(event) => setAddress({ ...address, governorate: event.target.value })}
                  />
                )}
              </Field>
              <Field id="request-city" label={tp('common.city')}>
                {(props) => (
                  <Input {...props} value={address.city} onChange={(event) => setAddress({ ...address, city: event.target.value })} />
                )}
              </Field>
            </div>
            <Field id="request-street" label={tp('common.street')}>
              {(props) => (
                <Input {...props} value={address.street} onChange={(event) => setAddress({ ...address, street: event.target.value })} />
              )}
            </Field>
          </div>
        </SectionCard>

        <div className="flex justify-end gap-2">
          <Link
            href={PATIENT_ROUTES.requests}
            className={cn('inline-flex h-10 items-center rounded-lg px-3.5 text-sm font-semibold', tokens.secondaryButton, tokens.focusRing)}
          >
            {tc('cancel')}
          </Link>
          <Button type="submit" size="md" loading={create.isPending}>
            {create.isPending ? t('submitting') : t('submit')}
          </Button>
        </div>
      </form>
    </div>
  );
}
