import Navbar from "../components/common/Navbar";

const UserTicketsPlaceholder = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto max-w-[1440px] p-6">
        <div className="rounded-xl bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-primary">User Tickets Page</h1>
          <p className="mt-2 text-on-surface-variant">
            This will be built in the next frontend phase.
          </p>
        </div>
      </main>
    </div>
  );
};

export default UserTicketsPlaceholder;