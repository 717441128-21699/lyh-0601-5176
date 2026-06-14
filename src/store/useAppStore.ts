import { create } from 'zustand';
import type { User } from '@/types';

interface AppState {
  user: User | null;
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  setUser: (user: User | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  user: null,
  sidebarCollapsed: false,
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setUser: (user) => set({ user }),
}));
