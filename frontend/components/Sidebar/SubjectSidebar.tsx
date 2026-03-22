'use client';
import { useSidebarStore, SectionInTree, VideoInTree } from '@/store/sidebarStore';
import SectionItem from './SectionItem';
import Spinner from '@/components/common/Spinner';

interface SubjectSidebarProps {
  subjectId: string;
  activeVideoId?: string;
}

export default function SubjectSidebar({ subjectId, activeVideoId }: SubjectSidebarProps) {
  const { tree, loading, error } = useSidebarStore();

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <Spinner size="md" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-sm" style={{ color: 'var(--error)' }}>
        {error}
      </div>
    );
  }

  if (!tree) return null;

  const totalVideos = tree.sections.flatMap((s) => s.videos).length;
  const completedVideos = tree.sections.flatMap((s) => s.videos).filter((v) => v.is_completed).length;
  const pct = totalVideos > 0 ? Math.round((completedVideos / totalVideos) * 100) : 0;

  return (
    <aside
      className="flex flex-col h-full overflow-y-auto"
      style={{ background: 'var(--bg-sidebar)', borderRight: '1px solid var(--border-subtle)' }}
    >
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
        <h2 className="text-sm font-bold leading-tight" style={{ color: 'var(--text-primary)' }}>
          {tree.title}
        </h2>
        <div className="mt-2.5">
          <div className="flex justify-between text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
            <span>Progress</span>
            <span className="font-semibold" style={{ color: 'var(--accent-primary)' }}>{pct}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
          <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
            {completedVideos} / {totalVideos} completed
          </p>
        </div>
      </div>

      {/* Sections */}
      <div className="flex-1 px-2 py-3 space-y-1">
        {tree.sections.map((section) => (
          <SectionItem
            key={section.id}
            section={section}
            subjectId={subjectId}
            activeVideoId={activeVideoId}
          />
        ))}
      </div>
    </aside>
  );
}
