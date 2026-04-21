import {
  closestCorners,
  DndContext,
  DragOverlay,
  PointerSensor,
  type DragEndEvent,
  type DragStartEvent,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { PlusCircle, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Header } from "@/components/layout/Header";
import { TaskCard } from "@/components/board/TaskCard";
import { TaskColumn } from "@/components/board/TaskColumn";
import { CreateTaskDialog } from "@/components/board/CreateTaskDialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useTasks } from "@/hooks/useTasks";
import type { Task, TaskStatus } from "@/types";
import type { CreateTaskInput } from "@/lib/schemas";
import { useMemo, useState } from "react";

const COLUMNS: Array<{
  status: TaskStatus;
  title: string;
  accentClassName: string;
}> = [
  {
    status: "TODO",
    title: "Todo",
    accentClassName: "bg-sky-500/10 text-sky-300 border border-sky-500/20",
  },
  {
    status: "IN_PROGRESS",
    title: "In Progress",
    accentClassName: "bg-amber-500/10 text-amber-300 border border-amber-500/20",
  },
  {
    status: "DONE",
    title: "Done",
    accentClassName: "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20",
  },
];

export function BoardPage() {
  const { tasks, isLoading, error, createTask, updateTaskStatus, deleteTask, refetch } =
    useTasks();
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    })
  );

  const tasksByStatus = useMemo(
    () => ({
      TODO: tasks.filter((task) => task.status === "TODO"),
      IN_PROGRESS: tasks.filter((task) => task.status === "IN_PROGRESS"),
      DONE: tasks.filter((task) => task.status === "DONE"),
    }),
    [tasks]
  );

  const handleCreateTask = async (input: CreateTaskInput) => {
    await createTask(input);
    toast.success("Task created");
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await deleteTask(taskId);
      toast.success("Task deleted");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete task");
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    const task = event.active.data.current?.task as Task | undefined;
    setActiveTask(task ?? null);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveTask(null);

    const active = event.active;
    const over = event.over;

    if (!over) {
      return;
    }

    const draggedTask = active.data.current?.task as Task | undefined;
    if (!draggedTask) {
      return;
    }

    let targetStatus: TaskStatus | null = null;

    const overId = String(over.id);
    if (["TODO", "IN_PROGRESS", "DONE"].includes(overId)) {
      targetStatus = overId as TaskStatus;
    } else {
      const targetTask = tasks.find((task) => task.id === overId);
      targetStatus = targetTask?.status ?? null;
    }

    if (!targetStatus || targetStatus === draggedTask.status) {
      return;
    }

    try {
      await updateTaskStatus(draggedTask.id, targetStatus);
      toast.success("Task moved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to move task");
    }
  };

  return (
    <div className="h-screen overflow-hidden bg-background">
      <div className="fixed inset-0 -z-10 opacity-70">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_10%_20%,rgba(37,99,235,0.12),transparent_34%),radial-gradient(circle_at_90%_0%,rgba(14,165,233,0.1),transparent_30%),radial-gradient(circle_at_40%_100%,rgba(34,197,94,0.08),transparent_42%)]" />
      </div>

      <Header />

      <main className="mx-auto flex h-[calc(100vh-10rem)] max-w-7xl flex-col overflow-hidden px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <section className="mb-4 shrink-0 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Your Board</h2>
            <p className="text-sm text-muted-foreground">
              Create tasks and drag them across columns to keep work moving.
            </p>
          </div>
          <CreateTaskDialog onCreateTask={handleCreateTask} />
        </section>

        {error && (
          <div className="mb-4 shrink-0 flex flex-col items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive sm:flex-row sm:items-center sm:justify-between">
            <span>{error}</span>
            <Button variant="outline" size="sm" onClick={() => void refetch()}>
              <RefreshCw className="h-4 w-4" />
              Retry
            </Button>
          </div>
        )}

        {isLoading ? (
          <div className="h-full min-h-0 overflow-x-auto pb-1">
            <div className="grid h-full min-w-[920px] grid-cols-3 gap-4">
              {COLUMNS.map((column) => (
                <div
                  key={column.status}
                  className="flex h-full min-h-0 flex-col rounded-xl border border-border/70 bg-card/80 p-3 shadow-sm"
                >
                  <Skeleton className="mb-4 h-5 w-28" />
                  <div className="space-y-3 overflow-hidden">
                    <Skeleton className="h-24 w-full" />
                    <Skeleton className="h-24 w-full" />
                    <Skeleton className="h-24 w-full" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="h-full min-h-0 overflow-hidden">
            <DndContext
              sensors={sensors}
              collisionDetection={closestCorners}
              onDragStart={handleDragStart}
              onDragEnd={(event) => {
                void handleDragEnd(event);
              }}
              onDragCancel={() => setActiveTask(null)}
            >
              {tasks.length === 0 && (
                <div className="mb-4 shrink-0 flex flex-col items-center justify-center rounded-xl border border-dashed border-border/70 bg-card/80 p-6 text-center shadow-sm">
                  <PlusCircle className="mb-3 h-10 w-10 text-muted-foreground" />
                  <h3 className="text-lg font-medium">No tasks yet</h3>
                  <p className="mt-1 max-w-md text-sm text-muted-foreground">
                    Create your first task and drag it between Todo, In Progress,
                    and Done.
                  </p>
                  <div className="mt-5">
                    <CreateTaskDialog onCreateTask={handleCreateTask} />
                  </div>
                </div>
              )}

              <div className="h-full min-h-0 overflow-x-auto pb-1">
                <div className="grid h-full min-w-[920px] grid-cols-3 gap-4">
                  {COLUMNS.map((column) => (
                    <TaskColumn
                      key={column.status}
                      status={column.status}
                      title={column.title}
                      accentClassName={column.accentClassName}
                      tasks={tasksByStatus[column.status]}
                      onDeleteTask={(taskId) => {
                        void handleDeleteTask(taskId);
                      }}
                    />
                  ))}
                </div>
              </div>

              <DragOverlay>
                {activeTask ? <TaskCard task={activeTask} isOverlay /> : null}
              </DragOverlay>
            </DndContext>
          </div>
        )}
      </main>
    </div>
  );
}
