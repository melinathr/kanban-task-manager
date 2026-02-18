import { useEffect, useState } from "react";
import { Modal } from "../common/Modal";

type Props = {
  open: boolean;
  onClose: () => void;
  onCreate: (label: { name: string; color: string }) => void;
};

export function LabelFormModal({ open, onClose, onCreate }: Props) {
  const [name, setName] = useState("");
  const [color, setColor] = useState("#2563EB");
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName("");
    setColor("#2563EB");
    setTouched(false);
  }, [open]);

  const error = touched && name.trim().length === 0;

  return (
    <Modal open={open} title="New Label" onClose={onClose}>
      <div className="field">
        <div className="labelText">Name (required)</div>
        <input
          className="input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => setTouched(true)}
          placeholder="e.g. Backend"
        />
        {error ? <div className="labelText">Name is required.</div> : null}
      </div>

      <div className="field">
        <div className="labelText">Color</div>
        <input
          className="input"
          type="color"
          value={color}
          onChange={(e) => setColor(e.target.value)}
          style={{ height: 44, padding: 6 }}
        />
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
            onCreate({ name: name.trim(), color });
            onClose();
          }}
        >
          Create
        </button>
      </div>
    </Modal>
  );
}
