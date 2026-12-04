import { cn } from '@/lib/utils/cn';
import { tokens } from '@/components/ui/tokens';

/** Tone follows DESIGN_SYSTEM §5: pending → warning, approved → success, rejected → error. */
const TONES = {
  success: cn(tokens.fillSuccessSoft, tokens.textSuccess),
  warning: cn(tokens.fillWarningSoft, tokens.textWarning),
  error: cn(tokens.fillErrorSoft, tokens.textError),
  info: cn(tokens.fillInfoSoft, tokens.textInfo),
  inactive: cn(tokens.surfaceAlt, tokens.textMuted),
  neutral: cn(tokens.surfaceAlt, tokens.textSecondary),
};

export function StatusBadge({ tone = 'neutral', children, className }) {
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center rounded-full px-2.5 text-xs leading-5 font-semibold whitespace-nowrap',
        TONES[tone] ?? TONES.neutral,
        className,
      )}
    >
      {children}
    </span>
  );
}
