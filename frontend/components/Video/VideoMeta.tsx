'use client';
import { Clock, BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import Button from '@/components/common/Button';

interface VideoMetaProps {
  title: string;
  description?: string | null;
  sectionTitle: string;
  subjectTitle: string;
  subjectId: string;
  previousVideoId?: string | null;
  nextVideoId?: string | null;
  durationSeconds?: number | null;
  isCompleted: boolean;
}

function formatDuration(seconds: number | null | undefined): string {
  if (!seconds) return '';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m ${s.toString().padStart(2, '0')}s`;
}

export default function VideoMeta({
  title,
  description,
  sectionTitle,
  subjectTitle,
  subjectId,
  previousVideoId,
  nextVideoId,
  durationSeconds,
  isCompleted,
}: VideoMetaProps) {
  return (
    <div className="space-y-4">
      {/* Breadcrumb */}
      <p className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
        <BookOpen size={12} />
        <Link href={`/subjects/${subjectId}`} className="hover:underline" style={{ color: 'var(--text-muted)' }}>
          {subjectTitle}
        </Link>
        <span>/</span>
        <span>{sectionTitle}</span>
      </p>

      {/* Title + badge */}
      <div className="flex items-start gap-3">
        <h1 className="flex-1 text-xl font-bold leading-snug" style={{ color: 'var(--text-primary)' }}>
          {title}
        </h1>
        {isCompleted && (
          <span className="badge badge-success mt-0.5 shrink-0">✓ Completed</span>
        )}
      </div>

      {/* Duration */}
      {durationSeconds && (
        <p className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
          <Clock size={12} />
          {formatDuration(durationSeconds)}
        </p>
      )}

      {/* Description */}
      {description && (
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {description}
        </p>
      )}

      {/* Prev / Next */}
      <div className="flex items-center justify-between gap-4 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
        {previousVideoId ? (
          <Link href={`/subjects/${subjectId}/video/${previousVideoId}`} className="flex items-center gap-1.5 text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
            <ChevronLeft size={16} /> Previous
          </Link>
        ) : (
          <div />
        )}
        {nextVideoId && (
          <Link href={`/subjects/${subjectId}/video/${nextVideoId}`}>
            <Button variant="primary" size="sm">
              Next <ChevronRight size={14} />
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}
