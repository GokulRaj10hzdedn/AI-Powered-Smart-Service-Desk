import { useState } from "react";
import { escalateTicket } from "../../api/ticketApi";

const EscalationPanel = ({ ticket, onRefresh }) => {
  const [formData, setFormData] = useState({
    escalation_level: "L2",
    reason: "",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    setFormData((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  const handleEscalate = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      await escalateTicket(ticket.id, formData);
      setFormData({
        escalation_level: "L2",
        reason: "",
      });
      onRefresh();
    } catch (err) {
      setError(err?.response?.data?.detail || "Unable to escalate ticket");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-xl border border-red-100 bg-red-50 p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2 text-red-700">
        <span className="material-symbols-outlined">priority_high</span>
        <h2 className="text-lg font-bold">Escalation</h2>
      </div>

      {ticket.escalation_reason && (
        <div className="mb-4 rounded-lg bg-white p-3 text-sm text-red-700">
          <p className="font-bold">Current escalation:</p>
          <p>Level: {ticket.escalation_level}</p>
          <p>Reason: {ticket.escalation_reason}</p>
        </div>
      )}

      {error && (
        <div className="mb-3 rounded-lg bg-white p-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleEscalate} className="space-y-3">
        <select
          name="escalation_level"
          value={formData.escalation_level}
          onChange={handleChange}
          className="w-full rounded-xl border border-red-200 bg-white px-4 py-3 text-sm outline-none focus:border-red-400"
        >
          <option value="L2">Escalate to L2</option>
          <option value="Admin">Escalate to Admin</option>
        </select>

        <textarea
          name="reason"
          value={formData.reason}
          onChange={handleChange}
          rows={3}
          className="w-full resize-none rounded-xl border border-red-200 bg-white px-4 py-3 text-sm outline-none focus:border-red-400"
          placeholder="Reason for escalation..."
          required
        />

        <button
          disabled={saving || ticket.status === "Closed"}
          type="submit"
          className="w-full rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white hover:opacity-90 disabled:opacity-60"
        >
          {saving ? "Escalating..." : "Escalate Ticket"}
        </button>
      </form>
    </div>
  );
};

export default EscalationPanel;