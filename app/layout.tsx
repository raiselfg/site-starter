import type { Metadata, Viewport } from 'next';
import { Geist_Mono, Inter } from 'next/font/google';
import { Toaster } from '@/components/ui/sonner';
import { env } from '@/lib/env';
import './globals.css';

const siteName = 'Стартовый шаблон';

const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-inter',
});

const fontMono = Geist_Mono({
  subsets: ['latin', 'cyrillic'],
  preload: false,
  variable: '--font-geist-mono',
});

const mediaOrigin = env.MEDIA_URL;

export const metadata: Metadata = {
  metadataBase: new URL(env.SITE_URL),
  applicationName: siteName,
  title: {
    default: siteName,
    template: `%s | ${siteName}`,
  },
  description: 'Стартовый шаблон сайта на Next.js.',
  openGraph: {
    type: 'website',
    siteName,
    locale: 'ru_RU',
  },
  twitter: {
    card: 'summary',
  },
};

export const viewport: Viewport = { viewportFit: 'cover' };

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang='ru'
      suppressHydrationWarning
      className={`h-full font-sans antialiased ${inter.variable} ${fontMono.variable}`}
    >
      {mediaOrigin && (
        <head>
          <link rel='preconnect' href={mediaOrigin} crossOrigin='anonymous' />
          <link rel='dns-prefetch' href={mediaOrigin} />
        </head>
      )}
      <body className='flex min-h-dvh flex-col'>
        {children}
        <Toaster duration={4000} position='top-center' />
      </body>
    </html>
  );
}
