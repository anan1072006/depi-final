import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PublicTopBar } from '@/features/service-catalog/components/PublicTopBar';
import { ServiceDetail } from '@/features/service-catalog/components/ServiceDetail';
import { getService } from '@/features/patient/api/patient-server';
import { getServerUser } from '@/features/auth/services/auth-server';
import { PATIENT_ROUTES } from '@/features/patient/constants/routes';
import { formatMoney } from '@/features/patient/lib/format';
import { demoService } from '@/features/patient/lib/demo-screens';
import { DEMO_ENABLED, isDemoId } from '@/lib/demo';

// A sample catalog card opens its own sample page; it never asks the backend for a record that does not exist.
const loadService = (serviceId, locale) =>
  DEMO_ENABLED && isDemoId(serviceId) ? demoService(locale, serviceId) : getService(serviceId);

export const revalidate = 300;

export async function generateMetadata({ params }) {
  const { locale, serviceId } = await params;
  const service = await loadService(serviceId, locale);
  if (!service) return { robots: { index: false } };
  const price = formatMoney(service.price, service.currency, locale);
  return {
    title: service.title,
    description: [service.description?.slice(0, 150), price].filter(Boolean).join(' — '),
  };
}

export default async function ServicePage({ params }) {
  const { locale, serviceId } = await params;
  setRequestLocale(locale);
  const service = await loadService(serviceId, locale);
  if (!service) notFound();

  const tAuth = await getTranslations({ locale, namespace: 'common.session' });
  const t = await getTranslations({ locale, namespace: 'patient.services' });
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
        <ServiceDetail service={service} />
      </main>
    </>
  );
}
