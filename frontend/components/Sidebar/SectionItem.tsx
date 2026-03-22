'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronUp, CheckCircle2, Lock, PlayCircle } from 'lucide-react';
import { SectionInTree, VideoInTree } from '@/store/sidebarStore';

interface SectionItemProps {
  section: SectionInTree;
  subjectId: string;
  activeVideoId?: string;
}

function formatDuration(seconds: number | null): string {
  if (!seconds) return '';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function SectionItem({ section, subjectId, activeVideoId }: SectionItemProps) {
  const [open, setOpen] = useState(true);

  return (
    <div className="rounded-lg overflow-hidden" style={{ border: '1px solid var(--border-subtle)' }}>
      {/* Section header */}
      <button
        onClick={() => setOpen((p) => !p)}
        className="w-full flex items-center justify-between px-3 py-2.5 text-left"
        style={{ background: 'var(--bg-surface)' }}
      >
        <span className="text-xs font-bold tracking-wide uppercase" style={{ color: 'var(--text-secondary)' }}>
          {section.title}
        </span>
        {open ? <ChevronUp size={14} style={{ color: 'var(--text-muted)' }} /> : <ChevronDown size={14} style={{ color: 'var(--text-muted)' }} />}
      </button>

      {/* Videos */}
      {open && (
        <div className="py-1">
          {section.videos.map((video) => {
            const isActive = video.id === activeVideoId;
            const isLocked = video.locked && !video.is_completed;

            if (isLocked) {
              return (
                <div
                  key={video.id}
                  className="sidebar-item sidebar-item-locked select-none"
                  title="Complete the previous video to unlock"
                >
                  <Lock size={13} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                  <span className="flex-1 text-xs leading-snug truncate">{video.title}</span>
                  {video.durationSeconds && (
                    <span className="text-xs ml-auto" style={{ color: 'var(--text-muted)' }}>
                      {formatDuration(video.durationSeconds)}
                    </span>
                  )}
                </div>
              );
            }

            return (
              <Link
                href={`/subjects/${subjectId}/video/${video.id}`}
                key={video.id}
                className={`sidebar-item ${isActive ? 'sidebar-item-active' : ''}`}
              >
                {video.is_completed ? (
                  <CheckCircle2 size={13} style={{ color: 'var(--success)', flexShrink: 0 }} />
                ) : (
                  <PlayCircle size={13} style={{ color: isActive ? 'var(--accent-primary)' : 'var(--text-muted)', flexShrink: 0 }} />
                )}
                <span className="flex-1 text-xs leading-snug truncate">{video.title}</span>
                {video.durationSeconds && (
                  <span className="text-xs ml-auto" style={{ color: 'var(--text-muted)' }}>
                    {formatDuration(video.durationSeconds)}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
