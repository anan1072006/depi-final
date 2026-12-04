import { useTranslations } from 'next-intl';
import { tokens } from '@/components/ui/tokens';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';

// The real Tabibi Go wordmark. Dark teal on light screens, mint on dark screens.
const WORDMARK = { light: '/images/brand/tabibigo-wordmark-teal.png', dark: '/images/brand/tabibigo-wordmark.png' };
// The collapsed "t": the first letter of the wordmark, cut from the same image.
const LETTER = { light: '/images/brand/tabibigo-t-teal.png', dark: '/images/brand/tabibigo-t.png' };

/** Tabibi Go logo as a link. `compact` shows only the "t" (collapsed sidebar). Works with or without the patient CSS. */
export function BrandLogo({ href, compact = false, className }) {
  const t = useTranslations('common.app');
  const src = compact ? LETTER : WORDMARK;
  const size = compact ? 'h-7' : 'h-7';
  return (
    <Link
      href={href}
      aria-label={t('name')}
      className={cn('inline-flex h-10 items-center rounded-lg', tokens.text, tokens.focusRing, className)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src.light} alt="" width={compact ? 17 : 129} height={compact ? 34 : 28} className={cn(size, 'w-auto dark:hidden')} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src.dark} alt="" width={compact ? 17 : 129} height={compact ? 34 : 28} className={cn(size, 'hidden w-auto dark:block')} />
    </Link>
  );
}
