import { getRouteApi, Link, Outlet, useLocation } from '@tanstack/react-router';
import { Button, buttonVariants } from '@workspace/ui/components/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@workspace/ui/components/popover';
import { Separator } from '@workspace/ui/components/separator';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarSeparator,
  useSidebar,
} from '@workspace/ui/components/sidebar';
import { Switch } from '@workspace/ui/components/switch';
import { cn } from '@workspace/ui/lib/utils';
import { ChevronsUpDown, LogOut, Moon, Settings, Sun } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { DashboardSidebarTrigger } from '@/components/dashboard-sidebar-trigger';
import { useTheme } from '@/components/theme-provider';
import { useLogoutMutation } from '@/features/auth/auth-api';
import { links } from './admin-navigation';

const adminRoute = getRouteApi('/_admin');

const routeTitles: Record<string, string | undefined> = {
  '/profile': 'Профиль',
};

export function AdminLayout() {
  const { resolvedTheme, setTheme } = useTheme();
  const path = useLocation({ select: (location) => location.pathname });
  const title =
    links.find((item) => item.to !== '/' && path.startsWith(item.to))?.label ??
    routeTitles[path] ??
    'Главная';

  return (
    <SidebarProvider>
      <Sidebar collapsible='offcanvas'>
        <SidebarHeader className='flex-row items-center gap-3 px-4 py-4'>
          <Sun className='size-4 text-muted-foreground' aria-hidden='true' />
          <Switch
            aria-label='Тёмная тема'
            checked={resolvedTheme === 'dark'}
            onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
          />
          <Moon className='size-4 text-muted-foreground' aria-hidden='true' />
        </SidebarHeader>
        <Navigation path={path} />
        <ProfileBadge path={path} />
      </Sidebar>
      <SidebarInset>
        <header className='sticky top-0 z-10 flex h-16 shrink-0 items-center gap-3 border-b bg-background px-4 md:px-6'>
          <DashboardSidebarTrigger />
          <Separator orientation='vertical' className='h-4' />
          <span className='text-sm font-medium'>{title}</span>
        </header>
        <div className='flex min-w-0 flex-1 flex-col p-4 sm:p-6 md:p-10'>
          <div className='mx-auto w-full max-w-6xl'>
            <Outlet />
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

function Navigation({ path }: { path: string }) {
  const { setOpenMobile } = useSidebar();
  return (
    <SidebarContent className='px-2'>
      <SidebarMenu>
        {links.map(({ to, label, icon: Icon }) => (
          <SidebarMenuItem key={to}>
            <SidebarMenuButton
              isActive={to === '/' ? path === '/' : path.startsWith(to)}
              render={<Link to={to} onClick={() => setOpenMobile(false)} />}
            >
              <Icon aria-hidden='true' />
              <span>{label}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarContent>
  );
}

function ProfileBadge({ path }: { path: string }) {
  const { user } = adminRoute.useRouteContext();
  const { setOpenMobile } = useSidebar();

  const [open, setOpen] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  function clearCloseTimer() {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }

  function handlePointerEnter() {
    clearCloseTimer();
    setOpen(true);
  }

  function handlePointerLeave() {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false);
    }, 140);
  }

  const logoutMutation = useLogoutMutation(() => {
    setOpen(false);
    setOpenMobile(false);
  });

  const initial = user.login.slice(0, 1).toUpperCase();

  return (
    <SidebarFooter className='p-2'>
      <SidebarSeparator className='mx-0 mb-1' />
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
          render={
            <Button
              type='button'
              variant='ghost'
              className={cn(
                'h-11 w-full justify-between px-2.5',
                path.startsWith('/profile') && 'bg-sidebar-accent',
              )}
              aria-label={`Профиль: ${user.login}`}
            />
          }
        >
          <span className='flex min-w-0 items-center gap-2.5'>
            <span
              className='flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary'
              aria-hidden='true'
            >
              {initial || 'U'}
            </span>
            <span className='truncate text-sm font-medium'>{user.login}</span>
          </span>
          <ChevronsUpDown
            className='size-4 shrink-0 text-muted-foreground'
            aria-hidden='true'
          />
        </PopoverTrigger>

        <PopoverContent
          side='top'
          align='start'
          sideOffset={6}
          className='w-56 gap-1.5 rounded-2xl p-2'
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
        >
          <div className='px-2 py-1'>
            <p className='truncate text-xs font-medium text-muted-foreground'>
              {user.login}
            </p>
          </div>
          <Separator />
          <Link
            to='/profile'
            onClick={() => {
              setOpen(false);
              setOpenMobile(false);
            }}
            className={cn(
              buttonVariants({ variant: 'ghost' }),
              'w-full justify-start',
            )}
          >
            <Settings className='size-4' aria-hidden='true' />
            <span>Настройки</span>
          </Link>
          <Button
            type='button'
            variant='ghost'
            className='w-full justify-start text-destructive hover:text-destructive'
            disabled={logoutMutation.isPending}
            onClick={() => logoutMutation.mutate()}
          >
            <LogOut className='size-4' aria-hidden='true' />
            <span>{logoutMutation.isPending ? 'Выходим…' : 'Выйти'}</span>
          </Button>
        </PopoverContent>
      </Popover>
    </SidebarFooter>
  );
}
