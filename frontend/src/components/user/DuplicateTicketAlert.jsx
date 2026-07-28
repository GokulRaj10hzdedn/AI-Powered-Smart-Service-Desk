const DuplicateTicketAlert = ({ duplicateData, onCreateAnyway }) => {
  if (!duplicateData?.is_duplicate_possible) {
    return null;
  }

  return (
    <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-4">
      <div className="mb-3 flex items-start gap-2">
        <span className="material-symbols-outlined text-yellow-700">
          warning
        </span>

        <div>
          <h4 className="font-bold text-yellow-800">
            Similar resolved ticket found
          </h4>
          <p className="text-sm text-yellow-700">{duplicateData.message}</p>
        </div>
      </div>

      <div className="space-y-3">
        {duplicateData.similar_tickets?.map((ticket) => (
          <div
            key={ticket.ticket_id}
            className="rounded-lg border border-yellow-200 bg-white p-3"
          >
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="rounded bg-primary-fixed px-2 py-1 text-[10px] font-bold text-primary">
                #{ticket.ticket_id}
              </span>

              <span className="rounded bg-surface-container-high px-2 py-1 text-[10px] font-bold text-on-surface-variant">
                Score {ticket.similarity_score?.toFixed(2)}
              </span>
            </div>

            <p className="font-semibold text-on-surface">{ticket.subject}</p>

            {ticket.solution && (
              <div className="mt-2 rounded-lg bg-surface-container-low p-3 text-sm text-on-surface-variant">
                <span className="font-bold text-primary">Suggested solution: </span>
                {ticket.solution}
              </div>
            )}
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onCreateAnyway}
        className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white hover:opacity-90"
      >
        Still create ticket
      </button>
    </div>
  );
};

export default DuplicateTicketAlert;