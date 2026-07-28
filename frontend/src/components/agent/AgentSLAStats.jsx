const AgentSLAStats = ({ dashboard }) => {
  const stats = [
    {
      label: "SLA Active",
      value: dashboard?.sla_active || 0,
      icon: "timer",
      className: "bg-green-50 text-green-700 border-green-100",
    },
    {
      label: "Near Breach",
      value: dashboard?.sla_near_breach || 0,
      icon: "warning",
      className: "bg-yellow-50 text-yellow-700 border-yellow-100",
    },
    {
      label: "Breached",
      value: dashboard?.sla_breached || 0,
      icon: "error",
      className: "bg-red-50 text-red-700 border-red-100",
    },
  ];

  return (
    <div className="rounded-xl border border-outline-variant/30 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-2">
        <span className="material-symbols-outlined text-primary">schedule</span>
        <h2 className="text-xl font-bold text-on-surface">SLA Tracking</h2>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {stats.map((item) => (
          <div
            key={item.label}
            className={`rounded-xl border p-4 ${item.className}`}
          >
            <div className="mb-2 flex items-center gap-2">
              <span className="material-symbols-outlined">{item.icon}</span>
              <span className="text-sm font-bold">{item.label}</span>
            </div>

            <p className="text-3xl font-bold">{item.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AgentSLAStats;