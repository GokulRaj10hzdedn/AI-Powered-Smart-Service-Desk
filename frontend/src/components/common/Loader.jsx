const Loader = ({ text = "Loading..." }) => {
  return (
    <div className="flex items-center justify-center gap-2 p-6 text-on-surface-variant">
      <span className="material-symbols-outlined animate-spin">progress_activity</span>
      <span className="text-sm font-medium">{text}</span>
    </div>
  );
};

export default Loader;