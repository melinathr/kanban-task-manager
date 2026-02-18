import { useEffect, useState } from "react";
import type { Column } from "../../models/kanban";
import { Modal } from "../common/Modal";

type Props = {
  open: boolean;
  columnToDelete: Column | null;
  columns: Column[];
  onClose: () => void;
  onConfirm: (moveToColumnId: string) => void;
};

export function DeleteColumnModal({ open, columnToDelete, columns, onClose, onConfirm }: Props) {
  const targets = columns.filter((c) => c.id !== columnToDelete?.id);
  const [targetId, setTargetId] = useState("");

  useEffect(() => {
    if (!open) return;
    setTargetId(targets[0]?.id ?? "");
  }, [open, columnToDelete?.id]); // ok

  if (!columnToDelete) return null;

  return (
    <Modal open={open} title="Delete Column" onClose={onClose}>
      <p style={{ margin: 0, color: "var(--muted)", lineHeight: 1.5 }}>
        You are deleting <b>{columnToDelete.title}</b>. Where should its tasks go?
      </p>

      <div className="field">
        <div className="labelText">Move tasks to</div>
        <select className="select" value={targetId} onChange={(e) => setTargetId(e.target.value)}>
          {targets.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
      </div>

      <div className="row">
        <button className="btnSecondary" type="button" onClick={onClose}>
          Cancel
        </button>
        <button
          className="btnDanger"
          type="button"
          onClick={() => {
            if (!targetId) return;
            onConfirm(targetId);
            onClose();
          }}
        >
          Delete
        </button>
      </div>
    </Modal>
  );
}
