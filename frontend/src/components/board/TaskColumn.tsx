import { useDroppable } from "@dnd-kit/core";
import type { Task, TaskStatus } from "@/types";
import { TaskCard } from "@/components/board/TaskCard";
import { cn } from "@/lib/utils";

interface TaskColumnProps {
  status: TaskStatus;
  title: string;
  accentClassName: string;
  tasks: Task[];
  onDeleteTask: (taskId: string) => void;
}

export function TaskColumn({
  status,
  title,
  accentClassName,
  tasks,
  onDeleteTask,
}: TaskColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
    data: { status },
  });

  return (
    <section
      ref={setNodeRef}
      className={cn(
        "flex h-full min-h-0 flex-col rounded-xl border border-border/70 bg-card/80 p-3 shadow-sm backdrop-blur-sm transition-all",
        isOver && "border-primary/40 bg-primary/5 shadow-lg shadow-primary/10"
      )}
    >
      <div className="mb-3 flex items-center justify-between px-1">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          {title}
        </h2>
        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-xs font-medium",
            accentClassName
          )}
        >
          {tasks.length}
        </span>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-1">
        {tasks.length === 0 && (
          <div className="flex min-h-[120px] shrink-0 items-center justify-center rounded-lg border border-dashed border-border/70 bg-muted/20 px-3 text-center text-sm text-muted-foreground">
            Drop a task here
          </div>
        )}

        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} onDelete={onDeleteTask} />
        ))}
      </div>
    </section>
  );
}
