import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils/cn';

/** Small tag on every block filled with sample records ("بيانات تجريبية" / "Sample data"). */
export function DemoBadge({ className }) {
  const t = useTranslations('common.demo');
  return (
    <span
      title={t('hint')}
      className={cn(
        'inline-flex h-6 items-center rounded-full bg-[#F2A65A] px-2.5 text-[11px] leading-none font-semibold whitespace-nowrap text-[#051B1D]',
        className,
      )}
    >
      {t('label')}
    </span>
  );
}
