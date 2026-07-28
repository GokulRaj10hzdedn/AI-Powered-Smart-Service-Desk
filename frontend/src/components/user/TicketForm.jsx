import { useState } from "react";
import { checkDuplicateTicket, createTicket } from "../../api/ticketApi";
import DuplicateTicketAlert from "./DuplicateTicketAlert";

const TicketForm = ({ onTicketCreated }) => {
  const getInitialTicketDraft = () => {
  const savedDraft = localStorage.getItem("ticket_draft_from_rag");

  if (!savedDraft) {
    return {
      subject: "",
      description: "",
    };
  }

  try {
    return JSON.parse(savedDraft);
  } catch {
    return {
      subject: "",
      description: "",
    };
  }
};

const [formData, setFormData] = useState(getInitialTicketDraft());

  const [duplicateData, setDuplicateData] = useState(null);
  const [checkingDuplicate, setCheckingDuplicate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    setFormData((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  const resetForm = () => {
  setFormData({
    subject: "",
    description: "",
  });

  setDuplicateData(null);
  localStorage.removeItem("ticket_draft_from_rag");
};

  const createNewTicket = async () => {
    try {
      setCreating(true);
      setError("");

      const ticket = await createTicket(formData);
      resetForm();
      onTicketCreated(ticket);
    } catch (err) {
      setError(err?.response?.data?.detail || "Unable to create ticket");
    } finally {
      setCreating(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setCheckingDuplicate(true);
      setError("");
      setDuplicateData(null);

      const duplicateResult = await checkDuplicateTicket(formData);

      if (duplicateResult.is_duplicate_possible) {
        setDuplicateData(duplicateResult);
        return;
      }

      await createNewTicket();
    } catch (err) {
      setError(err?.response?.data?.detail || "Unable to check duplicate ticket");
    } finally {
      setCheckingDuplicate(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto p-6 custom-scrollbar">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6">
          <div className="mb-2 flex items-center gap-2 text-primary">
            <span className="material-symbols-outlined">add_circle</span>
            <span className="text-sm font-bold uppercase tracking-wide">
              New Support Request
            </span>
          </div>

          <h2 className="text-3xl font-bold text-primary">Create New Ticket</h2>
          <p className="mt-2 text-on-surface-variant">
            Describe your issue. AI will classify the request type, priority,
            SLA, and assign the ticket to the right agent.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        {duplicateData && (
          <div className="mb-5">
            <DuplicateTicketAlert
              duplicateData={duplicateData}
              onCreateAnyway={createNewTicket}
            />
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-bold text-on-surface-variant">
              Subject
            </label>
            <input
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              className="w-full rounded-xl border border-outline-variant bg-white px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              placeholder="Example: VPN not connecting"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold text-on-surface-variant">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={8}
              className="w-full resize-none rounded-xl border border-outline-variant bg-white px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              placeholder="Explain your issue clearly..."
              required
            />
          </div>

          <div className="rounded-xl border border-outline-variant/20 bg-surface-container-low p-4">
            <div className="flex items-center gap-2 text-primary">
              <span className="material-symbols-outlined">auto_awesome</span>
              <p className="font-bold">AI will automatically process this</p>
            </div>

            <p className="mt-2 text-sm text-on-surface-variant">
              Duplicate detection, request type, priority, SLA, and auto-assignment
              will run after submission.
            </p>
          </div>

          <button
            disabled={checkingDuplicate || creating}
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 font-bold text-white shadow-lg shadow-primary/20 hover:opacity-90 disabled:opacity-60"
          >
            <span className="material-symbols-outlined">
              {checkingDuplicate ? "search" : "send"}
            </span>
            {checkingDuplicate
              ? "Checking duplicates..."
              : creating
              ? "Creating ticket..."
              : "Submit Ticket"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default TicketForm;