import { useState, useEffect, useCallback } from "react";
import { api } from "../lib/api";
import type { Task, TaskStatus } from "../types";
import type { CreateTaskInput } from "../lib/schemas";

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await api.get<Task[]>("/tasks");
      setTasks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch tasks");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const createTask = async (input: CreateTaskInput) => {
    const task = await api.post<Task>("/tasks", { ...input, status: "TODO" });
    setTasks((prev) => [task, ...prev]);
    return task;
  };

  const updateTaskStatus = async (taskId: string, status: TaskStatus) => {
    // Optimistic update for smooth drag-and-drop
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status } : t))
    );
    try {
      await api.patch<Task>(`/tasks/${taskId}`, { status });
    } catch {
      // Revert on failure
      await fetchTasks();
      throw new Error("Failed to update task");
    }
  };

  const deleteTask = async (taskId: string) => {
    // Optimistic delete
    const prev = tasks;
    setTasks((t) => t.filter((task) => task.id !== taskId));
    try {
      await api.delete(`/tasks/${taskId}`);
    } catch {
      setTasks(prev);
      throw new Error("Failed to delete task");
    }
  };

  return {
    tasks,
    isLoading,
    error,
    createTask,
    updateTaskStatus,
    deleteTask,
    refetch: fetchTasks,
  };
}
