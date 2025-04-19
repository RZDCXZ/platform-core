import '@/assets/css/main.css';
import '@repo/ui/styles.css';

import { type ReactNode } from 'react';

import { type Metadata } from 'next';
import NextTopLoader from 'nextjs-toploader';

import AppProvider from '@/app/app-provider';
import '@/dayjs-config';

export const metadata: Metadata = {
  title: {
    template: '%s - Haivivi Portal ',
    default: '',
  },
  description: "It's haivivi portal website",
  icons: {
    icon: [
      {
        url: '/favicon-light.svg',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/favicon-dark.svg',
        media: '(prefers-color-scheme: dark)',
      },
    ],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const primary = 'oklch(var(--p))';
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link href="https://fonts.gstatic.com" rel="preconnect" />
        <link href="https://fonts.googleapis.com" rel="preconnect" />
      </head>
      <body>
        <NextTopLoader color={primary} height={1} showSpinner={false} />
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
