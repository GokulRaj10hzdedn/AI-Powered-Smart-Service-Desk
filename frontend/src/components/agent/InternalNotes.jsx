import { useState } from "react";
import { addInternalNote } from "../../api/ticketApi";

const InternalNotes = ({ ticket, onRefresh }) => {
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const internalNotes =
    ticket.messages?.filter((message) => message.is_internal_note) || [];

  const handleAddNote = async (event) => {
    event.preventDefault();

    if (!note.trim()) {
      return;
    }

    try {
      setSaving(true);
      setError("");

      await addInternalNote(ticket.id, note);
      setNote("");
      onRefresh();
    } catch (err) {
      setError(err?.response?.data?.detail || "Unable to add internal note");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-xl border border-outline-variant/30 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <span className="material-symbols-outlined text-primary">lock</span>
        <h2 className="text-lg font-bold text-on-surface">Internal Notes</h2>
      </div>

      <div className="mb-4 max-h-[220px] space-y-3 overflow-y-auto custom-scrollbar">
        {internalNotes.length === 0 ? (
          <div className="rounded-lg bg-surface-container-low p-3 text-sm text-on-surface-variant">
            No internal notes yet.
          </div>
        ) : (
          internalNotes.map((item) => (
            <div
              key={item.id}
              className="rounded-lg border border-yellow-200 bg-yellow-50 p-3 text-sm text-yellow-800"
            >
              {item.message}
            </div>
          ))
        )}
      </div>

      {error && (
        <div className="mb-3 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleAddNote} className="space-y-3">
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          rows={4}
          className="w-full resize-none rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          placeholder="Add private note visible only to agents/admin..."
        />

        <button
          disabled={saving}
          type="submit"
          className="w-full rounded-xl bg-surface-container-high px-4 py-3 text-sm font-bold text-primary hover:bg-primary hover:text-white disabled:opacity-60"
        >
          {saving ? "Saving..." : "Add Internal Note"}
        </button>
      </form>
    </div>
  );
};

export default InternalNotes;