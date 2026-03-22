'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Search, BookOpen, ChevronRight } from 'lucide-react';
import api from '@/lib/apiClient';
import Spinner from '@/components/common/Spinner';

interface Subject {
  id: string;
  title: string;
  slug: string;
  description: string;
  thumbnail: string | null;
  _count: { sections: number };
}

export default function HomePage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');

  useEffect(() => {
    const t = setTimeout(() => {
      setLoading(true);
      api
        .get('/subjects', { params: { q: q || undefined, pageSize: 24 } })
        .then(({ data }) => setSubjects(data.data.subjects))
        .catch(console.error)
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <div className="mx-auto max-w-screen-xl px-4 py-8 md:py-12 page-enter">
      {/* Hero */}
      <div className="mb-10 text-center">
        <h1 className="text-3xl md:text-4xl font-bold mb-3" style={{ color: 'var(--text-primary)' }}>
          Learn at your own pace
        </h1>
        <p className="text-base max-w-xl mx-auto mb-6" style={{ color: 'var(--text-secondary)' }}>
          Browse our structured video courses. Each lesson builds on the last — progress is tracked automatically.
        </p>
        {/* Search */}
        <div className="relative max-w-md mx-auto">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--text-muted)' }}
          />
          <input
            type="text"
            placeholder="Search courses..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="input pl-10"
          />
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner size="lg" />
        </div>
      ) : subjects.length === 0 ? (
        <div className="text-center py-16" style={{ color: 'var(--text-muted)' }}>
          <BookOpen size={40} className="mx-auto mb-3 opacity-30" />
          <p>No courses found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {subjects.map((subject) => (
            <Link
              key={subject.id}
              href={`/subjects/${subject.id}`}
              className="card card-hover group flex flex-col overflow-hidden rounded-xl"
            >
              {/* Thumbnail */}
              <div className="relative aspect-video w-full overflow-hidden bg-warm-100">
                {subject.thumbnail ? (
                  <Image
                    src={subject.thumbnail}
                    alt={subject.title}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center" style={{ background: 'var(--accent-primary-light)' }}>
                    <BookOpen size={32} style={{ color: 'var(--accent-primary)' }} />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="p-4 flex flex-col flex-1">
                <h2 className="font-bold text-sm leading-snug mb-1.5" style={{ color: 'var(--text-primary)' }}>
                  {subject.title}
                </h2>
                <p className="text-xs leading-relaxed flex-1 line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                  {subject.description}
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="badge badge-warning text-xs">
                    {subject._count.sections} sections
                  </span>
                  <ChevronRight
                    size={14}
                    style={{ color: 'var(--accent-primary)' }}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
