import { useEffect, useMemo, useState } from "react";
import type { Board as BoardType, ColumnId, Label, Priority, Task } from "../../models/kanban";
import { Column } from "./Column";
import { TaskFormModal } from "./TaskFormModal";
import { makeId } from "../../utils/id";
import { ConfirmModal } from "../common/ConfirmModal";
import { LabelFormModal } from "./LabelFormModal";
import { ManageLabelsModal } from "./ManageLabelsModal";
import { ColumnFormModal } from "./ColumnFormModal";
import { DeleteColumnModal } from "./DeleteColumnModal";
import { RenameColumnModal } from "./RenameColumnModal";


type Props = { board: BoardType };

const STORAGE_KEY = "kanban_board_v1";

type SortMode = "manual" | "updated-desc" | "created-desc" | "priority-desc";

const priorityWeight: Record<Priority, number> = {
  Low: 1,
  Medium: 2,
  High: 3,
  Critical: 4,
};

function safeParseBoard(raw: string | null): BoardType | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as BoardType;
  } catch {
    return null;
  }
}

export function Board({ board }: Props) {
  const [state, setState] = useState<BoardType>(() => safeParseBoard(localStorage.getItem(STORAGE_KEY)) ?? board);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  // Modals
  const [createOpen, setCreateOpen] = useState(false);
  const [editTaskId, setEditTaskId] = useState<string | null>(null);
  const [deleteTaskId, setDeleteTaskId] = useState<string | null>(null);

  const [labelModalOpen, setLabelModalOpen] = useState(false);
  const [manageLabelsOpen, setManageLabelsOpen] = useState(false);
  const [deleteLabelId, setDeleteLabelId] = useState<string | null>(null);

  const [addColumnOpen, setAddColumnOpen] = useState(false);
  const [deleteColumnId, setDeleteColumnId] = useState<string | null>(null);

  const editTask = editTaskId ? state.tasks[editTaskId] : undefined;
  const deleteTask = deleteTaskId ? state.tasks[deleteTaskId] : undefined;

  const columnToDelete = deleteColumnId
    ? state.columns.find((c) => c.id === deleteColumnId) ?? null
    : null;

  // Search / Filter / Sort UI state
  const [query, setQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<Priority | "All">("All");
  const [labelFilterIds, setLabelFilterIds] = useState<string[]>([]);
  const [sortMode, setSortMode] = useState<SortMode>("manual");
  const [renameColumnId, setRenameColumnId] = useState<string | null>(null);
  const columnToRename =
    renameColumnId ? state.columns.find((c) => c.id === renameColumnId) ?? null : null;

  const labelsById = useMemo(() => {
    const map: Record<string, Label> = {};
    for (const l of state.labels) map[l.id] = l;
    return map;
  }, [state.labels]);

  const toggleLabelFilter = (id: string) => {
    setLabelFilterIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  // ---------- TASK MOVE / REORDER ----------
  const moveTaskToIndex = (taskId: string, from: ColumnId, to: ColumnId, toIndex: number) => {
    setState((prev) => {
      const fromCol = prev.columns.find((c) => c.id === from);
      const toCol = prev.columns.find((c) => c.id === to);
      if (!fromCol || !toCol) return prev;

      const nextFromIds = fromCol.taskIds.filter((id) => id !== taskId);
      const baseToIds = (from === to ? nextFromIds : toCol.taskIds).filter((id) => id !== taskId);

      const idx = Math.max(0, Math.min(toIndex, baseToIds.length));
      const nextToIds = [...baseToIds.slice(0, idx), taskId, ...baseToIds.slice(idx)];

      const isSameColumn = from === to;
      const now = new Date().toISOString();

      return {
        ...prev,
        tasks: {
          ...prev.tasks,
          [taskId]: {
            ...prev.tasks[taskId],
            status: to,
            ...(isSameColumn ? {} : { updatedAt: now }), // ✅ don't update timestamp on reorder
          },
        },
        columns: prev.columns.map((c) => {
          if (from === to) {
            if (c.id === to) return { ...c, taskIds: nextToIds };
            return c;
          }
          if (c.id === from) return { ...c, taskIds: nextFromIds };
          if (c.id === to) return { ...c, taskIds: nextToIds };
          return c;
        }),
      };
    });
  };

  const moveTask = (taskId: string, from: ColumnId, direction: "left" | "right") => {
    const colIndex = state.columns.findIndex((c) => c.id === from);
    if (colIndex < 0) return;

    const nextIndex = direction === "left" ? colIndex - 1 : colIndex + 1;
    if (nextIndex < 0 || nextIndex >= state.columns.length) return;

    const to = state.columns[nextIndex].id;
    moveTaskToIndex(taskId, from, to, 0);
  };

  // ---------- TASK CRUD ----------
  const handleCreate = (draft: { title: string; description: string; priority: Priority; labelIds: string[] }) => {
    const id = makeId("task");
    const status: ColumnId = state.columns[0]?.id ?? "todo";
    const now = new Date().toISOString();

    const newTask: Task = {
      id,
      title: draft.title,
      description: draft.description || undefined,
      priority: draft.priority,
      status,
      labelIds: draft.labelIds,
      createdAt: now,
      updatedAt: now,
    };

    setState((prev) => ({
      ...prev,
      tasks: { ...prev.tasks, [id]: newTask },
      columns: prev.columns.map((c, i) => (i === 0 ? { ...c, taskIds: [id, ...c.taskIds] } : c)),
    }));

    setCreateOpen(false);
  };

  const handleEdit = (draft: { title: string; description: string; priority: Priority; labelIds: string[] }) => {
    if (!editTaskId) return;
    const now = new Date().toISOString();

    setState((prev) => ({
      ...prev,
      tasks: {
        ...prev.tasks,
        [editTaskId]: {
          ...prev.tasks[editTaskId],
          title: draft.title,
          description: draft.description || undefined,
          priority: draft.priority,
          labelIds: draft.labelIds,
          updatedAt: now,
        },
      },
    }));

    setEditTaskId(null);
  };

  const reallyDeleteTask = (taskId: string) => {
    setState((prev) => {
      const nextTasks = { ...prev.tasks };
      delete nextTasks[taskId];

      return {
        ...prev,
        tasks: nextTasks,
        columns: prev.columns.map((c) => ({ ...c, taskIds: c.taskIds.filter((id) => id !== taskId) })),
      };
    });
  };

  // ---------- LABELS ----------
  const createLabel = (data: { name: string; color: string }) => {
    const id = makeId("label");
    setState((prev) => ({
      ...prev,
      labels: [{ id, name: data.name, color: data.color }, ...prev.labels],
    }));
  };

  const reallyDeleteLabel = (labelId: string) => {
    setState((prev) => ({
      ...prev,
      labels: prev.labels.filter((l) => l.id !== labelId),
      tasks: Object.fromEntries(
        Object.entries(prev.tasks).map(([id, t]) => [
          id,
          { ...t, labelIds: t.labelIds.filter((x) => x !== labelId) },
        ]),
      ),
    }));
  };

  // ---------- COLUMNS: ADD / DELETE ----------
  // ✅ keep max 3 columns to match the assignment idea (delete one then add one to replace)
  const addColumn = (title: string) => {
    setState((prev) => {
      const id = makeId("col");
      return {
        ...prev,
        columns: [...prev.columns, { id, title, taskIds: [] }],
      };
    });
  };

  // Delete column and move its tasks to another column
  const deleteColumn = (colId: string, moveToId: string) => {
    setState((prev) => {
      if (prev.columns.length <= 1) return prev;

      const col = prev.columns.find((c) => c.id === colId);
      if (!col) return prev;

      const tasksToMove = col.taskIds;

      return {
        ...prev,
        columns: prev.columns
          .filter((c) => c.id !== colId)
          .map((c) => {
            if (c.id !== moveToId) return c;
            return { ...c, taskIds: [...tasksToMove, ...c.taskIds] };
          }),
        tasks: Object.fromEntries(
          Object.entries(prev.tasks).map(([id, t]) => {
            if (!tasksToMove.includes(id)) return [id, t];
            // moving tasks to new column = status change, so updatedAt can change
            return [id, { ...t, status: moveToId, updatedAt: new Date().toISOString() }];
          }),
        ),
      };
    });
  };

  // ---------- FILTERED / SORTED VIEW ----------
  const filteredTasksForColumn = (colId: ColumnId, taskIds: string[]) => {
    const q = query.trim().toLowerCase();

    let list = taskIds
      .map((id) => state.tasks[id])
      .filter(Boolean)
      .filter((t) => t.status === colId);

    if (q.length > 0) {
      list = list.filter((t) => {
        const hay = `${t.title} ${t.description ?? ""}`.toLowerCase();
        return hay.includes(q);
      });
    }

    if (priorityFilter !== "All") {
      list = list.filter((t) => t.priority === priorityFilter);
    }

    if (labelFilterIds.length > 0) {
      list = list.filter((t) => t.labelIds.some((lid) => labelFilterIds.includes(lid)));
    }

    if (sortMode === "manual") return list;

    if (sortMode === "updated-desc") {
      return [...list].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    }
    if (sortMode === "created-desc") {
      return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    return [...list].sort((a, b) => priorityWeight[b.priority] - priorityWeight[a.priority]);
  };

  const columnsWithTasks = useMemo(() => {
    return state.columns.map((col) => ({
      col,
      tasks: filteredTasksForColumn(col.id, col.taskIds),
    }));
  }, [state, query, priorityFilter, labelFilterIds, sortMode]);

  const renameColumn = (colId: string, newTitle: string) => {
    setState((prev) => ({
      ...prev,
      columns: prev.columns.map((c) => (c.id === colId ? { ...c, title: newTitle } : c)),
    }));
  };


  return (
    <div>
      <div className="boardTop">
        <h2 className="boardTitle">{state.title}</h2>

        <div className="toolbarGroup">
          <button className="btnSecondary" type="button" onClick={() => setLabelModalOpen(true)}>
            + New Label
          </button>

          <button className="btnSecondary" type="button" onClick={() => setManageLabelsOpen(true)}>
            Manage Labels
          </button>

          <button className="btnSecondary" type="button" onClick={() => setAddColumnOpen(true)}>
            + New Column
          </button>


          <button className="button" type="button" onClick={() => setCreateOpen(true)}>
            + New Task
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="toolbar">
        <div className="toolbarGroup">
          <input
            className="inputSmall"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title or description..."
          />

          <select
            className="selectSmall"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as Priority | "All")}
          >
            <option value="All">All priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>

          <select className="selectSmall" value={sortMode} onChange={(e) => setSortMode(e.target.value as SortMode)}>
            <option value="manual">Sort: Manual (drag order)</option>
            <option value="updated-desc">Sort: Recently updated</option>
            <option value="created-desc">Sort: Recently created</option>
            <option value="priority-desc">Sort: Highest priority</option>
          </select>

          <button
            className="btnSecondary"
            type="button"
            onClick={() => {
              setQuery("");
              setPriorityFilter("All");
              setLabelFilterIds([]);
              setSortMode("manual");
            }}
          >
            Clear
          </button>
        </div>

        <div className="chips">
          {state.labels.map((l) => {
            const active = labelFilterIds.includes(l.id);
            return (
              <span
                key={l.id}
                className={`chip ${active ? "chipActive" : ""}`}
                onClick={() => toggleLabelFilter(l.id)}
                title="Filter by label"
              >
                <span className="label" style={{ background: l.color, marginRight: 6 }}>
                  {l.name}
                </span>
                {active ? "On" : "Off"}
              </span>
            );
          })}
        </div>
      </div>

      <div className="columns">
        {columnsWithTasks.map(({ col, tasks }, index) => (
          <Column
            key={col.id}
            column={col}
            columnIndex={index}
            totalColumns={state.columns.length}
            tasks={tasks}
            labelsById={labelsById}
            onMoveTask={moveTask}
            onMoveTaskToIndex={moveTaskToIndex}
            onEditTask={(id) => setEditTaskId(id)}
            onDeleteTask={(id) => setDeleteTaskId(id)}
            canDeleteColumn={state.columns.length > 1}
            onRequestDeleteColumn={() => setDeleteColumnId(col.id)}
            onRequestRenameColumn={() => setRenameColumnId(col.id)}
          />
        ))}
      </div>


      {/* Task create/edit */}
      <TaskFormModal
        open={createOpen}
        mode="create"
        availableLabels={state.labels}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreate}
      />

      <TaskFormModal
        open={editTaskId !== null}
        mode="edit"
        initialTask={editTask}
        availableLabels={state.labels}
        onClose={() => setEditTaskId(null)}
        onSubmit={handleEdit}
      />

      {/* Delete task */}
      <ConfirmModal
        open={deleteTaskId !== null}
        title="Delete Task"
        message={
          deleteTask
            ? `Are you sure you want to delete "${deleteTask.title}"? This cannot be undone.`
            : "Are you sure you want to delete this task? This cannot be undone."
        }
        confirmText="Delete"
        cancelText="Cancel"
        onClose={() => setDeleteTaskId(null)}
        onConfirm={() => {
          if (deleteTaskId) reallyDeleteTask(deleteTaskId);
        }}
      />

      {/* Label create */}
      <LabelFormModal open={labelModalOpen} onClose={() => setLabelModalOpen(false)} onCreate={createLabel} />

      {/* Manage labels */}
      <ManageLabelsModal
        open={manageLabelsOpen}
        labels={state.labels}
        onClose={() => setManageLabelsOpen(false)}
        onDelete={(id) => setDeleteLabelId(id)}
      />

      <ConfirmModal
        open={deleteLabelId !== null}
        title="Delete Label"
        message="Delete this label? It will be removed from all tasks."
        confirmText="Delete"
        cancelText="Cancel"
        onClose={() => setDeleteLabelId(null)}
        onConfirm={() => {
          if (deleteLabelId) reallyDeleteLabel(deleteLabelId);
        }}
      />

      {/* Add column */}
      <ColumnFormModal
        open={addColumnOpen}
        title="New Column"
        onClose={() => setAddColumnOpen(false)}
        onSubmit={addColumn}
      />

      {/* Delete column */}
      <DeleteColumnModal
        open={deleteColumnId !== null}
        columnToDelete={columnToDelete}
        columns={state.columns}
        onClose={() => setDeleteColumnId(null)}
        onConfirm={(moveToId) => {
          if (!deleteColumnId) return;
          deleteColumn(deleteColumnId, moveToId);
          setDeleteColumnId(null);
        }}
      />

      <RenameColumnModal
        open={renameColumnId !== null}
        column={columnToRename}
        onClose={() => setRenameColumnId(null)}
        onConfirm={(newTitle) => {
            if (!renameColumnId) return;
            renameColumn(renameColumnId, newTitle);
            setRenameColumnId(null);
        }}
      />

    </div>
  );
}
