import { useState } from "react";
import { getFullAgentAssistant } from "../../api/agentAiApi";

const AgentAIBox = ({ ticket }) => {
  const [aiData, setAiData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadAI = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getFullAgentAssistant(ticket.id);
      setAiData(data);
    } catch (err) {
      setError(err?.response?.data?.detail || "Unable to load AI assistant");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-gradient-bg rounded-xl border border-secondary-container/40 p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-primary">
          <span className="material-symbols-outlined">auto_awesome</span>
          <h2 className="text-lg font-bold">Agent AI Assistant</h2>
        </div>

        <button
          onClick={loadAI}
          disabled={loading}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white hover:opacity-90 disabled:opacity-60"
        >
          {loading ? "Thinking..." : "Generate"}
        </button>
      </div>

      {error && (
        <div className="mb-3 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {!aiData ? (
        <p className="text-sm text-on-surface-variant">
          Generate AI summary, suggested reply, escalation advice, closure
          recommendation, and similar resolved tickets.
        </p>
      ) : (
        <div className="space-y-4">
          <div className="rounded-lg bg-white/80 p-4">
            <p className="mb-1 text-xs font-bold uppercase text-primary">
              Ticket Summary
            </p>
            <p className="text-sm text-on-surface-variant">{aiData.summary}</p>
          </div>

          <div className="rounded-lg bg-white/80 p-4">
            <p className="mb-1 text-xs font-bold uppercase text-primary">
              Suggested Reply
            </p>
            <p className="whitespace-pre-line text-sm text-on-surface-variant">
              {aiData.suggested_reply}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="rounded-lg bg-white/80 p-4">
              <p className="mb-1 text-xs font-bold uppercase text-primary">
                Escalation Suggestion
              </p>
              <p className="text-sm font-bold text-on-surface">
                {aiData.should_escalate ? "Escalate" : "No escalation"}
              </p>
              <p className="mt-1 text-sm text-on-surface-variant">
                Level: {aiData.recommended_level}
              </p>
              <p className="mt-1 text-xs text-on-surface-variant">
                {aiData.escalation_reason}
              </p>
            </div>

            <div className="rounded-lg bg-white/80 p-4">
              <p className="mb-1 text-xs font-bold uppercase text-primary">
                Closure Recommendation
              </p>
              <p className="text-sm font-bold text-on-surface">
                {aiData.can_close ? "Can close" : "Keep open"}
              </p>
              <p className="mt-1 text-xs text-on-surface-variant">
                {aiData.closure_reason}
              </p>
            </div>
          </div>

          <div className="rounded-lg bg-white/80 p-4">
            <p className="mb-2 text-xs font-bold uppercase text-primary">
              Similar Resolved Tickets
            </p>

            {aiData.similar_resolved_tickets?.length === 0 ? (
              <p className="text-sm text-on-surface-variant">
                No similar resolved tickets found.
              </p>
            ) : (
              <div className="space-y-2">
                {aiData.similar_resolved_tickets.map((item) => (
                  <div
                    key={item.ticket_id}
                    className="rounded-lg border border-outline-variant/20 bg-surface-container-low p-3"
                  >
                    <p className="text-sm font-bold text-on-surface">
                      #{item.ticket_id} · {item.subject}
                    </p>
                    <p className="mt-1 text-xs text-on-surface-variant">
                      Score: {item.similarity_score?.toFixed(2)}
                    </p>
                    {item.solution && (
                      <p className="mt-2 text-sm text-on-surface-variant">
                        <span className="font-bold text-primary">Solution: </span>
                        {item.solution}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AgentAIBox;