
import { useNavigate, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  Code2,
  RefreshCw,
  Search,
  AlertCircle,
  ShieldCheck,
  LayoutDashboard,
  FolderOpen,
  History,
  LogOut,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function CodeReviews() {
  const navigate = useNavigate();

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const { logout } = useAuth();

  const fetchReviews = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/reviews/");
      const data = response.data;

      setReviews(
        Array.isArray(data) ? data : data.results || []
      );
    } catch (err) {
      console.error("Failed to load reviews:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to load code reviews. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const filteredReviews = reviews.filter((review) =>
    (
      review.project_name ||
      review.project?.name ||
      "Code Review"
    )
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const navigation = [
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Projects",
      path: "/projects",
      icon: FolderOpen,
    },
    {
      label: "Code Reviews",
      path: "/code-reviews",
      icon: Code2,
    },
    {
      label: "Review History",
      path: "/history",
      icon: History,
    },
  ];

  return (
    <div className="flex min-h-screen bg-[#0b1020] text-white">

      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-white/10 bg-[#10172a] p-5 md:flex">

        <div className="mb-10 flex items-center gap-3">
          <ShieldCheck size={30} className="text-blue-400" />
          <span className="text-xl font-bold">CodeGuard</span>
        </div>

        <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Workspace
        </p>

        <nav className="flex-1 space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = item.label === "Code Reviews";

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition ${
                  active
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon size={19} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <button
          onClick={logout}
          className="flex items-center gap-3 border-t border-white/10 pt-5 text-sm text-slate-400 hover:text-white"
        >
          <LogOut size={19} />
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1">

        {/* Header */}
        <header className="flex h-20 items-center justify-between border-b border-white/10 px-6 md:px-8">
          <div>
            <h2 className="font-semibold">Code Reviews</h2>
            <p className="text-xs text-slate-500">
              Code review workspace
            </p>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-sm font-bold">
            CG
          </div>
        </header>

        {/* Page */}
        <section className="space-y-6 p-6 md:p-8">

          <div>
            <h1 className="text-2xl font-bold">
              Your Code Reviews
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              View and manage your code analysis results.
            </p>
          </div>

          {/* Search and Refresh */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

            <div className="relative w-full sm:max-w-md">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search code reviews..."
                className="w-full rounded-lg border border-slate-700 bg-[#111a2e] py-3 pl-10 pr-4 text-sm text-white outline-none focus:border-blue-500"
              />
            </div>

            <button
              onClick={fetchReviews}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-4 py-3 text-sm text-white hover:bg-slate-800 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-3 rounded-lg border border-red-900 bg-red-950/40 p-4 text-sm text-red-400">
              <AlertCircle size={18} />
              {error}

              <button
                onClick={fetchReviews}
                className="ml-auto underline"
              >
                Retry
              </button>
            </div>
          )}

          {/* Loading and Reviews */}
          {loading ? (
            <div className="rounded-xl border border-slate-800 bg-[#111a2e] p-12 text-center text-slate-400">
              Loading code reviews...
            </div>
          ) : filteredReviews.length === 0 ? (

            <div className="rounded-xl border border-slate-800 bg-[#111a2e] p-12 text-center">
              <Code2
                size={36}
                className="mx-auto mb-4 text-slate-500"
              />

              <h2 className="font-semibold text-white">
                No code reviews found
              </h2>

              <p className="mt-2 text-sm text-slate-400">
                Submit code for analysis to see reviews here.
              </p>
            </div>

          ) : (

            <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#111a2e]">

              <div className="divide-y divide-slate-800">
                {filteredReviews.map((review) => (

                  <div
                    key={review.id}
                    role="button"
                    tabIndex={0}
                    onClick={() =>
                      navigate(`/code-reviews/${review.id}`)
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        navigate(`/code-reviews/${review.id}`);
                      }
                    }}
                    className="flex cursor-pointer flex-col gap-3 p-5 transition hover:bg-slate-800/50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500 sm:flex-row sm:items-center sm:justify-between"
                  >

                    <div>
                      <h3 className="font-semibold text-white">
                        {review.project_name ||
                          review.project?.name ||
                          "Code Review"}
                      </h3>

                      <p className="mt-1 text-sm text-slate-400">
                        {review.review_type || "static"} analysis
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {review.created_at
                          ? new Date(
                              review.created_at
                            ).toLocaleString()
                          : "Date unavailable"}
                      </p>
                    </div>

                    <span className="w-fit rounded-full bg-green-500/10 px-3 py-1 text-xs font-medium text-green-400">
                      {review.status || "Unknown"}
                    </span>

                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="text-sm text-slate-500">
            {filteredReviews.length} review(s) found
          </p>

        </section>
      </main>
    </div>
  );
}

export default CodeReviews;
