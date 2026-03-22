'use client';
import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/apiClient';
import Spinner from '@/components/common/Spinner';

export default function SubjectPage() {
  const params = useParams<{ subjectId: string }>();
  const router = useRouter();

  useEffect(() => {
    // Redirect to first unlocked video in the subject
    api
      .get(`/subjects/${params.subjectId}/first-video`)
      .then(({ data }) => {
        const videoId = data.data.videoId;
        router.replace(`/subjects/${params.subjectId}/video/${videoId}`);
      })
      .catch(() => {/* Stay on page if error */});
  }, [params.subjectId, router]);

  return (
    <div className="flex h-full items-center justify-center">
      <Spinner size="lg" />
    </div>
  );
}
