import { useState } from "react";
import { updateTicketStatus } from "../../api/ticketApi";
import { SLA_STATUS_COLORS, TICKET_STATUS_COLORS } from "../../utils/constants";

const TicketStatusPanel = ({ ticket, onRefresh }) => {
  const [status, setStatus] = useState(ticket.status);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const statuses = [
    "Open",
    "Assigned",
    "In Progress",
    "Waiting for User",
    "Escalated",
    "Resolved",
    "Closed",
  ];

  const handleUpdate = async () => {
    try {
      setSaving(true);
      setError("");

      await updateTicketStatus(ticket.id, status);
      onRefresh();
    } catch (err) {
      setError(err?.response?.data?.detail || "Unable to update status");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-xl border border-outline-variant/30 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <span className="material-symbols-outlined text-primary">
          task_alt
        </span>
        <h2 className="text-lg font-bold text-on-surface">Ticket Status</h2>
      </div>

      <div className="mb-4 space-y-3">
        <div>
          <p className="mb-1 text-xs font-bold uppercase text-on-surface-variant">
            Current Status
          </p>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              TICKET_STATUS_COLORS[ticket.status] ||
              "bg-surface-container-high text-on-surface"
            }`}
          >
            {ticket.status}
          </span>
        </div>

        <div>
          <p className="mb-1 text-xs font-bold uppercase text-on-surface-variant">
            SLA
          </p>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              SLA_STATUS_COLORS[ticket.sla_status] ||
              "bg-surface-container-high text-on-surface"
            }`}
          >
            {ticket.sla_status || "N/A"}
          </span>
        </div>
      </div>

      <select
        value={status}
        onChange={(event) => setStatus(event.target.value)}
        className="mb-3 w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none focus:border-primary"
      >
        {statuses.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      {error && (
        <div className="mb-3 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      <button
        onClick={handleUpdate}
        disabled={saving || status === ticket.status}
        className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-bold text-white hover:opacity-90 disabled:opacity-60"
      >
        {saving ? "Updating..." : "Update Status"}
      </button>
    </div>
  );
};

export default TicketStatusPanel;