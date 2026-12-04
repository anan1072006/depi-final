import { cn } from '@/lib/utils/cn';
import { DemoBadge } from '@/components/ui/DemoBadge';
import { tokens } from '@/components/ui/tokens';

/** Page title + supporting line + the page's actions, on one row at md and up. */
export function PageHeader({ title, subtitle, actions, demo = false, className }) {
  return (
    <header className={cn('mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between', className)}>
      <div className="min-w-0">
        {demo ? <DemoBadge className="mb-1.5" /> : null}
        <h1 className={cn('text-xl leading-7 font-semibold sm:text-2xl sm:leading-8', tokens.text)}>{title}</h1>
        {subtitle ? <p className={cn('mt-1 text-sm leading-5', tokens.textSecondary)}>{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}
