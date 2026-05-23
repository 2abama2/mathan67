import { create } from "zustand";

/* ================================================================
   UI Store — глобальное состояние интерфейса
   ================================================================ */

interface AppState {
  /** Sidebar visible */
  sidebarOpen: boolean;
  /** Zen-mode (presentation): hides sidebar + extra controls */
  zenMode: boolean;

  toggleSidebar: () => void;
  setSidebarOpen: (v: boolean) => void;
  toggleZenMode: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  sidebarOpen: true,
  zenMode: false,

  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarOpen: (v) => set({ sidebarOpen: v }),
  toggleZenMode: () =>
    set((s) => ({
      zenMode: !s.zenMode,
      // при входе в zen-mode автоматически скрываем sidebar
      sidebarOpen: s.zenMode ? true : false,
    })),
}));
