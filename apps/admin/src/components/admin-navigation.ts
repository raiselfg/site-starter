import { Images, LayoutDashboard } from 'lucide-react';

export const links = [
  { to: '/', label: 'Главная', icon: LayoutDashboard },
  { to: '/media', label: 'Медиафайлы', icon: Images },
] as const;
