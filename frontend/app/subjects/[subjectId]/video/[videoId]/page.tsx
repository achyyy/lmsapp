'use client';
import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/lib/apiClient';
import { sendProgress, getVideoProgress } from '@/lib/progress';
import { useSidebarStore } from '@/store/sidebarStore';
import VideoPlayer from '@/components/Video/VideoPlayer';
import VideoMeta from '@/components/Video/VideoMeta';
import SubjectSidebar from '@/components/Sidebar/SubjectSidebar';
import Spinner from '@/components/common/Spinner';
import Button from '@/components/common/Button';
import Link from 'next/link';

interface VideoDetail {
  id: string;
  title: string;
  description: string | null;
  youtubeUrl: string;
  durationSeconds: number | null;
  sectionTitle: string;
  subjectId: string;
  subjectTitle: string;
  previousVideoId: string | null;
  nextVideoId: string | null;
  locked: boolean;
  unlockReason: string | null;
}

export default function VideoPage() {
  const params = useParams<{ subjectId: string; videoId: string }>();
  const router = useRouter();
  const { markVideoCompleted } = useSidebarStore();

  const [video, setVideo] = useState<VideoDetail | null>(null);
  const [startPosition, setStartPosition] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showCompletionBanner, setShowCompletionBanner] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setShowCompletionBanner(false);

    Promise.all([
      api.get(`/videos/${params.videoId}`),
      getVideoProgress(params.videoId),
    ])
      .then(([videoRes, progressData]) => {
        if (cancelled) return;
        const v: VideoDetail = videoRes.data.data;
        setVideo(v);
        setIsCompleted(progressData.isCompleted);
        // Resume from last position minus 3 seconds for context
        const resume = Math.max(0, progressData.lastPositionSeconds - 3);
        setStartPosition(resume);
      })
      .catch(console.error)
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [params.videoId]);

  const handleProgress = useCallback(
    (currentTime: number) => {
      sendProgress(params.videoId, currentTime, false);
    },
    [params.videoId]
  );

  const handleCompleted = useCallback(() => {
    if (isCompleted) return;
    setIsCompleted(true);
    sendProgress(params.videoId, video?.durationSeconds ?? 0, true);
    markVideoCompleted(params.videoId);
    setShowCompletionBanner(true);

    // Auto-navigate after 2s
    if (video?.nextVideoId) {
      toast.success('Video complete! Loading next lesson…');
      setTimeout(() => {
        router.push(`/subjects/${params.subjectId}/video/${video.nextVideoId}`);
      }, 2000);
    }
  }, [isCompleted, params.videoId, params.subjectId, video, markVideoCompleted, router]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!video) {
    return (
      <div className="p-8 text-center" style={{ color: 'var(--text-muted)' }}>
        Video not found.
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto page-enter">
      {/* Mobile sidebar toggle (simplified: show inline) */}
      <div className="md:hidden border-b" style={{ borderColor: 'var(--border-subtle)' }}>
        <details>
          <summary className="px-4 py-3 text-sm font-medium cursor-pointer list-none flex items-center gap-2"
            style={{ color: 'var(--text-secondary)' }}>
            ≡ Course Contents
          </summary>
          <SubjectSidebar subjectId={params.subjectId} activeVideoId={params.videoId} />
        </details>
      </div>

      <div className="flex-1 px-4 md:px-8 py-6 max-w-4xl">
        {/* Locked state */}
        {video.locked ? (
          <div className="card p-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto"
              style={{ background: 'var(--border-subtle)' }}>
              <Lock size={26} style={{ color: 'var(--text-muted)' }} />
            </div>
            <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              Lesson Locked
            </h2>
            <p className="text-sm max-w-sm mx-auto" style={{ color: 'var(--text-secondary)' }}>
              {video.unlockReason || 'Complete the previous video to unlock this lesson.'}
            </p>
            {video.previousVideoId && (
              <Link href={`/subjects/${params.subjectId}/video/${video.previousVideoId}`}>
                <Button variant="primary">Go to Previous Lesson</Button>
              </Link>
            )}
          </div>
        ) : (
          <>
            {/* Completion banner */}
            {showCompletionBanner && (
              <div className="mb-4 flex items-center justify-between rounded-xl px-4 py-3 text-sm border"
                style={{ background: 'var(--success-bg)', color: 'var(--success)', borderColor: 'var(--success)' }}>
                <span>🎉 Great job! Lesson completed.</span>
                {video.nextVideoId && (
                  <Link href={`/subjects/${params.subjectId}/video/${video.nextVideoId}`}>
                    <Button variant="primary" size="sm">Next Lesson →</Button>
                  </Link>
                )}
              </div>
            )}

            {/* Video player */}
            <VideoPlayer
              key={video.id}
              videoId={video.youtubeUrl}
              startPositionSeconds={startPosition}
              onProgress={handleProgress}
              onCompleted={handleCompleted}
            />

            {/* Metadata */}
            <div className="mt-6">
              <VideoMeta
                title={video.title}
                description={video.description}
                sectionTitle={video.sectionTitle}
                subjectTitle={video.subjectTitle}
                subjectId={params.subjectId}
                previousVideoId={video.previousVideoId}
                nextVideoId={video.nextVideoId}
                durationSeconds={video.durationSeconds}
                isCompleted={isCompleted}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
