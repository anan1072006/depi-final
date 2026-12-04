import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { pickMessages } from '@/i18n/pick-messages';

/** The catalog's client components read the `patient` namespace too, so this segment provides it. */
export default async function ServicesLayout({ children }) {
  const messages = await getMessages();
  return (
    <NextIntlClientProvider messages={pickMessages(messages, ['common', 'patient'])}>{children}</NextIntlClientProvider>
  );
}
