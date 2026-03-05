import { create } from "zustand";

interface UiState {
  zoom: number;
  sidebarOpen: boolean;
  processing: boolean;
  progress: number; // 0-100

  setZoom: (zoom: number) => void;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setProcessing: (processing: boolean) => void;
  setProgress: (progress: number) => void;
}

export const useUiStore = create<UiState>((set) => ({
  zoom: 1,
  sidebarOpen: true,
  processing: false,
  progress: 0,

  setZoom: (zoom) => set({ zoom: Math.max(0.25, Math.min(3, zoom)) }),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setProcessing: (processing) =>
    set({ processing, progress: processing ? 0 : 100 }),
  setProgress: (progress) => set({ progress }),
}));
