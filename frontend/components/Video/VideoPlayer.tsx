'use client';
import { useEffect, useRef, useCallback } from 'react';
import YouTube, { YouTubePlayer, YouTubeEvent } from 'react-youtube';

interface VideoPlayerProps {
  videoId: string;          // YouTube video ID
  startPositionSeconds?: number;
  onProgress?: (currentTime: number) => void;
  onCompleted?: () => void;
  onDuration?: (duration: number) => void;
}

function extractYouTubeId(urlOrId: string): string {
  if (urlOrId.length === 11 && !urlOrId.includes('/')) return urlOrId;
  const match = urlOrId.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : urlOrId;
}

export default function VideoPlayer({
  videoId,
  startPositionSeconds = 0,
  onProgress,
  onCompleted,
  onDuration,
}: VideoPlayerProps) {
  const playerRef = useRef<YouTubePlayer | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const completedRef = useRef(false);

  const ytId = extractYouTubeId(videoId);

  function clearInterval_() {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }

  const startTracking = useCallback(() => {
    clearInterval_();
    intervalRef.current = setInterval(async () => {
      if (!playerRef.current) return;
      try {
        const current: number = await playerRef.current.getCurrentTime();
        const duration: number = await playerRef.current.getDuration();
        onProgress?.(Math.floor(current));

        // Mark complete when >90% watched and not yet completed
        if (!completedRef.current && duration > 0 && current / duration >= 0.9) {
          completedRef.current = true;
          onCompleted?.();
        }
      } catch {/* player destroyed */ }
    }, 5000); // every 5 seconds
  }, [onProgress, onCompleted]);

  // Reset on videoId change
  useEffect(() => {
    completedRef.current = false;
    return () => clearInterval_();
  }, [videoId]);

  async function onReady(e: YouTubeEvent) {
    playerRef.current = e.target;
    if (startPositionSeconds > 0) {
      e.target.seekTo(startPositionSeconds, true);
    }
    try {
      const duration: number = await e.target.getDuration();
      onDuration?.(Math.floor(duration));
    } catch {/* ignore */ }
  }

  function onStateChange(e: YouTubeEvent) {
    const PlayerState = (window as unknown as { YT: { PlayerState: Record<string, number> } }).YT.PlayerState;
    if (e.data === PlayerState.PLAYING) {
      startTracking();
    } else if (e.data === PlayerState.ENDED) {
      clearInterval_();
      if (!completedRef.current) {
        completedRef.current = true;
        onCompleted?.();
      }
    } else {
      clearInterval_();
    }
  }

  return (
    <div className="youtube-container">
      <YouTube
        videoId={ytId}
        onReady={onReady}
        onStateChange={onStateChange}
        opts={{
          width: '100%',
          height: '100%',
          playerVars: {
            autoplay: 0,
            rel: 0,
            modestbranding: 1,
          },
        }}
        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
        className="w-full h-full"
        iframeClassName="w-full h-full rounded-xl"
      />
    </div>
  );
}
