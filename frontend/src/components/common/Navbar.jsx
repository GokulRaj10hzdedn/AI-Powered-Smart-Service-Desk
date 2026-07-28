import { Link } from "react-router-dom";
import AppLogo from "./AppLogo";
import { useAuth } from "../../context/AuthContext";

import NotificationBell from "./NotificationBell";

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full bg-surface-container-low">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-6 py-3">
        <Link to="/">
          <AppLogo />
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {/* <Link className="font-semibold text-primary" to="/"> */}
          <Link className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-90" to="/">
            Home
          </Link>

          {isAuthenticated && user?.role === "user" && (
            <Link
              className="text-on-surface-variant hover:text-primary"
              to="/user/tickets"
            >
              My Tickets
            </Link>
          )}

          {isAuthenticated && user?.role === "agent" && (
            <Link
              className="text-on-surface-variant hover:text-primary"
              to="/agent/dashboard"
            >
              Agent Dashboard
            </Link>
          )}

          {isAuthenticated && user?.role === "admin" && (
            <Link
              className="text-on-surface-variant hover:text-primary"
              to="/admin/dashboard"
            >
              Admin Dashboard
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <NotificationBell />

              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold text-on-surface">
                  {user?.full_name}
                </p>
                <p className="text-xs capitalize text-on-surface-variant">
                  {user?.role}
                </p>
              </div>

              <button
                onClick={logout}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg bg-tertiary-fixed px-4 py-2 text-sm font-bold text-black hover:bg-surface-container-high"
              >
                Login 
              </Link>

              <Link
                to="/register"
                className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;