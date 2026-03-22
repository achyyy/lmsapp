import { create } from 'zustand';

interface VideoState {
  currentVideoId: string | null;
  subjectId: string | null;
  currentTime: number;
  isCompleted: boolean;
  nextVideoId: string | null;
  prevVideoId: string | null;
  setVideo: (params: {
    videoId: string;
    subjectId: string;
    nextVideoId: string | null;
    prevVideoId: string | null;
    isCompleted: boolean;
  }) => void;
  setCurrentTime: (time: number) => void;
  setCompleted: () => void;
  clear: () => void;
}

export const useVideoStore = create<VideoState>((set) => ({
  currentVideoId: null,
  subjectId: null,
  currentTime: 0,
  isCompleted: false,
  nextVideoId: null,
  prevVideoId: null,
  setVideo: ({ videoId, subjectId, nextVideoId, prevVideoId, isCompleted }) =>
    set({ currentVideoId: videoId, subjectId, nextVideoId, prevVideoId, isCompleted, currentTime: 0 }),
  setCurrentTime: (time) => set({ currentTime: time }),
  setCompleted: () => set({ isCompleted: true }),
  clear: () =>
    set({ currentVideoId: null, subjectId: null, currentTime: 0, isCompleted: false, nextVideoId: null, prevVideoId: null }),
}));
