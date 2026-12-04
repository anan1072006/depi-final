import { setRequestLocale } from 'next-intl/server';
import { NewRequestForm } from '@/features/service-requests/components/NewRequestForm';

export default async function NewRequestPage({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <NewRequestForm />;
}
