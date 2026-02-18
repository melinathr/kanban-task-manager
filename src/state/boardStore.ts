import type { Board } from "../models/kanban";

const now = () => new Date().toISOString();

export const initialBoard: Board = {
  id: "board-1",
  title: "Kanban Board",
  columns: [
    { id: "todo", title: "To Do", taskIds: ["t1", "t2"] },
    { id: "in-progress", title: "In Progress", taskIds: ["t3"] },
    { id: "done", title: "Done", taskIds: ["t4"] },
  ],
  labels: [
    { id: "l-setup", name: "Setup", color: "#2563EB" },
    { id: "l-ui", name: "UI", color: "#16A34A" },
    { id: "l-ts", name: "TypeScript", color: "#F59E0B" },
  ],
  tasks: {
    t1: {
      id: "t1",
      title: "Set up project",
      description: "Vite + React + TypeScript scaffolding.",
      priority: "High",
      status: "todo",
      labelIds: ["l-setup"],
      createdAt: now(),
      updatedAt: now(),
    },
    t2: {
      id: "t2",
      title: "Design layout",
      description: "Create responsive board UI.",
      priority: "Medium",
      status: "todo",
      labelIds: ["l-ui"],
      createdAt: now(),
      updatedAt: now(),
    },
    t3: {
      id: "t3",
      title: "Define task model",
      description: "Types for tasks, labels, and priorities.",
      priority: "Low",
      status: "in-progress",
      labelIds: ["l-ts"],
      createdAt: now(),
      updatedAt: now(),
    },
    t4: {
      id: "t4",
      title: "Project running",
      description: "Dev server is up and working.",
      priority: "Low",
      status: "done",
      labelIds: [],
      createdAt: now(),
      updatedAt: now(),
    },
  },
};
