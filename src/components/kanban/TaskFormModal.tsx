import { useEffect, useMemo, useState } from "react";
import type { Label, Priority, Task } from "../../models/kanban";
import { Modal } from "../common/Modal";

type Draft = {
  title: string;
  description: string;
  priority: Priority;
  labelIds: string[];
};

type Props = {
  open: boolean;
  mode: "create" | "edit";
  initialTask?: Task;
  availableLabels: Label[];
  onClose: () => void;
  onSubmit: (draft: Draft) => void;
};

const priorities: Priority[] = ["Low", "Medium", "High", "Critical"];

export function TaskFormModal({
  open,
  mode,
  initialTask,
  availableLabels,
  onClose,
  onSubmit,
}: Props) {
  const initial: Draft = useMemo(() => {
    return {
      title: initialTask?.title ?? "",
      description: initialTask?.description ?? "",
      priority: initialTask?.priority ?? "Medium",
      labelIds: initialTask?.labelIds ?? [],
    };
  }, [initialTask]);

  const [draft, setDraft] = useState<Draft>(initial);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    setDraft(initial);
    setTouched(false);
  }, [initial, open]);

  const titleError = touched && draft.title.trim().length === 0;

  const toggleLabel = (id: string) => {
    setDraft((d) => ({
      ...d,
      labelIds: d.labelIds.includes(id)
        ? d.labelIds.filter((x) => x !== id)
        : [...d.labelIds, id],
    }));
  };

  const handleSave = () => {
    setTouched(true);
    if (draft.title.trim().length === 0) return;
    onSubmit({
      ...draft,
      title: draft.title.trim(),
      description: draft.description.trim(),
    });
  };

  return (
    <Modal open={open} title={mode === "create" ? "New Task" : "Edit Task"} onClose={onClose}>
      <div className="field">
        <div className="labelText">Title (required)</div>
        <input
          className="input"
          value={draft.title}
          onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
          onBlur={() => setTouched(true)}
          placeholder="e.g. Implement filters"
        />
        {titleError ? <div className="labelText">Title is required.</div> : null}
      </div>

      <div className="field">
        <div className="labelText">Description (optional)</div>
        <textarea
          className="textarea"
          value={draft.description}
          onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
          placeholder="Add more details..."
        />
      </div>

      <div className="field">
        <div className="labelText">Priority</div>
        <select
          className="select"
          value={draft.priority}
          onChange={(e) => setDraft((d) => ({ ...d, priority: e.target.value as Priority }))}
        >
          {priorities.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
      </div>

      <div className="field">
        <div className="labelText">Labels</div>
        <div className="chips">
          {availableLabels.length === 0 ? (
            <div className="miniMuted">No labels yet. Create one from the board toolbar.</div>
          ) : (
            availableLabels.map((l) => {
              const active = draft.labelIds.includes(l.id);
              return (
                <span
                  key={l.id}
                  className={`chip ${active ? "chipActive" : ""}`}
                  onClick={() => toggleLabel(l.id)}
                  title="Toggle label"
                >
                  <span className="label" style={{ background: l.color, marginRight: 6 }}>
                    {l.name}
                  </span>
                  {active ? "Selected" : "Select"}
                </span>
              );
            })
          )}
        </div>
      </div>

      <div className="row">
        <button type="button" className="btnSecondary" onClick={onClose}>Cancel</button>
        <button type="button" className="button" onClick={handleSave}>
          {mode === "create" ? "Create" : "Save"}
        </button>
      </div>
    </Modal>
  );
}
