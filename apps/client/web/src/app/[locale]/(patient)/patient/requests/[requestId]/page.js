import { setRequestLocale } from 'next-intl/server';
import { RequestDetailView } from '@/features/service-requests/components/RequestDetailView';

export default async function RequestDetailPage({ params }) {
  const { locale, requestId } = await params;
  setRequestLocale(locale);
  return <RequestDetailView requestId={requestId} />;
}
