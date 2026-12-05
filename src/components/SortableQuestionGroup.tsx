import { ReactNode, SyntheticEvent, useState } from "react";
import {
  DndContext, DragEndEvent, DragStartEvent, MouseSensor, TouchSensor, KeyboardSensor,
  closestCenter, useSensor, useSensors,
} from "@dnd-kit/core";
import {
  SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { cn } from "@/lib/utils";

// Drag-to-reorder for one group of bank questions (same chapter and type).
// Touch: press and hold ~0.3s, then move up/down and let go. Mouse: drag.
// Taps on checkboxes, buttons and inputs inside a row never start a drag.

const INTERACTIVE = "input,button,textarea,select,a,label";

export function SortableQuestionGroup({
  ids, onReorder, children,
}: { ids: string[]; onReorder: (newIds: string[]) => void; children: ReactNode }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 300, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const onStart = (e: DragStartEvent) => {
    setActiveId(String(e.active.id));
    try { navigator.vibrate?.(15); } catch { /* not supported */ }
  };
  const onEnd = (e: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const from = ids.indexOf(String(active.id));
    const to = ids.indexOf(String(over.id));
    if (from < 0 || to < 0) return;
    onReorder(arrayMove(ids, from, to));
  };
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={onStart}
      onDragEnd={onEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <div className={cn("space-y-2", activeId && "select-none")}>{children}</div>
      </SortableContext>
    </DndContext>
  );
}

// Ignore drag starts that begin on an interactive control inside the row.
function guard<E extends SyntheticEvent>(fn?: (e: E) => void) {
  return (e: E) => {
    const t = e.target as HTMLElement | null;
    if (t?.closest?.(INTERACTIVE)) return;
    fn?.(e);
  };
}

export function SortableQuestion({
  id, disabled, children, className,
}: { id: string; disabled?: boolean; children: ReactNode; className?: string }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id, disabled });
  const l = (listeners || {}) as Record<string, (e: SyntheticEvent) => void>;
  const guarded = disabled ? {} : {
    onMouseDown: guard(l.onMouseDown),
    onTouchStart: guard(l.onTouchStart),
    onKeyDown: guard(l.onKeyDown),
  };
  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...guarded}
      tabIndex={disabled ? -1 : attributes.tabIndex}
      style={{
        transform: CSS.Translate.toString(transform),
        transition,
        // keep iOS from selecting text / showing the callout on long-press
        WebkitTouchCallout: "none",
        WebkitUserSelect: disabled ? undefined : "none",
      }}
      className={cn(
        "relative",
        isDragging && "z-10 scale-[1.02] rounded-xl shadow-lg ring-2 ring-primary/50",
        className,
      )}
    >
      {children}
    </div>
  );
}
