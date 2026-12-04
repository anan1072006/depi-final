import { setRequestLocale } from 'next-intl/server';
import { RequestsView } from '@/features/service-requests/components/RequestsView';

export default async function PatientRequestsPage({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <RequestsView />;
}
