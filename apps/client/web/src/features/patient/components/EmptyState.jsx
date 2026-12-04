import { cn } from '@/lib/utils/cn';
import { tokens } from '@/components/ui/tokens';

/** Quiet empty state: one icon, one line, one optional action. */
export function EmptyState({ icon: Icon, title, body, action, className }) {
  return (
    <div className={cn('flex flex-col items-center gap-2 rounded-xl px-4 py-10 text-center', tokens.surfaceAlt, className)}>
      {Icon ? (
        <span className={cn('mb-1 flex size-11 items-center justify-center rounded-full', tokens.surface, tokens.textMuted)}>
          <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
        </span>
      ) : null}
      <p className={cn('text-sm leading-5 font-semibold', tokens.text)}>{title}</p>
      {body ? <p className={cn('max-w-sm text-sm leading-5', tokens.textSecondary)}>{body}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
