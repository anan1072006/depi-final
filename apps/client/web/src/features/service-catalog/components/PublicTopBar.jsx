import { tokens } from '@/components/ui/tokens';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { BrandLogo } from '@/components/layout/BrandLogo';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';
import { AUTH_ROUTES } from '@/features/auth/constants';
import { CATALOG_ROUTES } from '@/features/patient/constants/routes';

/** Public catalog chrome: brand, language, theme and the sign-in entry. */
export function PublicTopBar({ signedIn = false, dashboardHref, dashboardLabel, signInLabel }) {
  return (
    <header className={cn('sticky top-0 z-30 border-b', tokens.barSurface, tokens.border)}>
      <div className="mx-auto flex h-16 w-full max-w-[1120px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
        <BrandLogo href={CATALOG_ROUTES.services} />
        <div className="flex items-center gap-1">
          <LanguageSwitcher />
          <ThemeToggle />
          <Link
            href={signedIn && dashboardHref ? dashboardHref : AUTH_ROUTES.login}
            className={cn('inline-flex h-9 items-center rounded-lg px-3 text-sm font-semibold', tokens.primaryButton, tokens.focusRing)}
          >
            {signedIn && dashboardHref ? dashboardLabel : signInLabel}
          </Link>
        </div>
      </div>
    </header>
  );
}
