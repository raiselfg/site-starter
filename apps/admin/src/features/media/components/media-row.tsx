import { cn } from '@workspace/ui/lib/utils';
import { Loader2 } from 'lucide-react';
import type { ReactNode } from 'react';

type MediaRowProps = {
  preview: ReactNode;
  title: string;
  subtitle?: string;
  meta?: string;
  loadingText?: string;
  error?: string;
  actions?: ReactNode;
  className?: string;
};

/** Shared responsive row for upload queue items, active field values, and uploaded media cards. */
export function MediaRow({
  preview,
  title,
  subtitle,
  meta,
  loadingText,
  error,
  actions,
  className,
}: MediaRowProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 rounded-2xl border px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between',
        error
          ? 'border-destructive/50 bg-destructive/5'
          : 'border-border bg-card',
        className,
      )}
    >
      <div className='flex min-w-0 flex-1 items-center gap-3'>
        {preview}
        <div className='min-w-0 flex-1'>
          <p className='truncate text-sm font-medium' title={title}>
            {title}
          </p>
          {loadingText ? (
            <p className='flex items-center gap-1.5 text-xs text-muted-foreground'>
              <Loader2
                className='size-3.5 animate-spin motion-reduce:animate-none'
                aria-hidden='true'
              />
              <span>{loadingText}</span>
            </p>
          ) : error ? (
            <p className='text-xs text-destructive'>{error}</p>
          ) : subtitle ? (
            <p className='truncate text-xs text-muted-foreground'>{subtitle}</p>
          ) : null}
          {meta ? (
            <p className='truncate font-mono text-xs text-muted-foreground'>
              {meta}
            </p>
          ) : null}
        </div>
      </div>

      {actions ? (
        <div className='flex shrink-0 flex-wrap items-center gap-1.5'>
          {actions}
        </div>
      ) : null}
    </div>
  );
}
