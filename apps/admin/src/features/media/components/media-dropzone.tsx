import { cn } from '@workspace/ui/lib/utils';
import { Upload } from 'lucide-react';
import type { ComponentProps } from 'react';
import { useDropzone, type Accept, type DropzoneOptions } from 'react-dropzone';
import {
  formatFileSize,
  localizeDropError,
  validateSafeMediaFile,
  type MediaFileRejection,
} from '../media-schema';

type DropzonePromptProps = {
  multiple?: boolean;
  isDragActive?: boolean;
  isDragReject?: boolean;
  acceptLabel?: string;
  maxSize?: number;
};

/** Shared empty-state dropzone prompt matching `@workspace/ui` tokens. */
export function DropzonePrompt({
  multiple = false,
  isDragActive = false,
  isDragReject = false,
  acceptLabel,
  maxSize,
}: DropzonePromptProps) {
  const title = isDragReject
    ? 'Неподходящий файл для загрузки'
    : isDragActive
      ? 'Отпустите файлы для загрузки'
      : multiple
        ? 'Перетащите файлы сюда или нажмите для выбора'
        : 'Перетащите файл сюда или нажмите для выбора';

  const parts: string[] = [];
  if (acceptLabel) parts.push(acceptLabel);
  if (maxSize) parts.push(`до ${formatFileSize(maxSize)}`);
  parts.push('Ctrl+V');
  const hint = parts.join(' • ');

  return (
    <div className='flex min-h-32 flex-col items-center justify-center gap-2 px-4 py-5 text-center'>
      <div className='flex size-11 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground shadow-2xs'>
        <Upload className='size-5' aria-hidden='true' />
      </div>
      <div className='space-y-1'>
        <p className='text-sm font-medium'>{title}</p>
        <p className='text-xs text-muted-foreground'>{hint}</p>
      </div>
    </div>
  );
}

export function dropzoneSurfaceClass({
  isDragActive,
  isDragReject,
  invalid,
  disabled,
  interactive,
  className,
}: {
  isDragActive?: boolean;
  isDragReject?: boolean;
  invalid?: boolean;
  disabled?: boolean;
  interactive?: boolean;
  className?: string;
}) {
  return cn(
    'rounded-2xl border transition-colors outline-none motion-reduce:transition-none',
    interactive
      ? 'cursor-pointer border-dashed border-border bg-muted/30 select-none hover:border-ring hover:bg-muted/50 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30'
      : 'border-border bg-card',
    isDragActive && !isDragReject && 'border-primary bg-primary/5',
    (invalid || isDragReject) && 'border-destructive bg-destructive/5',
    disabled && 'pointer-events-none cursor-not-allowed opacity-50',
    className,
  );
}

type MediaDropzoneProps = Omit<ComponentProps<'div'>, 'onDrop'> & {
  id?: string;
  accept?: Accept;
  acceptLabel?: string;
  maxSize?: number;
  maxFiles?: number;
  disabled?: boolean;
  invalid?: boolean;
  noPaste?: boolean;
  validator?: DropzoneOptions['validator'];
  onDropFiles: (
    acceptedFiles: File[],
    rejections: MediaFileRejection[],
  ) => void;
};

/** Standalone accessible file dropzone backed by `react-dropzone`. */
export function MediaDropzone({
  id,
  accept,
  acceptLabel,
  maxSize,
  maxFiles,
  disabled = false,
  invalid = false,
  noPaste = false,
  validator = validateSafeMediaFile,
  onDropFiles,
  className,
  ...props
}: MediaDropzoneProps) {
  const multiple = maxFiles === undefined || maxFiles > 1;
  const { getRootProps, getInputProps, isDragActive, isDragReject } =
    useDropzone({
      accept,
      minSize: 1,
      maxSize,
      maxFiles,
      multiple,
      disabled,
      noPaste,
      useFsAccessApi: false,
      validator,
      getErrorMessage: (err) =>
        localizeDropError(err, { acceptLabel, maxSize }),
      onDrop: onDropFiles,
    });

  return (
    <div
      {...getRootProps({
        ...props,
        'aria-invalid': invalid || isDragReject || undefined,
        'aria-disabled': disabled || undefined,
        className: dropzoneSurfaceClass({
          isDragActive,
          isDragReject,
          invalid,
          disabled,
          interactive: true,
          className,
        }),
      })}
    >
      <input
        {...getInputProps({
          id,
          disabled,
          'aria-invalid': invalid || isDragReject || undefined,
        })}
      />
      <DropzonePrompt
        multiple={multiple}
        isDragActive={isDragActive}
        isDragReject={isDragReject}
        acceptLabel={acceptLabel}
        maxSize={maxSize}
      />
    </div>
  );
}
