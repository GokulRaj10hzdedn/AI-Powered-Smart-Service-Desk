const AdminMetricCard = ({ title, value, icon, subtitle, tone = "default" }) => {
  const toneClass = {
    default: "bg-white border-outline-variant/30 text-primary",
    red: "bg-red-50 border-red-100 text-red-700",
    yellow: "bg-yellow-50 border-yellow-100 text-yellow-700",
    green: "bg-green-50 border-green-100 text-green-700",
    blue: "bg-blue-50 border-blue-100 text-blue-700",
  };

  return (
    <div className={`rounded-xl border p-5 shadow-sm ${toneClass[tone]}`}>
      <div className="mb-3 flex items-start justify-between">
        <p className="text-xs font-bold uppercase tracking-wider opacity-80">
          {title}
        </p>

        <div className="rounded-lg bg-white/70 p-2">
          <span className="material-symbols-outlined text-[20px]">{icon}</span>
        </div>
      </div>

      <p className="text-4xl font-bold">{value}</p>

      {subtitle && (
        <p className="mt-2 text-sm font-medium opacity-80">{subtitle}</p>
      )}
    </div>
  );
};

export default AdminMetricCard;