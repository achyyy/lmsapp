'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { User, BookOpen, TrendingUp } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/apiClient';
import Spinner from '@/components/common/Spinner';
import AuthGuard from '@/components/Auth/AuthGuard';
import ThemeToggle from '@/components/common/ThemeToggle';
import { logout } from '@/lib/auth';

interface SubjectProgress {
  subjectId: string;
  subjectTitle: string;
  subjectSlug: string;
  totalVideos: number;
  completedVideos: number;
  percentComplete: number;
}

export default function ProfilePage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [subjectProgresses, setSubjectProgresses] = useState<SubjectProgress[]>([]);
  const [enrolledSubjects, setEnrolledSubjects] = useState<Array<{ id: string; title: string; slug: string }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch all subjects and their progress for this user
    api
      .get('/subjects', { params: { pageSize: 50 } })
      .then(async ({ data }) => {
        const subjects = data.data.subjects;
        setEnrolledSubjects(subjects.map((s: { id: string; title: string; slug: string }) => ({ id: s.id, title: s.title, slug: s.slug })));
        const progresses = await Promise.all(
          subjects.map(async (s: { id: string; title: string; slug: string }) => {
            try {
              const res = await api.get(`/progress/subjects/${s.id}`);
              return {
                subjectId: s.id,
                subjectTitle: s.title,
                subjectSlug: s.slug,
                ...res.data.data,
              };
            } catch {
              return { subjectId: s.id, subjectTitle: s.title, subjectSlug: s.slug, totalVideos: 0, completedVideos: 0, percentComplete: 0 };
            }
          })
        );
        setSubjectProgresses(progresses.filter((p: SubjectProgress) => p.totalVideos > 0));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  async function handleLogout() {
    await logout();
    router.push('/auth/login');
  }

  return (
    <AuthGuard>
      <div className="mx-auto max-w-2xl px-4 py-8 md:py-12 page-enter">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>My Profile</h1>
          <div className="flex items-center gap-2">
            <ThemeToggle />
          </div>
        </div>

        {/* User card */}
        <div className="card p-6 flex items-center gap-4 mb-6">
          <div className="w-14 h-14 rounded-full flex items-center justify-center shrink-0"
            style={{ background: 'var(--accent-primary)' }}>
            <User size={24} color="white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>{user?.name}</p>
            <p className="text-sm truncate" style={{ color: 'var(--text-muted)' }}>{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="btn btn-secondary text-xs"
          >
            Sign Out
          </button>
        </div>

        {/* Progress */}
        <h2 className="text-base font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <TrendingUp size={17} style={{ color: 'var(--accent-primary)' }} />
          Course Progress
        </h2>

        {loading ? (
          <div className="flex justify-center py-10"><Spinner /></div>
        ) : subjectProgresses.length === 0 ? (
          <div className="card p-8 text-center">
            <BookOpen size={36} className="mx-auto mb-3 opacity-30" style={{ color: 'var(--text-muted)' }} />
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No progress yet. Start a course!</p>
            <Link href="/" className="btn btn-primary inline-flex mt-4 text-sm">
              Browse Courses
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {subjectProgresses.map((sp) => (
              <Link
                key={sp.subjectId}
                href={`/subjects/${sp.subjectId}`}
                className="card card-hover p-4 flex items-center gap-4"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate" style={{ color: 'var(--text-primary)' }}>
                    {sp.subjectTitle}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    {sp.completedVideos} / {sp.totalVideos} lessons
                  </p>
                  <div className="progress-track mt-2">
                    <div className="progress-fill" style={{ width: `${sp.percentComplete}%` }} />
                  </div>
                </div>
                <span
                  className="text-sm font-bold shrink-0"
                  style={{ color: sp.percentComplete === 100 ? 'var(--success)' : 'var(--accent-primary)' }}
                >
                  {sp.percentComplete}%
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AuthGuard>
  );
}
