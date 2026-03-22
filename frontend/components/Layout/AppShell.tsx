'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, LogOut, User, Home } from 'lucide-react';
import ThemeToggle from '@/components/common/ThemeToggle';
import { useAuthStore } from '@/store/authStore';
import { logout } from '@/lib/auth';
import { useRouter } from 'next/navigation';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  async function handleLogout() {
    await logout();
    router.push('/auth/login');
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg-base)' }}>
      {/* Header */}
      <header
        className="sticky top-0 z-50 border-b px-4 md:px-6"
        style={{
          background: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          boxShadow: 'var(--shadow-raised)',
        }}
      >
        <div className="mx-auto max-w-screen-xl flex items-center justify-between h-14">
          {/* Brand */}
          <Link
            href="/"
            className="flex items-center gap-2 font-bold text-base tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            <span
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: 'var(--accent-primary)' }}
            >
              <BookOpen size={15} color="white" />
            </span>
            LearnPath
          </Link>

          {/* Nav */}
          <nav className="flex items-center gap-2">
            <Link
              href="/"
              className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg transition-colors ${
                isActive('/')
                  ? 'font-semibold'
                  : 'hover:bg-[var(--bg-card)]'
              }`}
              style={{ color: isActive('/') ? 'var(--accent-primary)' : 'var(--text-secondary)' }}
            >
              <Home size={15} />
              <span className="hidden sm:inline">Courses</span>
            </Link>

            {isAuthenticated && (
              <Link
                href="/profile"
                className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg transition-colors ${
                  isActive('/profile') ? 'font-semibold' : 'hover:bg-[var(--bg-card)]'
                }`}
                style={{ color: isActive('/profile') ? 'var(--accent-primary)' : 'var(--text-secondary)' }}
              >
                <User size={15} />
                <span className="hidden sm:inline">{user?.name?.split(' ')[0] ?? 'Profile'}</span>
              </Link>
            )}

            <ThemeToggle />

            {isAuthenticated ? (
              <button
                onClick={handleLogout}
                className="btn btn-ghost w-8 h-8 p-0 rounded-full flex items-center justify-center"
                title="Logout"
              >
                <LogOut size={15} />
              </button>
            ) : (
              <Link href="/auth/login" className="btn btn-primary text-xs px-3 py-1.5">
                Sign in
              </Link>
            )}
          </nav>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1">
        {children}
      </main>
    </div>
  );
}
