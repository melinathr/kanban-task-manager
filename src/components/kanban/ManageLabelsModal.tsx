import type { Label } from "../../models/kanban";
import { Modal } from "../common/Modal";

type Props = {
  open: boolean;
  labels: Label[];
  onClose: () => void;
  onDelete: (labelId: string) => void;
};

export function ManageLabelsModal({ open, labels, onClose, onDelete }: Props) {
  return (
    <Modal open={open} title="Manage Labels" onClose={onClose}>
      {labels.length === 0 ? (
        <p style={{ margin: 0, color: "var(--muted)" }}>No labels yet.</p>
      ) : (
        <div style={{ display: "grid", gap: 10 }}>
          {labels.map((l) => (
            <div
              key={l.id}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
                border: "1px solid var(--border)",
                borderRadius: 14,
                padding: 10,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span className="label" style={{ background: l.color }}>
                  {l.name}
                </span>
                <span className="miniMuted">{l.id}</span>
              </div>

              <button className="btnDanger" type="button" onClick={() => onDelete(l.id)}>
                Delete
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="row">
        <button className="btnSecondary" type="button" onClick={onClose}>
          Close
        </button>
      </div>
    </Modal>
  );
}
