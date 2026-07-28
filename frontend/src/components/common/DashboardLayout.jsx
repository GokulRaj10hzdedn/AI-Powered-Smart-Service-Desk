import { Link, NavLink } from "react-router-dom";
import AppLogo from "./AppLogo";
import NotificationBell from "./NotificationBell";
import { useAuth } from "../../context/AuthContext";

const DashboardLayout = ({ title, children, navItems = [] }) => {
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen bg-background text-on-background">
      <aside className="hidden h-screen w-64 shrink-0 flex-col border-r border-secondary-container/30 bg-surface-container-low p-4 md:flex">
        <Link to="/" className="mb-6">
          <AppLogo />
        </Link>

        <nav className="flex flex-1 flex-col gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 font-semibold transition ${
                  isActive
                    ? "bg-surface-container-highest text-primary"
                    : "text-on-surface-variant hover:bg-surface-container-high"
                }`
              }
            >
              <span className="material-symbols-outlined">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-secondary-container/20  pt-4">
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 bg-tertiary-fixed font-semibold text-on-surface-variant hover:bg-surface-container-high"
          >
            <span className="material-symbols-outlined">logout</span>
            Logout
          </button>
        </div>
      </aside>

      <main className="flex h-screen flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-20 flex items-center justify-between bg-surface-container-low px-6 py-3">
          <div>
            <h1 className="text-2xl font-bold text-primary">{title}</h1>
            <p className="text-sm text-on-surface-variant">
              Welcome back, {user?.full_name}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* <Link
              to="/"
              className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-on-surface-variant hover:bg-surface-container-high md:block"
            > */}
                        <Link className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-90" to="/">

              Home
            </Link>

            <NotificationBell />

            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold text-on-surface">
                {user?.full_name}
              </p>
              <p className="text-xs capitalize text-on-surface-variant">
                {user?.role} {user?.department ? `· ${user.department}` : ""}
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
              {user?.full_name?.charAt(0) || "A"}
            </div>
          </div>
        </header>

        <section className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          {children}
        </section>
      </main>
    </div>
  );
};

export default DashboardLayout;