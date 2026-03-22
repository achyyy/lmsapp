import { create } from 'zustand';
import api from '@/lib/apiClient';

export interface VideoInTree {
  id: string;
  title: string;
  orderIndex: number;
  durationSeconds: number | null;
  is_completed: boolean;
  locked: boolean;
}

export interface SectionInTree {
  id: string;
  title: string;
  orderIndex: number;
  videos: VideoInTree[];
}

export interface SubjectTree {
  id: string;
  title: string;
  slug: string;
  sections: SectionInTree[];
}

interface SidebarState {
  tree: SubjectTree | null;
  loading: boolean;
  error: string | null;
  fetchTree: (subjectId: string) => Promise<void>;
  markVideoCompleted: (videoId: string) => void;
}

export const useSidebarStore = create<SidebarState>((set, get) => ({
  tree: null,
  loading: false,
  error: null,

  fetchTree: async (subjectId: string) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.get(`/subjects/${subjectId}/tree`);
      set({ tree: data.data, loading: false });
    } catch (err: unknown) {
      set({ loading: false, error: 'Failed to load course content.' });
    }
  },

  markVideoCompleted: (videoId: string) => {
    const { tree } = get();
    if (!tree) return;
    const sections = tree.sections.map((section) => ({
      ...section,
      videos: section.videos.map((v, idx, arr) => {
        // Mark target as completed
        if (v.id === videoId) return { ...v, is_completed: true };
        // Unlock next video if it was locked due to this one
        const prevVideo = arr[idx - 1];
        if (prevVideo?.id === videoId) return { ...v, locked: false };
        return v;
      }),
    }));
    // Also unlock across sections
    const flat = sections.flatMap((s) => s.videos);
    const completedIdx = flat.findIndex((v) => v.id === videoId);
    const nextFlat = flat[completedIdx + 1];
    if (nextFlat) {
      set({
        tree: {
          ...tree,
          sections: sections.map((s) => ({
            ...s,
            videos: s.videos.map((v) =>
              v.id === nextFlat.id ? { ...v, locked: false } : v
            ),
          })),
        },
      });
    } else {
      set({ tree: { ...tree, sections } });
    }
  },
}));
