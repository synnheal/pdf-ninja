"use client";

import { useCallback, useRef } from "react";
import { usePdfStore } from "@/stores/pdf-store";
import { useHistoryStore } from "@/stores/history-store";

export function useUndoRedo() {
  const pages = usePdfStore((s) => s.pages);
  const setPages = usePdfStore((s) => s.setPages);
  const pushState = useHistoryStore((s) => s.pushState);
  const undoHistory = useHistoryStore((s) => s.undo);
  const redoHistory = useHistoryStore((s) => s.redo);
  const canUndo = useHistoryStore((s) => s.canUndo);
  const canRedo = useHistoryStore((s) => s.canRedo);

  const isUndoRedoRef = useRef(false);

  const saveSnapshot = useCallback(() => {
    if (!isUndoRedoRef.current) {
      pushState([...pages]);
    }
  }, [pages, pushState]);

  const undo = useCallback(() => {
    const previous = undoHistory();
    if (previous) {
      isUndoRedoRef.current = true;
      setPages(previous);
      isUndoRedoRef.current = false;
    }
  }, [undoHistory, setPages]);

  const redo = useCallback(() => {
    const next = redoHistory();
    if (next) {
      isUndoRedoRef.current = true;
      setPages(next);
      isUndoRedoRef.current = false;
    }
  }, [redoHistory, setPages]);

  return { saveSnapshot, undo, redo, canUndo: canUndo(), canRedo: canRedo() };
}
