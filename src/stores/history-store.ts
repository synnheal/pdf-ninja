import { create } from "zustand";
import type { PdfPage } from "@/types/pdf";

interface HistoryState {
  past: PdfPage[][];
  future: PdfPage[][];

  pushState: (pages: PdfPage[]) => void;
  undo: () => PdfPage[] | null;
  redo: () => PdfPage[] | null;
  canUndo: () => boolean;
  canRedo: () => boolean;
  clear: () => void;
}

const MAX_HISTORY = 50;

export const useHistoryStore = create<HistoryState>((set, get) => ({
  past: [],
  future: [],

  pushState: (pages) =>
    set((state) => ({
      past: [...state.past.slice(-(MAX_HISTORY - 1)), pages],
      future: [],
    })),

  undo: () => {
    const { past, future } = get();
    if (past.length === 0) return null;
    const previous = past[past.length - 1];
    set({
      past: past.slice(0, -1),
      future: [...future, previous],
    });
    return previous;
  },

  redo: () => {
    const { past, future } = get();
    if (future.length === 0) return null;
    const next = future[future.length - 1];
    set({
      past: [...past, next],
      future: future.slice(0, -1),
    });
    return next;
  },

  canUndo: () => get().past.length > 0,
  canRedo: () => get().future.length > 0,

  clear: () => set({ past: [], future: [] }),
}));
