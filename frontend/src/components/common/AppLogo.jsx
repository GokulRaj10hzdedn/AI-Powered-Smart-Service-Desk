const AppLogo = () => {
  return (
    <div className="flex items-center gap-2">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-white">
        <span
          className="material-symbols-outlined"
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          auto_awesome
        </span>
      </div>

      <div>
        <h1 className="text-xl font-bold text-primary">SmartDesk AI</h1>
        <p className="-mt-1 text-xs font-medium text-on-surface-variant">
          MNC Support Agent
        </p>
      </div>
    </div>
  );
};

export default AppLogo;