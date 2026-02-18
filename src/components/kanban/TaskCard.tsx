import type { Label, Task } from "../../models/kanban";

type Props = {
  task: Task;
  columnTitle: string;
  labels: Label[];

  onMoveLeft: () => void;
  onMoveRight: () => void;
  canMoveLeft: boolean;
  canMoveRight: boolean;

  onEdit: () => void;
  onDelete: () => void;
};

export function TaskCard({
  task,
  columnTitle,
  labels,
  onMoveLeft,
  onMoveRight,
  canMoveLeft,
  canMoveRight,
  onEdit,
  onDelete,
}: Props) {
  return (
    <div
      className="card"
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/taskId", task.id);
        e.dataTransfer.setData("text/from", task.status);
        e.dataTransfer.effectAllowed = "move";
        e.currentTarget.classList.add("dragging");
      }}
      onDragEnd={(e) => {
        e.currentTarget.classList.remove("dragging");
      }}
      title="Drag to move"
    >
      <div className="cardTop">
        <h3 className="cardTitle">{task.title}</h3>
        <span className="priority">{task.priority}</span>
      </div>

      <div className="metaRow">
        <span className="statusBadge">{columnTitle}</span>

        <div className="moveBtns">
          <button type="button" className="iconBtn" onClick={onEdit} title="Edit">
            ✎
          </button>
          <button type="button" className="iconBtn" onClick={onDelete} title="Delete">
            🗑
          </button>

          <button
            type="button"
            className="iconBtn"
            onClick={onMoveLeft}
            disabled={!canMoveLeft}
            title="Move left"
          >
            ←
          </button>
          <button
            type="button"
            className="iconBtn"
            onClick={onMoveRight}
            disabled={!canMoveRight}
            title="Move right"
          >
            →
          </button>
        </div>
      </div>

      {task.description ? <p className="desc">{task.description}</p> : null}

      <div className="labels">
        {labels.map((l) => (
          <span key={l.id} className="label" style={{ background: l.color }}>
            {l.name}
          </span>
        ))}
      </div>
    </div>
  );
}
