import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/common/Navbar";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setFormData((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  const redirectByRole = (role) => {
    if (role === "admin") {
      navigate("/admin/dashboard");
    } else if (role === "agent") {
      navigate("/agent/dashboard");
    } else {
      navigate("/user/tickets");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");

      const user = await login(formData.email, formData.password);
      redirectByRole(user.role);
    } catch (err) {
      setError(err?.response?.data?.detail || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="flex min-h-[calc(100vh-72px)] items-center justify-center px-6 py-10">
        <div className="w-full max-w-md rounded-2xl border border-outline-variant/30 bg-white p-8 shadow-md">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white">
              <span className="material-symbols-outlined">lock</span>
            </div>

            <h1 className="text-2xl font-bold text-primary">Login</h1>
            <p className="mt-2 text-sm text-on-surface-variant">
              Access your SmartDesk AI account
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-semibold text-on-surface-variant">
                Email
              </label>
              <input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                placeholder="admin@smartdesk.com"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold text-on-surface-variant">
                Password
              </label>
              <input
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                placeholder="Enter password"
                required
              />
            </div>

            <button
              disabled={loading}
              type="submit"
              className="w-full rounded-xl bg-primary px-4 py-3 font-bold text-white shadow-lg shadow-primary/20 hover:opacity-90 disabled:opacity-60"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-on-surface-variant">
            New employee?{" "}
            <Link to="/register" className="font-semibold text-primary">
              Register here
            </Link>
          </p>

          {/* <div className="mt-6 rounded-lg bg-surface-container-low p-4 text-xs text-on-surface-variant">
            <p className="font-semibold text-primary">Test Admin:</p>
            <p>Email: admin@smartdesk.com</p>
            <p>Password: admin123</p>
          </div> */}
        </div>
      </main>
    </div>
  );
};

export default Login;