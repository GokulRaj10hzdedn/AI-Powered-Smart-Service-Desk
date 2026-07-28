import { useState } from "react";
import { replyToTicket } from "../../api/ticketApi";

const AgentTicketChat = ({ ticket, onRefresh }) => {
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const handleReply = async (event) => {
    event.preventDefault();

    if (!message.trim()) {
      return;
    }

    try {
      setSending(true);
      setError("");

      await replyToTicket(ticket.id, message);
      setMessage("");
      onRefresh();
    } catch (err) {
      setError(err?.response?.data?.detail || "Unable to send reply");
    } finally {
      setSending(false);
    }
  };

  const isClosed = ticket.status === "Closed";

  return (
    <div className="rounded-xl border border-outline-variant/30 bg-white shadow-sm">
      <div className="border-b border-outline-variant/20 p-5">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary">forum</span>
          <h2 className="text-xl font-bold text-on-surface">Conversation</h2>
        </div>
      </div>

      <div className="max-h-[520px] space-y-4 overflow-y-auto p-5 custom-scrollbar">
        {ticket.messages?.length === 0 ? (
          <p className="text-sm text-on-surface-variant">No messages yet.</p>
        ) : (
          ticket.messages?.map((msg) => {
            const isCustomer = msg.sender_id === ticket.created_by_id;
            const isInternal = msg.is_internal_note;

            return (
              <div
                key={msg.id}
                className={`flex ${
                  isInternal
                    ? "justify-center"
                    : isCustomer
                    ? "justify-start"
                    : "justify-end"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl p-4 text-sm shadow-sm ${
                    isInternal
                      ? "border border-yellow-200 bg-yellow-50 text-yellow-800"
                      : isCustomer
                      ? "rounded-tl-none border border-outline-variant/20 bg-surface-container-low text-on-surface"
                      : "rounded-tr-none bg-primary text-white"
                  }`}
                >
                  <div className="mb-1 flex items-center gap-2 text-xs font-bold opacity-80">
                    {isInternal ? (
                      <>
                        <span className="material-symbols-outlined text-[16px]">
                          lock
                        </span>
                        Internal Note
                      </>
                    ) : isCustomer ? (
                      "Customer"
                    ) : (
                      "Support Agent"
                    )}
                  </div>

                  <p className="whitespace-pre-line">{msg.message}</p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {error && (
        <div className="mx-5 mb-4 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      <form
        onSubmit={handleReply}
        className="flex gap-3 border-t border-outline-variant/20 p-5"
      >
        <input
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          disabled={isClosed}
          className="flex-1 rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:bg-surface-container-high"
          placeholder={isClosed ? "Ticket is closed" : "Type reply to customer..."}
        />

        <button
          type="submit"
          disabled={sending || isClosed}
          className="rounded-xl bg-primary px-5 py-3 font-bold text-white hover:opacity-90 disabled:opacity-60"
        >
          {sending ? "Sending..." : "Send"}
        </button>
      </form>
    </div>
  );
};

export default AgentTicketChat;