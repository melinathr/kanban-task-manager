import { useState } from "react";
import type { Column as ColumnType, ColumnId, Label, Task } from "../../models/kanban";
import { TaskCard } from "./TaskCard";

type Props = {
  column: ColumnType;
  columnIndex: number;
  totalColumns: number;

  tasks: Task[];
  labelsById: Record<string, Label>;

  onMoveTask: (taskId: string, from: ColumnId, direction: "left" | "right") => void;
  onMoveTaskToIndex: (taskId: string, from: ColumnId, to: ColumnId, toIndex: number) => void;

  onEditTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;

  canDeleteColumn: boolean;
  onRequestDeleteColumn: () => void;
  onRequestRenameColumn: () => void;
};

export function Column({
  column,
  columnIndex,
  totalColumns,
  tasks,
  labelsById,
  onMoveTask,
  onMoveTaskToIndex,
  onEditTask,
  onDeleteTask,
  canDeleteColumn,
  onRequestDeleteColumn,
  onRequestRenameColumn,
}: Props) {
  const [isOverColumn, setIsOverColumn] = useState(false);
  const [activeSlot, setActiveSlot] = useState<number | null>(null);

  const clearDnD = () => {
    setIsOverColumn(false);
    setActiveSlot(null);
  };

  const handleDrop = (e: React.DragEvent, toIndex: number) => {
    e.preventDefault();
    e.stopPropagation();

    const taskId = e.dataTransfer.getData("text/taskId");
    const from = e.dataTransfer.getData("text/from") as ColumnId;

    clearDnD();
    if (!taskId || !from) return;

    onMoveTaskToIndex(taskId, from, column.id, toIndex);
  };

  const canMoveLeft = columnIndex > 0;
  const canMoveRight = columnIndex < totalColumns - 1;

  return (
    <section
      className={`column ${isOverColumn ? "isOver" : ""}`}
      onDragOver={(e) => {
        e.preventDefault();
        setIsOverColumn(true);
      }}
      onDragLeave={clearDnD}
      onDrop={(e) => {
        const index = activeSlot ?? tasks.length; // drop on empty area -> bottom
        handleDrop(e, index);
      }}
    >
      <div className="columnHeader" style={{ display: "flex", gap: 8, alignItems: "center"}}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <h2 className="columnTitle" style={{ margin: 0 }}>
            {column.title}
          </h2>
          <span className="count">{tasks.length}</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button
            type="button"
            className="iconBtn"
            onClick={onRequestRenameColumn}
            title="Rename column"
          >
            ✎
          </button>

          <button
            type="button"
            className="iconBtn"
            onClick={onRequestDeleteColumn}
            disabled={!canDeleteColumn}
            title={canDeleteColumn ? "Delete column" : "You must keep at least one column"}
          >
            🗑
          </button>
        </div>
      </div>

      <div className="cardList">
        {tasks.map((task, index) => {
          const resolvedLabels = task.labelIds.map((id) => labelsById[id]).filter(Boolean);

          return (
            <div key={task.id}>
              {/* drop slot BEFORE card */}
              <div
                className={`dropSlot ${activeSlot === index ? "active" : ""}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setActiveSlot(index);
                }}
                onDrop={(e) => handleDrop(e, index)}
              />

              <TaskCard
                task={task}
                columnTitle={column.title}   // ✅ NEW
                labels={resolvedLabels}
                canMoveLeft={canMoveLeft}
                canMoveRight={canMoveRight}
                onMoveLeft={() => onMoveTask(task.id, column.id, "left")}
                onMoveRight={() => onMoveTask(task.id, column.id, "right")}
                onEdit={() => onEditTask(task.id)}
                onDelete={() => onDeleteTask(task.id)}
              />
            </div>
          );
        })}

        {/* drop slot END */}
        <div
          className={`dropSlot ${activeSlot === tasks.length ? "active" : ""}`}
          onDragOver={(e) => {
            e.preventDefault();
            setActiveSlot(tasks.length);
          }}
          onDrop={(e) => handleDrop(e, tasks.length)}
        />
      </div>
    </section>
  );
}
