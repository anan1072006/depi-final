'use client';

import { ShieldCheck } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { PATIENT_ROUTES } from '@/features/patient/constants/routes';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { PageHeader } from '@/features/patient/components/PageHeader';
import { SectionCard } from '@/features/patient/components/SectionCard';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatusBadge } from '@/features/patient/components/StatusBadge';
import { Textarea } from '@/components/ui/Textarea';
import { tokens } from '@/components/ui/tokens';
import { cn } from '@/lib/utils/cn';
import { toast } from 'sonner';
import { usePatientProfile, useUpdatePatientProfile } from '@/features/patient/hooks/usePatientProfile';
import { errorKey } from '@/features/patient/lib/errors';
// The repo's own list of governorates and districts (English value is stored, Arabic is shown).
import { DISTRICTS, GOVERNORATES, districtLabel, governorateLabel } from '@/features/provider/constants/egypt-areas';

const IDENTITY_TONE = { verified: 'success', pending: 'warning', rejected: 'error', none: 'inactive' };

const splitList = (value = '') =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

/** /patient/profile — the PatientProfile fields the API accepts on PATCH /patient/profile. */
export function ProfileView() {
  const t = useTranslations('patient.profile');
  const tc = useTranslations('patient.common');
  const te = useTranslations('patient.errors');
  const tp = useTranslations('patient');
  const locale = useLocale();
  const { data: profile, isLoading, isError, refetch } = usePatientProfile();

  // Defaults come from the profile; edits live in `edited` so no effect has to copy one into the other.
  const profileForm = useMemo(
    () => ({
      fullName: profile?.fullName ?? '',
      dateOfBirth: profile?.dateOfBirth ? new Date(profile.dateOfBirth).toISOString().slice(0, 10) : '',
      gender: profile?.gender ?? '',
      governorate: profile?.location?.governorate ?? '',
      city: profile?.location?.city ?? '',
      address: profile?.location?.address ?? '',
      conditions: (profile?.healthInfo?.conditions ?? []).join(', '),
      allergies: (profile?.healthInfo?.allergies ?? []).join(', '),
      notes: profile?.healthInfo?.notes ?? '',
    }),
    [profile],
  );
  const [edited, setEdited] = useState(null);
  const form = edited ?? profileForm;
  const setForm = (updater) =>
    setEdited((current) => {
      const base = current ?? profileForm;
      return typeof updater === 'function' ? updater(base) : updater;
    });
  const [error, setError] = useState(null);

  const save = useUpdatePatientProfile({
    onSuccess: () => toast.success(t('saved')),
    onError: (err) => setError(te(errorKey(err))),
  });

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-20 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <Alert tone="error" action={<Button variant="secondary" size="sm" onClick={() => refetch()}>{tc('retry')}</Button>}>
        {tc('errorTitle')}
      </Alert>
    );
  }

  const locked = profile.identityStatus === 'verified';
  // Governorate is always a list. City is a list only where the repo has districts (Alexandria); elsewhere it stays
  // free text. A value saved earlier that is not in the list (e.g. typed by hand) stays selectable, never dropped.
  const withCurrent = (options, current) =>
    current && !options.some((option) => option.value === current) ? [{ value: current, label: current }, ...options] : options;
  const governorateOptions = withCurrent(
    GOVERNORATES.map((item) => ({ value: item.value, label: governorateLabel(item.value, locale) })),
    form.governorate,
  );
  const districts = DISTRICTS[form.governorate];
  const cityOptions = districts
    ? withCurrent(districts.map((item) => ({ value: item.value, label: districtLabel(item.value, locale) })), form.city)
    : null;
  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = (event) => {
    event.preventDefault();
    setError(null);
    save.mutate({
      ...(locked ? {} : { fullName: form.fullName.trim(), ...(form.dateOfBirth ? { dateOfBirth: form.dateOfBirth } : {}) }),
      ...(form.gender ? { gender: form.gender } : {}),
      location: {
        governorate: form.governorate.trim(),
        city: form.city.trim(),
        address: form.address.trim(),
      },
      healthInfo: {
        conditions: splitList(form.conditions),
        allergies: splitList(form.allergies),
        notes: form.notes.trim(),
      },
    });
  };

  return (
    <>
      <PageHeader title={t('title')} subtitle={t('subtitle')} />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <form onSubmit={submit} className="flex flex-col gap-5">
          {error ? <Alert tone="error">{error}</Alert> : null}

          <SectionCard title={t('title')}>
            <div className="grid gap-4">
              <Field id="profile-name" label={t('fullName')} hint={locked ? t('lockedNote') : undefined}>
                {(props) => <Input {...props} value={form.fullName} onChange={update('fullName')} disabled={locked} />}
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="profile-dob" label={t('dateOfBirth')}>
                  {(props) => <Input {...props} type="date" value={form.dateOfBirth} onChange={update('dateOfBirth')} disabled={locked} />}
                </Field>
                <Field id="profile-gender" label={t('gender')}>
                  {(props) => (
                    <Select
                      {...props}
                      value={form.gender}
                      onChange={update('gender')}
                      placeholder={tc('none')}
                      options={[
                        { value: 'male', label: t('male') },
                        { value: 'female', label: t('female') },
                      ]}
                    />
                  )}
                </Field>
              </div>
            </div>
          </SectionCard>

          <SectionCard title={tc('address')}>
            <div className="grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="profile-governorate" label={t('governorate')}>
                  {(props) => (
                    <Select
                      {...props}
                      value={form.governorate}
                      options={governorateOptions}
                      placeholder={t('governoratePlaceholder')}
                      onChange={(event) => setForm((current) => ({ ...current, governorate: event.target.value, city: '' }))}
                    />
                  )}
                </Field>
                <Field id="profile-city" label={t('city')}>
                  {(props) =>
                    cityOptions ? (
                      <Select {...props} value={form.city} options={cityOptions} placeholder={t('cityPlaceholder')} onChange={update('city')} />
                    ) : (
                      <Input {...props} value={form.city} onChange={update('city')} />
                    )
                  }
                </Field>
              </div>
              <Field id="profile-address" label={t('address')}>
                {(props) => <Input {...props} value={form.address} onChange={update('address')} />}
              </Field>
            </div>
          </SectionCard>

          <SectionCard title={t('notes')}>
            <div className="grid gap-4">
              <Field id="profile-conditions" label={t('conditions')} hint={t('conditionsHint')}>
                {(props) => <Input {...props} value={form.conditions} onChange={update('conditions')} />}
              </Field>
              <Field id="profile-allergies" label={t('allergies')} hint={t('allergiesHint')}>
                {(props) => <Input {...props} value={form.allergies} onChange={update('allergies')} />}
              </Field>
              <Field id="profile-health-notes" label={`${t('notes')} (${tc('optional')})`}>
                {(props) => <Textarea {...props} rows={3} value={form.notes} onChange={update('notes')} />}
              </Field>
            </div>
          </SectionCard>

          <div className="flex justify-end">
            <Button type="submit" size="md" loading={save.isPending}>
              {save.isPending ? tc('saving') : t('save')}
            </Button>
          </div>
        </form>

        <aside className="flex flex-col gap-4">
          <SectionCard title={t('completeness')}>
            <p className={cn('text-3xl leading-9 font-semibold', tokens.text)}>{profile.completeness}%</p>
            <div className={cn('mt-3 h-2 overflow-hidden rounded-full', tokens.progressTrack)}>
              <div
                className={cn('h-full rounded-full', tokens.progressValue)}
                style={{ width: `${Math.min(100, Math.max(0, profile.completeness))}%` }}
              />
            </div>
            {profile.missingFields?.length ? (
              <p className={cn('mt-3 text-sm leading-6', tokens.textSecondary)}>
                {t('missingBody', { fields: profile.missingFields.join(locale_join()) })}
              </p>
            ) : null}
          </SectionCard>

          <SectionCard title={t('identity')}>
            <div className="flex flex-col gap-3">
              <StatusBadge tone={IDENTITY_TONE[profile.identityStatus] ?? 'neutral'}>
                {tp(`status.identity.${profile.identityStatus}`)}
              </StatusBadge>
              <p className={cn('flex items-center gap-1.5 text-sm', profile.bookingEligible ? tokens.textSuccess : tokens.textMuted)}>
                <ShieldCheck aria-hidden="true" className="size-4" strokeWidth={1.75} />
                {profile.bookingEligible ? t('bookingEligible') : t('notEligible')}
              </p>
              {!profile.bookingEligible ? (
                <Link href={PATIENT_ROUTES.verification} className={cn('text-sm font-semibold underline', tokens.textBrand, tokens.focusRing)}>
                  {t('verifyCta')}
                </Link>
              ) : null}
            </div>
          </SectionCard>
        </aside>
      </div>
    </>
  );
}

/** Arabic lists read better with "،" than ",". */
function locale_join() {
  return '، ';
}
