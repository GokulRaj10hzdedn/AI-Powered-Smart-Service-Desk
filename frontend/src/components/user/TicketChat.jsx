import { useState } from "react";
import { replyToTicket } from "../../api/ticketApi";

const TicketChat = ({ ticket, onReplyAdded }) => {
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
      onReplyAdded();
    } catch (err) {
      setError(err?.response?.data?.detail || "Unable to send reply");
    } finally {
      setSending(false);
    }
  };

  const isClosed = ticket.status === "Closed";

  return (
    <div className="mt-6 rounded-xl border border-outline-variant/20 bg-surface-container-low p-4">
      <h3 className="mb-4 flex items-center gap-2 font-bold text-primary">
        <span className="material-symbols-outlined">forum</span>
        Conversation Thread
      </h3>

      <div className="max-h-[360px] space-y-4 overflow-y-auto pr-2 custom-scrollbar">
        {ticket.messages?.length === 0 ? (
          <p className="text-sm text-on-surface-variant">No messages yet.</p>
        ) : (
          ticket.messages?.map((msg) => {
            const isUserMessage = msg.sender_id === ticket.created_by_id;

            return (
              <div
                key={msg.id}
                className={`flex ${isUserMessage ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl p-4 text-sm shadow-sm ${
                    isUserMessage
                      ? "rounded-tr-none bg-primary text-white"
                      : "rounded-tl-none border border-outline-variant/20 bg-white text-on-surface"
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.message}</p>

                  {msg.is_internal_note && (
                    <span className="mt-2 block rounded bg-yellow-100 px-2 py-1 text-[10px] font-bold text-yellow-700">
                      Internal Note
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {error && (
        <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleReply} className="mt-4 flex gap-3">
        <input
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          disabled={isClosed}
          className="flex-1 rounded-xl border border-outline-variant bg-white px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:bg-surface-container-high"
          placeholder={isClosed ? "This ticket is closed" : "Type your reply..."}
        />

        <button
          disabled={sending || isClosed}
          type="submit"
          className="rounded-xl bg-primary px-5 py-3 font-bold text-white hover:opacity-90 disabled:opacity-60"
        >
          Send
        </button>
      </form>
    </div>
  );
};

export default TicketChat;