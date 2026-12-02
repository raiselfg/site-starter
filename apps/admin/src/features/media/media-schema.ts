import type { Accept, FileError } from 'react-dropzone';
import { z } from 'zod';
import { env } from '@/env';

export type MediaFileRejection = {
  file: File;
  errors: readonly FileError[];
};

/** Backend upload byte limit (`MAX_MEDIA_SIZE_BYTES = 10 * 1024 * 1024`). */
export const MEDIA_MAX_SIZE_BYTES = 10 * 1024 * 1024;

export const MEDIA_IMAGE_ACCEPT = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'image/avif': ['.avif'],
} as const satisfies Accept;

export const MEDIA_ACCEPT_LABEL =
  'Изображения и документы (кроме HTML, SVG и программ)';

const DANGEROUS_MIME_TYPES = new Set([
  'text/html',
  'application/xhtml+xml',
  'text/xml',
  'application/xml',
  'image/svg+xml',
  'text/javascript',
  'application/javascript',
  'application/ecmascript',
  'application/x-javascript',
  'application/x-sh',
  'application/x-csh',
  'application/x-msdownload',
  'application/x-msdos-program',
  'application/x-executable',
  'application/x-dosexec',
  'application/vnd.microsoft.portable-executable',
  'application/x-bat',
  'application/java-archive',
  'application/hta',
]);

const DANGEROUS_EXTENSIONS = [
  '.html',
  '.htm',
  '.xhtml',
  '.xht',
  '.shtml',
  '.mht',
  '.mhtml',
  '.xml',
  '.svg',
  '.svgz',
  '.js',
  '.mjs',
  '.cjs',
  '.jsx',
  '.ts',
  '.tsx',
  '.sh',
  '.bash',
  '.zsh',
  '.bat',
  '.cmd',
  '.ps1',
  '.vbs',
  '.vbe',
  '.hta',
  '.exe',
  '.msi',
  '.com',
  '.scr',
  '.pif',
  '.dll',
  '.so',
  '.dylib',
  '.app',
  '.deb',
  '.rpm',
  '.apk',
  '.jar',
  '.php',
  '.phtml',
  '.asp',
  '.aspx',
  '.jsp',
  '.py',
  '.rb',
  '.pl',
  '.lnk',
] as const;

const DANGER_ERROR_CODE = 'dangerous-file-type';
const DANGER_ERROR_MESSAGE =
  'Файлы HTML, SVG, XML, скрипты и исполняемые программы запрещены.';

const sizeUnits = ['Б', 'КБ', 'МБ', 'ГБ'] as const;
const sizeFmt = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });

export function formatFileSize(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 Б';
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < sizeUnits.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${sizeFmt.format(value)} ${sizeUnits[unit]}`;
}

export function isDangerousMediaFile(file: File) {
  const mime = file.type.toLowerCase();
  if (DANGEROUS_MIME_TYPES.has(mime)) return true;

  const name = file.name.toLowerCase();
  return DANGEROUS_EXTENSIONS.some((ext) => name.endsWith(ext));
}

export function validateSafeMediaFile(file: File): FileError | null {
  if (isDangerousMediaFile(file)) {
    return {
      code: DANGER_ERROR_CODE,
      message: DANGER_ERROR_MESSAGE,
    };
  }
  return null;
}

/** Client-side Zod schema for local `File` values in React Hook Form before upload on submit. */
export const mediaFileSchema = z
  .instanceof(File, { error: 'Выберите файл.' })
  .refine((file) => file.size > 0, 'Выбранный файл пуст.')
  .refine(
    (file) => file.size <= MEDIA_MAX_SIZE_BYTES,
    `Размер превышает ${formatFileSize(MEDIA_MAX_SIZE_BYTES)}.`,
  )
  .refine((file) => !isDangerousMediaFile(file), DANGER_ERROR_MESSAGE);

/** Schema matching `app.schemas.media.MediaRead` from auth-starter-backend. */
export const mediaSchema = z.object({
  id: z.string(),
  bucket: z.string(),
  key: z.string(),
  mime_type: z.string(),
  size_bytes: z.number(),
  original_filename: z.string().nullable(),
  created_at: z.string(),
});

export type MediaItem = z.infer<typeof mediaSchema>;

export function createImagePreviewUrl(file: File) {
  if (!file.type.startsWith('image/') || isDangerousMediaFile(file)) {
    return null;
  }
  return URL.createObjectURL(file);
}

/** Build a public path-style S3 URL for an already uploaded media item. */
export function resolveMediaUrl(media: Pick<MediaItem, 'bucket' | 'key'>) {
  const base = env.VITE_MEDIA_URL.endsWith('/')
    ? env.VITE_MEDIA_URL.slice(0, -1)
    : env.VITE_MEDIA_URL;
  const key = media.key.split('/').map(encodeURIComponent).join('/');
  return `${base}/${encodeURIComponent(media.bucket)}/${key}`;
}

export function localizeDropError(
  error: FileError,
  options?: { acceptLabel?: string; maxSize?: number },
) {
  if (error.code === DANGER_ERROR_CODE) return DANGER_ERROR_MESSAGE;
  if (error.code === 'file-too-large') {
    return options?.maxSize
      ? `Размер превышает ${formatFileSize(options.maxSize)}.`
      : 'Файл слишком большой.';
  }
  if (error.code === 'file-too-small') return 'Выбранный файл пуст.';
  if (error.code === 'file-invalid-type') {
    return options?.acceptLabel
      ? `Допустимые форматы: ${options.acceptLabel}.`
      : 'Неподдерживаемый формат файла.';
  }
  if (error.code === 'too-many-files') return 'Выбрано слишком много файлов.';
  return error.message;
}

export function formatDropRejection(
  rejection: MediaFileRejection,
  options?: { acceptLabel?: string; maxSize?: number },
) {
  const firstError = rejection.errors.at(0);
  return firstError
    ? `${rejection.file.name}: ${localizeDropError(firstError, options)}`
    : rejection.file.name;
}

/** Validate files outside `useDropzone` (e.g., global Ctrl+V clipboard paste). */
export function partitionMediaFiles(
  files: File[],
  options: { maxSize?: number; maxFiles?: number },
): { acceptedFiles: File[]; rejections: MediaFileRejection[] } {
  const acceptedFiles: File[] = [];
  const rejections: MediaFileRejection[] = [];
  const tooMany =
    options.maxFiles !== undefined && files.length > options.maxFiles;

  for (const file of files) {
    const errors: FileError[] = [];
    if (file.size <= 0) {
      errors.push({ code: 'file-too-small', message: 'Empty file' });
    }
    if (options.maxSize !== undefined && file.size > options.maxSize) {
      errors.push({ code: 'file-too-large', message: 'File too large' });
    }
    const dangerError = validateSafeMediaFile(file);
    if (dangerError !== null) {
      errors.push(dangerError);
    }
    if (tooMany) {
      errors.push({ code: 'too-many-files', message: 'Too many files' });
    }

    if (errors.length > 0) {
      rejections.push({ file, errors });
    } else {
      acceptedFiles.push(file);
    }
  }

  return { acceptedFiles, rejections };
}
