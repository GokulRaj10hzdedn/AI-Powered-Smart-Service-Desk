import Navbar from "../components/common/Navbar";

const AdminDashboardPlaceholder = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto max-w-[1440px] p-6">
        <div className="rounded-xl bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-primary">Admin Dashboard</h1>
          <p className="mt-2 text-on-surface-variant">
            This will be built in the admin frontend phase.
          </p>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboardPlaceholder;