import { create } from "zustand";
import type { PdfFile, PdfPage } from "@/types/pdf";

interface PdfState {
  files: PdfFile[];
  pages: PdfPage[];
  selectedPageIds: Set<string>;

  addFiles: (files: PdfFile[]) => void;
  removeFile: (fileId: string) => void;
  clearFiles: () => void;
  reorderFiles: (fromIndex: number, toIndex: number) => void;

  setPages: (pages: PdfPage[]) => void;
  addPages: (pages: PdfPage[]) => void;
  removePage: (pageId: string) => void;
  removeSelectedPages: () => void;
  reorderPages: (fromIndex: number, toIndex: number) => void;
  rotatePage: (pageId: string, degrees: number) => void;
  rotateSelectedPages: (degrees: number) => void;
  duplicatePage: (pageId: string) => void;
  duplicateSelectedPages: () => void;
  updatePageThumbnail: (pageId: string, thumbnail: string) => void;

  togglePageSelection: (pageId: string) => void;
  selectPage: (pageId: string) => void;
  deselectPage: (pageId: string) => void;
  selectAll: () => void;
  deselectAll: () => void;
  selectRange: (fromId: string, toId: string) => void;
}

export const usePdfStore = create<PdfState>((set, get) => ({
  files: [],
  pages: [],
  selectedPageIds: new Set(),

  addFiles: (newFiles) =>
    set((state) => ({ files: [...state.files, ...newFiles] })),

  removeFile: (fileId) =>
    set((state) => ({
      files: state.files.filter((f) => f.id !== fileId),
      pages: state.pages.filter((p) => p.fileId !== fileId),
    })),

  clearFiles: () => set({ files: [], pages: [], selectedPageIds: new Set() }),

  reorderFiles: (fromIndex, toIndex) =>
    set((state) => {
      const files = [...state.files];
      const [moved] = files.splice(fromIndex, 1);
      files.splice(toIndex, 0, moved);
      return { files };
    }),

  setPages: (pages) => set({ pages }),

  addPages: (newPages) =>
    set((state) => ({ pages: [...state.pages, ...newPages] })),

  removePage: (pageId) =>
    set((state) => {
      const selectedPageIds = new Set(state.selectedPageIds);
      selectedPageIds.delete(pageId);
      return {
        pages: state.pages.filter((p) => p.id !== pageId),
        selectedPageIds,
      };
    }),

  removeSelectedPages: () =>
    set((state) => ({
      pages: state.pages.filter((p) => !state.selectedPageIds.has(p.id)),
      selectedPageIds: new Set(),
    })),

  reorderPages: (fromIndex, toIndex) =>
    set((state) => {
      const pages = [...state.pages];
      const [moved] = pages.splice(fromIndex, 1);
      pages.splice(toIndex, 0, moved);
      return { pages };
    }),

  rotatePage: (pageId, degrees) =>
    set((state) => ({
      pages: state.pages.map((p) =>
        p.id === pageId
          ? { ...p, rotation: (p.rotation + degrees + 360) % 360 }
          : p
      ),
    })),

  rotateSelectedPages: (degrees) =>
    set((state) => ({
      pages: state.pages.map((p) =>
        state.selectedPageIds.has(p.id)
          ? { ...p, rotation: (p.rotation + degrees + 360) % 360 }
          : p
      ),
    })),

  duplicatePage: (pageId) =>
    set((state) => {
      const idx = state.pages.findIndex((p) => p.id === pageId);
      if (idx === -1) return state;
      const original = state.pages[idx];
      const copy: PdfPage = {
        ...original,
        id: `${original.id}-copy-${Date.now()}`,
        label: `${original.label} (copy)`,
      };
      const pages = [...state.pages];
      pages.splice(idx + 1, 0, copy);
      return { pages };
    }),

  duplicateSelectedPages: () =>
    set((state) => {
      const pages = [...state.pages];
      const newPages: PdfPage[] = [];
      // Insert copies after each selected page, in reverse to preserve indices
      const selectedIndices = state.pages
        .map((p, i) => (state.selectedPageIds.has(p.id) ? i : -1))
        .filter((i) => i !== -1)
        .reverse();

      for (const idx of selectedIndices) {
        const original = pages[idx];
        const copy: PdfPage = {
          ...original,
          id: `${original.id}-copy-${Date.now()}-${idx}`,
          label: `${original.label} (copy)`,
        };
        pages.splice(idx + 1, 0, copy);
      }
      return { pages };
    }),

  updatePageThumbnail: (pageId, thumbnail) =>
    set((state) => ({
      pages: state.pages.map((p) =>
        p.id === pageId ? { ...p, thumbnail } : p
      ),
    })),

  togglePageSelection: (pageId) =>
    set((state) => {
      const selected = new Set(state.selectedPageIds);
      if (selected.has(pageId)) {
        selected.delete(pageId);
      } else {
        selected.add(pageId);
      }
      return { selectedPageIds: selected };
    }),

  selectPage: (pageId) =>
    set((state) => {
      const selected = new Set(state.selectedPageIds);
      selected.add(pageId);
      return { selectedPageIds: selected };
    }),

  deselectPage: (pageId) =>
    set((state) => {
      const selected = new Set(state.selectedPageIds);
      selected.delete(pageId);
      return { selectedPageIds: selected };
    }),

  selectAll: () =>
    set((state) => ({
      selectedPageIds: new Set(state.pages.map((p) => p.id)),
    })),

  deselectAll: () => set({ selectedPageIds: new Set() }),

  selectRange: (fromId, toId) =>
    set((state) => {
      const fromIdx = state.pages.findIndex((p) => p.id === fromId);
      const toIdx = state.pages.findIndex((p) => p.id === toId);
      if (fromIdx === -1 || toIdx === -1) return state;
      const start = Math.min(fromIdx, toIdx);
      const end = Math.max(fromIdx, toIdx);
      const selected = new Set(state.selectedPageIds);
      for (let i = start; i <= end; i++) {
        selected.add(state.pages[i].id);
      }
      return { selectedPageIds: selected };
    }),
}));
