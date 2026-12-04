import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PublicTopBar } from '@/features/service-catalog/components/PublicTopBar';
import { ServicesBrowser } from '@/features/service-catalog/components/ServicesBrowser';
import { getServerUser } from '@/features/auth/services/auth-server';
import { PATIENT_ROUTES } from '@/features/patient/constants/routes';
import { tokens } from '@/components/ui/tokens';
import { cn } from '@/lib/utils/cn';

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'patient.services' });
  return { title: t('title'), description: t('subtitle') };
}

/** /services — public catalog; every filter lives in the URL. */
export default async function ServicesPage({ params, searchParams }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const query = await searchParams;
  const t = await getTranslations({ locale, namespace: 'patient.services' });
  const tAuth = await getTranslations({ locale, namespace: 'common.session' });
  const user = await getServerUser();
  const signedIn = user?.role === 'patient';

  return (
    <>
      <PublicTopBar
        signedIn={signedIn}
        dashboardHref={PATIENT_ROUTES.home}
        dashboardLabel={t('title')}
        signInLabel={tAuth('signIn')}
      />
      <main id="main" className="mx-auto w-full max-w-[1120px] px-4 py-8 sm:px-6 lg:px-10">
        <header className="mb-5">
          <h1 className={cn('text-2xl leading-8 font-semibold sm:text-3xl sm:leading-10', tokens.text)}>{t('title')}</h1>
          <p className={cn('mt-1 text-sm', tokens.textSecondary)}>{t('subtitle')}</p>
        </header>
        <ServicesBrowser searchParams={query} />
      </main>
    </>
  );
}
