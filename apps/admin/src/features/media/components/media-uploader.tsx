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
import { Button } from '@workspace/ui/components/button';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@workspace/ui/components/field';
import { RefreshCw, Trash2 } from 'lucide-react';
import { useId, useState } from 'react';
import { useDropzone, type Accept } from 'react-dropzone';
import {
  MEDIA_ACCEPT_LABEL,
  MEDIA_MAX_SIZE_BYTES,
  formatDropRejection,
  formatFileSize,
  localizeDropError,
  resolveMediaUrl,
  validateSafeMediaFile,
  type MediaItem,
} from '../media-schema';
import { useObjectUrls } from '../use-media-uploads';
import { DropzonePrompt, dropzoneSurfaceClass } from './media-dropzone';
import { MediaPreview } from './media-preview';
import { MediaRow } from './media-row';

export type MediaUploaderProps = {
  id?: string;
  label: string;
  description?: string;
  error?: string;
  /** Locally selected file held in form state until form submission ("Сохранить"). */
  value: File | null;
  onChange: (file: File | null) => void;
  onBlur?: () => void;
  /** Existing uploaded S3 media shown in edit mode before a replacement file is selected. */
  existingMedia?: MediaItem | null;
  /** Invoked when the user clears `existingMedia` without selecting a new file. */
  onRemoveExisting?: () => void;
  disabled?: boolean;
  required?: boolean;
  accept?: Accept;
  acceptLabel?: string;
  maxSizeBytes?: number;
};

/**
 * Reference single-file field for React Hook Form `<Controller>` and `<Field>`.
 * Validates locally, renders instant `blob:` previews, and leaves upload to form submission.
 */
export function MediaUploader({
  id,
  label,
  description,
  error,
  value,
  onChange,
  onBlur,
  existingMedia = null,
  onRemoveExisting,
  disabled = false,
  required = false,
  accept,
  acceptLabel = MEDIA_ACCEPT_LABEL,
  maxSizeBytes = MEDIA_MAX_SIZE_BYTES,
}: MediaUploaderProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const labelId = `${fieldId}-label`;
  const descriptionId = `${fieldId}-description`;
  const errorId = `${fieldId}-error`;

  const { create: createPreview, release: releasePreview } = useObjectUrls();
  const [localPreview, setLocalPreview] = useState<{
    file: File;
    url: string | null;
  } | null>(null);
  const [dropError, setDropError] = useState<string | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const hasContent = Boolean(value || existingMedia);

  const { getRootProps, getInputProps, open, isDragActive, isDragReject } =
    useDropzone({
      accept,
      minSize: 1,
      maxSize: maxSizeBytes,
      maxFiles: 1,
      multiple: false,
      disabled,
      noClick: hasContent,
      noKeyboard: hasContent,
      useFsAccessApi: false,
      validator: validateSafeMediaFile,
      getErrorMessage: (fileError) =>
        localizeDropError(fileError, { acceptLabel, maxSize: maxSizeBytes }),
      onDrop: (acceptedFiles, rejections) => {
        onBlur?.();
        if (rejections.length > 0) {
          setDropError(
            formatDropRejection(rejections[0], {
              acceptLabel,
              maxSize: maxSizeBytes,
            }),
          );
          return;
        }
        if (acceptedFiles.length === 0) return;
        const file = acceptedFiles[0];

        releasePreview(localPreview?.url);
        setDropError(null);
        setLocalPreview({ file, url: createPreview(file) });
        onChange(file);
      },
    });

  function handleClear() {
    setDropError(null);
    setConfirmDeleteOpen(false);
    if (value) {
      releasePreview(localPreview?.url);
      setLocalPreview(null);
      onChange(null);
      onBlur?.();
      return;
    }
    if (existingMedia && onRemoveExisting) {
      onRemoveExisting();
      onBlur?.();
    }
  }

  const localPreviewUrl =
    value && localPreview?.file === value ? localPreview.url : null;

  let activeMedia: {
    src: string | null;
    name: string;
    mimeType: string;
    size: number;
    canDelete: boolean;
  } | null = null;

  if (value) {
    activeMedia = {
      src: localPreviewUrl,
      name: value.name,
      mimeType: value.type,
      size: value.size,
      canDelete: true,
    };
  } else if (existingMedia) {
    activeMedia = {
      src: resolveMediaUrl(existingMedia),
      name: existingMedia.original_filename ?? existingMedia.key,
      mimeType: existingMedia.mime_type,
      size: existingMedia.size_bytes,
      canDelete: Boolean(onRemoveExisting),
    };
  }

  const displayError = error ?? dropError;
  let describedBy: string | undefined;
  if (description && displayError) describedBy = `${descriptionId} ${errorId}`;
  else if (displayError) describedBy = errorId;
  else if (description) describedBy = descriptionId;

  return (
    <Field data-invalid={!!displayError} className='gap-2'>
      <FieldLabel id={labelId} htmlFor={fieldId}>
        {label}
        {required && <span aria-hidden='true'>*</span>}
      </FieldLabel>

      {description && (
        <FieldDescription id={descriptionId}>{description}</FieldDescription>
      )}

      <div
        {...getRootProps({
          role: hasContent ? 'group' : 'button',
          tabIndex: hasContent ? -1 : 0,
          'aria-labelledby': labelId,
          'aria-describedby': describedBy,
          'aria-invalid': Boolean(displayError) || isDragReject || undefined,
          'aria-disabled': disabled || undefined,
          className: dropzoneSurfaceClass({
            isDragActive,
            isDragReject,
            invalid: Boolean(displayError),
            disabled,
            interactive: !hasContent,
          }),
        })}
      >
        <input
          {...getInputProps({
            id: fieldId,
            'aria-describedby': describedBy,
            'aria-invalid': Boolean(displayError) || undefined,
          })}
        />

        {activeMedia ? (
          <MediaRow
            className='border-0 bg-transparent'
            preview={
              <MediaPreview
                src={activeMedia.src}
                alt={activeMedia.name}
                mimeType={activeMedia.mimeType}
              />
            }
            title={activeMedia.name}
            subtitle={`${activeMedia.mimeType || 'файл'} • ${formatFileSize(activeMedia.size)}`}
            actions={
              <>
                <Button
                  type='button'
                  variant='outline'
                  disabled={disabled}
                  onClick={open}
                >
                  <RefreshCw className='size-3.5' aria-hidden='true' />
                  Заменить
                </Button>
                {activeMedia.canDelete && (
                  <Button
                    type='button'
                    variant='destructive'
                    disabled={disabled}
                    onClick={() => setConfirmDeleteOpen(true)}
                  >
                    <Trash2 className='size-3.5' aria-hidden='true' />
                    Удалить
                  </Button>
                )}
              </>
            }
          />
        ) : (
          <DropzonePrompt
            isDragActive={isDragActive}
            isDragReject={isDragReject}
            acceptLabel={acceptLabel}
            maxSize={maxSizeBytes}
          />
        )}
      </div>

      {displayError && (
        <FieldError id={errorId} errors={[{ message: displayError }]} />
      )}

      <AlertDialog open={confirmDeleteOpen} onOpenChange={setConfirmDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить файл?</AlertDialogTitle>
            <AlertDialogDescription>
              {activeMedia
                ? `Файл «${activeMedia.name}» будет удалён из поля.`
                : 'Выбранный файл будет удалён.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction variant='destructive' onClick={handleClear}>
              Удалить
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Field>
  );
}
