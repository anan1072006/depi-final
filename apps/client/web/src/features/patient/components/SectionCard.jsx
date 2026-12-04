import { cn } from '@/lib/utils/cn';
import { tokens } from '@/components/ui/tokens';

/** The one card shape used across the patient area: title row, optional action, body. */
export function SectionCard({ title, action, children, className, bodyClassName }) {
  return (
    <section className={cn('rounded-2xl border p-5 sm:p-6', tokens.surface, tokens.border, className)}>
      {title || action ? (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title ? <h2 className={cn('text-base leading-6 font-semibold', tokens.text)}>{title}</h2> : null}
          {action}
        </div>
      ) : null}
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}
