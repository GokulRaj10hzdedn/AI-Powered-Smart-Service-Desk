import { useState } from "react";
import { askKnowledgeBase } from "../../api/kbApi";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

const RAGSearch = () => {
  const { isAuthenticated } = useAuth();

  const navigate = useNavigate();
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const getConfidenceLabel = (confidence) => {
    if (confidence >= 0.8) {
      return "High Confidence";
    }

    if (confidence >= 0.5) {
      return "Medium Confidence";
    }

    return "Low Confidence";
  };

  const getConfidenceClass = (confidence) => {
    if (confidence >= 0.8) {
      return "bg-green-100 text-green-700";
    }

    if (confidence >= 0.5) {
      return "bg-yellow-100 text-yellow-700";
    }

    return "bg-red-100 text-red-700";
  };

  const handleAsk = async (event) => {
    event.preventDefault();

    const userQuestion = question.trim();

    if (!userQuestion) {
      return;
    }

    if (!isAuthenticated) {
      setError("Please login first to use the AI knowledge base.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      setMessages((prev) => [
        ...prev,
        {
          type: "user",
          question: userQuestion,
        },
      ]);

      setQuestion("");

      const data = await askKnowledgeBase(userQuestion);

      setMessages((prev) => [
        ...prev,
        {
          type: "ai",
          data,
        },
      ]);
    } catch (err) {
      setError(err?.response?.data?.detail || "Unable to ask knowledge base");
    } finally {
      setLoading(false);
    }
  };

  // const saveRAGChatForTicket = () => {
  // if (messages.length === 0) {
  //   return;
  // }
    const createTicketFromRAGChat = () => {
  if (messages.length === 0) {
    return;
  }

  const userMessages = messages.filter((message) => message.type === "user");

  const lastUserQuestion =
    userMessages.length > 0
      ? userMessages[userMessages.length - 1].question
      : "Support request from AI chat";

  const chatText = messages
    .map((message) => {
      if (message.type === "user") {
        return `User: ${message.question}`;
      }

      return `SmartDesk AI: ${message.data.answer}`;
    })
    .join("\n\n");

  const ticketDraft = {
    subject: lastUserQuestion.slice(0, 80),
    description: `User tried to solve this issue using SmartDesk AI Knowledge Base.\n\nRAG Chat History:\n\n${chatText}\n\nUser still needs human agent support.`,
  };

  // localStorage.setItem("ticket_draft_from_rag", JSON.stringify(ticketDraft));

  
  
  // const userMessages = messages.filter((message) => message.type === "user");

  // const lastUserQuestion =
  //   userMessages.length > 0
  //     ? userMessages[userMessages.length - 1].question
  //     : "Support request from AI chat";

  // const chatText = messages
  // .map((message) => {
  //     if (message.type === "user") {
  //       return `User: ${message.question}`;
  //     }
      
  //     return `SmartDesk AI: ${message.data.answer}`;
  //   })
  //   .join("\n\n");

  // const ticketDraft = {
  //   subject: lastUserQuestion.slice(0, 80),
  //   description: `User tried to solve this issue using SmartDesk AI Knowledge Base.\n\nRAG Chat History:\n\n${chatText}\n\nUser still needs human agent support.`,
  // };

  localStorage.setItem("ticket_draft_from_rag", JSON.stringify(ticketDraft));
  navigate("/user/tickets");
};

  return (
    <div className="rounded-xl border border-outline-variant/30 bg-white p-6 shadow-md">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {/* <span className="material-symbols-outlined text-primary">
            auto_awesome
          </span> */}
          <div>
            {/* <h2 className="text-xl font-semibold text-on-surface">
              Ask AI Knowledge Base
            </h2> */}
            {/* <p className="text-sm text-on-surface-variant">
              Get answers from company documents using RAG.
            </p> */}
          </div>
        </div>

        {/* <div className="hidden items-center gap-2 rounded-full bg-tertiary-fixed px-3 py-1 sm:flex">
          <div className="h-2 w-2 rounded-full bg-green-500"></div>
          <span className="text-xs font-medium text-on-surface-variant">
            Online
          </span>
        </div> */}
      </div>

      <div className="mb-6 max-h-[560px] space-y-5 overflow-y-auto pr-2 custom-scrollbar">
        {messages.length === 0 && (
          <div className="flex justify-start">
            <div className="ai-gradient-bg max-w-[90%] rounded-2xl rounded-tl-none border border-secondary-container/50 p-5 shadow-sm">
              <div className="mb-2 flex items-center gap-2 text-primary">
                <span className="material-symbols-outlined">smart_toy</span>
                <span className="font-semibold">SmartDesk AI , Ask AI Knowledge Base</span>
              </div>

              {/* <p className="text-on-surface-variant">
                Ask questions about IT, HR, or Facilities policies. I will
                search the uploaded company knowledge base and answer with
                confidence score and sources.
              </p> */}
            </div>
          </div>
        )}

        

        {messages.map((message, index) => {
          if (message.type === "user") {
            return (
              <div key={index} className="flex justify-end">
                <div className="max-w-[80%] rounded-2xl rounded-tr-none border border-outline-variant/20 bg-surface-container-high p-4">
                  <p className="text-on-surface">{message.question}</p>
                </div>
              </div>
            );
          }

          const answerData = message.data;

          return (
            <div key={index} className="flex justify-start">
              <div className="ai-gradient-bg max-w-[95%] rounded-2xl rounded-tl-none border border-secondary-container/50 p-5 shadow-sm">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-primary">
                    <span className="material-symbols-outlined">smart_toy</span>
                    <span className="font-semibold">SmartDesk AI Response</span>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${getConfidenceClass(
                      answerData.confidence
                    )}`}
                  >
                    {getConfidenceLabel(answerData.confidence)} ·{" "}
                    {Math.round(answerData.confidence * 100)}%
                  </span>
                </div>

                <p className="whitespace-pre-line text-on-surface-variant">
                  {answerData.answer}
                </p>

                {answerData.should_record_missing_kb && (
                  <div className="mt-4 rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700">
                    This question may be stored as a missing KB topic for admin
                    review.
                  </div>
                )}

                {/* {answerData.sources?.length > 0 && (
                  <div className="mt-5 border-t border-secondary-container/30 pt-4">
                    <p className="mb-3 text-xs font-bold uppercase tracking-wide text-on-surface-variant">
                      Sources
                    </p>

                    <div className="space-y-3">
                      {answerData.sources.map((source, sourceIndex) => (
                        <div
                          key={`${source.document_id}-${sourceIndex}`}
                          className="rounded-lg border border-outline-variant/20 bg-white/70 p-3"
                        >
                          <div className="mb-1 flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-primary-fixed px-2 py-1 text-[10px] font-bold text-primary">
                              {source.department || "General"}
                            </span>

                            <span className="text-xs font-semibold text-on-surface">
                              {source.title || "Knowledge document"}
                            </span>

                            <span className="text-xs text-on-surface-variant">
                              Score: {source.similarity_score?.toFixed(2)}
                            </span>
                          </div>

                          <p className="line-clamp-3 text-xs text-on-surface-variant">
                            {source.chunk}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )} */}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex justify-start">
            <div className="ai-gradient-bg rounded-2xl rounded-tl-none border border-secondary-container/50 p-5 shadow-sm">
              <div className="flex items-center gap-2 text-primary">
                <span className="material-symbols-outlined animate-spin">
                  progress_activity
                </span>
                <span className="font-semibold">SmartDesk AI is thinking...</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}
      {/* {messages.length > 0 && (
  <button
    type="button"
    onClick={saveRAGChatForTicket}
    className="mb-4 rounded-xl bg-surface-container-high px-4 py-3 text-sm font-bold text-primary hover:bg-primary hover:text-white"
  >
    Save this AI chat for ticket creation
  </button>
)} */}
{messages.length > 0 && (
  <button
    type="button"
    onClick={createTicketFromRAGChat}
    className="mb-4 flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white shadow-lg shadow-primary/20 hover:opacity-90"
  >
    <span className="material-symbols-outlined text-[18px]">
      confirmation_number
    </span>
    Create ticket from this AI chat
  </button>
)}

      <form onSubmit={handleAsk} className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">
            psychology
          </span>

          <input
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest py-3 pl-10 pr-4 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            placeholder="Ask the knowledge base..."
          />
        </div>

        <button
          disabled={loading}
          type="submit"
          className="rounded-xl bg-primary px-6 py-3 font-bold text-white shadow-lg shadow-primary/20 hover:opacity-90 disabled:opacity-60"
        >
          {loading ? "Asking..." : "Ask AI"}
        </button>
      </form>

      {!isAuthenticated && (
        <p className="mt-3 text-xs text-on-surface-variant">
          Login is required to use RAG search because missing KB topics are
          tracked securely.
        </p>
      )}
    </div>
  );
};

export default RAGSearch;