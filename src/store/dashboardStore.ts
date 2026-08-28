import { create } from 'zustand';
import type { Activity } from '../types/activity';

interface DashboardState {
  activities: Activity[];
  fileName: string | null;
  isLoading: boolean;
  error: string | null;
  darkMode: boolean;
  setActivities: (activities: Activity[], fileName?: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  toggleDarkMode: () => void;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  activities: [],
  fileName: null,
  isLoading: false,
  error: null,
  darkMode: false,
  setActivities: (activities, fileName) =>
    set({ activities, fileName: fileName ?? null, error: null }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
}));
