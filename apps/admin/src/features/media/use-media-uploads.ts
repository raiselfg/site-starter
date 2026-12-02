import { useCallback, useEffect, useRef, useState } from 'react';
import { errorMessage, isAbortError, notifyError } from '@/lib/errors';
import { useUploadMediaMutation } from './media-api';
import { createImagePreviewUrl, type MediaItem } from './media-schema';

export type DraftMediaFile = {
  localId: string;
  file: File;
  previewUrl: string | null;
};

export type UploadQueueEntry = DraftMediaFile & {
  status: 'uploading' | 'error';
  error?: string;
};

/** Tracks temporary `blob:` object URLs and revokes all active entries on unmount. */
export function useObjectUrls() {
  const urlsRef = useRef(new Set<string>());

  useEffect(() => {
    const urls = urlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const create = useCallback((file: File) => {
    const url = createImagePreviewUrl(file);
    if (url) urlsRef.current.add(url);
    return url;
  }, []);

  const release = useCallback((url: string | null | undefined) => {
    if (!url) return;
    URL.revokeObjectURL(url);
    urlsRef.current.delete(url);
  }, []);

  return { create, release };
}

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return (
    target.closest('input, textarea, select, [contenteditable="true"]') !== null
  );
}

/** Handles global Ctrl+V / Cmd+V file pastes anywhere on a page when not typing in an input. */
export function useWindowFilePaste(
  enabled: boolean,
  onPasteFiles: (files: File[]) => void,
) {
  useEffect(() => {
    if (!enabled) return;

    function handlePaste(event: ClipboardEvent) {
      if (event.defaultPrevented || isEditableTarget(event.target)) return;
      const files = Array.from(event.clipboardData?.files ?? []);
      if (files.length === 0) return;

      event.preventDefault();
      onPasteFiles(files);
    }

    window.addEventListener('paste', handlePaste);
    return () => {
      window.removeEventListener('paste', handlePaste);
    };
  }, [enabled, onPasteFiles]);
}

/** Manages batch upload queue state when saving selected files to S3. */
export function useMediaUploadQueue(
  onUploaded: (media: MediaItem, previewUrl: string | null) => void,
  releasePreview: (url: string | null | undefined) => void,
) {
  const uploadMutation = useUploadMediaMutation();
  const [queue, setQueue] = useState<UploadQueueEntry[]>([]);
  const controllersRef = useRef(new Map<string, AbortController>());

  useEffect(() => {
    const controllers = controllersRef.current;
    return () => {
      controllers.forEach((controller) => controller.abort());
      controllers.clear();
    };
  }, []);

  async function runUpload(entry: UploadQueueEntry) {
    controllersRef.current.get(entry.localId)?.abort();
    const controller = new AbortController();
    controllersRef.current.set(entry.localId, controller);

    try {
      const uploaded = await uploadMutation.mutateAsync({
        file: entry.file,
        signal: controller.signal,
      });
      setQueue((prev) => prev.filter((item) => item.localId !== entry.localId));
      onUploaded(uploaded, entry.previewUrl);
    } catch (error) {
      if (isAbortError(error, controller.signal)) {
        releasePreview(entry.previewUrl);
        setQueue((prev) =>
          prev.filter((item) => item.localId !== entry.localId),
        );
        return;
      }
      const message = errorMessage(error);
      setQueue((prev) =>
        prev.map((item) =>
          item.localId === entry.localId
            ? { ...item, status: 'error', error: message }
            : item,
        ),
      );
      notifyError(`Не удалось загрузить ${entry.file.name}`, message);
    } finally {
      if (controllersRef.current.get(entry.localId) === controller) {
        controllersRef.current.delete(entry.localId);
      }
    }
  }

  function enqueue(drafts: DraftMediaFile[]) {
    if (drafts.length === 0) return;
    const entries: UploadQueueEntry[] = drafts.map((draft) => ({
      ...draft,
      status: 'uploading',
    }));
    setQueue((prev) => [...entries, ...prev]);
    entries.forEach((entry) => runUpload(entry));
  }

  function cancelOrRemove(localId: string) {
    const controller = controllersRef.current.get(localId);
    if (controller) {
      controller.abort();
      return;
    }
    setQueue((prev) => {
      const target = prev.find((item) => item.localId === localId);
      releasePreview(target?.previewUrl);
      return prev.filter((item) => item.localId !== localId);
    });
  }

  function retry(entry: UploadQueueEntry) {
    const nextEntry: UploadQueueEntry = {
      ...entry,
      status: 'uploading',
      error: undefined,
    };
    setQueue((prev) =>
      prev.map((item) => (item.localId === entry.localId ? nextEntry : item)),
    );
    runUpload(nextEntry);
  }

  return { queue, enqueue, cancelOrRemove, retry };
}
