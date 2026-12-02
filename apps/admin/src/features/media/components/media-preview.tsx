import { cn } from '@workspace/ui/lib/utils';
import { FileText, ImageIcon } from 'lucide-react';
import { useState } from 'react';

type MediaPreviewProps = {
  src?: string | null;
  alt: string;
  mimeType?: string;
  className?: string;
};

/** Compact 44px square thumbnail with clean fallback for non-images or load failures. */
export function MediaPreview({
  src,
  alt,
  mimeType,
  className,
}: MediaPreviewProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const canRenderImage =
    Boolean(src) &&
    failedSrc !== src &&
    (!mimeType || mimeType.startsWith('image/'));

  return (
    <div
      className={cn(
        'flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-muted/40 text-muted-foreground',
        className,
      )}
    >
      {canRenderImage && src ? (
        <img
          src={src}
          alt={alt}
          loading='lazy'
          decoding='async'
          onError={() => setFailedSrc(src)}
          className='size-full object-cover'
        />
      ) : mimeType?.startsWith('image/') ? (
        <ImageIcon className='size-5' aria-hidden='true' />
      ) : (
        <FileText className='size-5' aria-hidden='true' />
      )}
    </div>
  );
}
