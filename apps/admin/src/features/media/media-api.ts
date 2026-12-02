import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { api } from '@/lib/api';
import { mediaSchema, type MediaItem } from './media-schema';

export const mediaKeys = {
  all: ['media'] as const,
  list: () => [...mediaKeys.all, 'list'] as const,
};

/** Fetch all uploaded media records from `GET /api/v1/media`. */
export function useMediaListQuery() {
  return useQuery({
    queryKey: mediaKeys.list(),
    queryFn: async ({ signal }) =>
      z.array(mediaSchema).parse(await api('/media', { signal })),
    meta: { errorTitle: 'Не удалось загрузить медиафайлы' },
  });
}

/** Upload a single file via `POST /api/v1/media` (`multipart/form-data`). */
export async function uploadMedia(
  file: File,
  signal?: AbortSignal,
): Promise<MediaItem> {
  const body = new FormData();
  body.append('file', file);
  return mediaSchema.parse(
    await api('/media', { method: 'POST', body, signal }),
  );
}

/** Delete an uploaded file via `DELETE /api/v1/media/{media_id}`. */
export async function deleteMedia(mediaId: string): Promise<void> {
  await api(`/media/${mediaId}`, { method: 'DELETE' });
}

export function useUploadMediaMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ file, signal }: { file: File; signal?: AbortSignal }) =>
      uploadMedia(file, signal),
    onSuccess: (uploaded) => {
      queryClient.setQueryData<MediaItem[]>(mediaKeys.list(), (prev) => [
        uploaded,
        ...(prev ?? []).filter((entry) => entry.id !== uploaded.id),
      ]);
      queryClient.invalidateQueries({ queryKey: mediaKeys.all });
    },
  });
}

export function useDeleteMediaMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteMedia,
    onSuccess: (_data, mediaId) => {
      queryClient.setQueryData<MediaItem[]>(mediaKeys.list(), (prev) =>
        (prev ?? []).filter((entry) => entry.id !== mediaId),
      );
      queryClient.invalidateQueries({ queryKey: mediaKeys.all });
    },
  });
}
