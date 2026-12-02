import { useQueryClient } from '@tanstack/react-query';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@workspace/ui/components/alert-dialog';
import { FetchError } from 'ofetch';
import { useState } from 'react';
import { toast } from 'sonner';
import { QueryState } from '@/components/query-state';
import { errorMessage, notifyError } from '@/lib/errors';
import {
  mediaKeys,
  useDeleteMediaMutation,
  useMediaListQuery,
} from '../media-api';
import {
  MEDIA_ACCEPT_LABEL,
  MEDIA_MAX_SIZE_BYTES,
  formatDropRejection,
  partitionMediaFiles,
  type MediaFileRejection,
  type MediaItem,
} from '../media-schema';
import {
  useMediaUploadQueue,
  useObjectUrls,
  useWindowFilePaste,
  type DraftMediaFile,
} from '../use-media-uploads';
import { MediaDropzone } from './media-dropzone';
import { MediaItemCard } from './media-item-card';
import { MediaUploadQueue } from './media-queue';

const MAX_BATCH_FILES = 10;

export function MediaPage() {
  const queryClient = useQueryClient();
  const mediaQuery = useMediaListQuery();
  const deleteMutation = useDeleteMediaMutation();
  const { create: createPreview, release: releasePreview } = useObjectUrls();

  const [drafts, setDrafts] = useState<DraftMediaFile[]>([]);
  const [rejectedErrors, setRejectedErrors] = useState<string[]>([]);
  const [localPreviews, setLocalPreviews] = useState<
    Record<string, string | undefined>
  >({});
  const [mediaToDelete, setMediaToDelete] = useState<MediaItem | null>(null);

  const { queue, enqueue, cancelOrRemove, retry } = useMediaUploadQueue(
    (uploaded, previewUrl) => {
      if (previewUrl) {
        setLocalPreviews((prev) => ({ ...prev, [uploaded.id]: previewUrl }));
      }
      toast.success(
        `Файл «${uploaded.original_filename ?? uploaded.key}» загружен`,
      );
    },
    releasePreview,
  );

  function handleDropFiles(accepted: File[], rejections: MediaFileRejection[]) {
    setRejectedErrors(
      rejections.map((rejection) =>
        formatDropRejection(rejection, {
          acceptLabel: MEDIA_ACCEPT_LABEL,
          maxSize: MEDIA_MAX_SIZE_BYTES,
        }),
      ),
    );
    if (accepted.length === 0) return;

    const nextDrafts: DraftMediaFile[] = accepted.map((file) => ({
      localId: crypto.randomUUID(),
      file,
      previewUrl: createPreview(file),
    }));
    setDrafts((prev) => [...nextDrafts, ...prev]);
  }

  useWindowFilePaste(!mediaToDelete, (files) => {
    const { acceptedFiles, rejections } = partitionMediaFiles(files, {
      maxSize: MEDIA_MAX_SIZE_BYTES,
      maxFiles: MAX_BATCH_FILES,
    });
    handleDropFiles(acceptedFiles, rejections);
  });

  function handleRemoveDraft(localId: string) {
    setDrafts((prev) => {
      const target = prev.find((item) => item.localId === localId);
      releasePreview(target?.previewUrl);
      return prev.filter((item) => item.localId !== localId);
    });
  }

  function handleSaveDrafts() {
    if (drafts.length === 0) return;
    enqueue(drafts);
    setDrafts([]);
  }

  function cleanupLocalPreview(mediaId: string) {
    const previewUrl = localPreviews[mediaId];
    if (previewUrl) {
      releasePreview(previewUrl);
      setLocalPreviews((prev) =>
        Object.fromEntries(
          Object.entries(prev).filter(([id]) => id !== mediaId),
        ),
      );
    }
  }

  async function handleConfirmDelete() {
    if (!mediaToDelete || deleteMutation.isPending) return;
    const target = mediaToDelete;
    try {
      await deleteMutation.mutateAsync(target.id);
      cleanupLocalPreview(target.id);
      setMediaToDelete(null);
      toast.success('Файл удалён');
    } catch (error) {
      if (error instanceof FetchError && error.statusCode === 404) {
        queryClient.setQueryData<MediaItem[]>(mediaKeys.list(), (prev) =>
          (prev ?? []).filter((entry) => entry.id !== target.id),
        );
        queryClient.invalidateQueries({ queryKey: mediaKeys.all });
        cleanupLocalPreview(target.id);
        setMediaToDelete(null);
        toast.info('Файл уже был удалён на сервере');
        return;
      }
      notifyError('Не удалось удалить файл', errorMessage(error));
    }
  }

  return (
    <div className='space-y-8'>
      <header className='space-y-1.5'>
        <h1 className='text-2xl font-semibold tracking-tight'>Медиафайлы</h1>
        <p className='text-sm text-muted-foreground'>
          Изображения (JPEG, PNG, WEBP, AVIF) оптимизируются в WEBP до 1600×900,
          безопасные документы сохраняются как есть (HTML, SVG, XML и
          исполняемые файлы запрещены). Максимум 10 МБ.
        </p>
      </header>

      <section aria-labelledby='media-upload-heading' className='space-y-3'>
        <h2 id='media-upload-heading' className='sr-only'>
          Загрузка файлов
        </h2>
        <MediaDropzone
          id='media-upload-input'
          acceptLabel={MEDIA_ACCEPT_LABEL}
          maxSize={MEDIA_MAX_SIZE_BYTES}
          maxFiles={MAX_BATCH_FILES}
          noPaste
          onDropFiles={handleDropFiles}
        />
        <MediaUploadQueue
          rejectedErrors={rejectedErrors}
          drafts={drafts}
          queue={queue}
          onDismissRejected={() => setRejectedErrors([])}
          onRemoveDraft={handleRemoveDraft}
          onSaveDrafts={handleSaveDrafts}
          onRetry={retry}
          onCancelOrRemove={cancelOrRemove}
        />
      </section>

      <section aria-labelledby='media-list-heading' className='space-y-3'>
        <h2
          id='media-list-heading'
          className='text-base font-medium tracking-tight'
        >
          {mediaQuery.isSuccess
            ? `Загруженные файлы (${mediaQuery.data.length})`
            : 'Загруженные файлы'}
        </h2>

        {mediaQuery.isPending ? (
          <QueryState loading error={null} retry={() => mediaQuery.refetch()} />
        ) : mediaQuery.isError ? (
          <QueryState
            loading={false}
            error={mediaQuery.error}
            retry={() => mediaQuery.refetch()}
          />
        ) : mediaQuery.data.length === 0 ? (
          <p className='rounded-2xl border border-border bg-muted/20 px-4 py-8 text-center text-sm text-muted-foreground'>
            Пока нет загруженных файлов.
          </p>
        ) : (
          <ul role='list' className='space-y-2.5'>
            {mediaQuery.data.map((item) => (
              <MediaItemCard
                key={item.id}
                item={item}
                localPreviewUrl={localPreviews[item.id]}
                onDelete={setMediaToDelete}
              />
            ))}
          </ul>
        )}
      </section>

      <AlertDialog
        open={Boolean(mediaToDelete)}
        onOpenChange={(open) => {
          if (!open && !deleteMutation.isPending) setMediaToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить файл?</AlertDialogTitle>
            <AlertDialogDescription>
              {mediaToDelete
                ? `Файл «${mediaToDelete.original_filename ?? mediaToDelete.key}» будет безвозвратно удалён с сервера.`
                : ''}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>
              Отмена
            </AlertDialogCancel>
            <AlertDialogAction
              variant='destructive'
              disabled={deleteMutation.isPending}
              onClick={() => handleConfirmDelete()}
            >
              {deleteMutation.isPending ? 'Удаляем…' : 'Удалить'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
