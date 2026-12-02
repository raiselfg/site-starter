import { createFileRoute } from '@tanstack/react-router';
import { MediaPage } from '@/features/media/components/media-page';

export const Route = createFileRoute('/_admin/media')({
  component: MediaPage,
});
