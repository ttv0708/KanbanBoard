import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import type { Task } from "@/types";
import { Trash2, GripVertical, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface TaskCardProps {
  task: Task;
    isOverlay?: boolean;
  onDelete?: (taskId: string) => void;
}

export function TaskCard({ task, isOverlay, onDelete }: TaskCardProps) {
  const draggableId = isOverlay ? `overlay-${task.id}` : task.id;

  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: draggableId,
      data: { task },
    });

  const style = transform
    ? {
        transform: CSS.Translate.toString(transform),
        touchAction: "none",
      }
    : undefined;

  const formattedDate = new Date(task.createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(!isOverlay ? attributes : {})}
      {...(!isOverlay ? listeners : {})}
      className={cn(
        "group relative rounded-lg border border-border/60 bg-card p-3.5 shadow-sm transition-all duration-200",
        !isOverlay && "cursor-grab active:cursor-grabbing",
        isDragging && "opacity-30",
        isOverlay &&
          "rotate-2 scale-105 border-primary/40 shadow-xl shadow-primary/10 ring-1 ring-primary/20",
        !isDragging &&
          !isOverlay &&
          "hover:border-border hover:shadow-md hover:-translate-y-0.5"
      )}
    >
      {/* Drag indicator */}
      <div className="absolute left-2 top-2 rounded-md bg-muted px-2 py-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
        <span className="inline-flex items-center gap-1">
          <GripVertical className="h-3 w-3" />
          Drag
        </span>
      </div>

      <div className="ml-0 pt-5">
        {/* Title */}
        <h3 className="text-sm font-medium leading-snug text-foreground">
          {task.title}
        </h3>

        {/* Description */}
        {task.description && (
          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground line-clamp-2">
            {task.description}
          </p>
        )}

        {/* Footer: date + delete */}
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-1 text-[11px] text-muted-foreground/60">
            <Clock className="h-3 w-3" />
            {formattedDate}
          </div>

          {onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(task.id);
              }}
              className="rounded p-1 opacity-0 transition-all group-hover:opacity-60 hover:!opacity-100 hover:bg-destructive/10 hover:text-destructive cursor-pointer"
              aria-label={`Delete task: ${task.title}`}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
