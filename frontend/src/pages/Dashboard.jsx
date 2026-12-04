
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  FolderKanban,
  GitPullRequest,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Plus,
  LayoutDashboard,
  FolderOpen,
  History,
  LogOut,
  Search,
  Bell,
  Code2,
  RefreshCw,
  X,
  Play,
  Loader2,
  UserRound,
  Mail,
  CalendarDays,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import projectService from "../services/projectService";
import reviewService from "../services/reviewService";
import api from "../services/api";

function Dashboard() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileMenuRef = useRef(null);

  const displayName =
    user?.full_name ||
    `${user?.first_name || ""} ${user?.last_name || ""}`.trim() ||
    user?.username ||
    "User";

  const profileInitials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  const handleLogout = () => {
    setShowProfileMenu(false);
    logout();
    navigate("/login", { replace: true });
  };

  const [projects, setProjects] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState("");
  const [reviewType, setReviewType] = useState("static");
  const [sourceCode, setSourceCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState("");

  const loadDashboardData = async () => {
    setLoading(true);
    setError("");

    try {
      const [projectData, reviewData] = await Promise.all([
        projectService.getProjects(),
        reviewService.getReviews(),
      ]);

      setProjects(
        Array.isArray(projectData)
          ? projectData
          : projectData.results || []
      );

      setReviews(
        Array.isArray(reviewData)
          ? reviewData
          : reviewData.results || []
      );
    } catch (err) {
      console.error("Dashboard loading error:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to load dashboard data. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Close the profile menu when clicking outside it or pressing Escape.
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target)
      ) {
        setShowProfileMenu(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setShowProfileMenu(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const completedReviews = reviews.filter(
    (review) => review.status === "completed"
  ).length;

  const runningReviews = reviews.filter(
    (review) => review.status === "running"
  ).length;

  const totalFindings = reviews.reduce(
    (total, review) =>
      total +
      (Array.isArray(review.findings)
        ? review.findings.length
        : 0),
    0
  );

  const stats = [
    {
      title: "Total Projects",
      value: projects.length,
      icon: FolderKanban,
      color: "text-blue-400",
      background: "bg-blue-500/10",
    },
    {
      title: "Total Reviews",
      value: reviews.length,
      icon: GitPullRequest,
      color: "text-purple-400",
      background: "bg-purple-500/10",
    },
    {
      title: "Completed Reviews",
      value: completedReviews,
      icon: CheckCircle2,
      color: "text-green-400",
      background: "bg-green-500/10",
    },
    {
      title: "Issues Detected",
      value: totalFindings,
      icon: AlertTriangle,
      color: "text-orange-400",
      background: "bg-orange-500/10",
    },
  ];

  const navigation = [
    {
      label: "Dashboard",
      icon: LayoutDashboard,
      path: "/dashboard",
    },
    {
      label: "Projects",
      icon: FolderOpen,
      path: "/projects",
    },
    {
      label: "Code Reviews",
      icon: Code2,
      path: "/code-reviews",
    },
    {
      label: "Review History",
      icon: History,
      path: "/history",
    },
  ];

  const openReviewModal = () => {
    setReviewError("");
    setSourceCode("");
    setReviewType("static");
    setSelectedProject(projects[0]?.id || "");
    setShowReviewModal(true);
  };

  const closeReviewModal = () => {
    if (submitting) return;

    setShowReviewModal(false);
    setReviewError("");
  };

  const handleCreateReview = async (e) => {
    e.preventDefault();

    setReviewError("");

    if (!selectedProject) {
      setReviewError("Please select a project.");
      return;
    }

    if (!sourceCode.trim()) {
      setReviewError("Please enter source code for analysis.");
      return;
    }

    setSubmitting(true);

    try {
      const createResponse = await api.post("/reviews/", {
        project: selectedProject,
        source_code: sourceCode,
        review_type: reviewType,
      });

      const reviewId = createResponse.data?.id;

      if (!reviewId) {
        throw new Error(
          "Review was created, but the server did not return a review ID."
        );
      }

      try {
        await api.post(`/reviews/${reviewId}/start/`);
      } catch (startError) {
        console.error("Review start error:", startError);

        setShowReviewModal(false);

        navigate(`/code-reviews/${reviewId}`, {
          state: {
            startError:
              startError.response?.data?.detail ||
              "Review was created but could not be started.",
          },
        });

        return;
      }

      setShowReviewModal(false);
      navigate(`/code-reviews/${reviewId}`);
    } catch (err) {
      console.error("Create review error:", err);

      setReviewError(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          err.message ||
          "Unable to create code review. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b1020] text-white">

      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-white/10 bg-[#10172a] p-5 md:flex">

          <div className="mb-10 flex items-center gap-3">
            <ShieldCheck size={30} className="text-blue-400" />
            <span className="text-xl font-bold">CodeGuard</span>
          </div>

          <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
            Workspace
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = item.label === "Dashboard";

              return (
                <Link
                  key={item.label}
                  to={item.path}
                  className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition ${
                    active
                      ? "bg-blue-600 text-white"
                      : "text-gray-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto border-t border-white/10 pt-5">
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-gray-400 hover:bg-red-500/10 hover:text-red-400"
            >
              <LogOut size={19} />
              Logout
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1">

          {/* Header */}
          <header className="flex h-20 items-center justify-between border-b border-white/10 px-5 md:px-8">
            <div>
              <h1 className="text-lg font-semibold">Dashboard</h1>
              <p className="text-xs text-gray-500">
                Code review workspace
              </p>
            </div>

            <div className="flex items-center gap-4">
              <button className="text-gray-400 hover:text-white">
                <Search size={20} />
              </button>

              <button className="text-gray-400 hover:text-white">
                <Bell size={20} />
              </button>

              <div className="relative" ref={profileMenuRef}>
                <button
                  type="button"
                  onClick={() => setShowProfileMenu((previous) => !previous)}
                  aria-label="Open profile menu"
                  aria-expanded={showProfileMenu}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 font-semibold text-white transition hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  {profileInitials || "U"}
                </button>

                {showProfileMenu && (
                  <div className="absolute right-0 top-14 z-50 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-white/10 bg-[#111a2e] shadow-2xl">
                    {/* Profile Header */}
                    <div className="border-b border-white/10 p-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-600 text-lg font-bold">
                          {profileInitials || "U"}
                        </div>

                        <div className="min-w-0">
                          <h3 className="truncate font-semibold text-white">
                            {displayName}
                          </h3>

                          <p className="truncate text-sm text-gray-400">
                            @{user?.username || "username"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* User Details */}
                    <div className="space-y-4 p-5">
                      <div className="flex items-start gap-3">
                        <UserRound size={18} className="mt-0.5 text-blue-400" />

                        <div className="min-w-0">
                          <p className="text-xs text-gray-500">Full Name</p>
                          <p className="break-words text-sm text-gray-200">
                            {displayName}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Mail size={18} className="mt-0.5 text-blue-400" />

                        <div className="min-w-0">
                          <p className="text-xs text-gray-500">Email Address</p>
                          <p className="break-all text-sm text-gray-200">
                            {user?.email || "Not provided"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <ShieldCheck size={18} className="mt-0.5 text-blue-400" />

                        <div>
                          <p className="text-xs text-gray-500">Account ID</p>
                          <p className="text-sm text-gray-200">
                            {user?.id ?? "Unavailable"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <CalendarDays size={18} className="mt-0.5 text-blue-400" />

                        <div>
                          <p className="text-xs text-gray-500">Member Since</p>
                          <p className="text-sm text-gray-200">
                            {user?.date_joined
                              ? new Date(user.date_joined).toLocaleDateString()
                              : "Unavailable"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-white/10 pt-4">
                        <span className="text-sm text-gray-400">
                          Account Status
                        </span>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            user?.is_active
                              ? "bg-green-500/10 text-green-400"
                              : "bg-red-500/10 text-red-400"
                          }`}
                        >
                          {user?.is_active ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </div>

                    {/* Logout */}
                    <div className="border-t border-white/10 p-3">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-red-400 transition hover:bg-red-500/10"
                      >
                        <LogOut size={18} />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>

          <div className="p-5 md:p-8">

            {/* Welcome Section */}
            <section className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold">
                  Welcome to CodeGuard
                </h2>

                <p className="mt-2 text-sm text-gray-400">
                  Monitor your projects and code quality from one workspace.
                </p>
              </div>

              <button
                onClick={openReviewModal}
                disabled={projects.length === 0}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus size={18} />
                New Code Review
              </button>
            </section>

            {/* Error Message */}
            {error && (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                <span>{error}</span>

                <button
                  onClick={loadDashboardData}
                  className="flex items-center gap-2"
                >
                  <RefreshCw size={15} />
                  Retry
                </button>
              </div>
            )}

            {/* Statistics */}
            <section className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.title}
                    className="rounded-xl border border-white/10 bg-[#111a2e] p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-400">
                        {stat.title}
                      </span>

                      <div className={`rounded-lg p-2 ${stat.background}`}>
                        <Icon size={20} className={stat.color} />
                      </div>
                    </div>

                    <p className="mt-5 text-3xl font-bold">
                      {loading ? "—" : stat.value}
                    </p>
                  </div>
                );
              })}
            </section>

            {/* Projects and Reviews */}
            <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">

              {/* Projects */}
              <div className="rounded-xl border border-white/10 bg-[#111a2e]">
                <div className="flex items-center justify-between border-b border-white/10 p-5">
                  <h3 className="font-semibold">Your Projects</h3>

                  <Link
                    to="/projects"
                    className="text-sm text-blue-400 hover:text-blue-300"
                  >
                    View all
                  </Link>
                </div>

                <div className="p-5">
                  {loading ? (
                    <p className="text-sm text-gray-500">
                      Loading projects...
                    </p>
                  ) : projects.length === 0 ? (
                    <div className="py-8 text-center">
                      <FolderKanban
                        className="mx-auto mb-3 text-gray-500"
                        size={32}
                      />

                      <p className="text-sm text-gray-400">
                        No projects found.
                      </p>

                      <Link
                        to="/projects"
                        className="mt-3 inline-block text-sm text-blue-400"
                      >
                        Create your first project
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {projects.slice(0, 5).map((project) => (
                        <div
                          key={project.id}
                          className="flex items-center gap-3 rounded-lg border border-white/5 p-3"
                        >
                          <div className="rounded-lg bg-blue-500/10 p-3">
                            <Code2 className="text-blue-400" size={20} />
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">
                              {project.name}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              {project.language || "Language not specified"}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Reviews */}
              <div className="rounded-xl border border-white/10 bg-[#111a2e]">
                <div className="flex items-center justify-between border-b border-white/10 p-5">
                  <h3 className="font-semibold">Recent Reviews</h3>

                  <Link
                    to="/code-reviews"
                    className="text-sm text-blue-400 hover:text-blue-300"
                  >
                    View history
                  </Link>
                </div>

                <div className="p-5">
                  {loading ? (
                    <p className="text-sm text-gray-500">
                      Loading reviews...
                    </p>
                  ) : reviews.length === 0 ? (
                    <div className="py-8 text-center">
                      <GitPullRequest
                        className="mx-auto mb-3 text-gray-500"
                        size={32}
                      />

                      <p className="text-sm text-gray-400">
                        No code reviews yet.
                      </p>

                      <button
                        onClick={openReviewModal}
                        className="mt-3 text-sm text-blue-400"
                      >
                        Start your first review
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {reviews.slice(0, 5).map((review) => (
                        <Link
                          key={review.id}
                          to={`/code-reviews/${review.id}`}
                          className="flex items-center justify-between gap-3 rounded-lg border border-white/5 p-3 transition hover:bg-white/5"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">
                              {review.project_name ||
                                review.project?.name ||
                                "Code Review"}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              {review.review_type || "Review"}
                            </p>
                          </div>

                          <span
                            className={`shrink-0 rounded-full px-3 py-1 text-xs ${
                              review.status === "completed"
                                ? "bg-green-500/10 text-green-400"
                                : review.status === "running"
                                ? "bg-blue-500/10 text-blue-400"
                                : review.status === "failed"
                                ? "bg-red-500/10 text-red-400"
                                : "bg-yellow-500/10 text-yellow-400"
                            }`}
                          >
                            {review.status || "pending"}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Bottom Status */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#111a2e] p-5">
              <div className="flex items-center gap-3">
                <Clock3 className="text-blue-400" size={20} />

                <div>
                  <p className="text-sm font-medium">Review Activity</p>

                  <p className="text-xs text-gray-500">
                    {runningReviews} reviews currently running
                  </p>
                </div>
              </div>

              <button
                onClick={loadDashboardData}
                disabled={loading}
                className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm text-gray-300 hover:bg-white/5 disabled:opacity-50"
              >
                <RefreshCw
                  size={15}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh Data
              </button>
            </div>
          </div>
        </main>
      </div>

      {/* New Code Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4">

          <div className="my-8 w-full max-w-2xl rounded-2xl border border-white/10 bg-[#111a2e] shadow-2xl">

            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/10 p-5">
              <div>
                <h2 className="text-xl font-bold">
                  New Code Review
                </h2>

                <p className="mt-1 text-sm text-gray-400">
                  Submit source code for analysis.
                </p>
              </div>

              <button
                onClick={closeReviewModal}
                disabled={submitting}
                className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Form */}
            <form
              onSubmit={handleCreateReview}
              className="space-y-5 p-5"
            >

              {/* Project Selection */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Select Project
                </label>

                <select
                  value={selectedProject}
                  onChange={(e) => setSelectedProject(e.target.value)}
                  required
                  disabled={submitting}
                  className="w-full rounded-lg border border-slate-700 bg-[#0b1020] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                >
                  <option value="">Choose a project</option>

                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name} ({project.language || "Unknown"})
                    </option>
                  ))}
                </select>
              </div>

              {/* Review Type */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Review Type
                </label>

                <select
                  value={reviewType}
                  onChange={(e) => setReviewType(e.target.value)}
                  disabled={submitting}
                  className="w-full rounded-lg border border-slate-700 bg-[#0b1020] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                >
                  <option value="static">Static Analysis</option>
                  <option value="ai">AI Analysis</option>
                  <option value="hybrid">Hybrid Analysis</option>
                </select>
              </div>

              {/* Source Code */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Source Code
                </label>

                <textarea
                  value={sourceCode}
                  onChange={(e) => setSourceCode(e.target.value)}
                  disabled={submitting}
                  required
                  rows={12}
                  placeholder={`# Paste your source code here

def calculate_total(items):
    return sum(items)

result = calculate_total([10, 20])
print(result)`}
                  className="w-full resize-y rounded-lg border border-slate-700 bg-[#0b1020] p-4 font-mono text-sm text-green-300 outline-none placeholder:text-slate-600 focus:border-blue-500"
                />

                <p className="mt-2 text-xs text-gray-500">
                  Paste the code you want CodeGuard to analyze.
                </p>
              </div>

              {/* Error */}
              {reviewError && (
                <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                  {reviewError}
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-col-reverse justify-end gap-3 border-t border-white/10 pt-5 sm:flex-row">
                <button
                  type="button"
                  onClick={closeReviewModal}
                  disabled={submitting}
                  className="rounded-lg border border-slate-700 px-5 py-3 text-sm text-gray-300 hover:bg-white/5 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting || projects.length === 0}
                  className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Creating Review...
                    </>
                  ) : (
                    <>
                      <Play size={17} />
                      Start Code Review
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
