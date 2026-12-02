import { Button } from '@workspace/ui/components/button';
import { RotateCcw, Save, Trash2, X } from 'lucide-react';
import { formatFileSize } from '../media-schema';
import type { DraftMediaFile, UploadQueueEntry } from '../use-media-uploads';
import { MediaPreview } from './media-preview';
import { MediaRow } from './media-row';

type MediaUploadQueueProps = {
  rejectedErrors: string[];
  drafts: DraftMediaFile[];
  queue: UploadQueueEntry[];
  onDismissRejected: () => void;
  onRemoveDraft: (localId: string) => void;
  onSaveDrafts: () => void;
  onRetry: (entry: UploadQueueEntry) => void;
  onCancelOrRemove: (localId: string) => void;
};

/** Displays validation rejections, staged local files prior to Save, and active upload queue rows. */
export function MediaUploadQueue({
  rejectedErrors,
  drafts,
  queue,
  onDismissRejected,
  onRemoveDraft,
  onSaveDrafts,
  onRetry,
  onCancelOrRemove,
}: MediaUploadQueueProps) {
  return (
    <>
      {rejectedErrors.length > 0 ? (
        <div
          role='alert'
          className='flex items-start justify-between gap-3 rounded-2xl border border-destructive/50 bg-destructive/5 px-4 py-3 text-sm text-destructive'
        >
          <ul className='list-disc space-y-1 pl-4'>
            {rejectedErrors.map((msg) => (
              <li key={msg}>{msg}</li>
            ))}
          </ul>
          <Button
            type='button'
            variant='ghost'
            size='icon'
            aria-label='Скрыть ошибки выбора файлов'
            onClick={onDismissRejected}
          >
            <X className='size-4' aria-hidden='true' />
          </Button>
        </div>
      ) : null}

      {drafts.length > 0 ? (
        <div className='space-y-3'>
          <ul role='list' aria-label='Выбранные файлы' className='space-y-2.5'>
            {drafts.map((draft) => (
              <li key={draft.localId}>
                <MediaRow
                  preview={
                    <MediaPreview
                      src={draft.previewUrl}
                      alt={draft.file.name}
                      mimeType={draft.file.type}
                    />
                  }
                  title={draft.file.name}
                  subtitle={`${draft.file.type || 'файл'} • ${formatFileSize(draft.file.size)} • ожидает сохранения`}
                  actions={
                    <Button
                      type='button'
                      variant='destructive'
                      onClick={() => onRemoveDraft(draft.localId)}
                    >
                      <Trash2 className='size-3.5' aria-hidden='true' />
                      Убрать
                    </Button>
                  }
                />
              </li>
            ))}
          </ul>

          <div className='flex justify-end'>
            <Button type='button' onClick={onSaveDrafts}>
              <Save className='size-4' aria-hidden='true' />
              Сохранить ({drafts.length})
            </Button>
          </div>
        </div>
      ) : null}

      {queue.length > 0 ? (
        <ul role='list' aria-label='Очередь загрузки' className='space-y-2.5'>
          {queue.map((entry) => (
            <li key={entry.localId}>
              <MediaRow
                preview={
                  <MediaPreview
                    src={entry.previewUrl}
                    alt={entry.file.name}
                    mimeType={entry.file.type}
                  />
                }
                title={entry.file.name}
                loadingText={
                  entry.status === 'uploading'
                    ? `Загружаем (${formatFileSize(entry.file.size)})…`
                    : undefined
                }
                error={entry.status === 'error' ? entry.error : undefined}
                actions={
                  <>
                    {entry.status === 'error' ? (
                      <Button
                        type='button'
                        variant='outline'
                        onClick={() => onRetry(entry)}
                      >
                        <RotateCcw className='size-3.5' aria-hidden='true' />
                        Повторить
                      </Button>
                    ) : null}
                    <Button
                      type='button'
                      variant='ghost'
                      onClick={() => onCancelOrRemove(entry.localId)}
                    >
                      <X className='size-4' aria-hidden='true' />
                      {entry.status === 'uploading' ? 'Отмена' : 'Убрать'}
                    </Button>
                  </>
                }
              />
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}
