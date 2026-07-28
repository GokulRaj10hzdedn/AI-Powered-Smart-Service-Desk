import { Link } from "react-router-dom";
import Navbar from "../components/common/Navbar";

const NotFound = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="flex min-h-[calc(100vh-72px)] flex-col items-center justify-center px-6 text-center">
        <h1 className="mb-2 text-5xl font-bold text-primary">404</h1>
        <p className="mb-6 text-on-surface-variant">Page not found</p>

        <Link
          to="/"
          className="rounded-lg bg-primary px-5 py-2 font-semibold text-white"
        >
          Go Home
        </Link>
      </main>
    </div>
  );
};

export default NotFound;