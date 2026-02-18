import { useEffect, useState } from "react";
import { Modal } from "../common/Modal";

type Props = {
  open: boolean;
  title: string;
  onClose: () => void;
  onSubmit: (name: string) => void;
};

export function ColumnFormModal({ open, title, onClose, onSubmit }: Props) {
  const [name, setName] = useState("");
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName("");
    setTouched(false);
  }, [open]);

  const error = touched && name.trim().length === 0;

  return (
    <Modal open={open} title={title} onClose={onClose}>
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
            if (name.trim().length === 0) return;
            onSubmit(name.trim());
            onClose();
          }}
        >
          Save
        </button>
      </div>
    </Modal>
  );
}
