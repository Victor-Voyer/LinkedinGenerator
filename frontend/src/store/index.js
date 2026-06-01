import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,

      setAuth: (user, token) => set({ user, token }),
      setUser: (user) => set({ user }),
      logout: () => set({ user: null, token: null, currentPost: null }),

      currentNiche: null,
      currentPost: null,
      isGenerating: false,
      streamText: '',

      setCurrentNiche: (niche) => set({ currentNiche: niche }),
      setCurrentPost: (post) => set({ currentPost: post }),
      setIsGenerating: (isGenerating) => set({ isGenerating }),
      setStreamText: (streamText) => set({ streamText }),
      appendStreamText: (text) => set((s) => ({ streamText: s.streamText + text })),
      resetGeneration: () => set({ currentPost: null, streamText: '', isGenerating: false }),
    }),
    {
      name: 'linkedingenius-auth',
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
);

export default useStore;
