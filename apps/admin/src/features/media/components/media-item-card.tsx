import { Button, buttonVariants } from '@workspace/ui/components/button';
import { ExternalLink, Trash2 } from 'lucide-react';
import {
  formatFileSize,
  resolveMediaUrl,
  type MediaItem,
} from '../media-schema';
import { MediaPreview } from './media-preview';
import { MediaRow } from './media-row';

type MediaItemCardProps = {
  item: MediaItem;
  localPreviewUrl?: string | null;
  onDelete: (item: MediaItem) => void;
};

/** Uploaded media item row with preview, S3 path, external link, and delete trigger. */
export function MediaItemCard({
  item,
  localPreviewUrl,
  onDelete,
}: MediaItemCardProps) {
  const publicUrl = resolveMediaUrl(item);
  const displayName = item.original_filename ?? item.key;

  return (
    <li>
      <MediaRow
        preview={
          <MediaPreview
            src={localPreviewUrl ?? publicUrl}
            alt={displayName}
            mimeType={item.mime_type}
          />
        }
        title={displayName}
        subtitle={`${item.mime_type} • ${formatFileSize(item.size_bytes)}`}
        meta={`${item.bucket}/${item.key}`}
        actions={
          <>
            <a
              href={publicUrl}
              target='_blank'
              rel='noopener noreferrer'
              className={buttonVariants({ variant: 'outline' })}
            >
              <ExternalLink className='size-3.5' aria-hidden='true' />
              Открыть
            </a>
            <Button
              type='button'
              variant='destructive'
              onClick={() => onDelete(item)}
            >
              <Trash2 className='size-3.5' aria-hidden='true' />
              Удалить
            </Button>
          </>
        }
      />
    </li>
  );
}
