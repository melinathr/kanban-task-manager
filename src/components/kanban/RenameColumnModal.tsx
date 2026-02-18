import { useEffect, useState } from "react";
import type { Column } from "../../models/kanban";
import { Modal } from "../common/Modal";

type Props = {
  open: boolean;
  column: Column | null;
  onClose: () => void;
  onConfirm: (newTitle: string) => void;
};

export function RenameColumnModal({ open, column, onClose, onConfirm }: Props) {
  const [name, setName] = useState("");
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(column?.title ?? "");
    setTouched(false);
  }, [open, column?.id]); // ok

  if (!column) return null;

  const error = touched && name.trim().length === 0;

  return (
    <Modal open={open} title="Rename Column" onClose={onClose}>
      <div className="field">
        <div className="labelText">Column name (required)</div>
        <input
          className="input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => setTouched(true)}
          placeholder="e.g. Review"
        />
        {error ? <div className="labelText">Name is required.</div> : null}
      </div>

      <div className="row">
        <button className="btnSecondary" type="button" onClick={onClose}>
          Cancel
        </button>
        <button
          className="button"
          type="button"
          onClick={() => {
            setTouched(true);
            const v = name.trim();
            if (v.length === 0) return;
            onConfirm(v);
            onClose();
          }}
        >
          Save
        </button>
      </div>
    </Modal>
  );
}
