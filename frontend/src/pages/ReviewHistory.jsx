
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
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
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function ReviewHistory() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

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
      console.error("Failed to load review history:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to load review history. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const filteredReviews = useMemo(() => {
    return reviews.filter((review) => {
      const projectName =
        review.project_name ||
        review.project?.name ||
        "Code Review";

      const matchesSearch = projectName
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        (review.status || "").toLowerCase() === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [reviews, search, statusFilter]);

  const getStatusStyle = (status) => {
    switch ((status || "").toLowerCase()) {
      case "completed":
        return "bg-green-500/10 text-green-400 border-green-500/20";

      case "running":
        return "bg-blue-500/10 text-blue-400 border-blue-500/20";

      case "failed":
        return "bg-red-500/10 text-red-400 border-red-500/20";

      case "pending":
        return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";

      default:
        return "bg-slate-500/10 text-slate-400 border-slate-500/20";
    }
  };

  const getStatusIcon = (status) => {
    switch ((status || "").toLowerCase()) {
      case "completed":
        return CheckCircle;
      case "failed":
        return XCircle;
      case "running":
        return Loader2;
      default:
        return Clock;
    }
  };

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

  const completedCount = reviews.filter(
    (review) => review.status?.toLowerCase() === "completed"
  ).length;

  const failedCount = reviews.filter(
    (review) => review.status?.toLowerCase() === "failed"
  ).length;

  const runningCount = reviews.filter(
    (review) => review.status?.toLowerCase() === "running"
  ).length;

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
            const active = item.label === "Review History";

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
        <header className="flex h-20 items-center justify-between border-b border-white/10 px-6 md:px-8">
          <div>
            <h2 className="font-semibold">Review History</h2>
            <p className="text-xs text-slate-500">
              Complete code analysis history
            </p>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-sm font-bold">
            CG
          </div>
        </header>

        <section className="space-y-6 p-6 md:p-8">
          <div>
            <h1 className="text-2xl font-bold">
              Review History
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Track and access all your previous code reviews.
            </p>
          </div>

          {/* Statistics */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-[#111a2e] p-5">
              <p className="text-sm text-slate-400">Total Reviews</p>
              <p className="mt-3 text-3xl font-bold">
                {reviews.length}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#111a2e] p-5">
              <p className="text-sm text-slate-400">Completed</p>
              <p className="mt-3 text-3xl font-bold text-green-400">
                {completedCount}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#111a2e] p-5">
              <p className="text-sm text-slate-400">Running</p>
              <p className="mt-3 text-3xl font-bold text-blue-400">
                {runningCount}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#111a2e] p-5">
              <p className="text-sm text-slate-400">Failed</p>
              <p className="mt-3 text-3xl font-bold text-red-400">
                {failedCount}
              </p>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search review history..."
                className="w-full rounded-lg border border-slate-700 bg-[#111a2e] py-3 pl-10 pr-4 text-sm text-white outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-slate-700 bg-[#111a2e] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
              >
                <option value="all">All Statuses</option>
                <option value="completed">Completed</option>
                <option value="running">Running</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
              </select>

              <button
                onClick={fetchReviews}
                disabled={loading}
                className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-3 text-sm hover:bg-slate-800 disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-3 rounded-lg border border-red-900 bg-red-950/40 p-4 text-sm text-red-400">
              <AlertCircle size={18} />
              <span>{error}</span>

              <button
                onClick={fetchReviews}
                className="ml-auto underline"
              >
                Retry
              </button>
            </div>
          )}

          {/* Loading */}
          {loading ? (
            <div className="rounded-xl border border-slate-800 bg-[#111a2e] p-12 text-center text-slate-400">
              <Loader2 className="mx-auto mb-3 animate-spin" />
              Loading review history...
            </div>
          ) : filteredReviews.length === 0 ? (
            /* Empty State */
            <div className="rounded-xl border border-slate-800 bg-[#111a2e] p-12 text-center">
              <History
                size={36}
                className="mx-auto mb-4 text-slate-500"
              />

              <h2 className="font-semibold text-white">
                No review history found
              </h2>

              <p className="mt-2 text-sm text-slate-400">
                Try changing your search or status filter.
              </p>
            </div>
          ) : (
            /* History List */
            <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#111a2e]">
              <div className="divide-y divide-slate-800">
                {filteredReviews.map((review) => {
                  const StatusIcon = getStatusIcon(review.status);

                  return (
                    <Link
                      key={review.id}
                      to={`/code-reviews/${review.id}`}
                      className="flex flex-col gap-4 p-5 transition hover:bg-slate-800/40 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-start gap-4">
                        <div className="rounded-lg bg-blue-500/10 p-3 text-blue-400">
                          <Code2 size={21} />
                        </div>

                        <div>
                          <h3 className="font-semibold text-white">
                            {review.project_name ||
                              review.project?.name ||
                              "Code Review"}
                          </h3>

                          <p className="mt-1 text-sm text-slate-400">
                            {review.review_type || "static"} analysis
                          </p>

                          <p className="mt-2 text-xs text-slate-500">
                            {review.created_at
                              ? new Date(
                                  review.created_at
                                ).toLocaleString()
                              : "Date unavailable"}
                          </p>

                          <p className="mt-1 text-xs text-slate-600">
                            ID: {review.id}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 sm:justify-end">
                        <span
                          className={`flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${getStatusStyle(review.status)}`}
                        >
                          <StatusIcon size={14} />
                          {review.status || "Unknown"}
                        </span>

                        <span className="text-xs text-blue-400">
                          View Details →
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          <p className="text-sm text-slate-500">
            Showing {filteredReviews.length} of {reviews.length} review(s)
          </p>
        </section>
      </main>
    </div>
  );
}

export default ReviewHistory;
