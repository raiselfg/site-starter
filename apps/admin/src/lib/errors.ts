import { FetchError } from 'ofetch';
import { toast } from 'sonner';

function readErrorDetail(data: unknown) {
  if (typeof data === 'object' && data && 'detail' in data) {
    return typeof data.detail === 'string' ? data.detail : null;
  }
  return null;
}

export function isAbortError(error: unknown, signal?: AbortSignal) {
  if (signal?.aborted) return true;
  if (error instanceof DOMException && error.name === 'AbortError') return true;
  if (error instanceof FetchError && error.cause instanceof DOMException) {
    return error.cause.name === 'AbortError';
  }
  return false;
}

export function errorMessage(error: unknown) {
  if (error instanceof FetchError) {
    if (error.statusCode === 400) {
      const detail = readErrorDetail(error.data);
      if (detail === 'Uploaded file is empty') return 'Выбранный файл пуст.';
      if (detail === 'Invalid or corrupted image')
        return 'Изображение повреждено или не распознаётся.';
      if (detail === 'Current password is incorrect')
        return 'Неверный текущий пароль.';
      return 'Некорректный запрос.';
    }
    if (error.statusCode === 401) return 'Сессия истекла. Войдите снова.';
    if (error.statusCode === 403)
      return 'Доступ запрещён или не пройдена проверка безопасности.';
    if (error.statusCode === 409) return 'Данные конфликтуют с существующими.';
    if (error.statusCode === 413) return 'Превышен допустимый размер загрузки.';
    if (error.statusCode === 429)
      return 'Слишком много запросов. Повторите попытку чуть позже.';
    if (error.statusCode === 415) return 'Неподдерживаемый формат файла.';
    if (error.statusCode === 404) return 'Данные не найдены.';
    if (error.statusCode === 422)
      return 'Проверьте правильность введённых данных.';
  }
  return 'Не удалось выполнить запрос. Попробуйте ещё раз.';
}

export function notifyError(title: string, description?: string) {
  toast.error(title, {
    description,
    id: `error:${title}:${description ?? ''}`,
    richColors: true,
  });
}

export function notifyInvalidForm(title: string) {
  notifyError(title, 'Исправьте ошибки в форме.');
}
