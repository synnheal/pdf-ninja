"use client";

import { usePdfStore } from "@/stores/pdf-store";
import { PageThumbnail } from "./PageThumbnail";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  rectSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { PdfPage } from "@/types/pdf";
import { useRef } from "react";

function SortableItem({
  page,
  selected,
  onSelect,
}: {
  page: PdfPage;
  selected: boolean;
  onSelect: (e: React.MouseEvent) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: page.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : undefined,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <PageThumbnail page={page} selected={selected} onClick={onSelect} />
    </div>
  );
}

export function ThumbnailGrid() {
  const pages = usePdfStore((s) => s.pages);
  const selectedPageIds = usePdfStore((s) => s.selectedPageIds);
  const togglePageSelection = usePdfStore((s) => s.togglePageSelection);
  const selectPage = usePdfStore((s) => s.selectPage);
  const selectRange = usePdfStore((s) => s.selectRange);
  const deselectAll = usePdfStore((s) => s.deselectAll);
  const reorderPages = usePdfStore((s) => s.reorderPages);

  const lastSelectedRef = useRef<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const handleSelect = (pageId: string, e: React.MouseEvent) => {
    if (e.shiftKey && lastSelectedRef.current) {
      selectRange(lastSelectedRef.current, pageId);
    } else if (e.ctrlKey || e.metaKey) {
      togglePageSelection(pageId);
    } else {
      deselectAll();
      selectPage(pageId);
    }
    lastSelectedRef.current = pageId;
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = pages.findIndex((p) => p.id === active.id);
    const newIndex = pages.findIndex((p) => p.id === over.id);
    reorderPages(oldIndex, newIndex);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={pages.map((p) => p.id)}
        strategy={rectSortingStrategy}
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 p-4">
          {pages.map((page) => (
            <SortableItem
              key={page.id}
              page={page}
              selected={selectedPageIds.has(page.id)}
              onSelect={(e) => handleSelect(page.id, e)}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
