import type { Metadata } from 'next';
import '../styles/globals.css';
import AppShell from '@/components/Layout/AppShell';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: 'LearnPath — LMS',
  description: 'A modern Learning Management System. Learn at your own pace with structured video courses.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const t = localStorage.getItem('lms-theme');
                if (t === 'dark' || (!t && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  document.documentElement.classList.add('dark');
                }
              } catch(e) {}
            `,
          }}
        />
      </head>
      <body>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: 'var(--bg-card)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-medium)',
              boxShadow: 'var(--shadow-card)',
            },
          }}
        />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
