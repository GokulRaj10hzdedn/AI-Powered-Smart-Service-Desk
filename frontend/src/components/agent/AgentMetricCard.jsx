const AgentMetricCard = ({ title, value, icon, subtitle, highlight = false }) => {
  return (
    <div
      className={`rounded-xl border p-5 ${
        highlight
          ? "border-secondary-container/40 bg-secondary-container/20"
          : "border-outline-variant/20 bg-surface-container-low"
      }`}
    >
      <div className="mb-3 flex items-start justify-between">
        <span
          className={`text-xs font-bold uppercase tracking-wider ${
            highlight ? "text-primary" : "text-on-surface-variant"
          }`}
        >
          {title}
        </span>

        <div className="rounded-lg bg-white p-2 shadow-sm">
          <span
            className={`material-symbols-outlined text-[20px] ${
              highlight ? "text-primary" : "text-on-surface-variant"
            }`}
          >
            {icon}
          </span>
        </div>
      </div>

      <div className="flex items-baseline gap-2">
        <span
          className={`text-4xl font-bold ${
            highlight ? "text-primary" : "text-on-surface"
          }`}
        >
          {value}
        </span>

        {subtitle && (
          <span className="text-sm font-medium text-on-surface-variant">
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
};

export default AgentMetricCard;