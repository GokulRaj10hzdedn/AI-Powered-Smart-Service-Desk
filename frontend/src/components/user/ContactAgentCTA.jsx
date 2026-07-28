import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const ContactAgentCTA = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const handleContactAgent = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (user?.role === "user") {
      navigate("/user/tickets");
      return;
    }

    if (user?.role === "agent") {
      navigate("/agent/dashboard");
      return;
    }

    if (user?.role === "admin") {
      navigate("/admin/dashboard");
      return;
    }

    navigate("/login");
  };

  return (
    <section className="mt-8 rounded-2xl border border-outline-variant/30 bg-surface-container-low p-6 shadow-sm">
      <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-primary">
            <span className="material-symbols-outlined">support_agent</span>
            <span className="text-sm font-bold uppercase tracking-wide">
              Human Support
            </span>
          </div>

          <h3 className="text-2xl font-bold text-on-surface">
            Still cannot find the answer?
          </h3>

          <p className="mt-2 max-w-2xl text-on-surface-variant">
            Create a support ticket and our AI will classify it, assign priority
             and route it to the right agent.
          </p>
        </div>

        <button
          onClick={handleContactAgent}
          className="flex items-center gap-2 rounded-xl bg-primary px-6 py-3 font-bold text-white shadow-lg shadow-primary/20 transition hover:opacity-90 active:scale-[0.98]"
        >
          Contact Agent
          <span className="material-symbols-outlined text-[20px]">
            arrow_forward
          </span>
        </button>
      </div>
    </section>
  );
};

export default ContactAgentCTA;