'use client';

import { Paperclip } from 'lucide-react';
import { useId, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { tokens } from '@/components/ui/tokens';
import { cn } from '@/lib/utils/cn';

/** A button that opens the file dialog; the chosen file name is shown next to it. */
export function FilePicker({ label, file, accept, onPick, chooseLabel, changeLabel, disabled, loading, variant = 'secondary' }) {
  const id = useId();
  const input = useRef(null);
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-3">
      <input
        id={id}
        ref={input}
        type="file"
        accept={accept}
        className="sr-only"
        aria-label={label}
        disabled={disabled}
        onChange={(event) => {
          const picked = event.target.files?.[0];
          event.target.value = '';
          if (picked) onPick(picked);
        }}
      />
      <Button type="button" size="sm" variant={variant} disabled={disabled} loading={loading} onClick={() => input.current?.click()}>
        <Paperclip aria-hidden="true" className="size-4" strokeWidth={1.75} />
        {file ? changeLabel : chooseLabel}
      </Button>
      {file ? <span className={cn('min-w-0 truncate text-sm', tokens.textSecondary)} dir="auto">{file.name}</span> : null}
    </div>
  );
}
