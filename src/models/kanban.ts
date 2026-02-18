export type Priority = "Low" | "Medium" | "High" | "Critical";

export type Label = {
  id: string;
  name: string;
  color: string; // hex
};

// ✅ Dynamic column id
export type ColumnId = string;
export type TaskStatus = ColumnId;

export type Task = {
  id: string;
  title: string;
  description?: string;
  priority: Priority;

  status: TaskStatus;

  labelIds: string[];
  createdAt: string; // ISO
  updatedAt: string; // ISO
};

export type Column = {
  id: ColumnId;
  title: string;
  taskIds: string[];
};

export type Board = {
  id: string;
  title: string;
  columns: Column[];
  tasks: Record<string, Task>;
  labels: Label[];
};
