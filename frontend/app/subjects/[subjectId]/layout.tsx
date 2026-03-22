'use client';
import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import SubjectSidebar from '@/components/Sidebar/SubjectSidebar';
import AuthGuard from '@/components/Auth/AuthGuard';
import { useSidebarStore } from '@/store/sidebarStore';

export default function SubjectLayout({ children }: { children: React.ReactNode }) {
  const params = useParams<{ subjectId: string }>();
  const { fetchTree } = useSidebarStore();

  useEffect(() => {
    if (params.subjectId) {
      fetchTree(params.subjectId);
    }
  }, [params.subjectId, fetchTree]);

  return (
    <AuthGuard>
      <div className="flex h-[calc(100vh-56px)] overflow-hidden">
        {/* Sidebar */}
        <div className="hidden md:flex w-72 lg:w-80 shrink-0 flex-col overflow-hidden">
          <SubjectSidebar subjectId={params.subjectId} />
        </div>
        {/* Main */}
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </div>
    </AuthGuard>
  );
}
