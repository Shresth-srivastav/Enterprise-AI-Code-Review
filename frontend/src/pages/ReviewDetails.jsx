
import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  AlertTriangle,
  ShieldAlert,
  Info,
  CheckCircle,
  Loader2,
  ShieldCheck,
  LayoutDashboard,
  FolderOpen,
  Code2,
  History,
  LogOut,
  FileCode2,
  Clock,
  Copy,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function ReviewDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchReview = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/reviews/${id}/`);
        setReview(response.data);
      } catch (err) {
        console.error("Failed to load review:", err);

        setError(
          err.response?.data?.detail ||
          "Unable to load review details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchReview();
  }, [id]);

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

  const getSeverityStyle = (severity) => {
    const value = (severity || "").toLowerCase();

    if (value === "critical") {
      return {
        badge: "border-red-500/30 bg-red-500/10 text-red-400",
        icon: ShieldAlert,
      };
    }

    if (value === "high") {
      return {
        badge: "border-orange-500/30 bg-orange-500/10 text-orange-400",
        icon: AlertTriangle,
      };
    }

    if (value === "medium") {
      return {
        badge: "border-yellow-500/30 bg-yellow-500/10 text-yellow-400",
        icon: AlertTriangle,
      };
    }

    return {
      badge: "border-blue-500/30 bg-blue-500/10 text-blue-400",
      icon: Info,
    };
  };

  const getStatusStyle = (status) => {
    const value = (status || "").toLowerCase();

    if (value === "completed") {
      return "bg-green-500/10 text-green-400";
    }

    if (value === "failed") {
      return "bg-red-500/10 text-red-400";
    }

    if (value === "running") {
      return "bg-blue-500/10 text-blue-400";
    }

    return "bg-yellow-500/10 text-yellow-400";
  };

  const handleCopyCode = async () => {
    if (!review?.corrected_code) return;

    try {
      await navigator.clipboard.writeText(review.corrected_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Unable to copy code:", err);
    }
  };

  const findings = Array.isArray(review?.findings)
    ? review.findings
    : [];

  const totalFindings = findings.length;

  const criticalCount = findings.filter(
    (item) =>
      (item.severity || item.level || "").toLowerCase() === "critical"
  ).length;

  const highCount = findings.filter(
    (item) =>
      (item.severity || item.level || "").toLowerCase() === "high"
  ).length;

  const mediumCount = findings.filter(
    (item) =>
      (item.severity || item.level || "").toLowerCase() === "medium"
  ).length;

  const lowCount = findings.filter((item) =>
    ["low", "info"].includes(
      (item.severity || item.level || "info").toLowerCase()
    )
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
            <h2 className="font-semibold">Review Details</h2>
            <p className="text-xs text-slate-500">
              Code analysis workspace
            </p>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-sm font-bold">
            CG
          </div>
        </header>

        {/* Page Content */}
        <section className="space-y-6 p-6 md:p-8">

          {/* Back Navigation */}
          <button
            onClick={() => navigate("/code-reviews")}
            className="flex items-center gap-2 text-sm text-slate-400 transition hover:text-blue-400"
          >
            <ArrowLeft size={17} />
            Back to Code Reviews
          </button>

          {/* Loading State */}
          {loading && (
            <div className="flex min-h-[350px] items-center justify-center gap-3 rounded-xl border border-slate-800 bg-[#111a2e] text-slate-400">
              <Loader2 size={22} className="animate-spin" />
              Loading review details...
            </div>
          )}

          {/* Error State */}
          {!loading && error && (
            <div className="rounded-xl border border-red-900 bg-red-950/30 p-6">
              <div className="flex items-center gap-3 text-red-400">
                <AlertTriangle size={22} />
                <h2 className="font-semibold">Unable to Load Review</h2>
              </div>

              <p className="mt-3 text-sm text-slate-300">
                {error}
              </p>

              <button
                onClick={() => window.location.reload()}
                className="mt-4 rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-400 hover:bg-red-500/20"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Review Data */}
          {!loading && !error && review && (
            <>
              {/* Review Overview */}
              <div className="rounded-xl border border-slate-800 bg-[#111a2e] p-6">

                <div className="flex flex-col justify-between gap-4 sm:flex-row">
                  <div>
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-blue-500/10 p-2">
                        <FileCode2
                          size={24}
                          className="text-blue-400"
                        />
                      </div>

                      <div>
                        <h1 className="text-2xl font-bold text-white">
                          {review.project_name ||
                            review.project?.name ||
                            "Code Review"}
                        </h1>

                        <p className="mt-1 text-sm text-slate-400">
                          {review.review_type || "static"} analysis
                        </p>
                      </div>
                    </div>

                    <p className="mt-4 break-all text-xs text-slate-500">
                      Review ID: {review.id}
                    </p>
                  </div>

                  <span
                    className={`h-fit w-fit rounded-full px-4 py-2 text-xs font-semibold capitalize ${getStatusStyle(review.status)}`}
                  >
                    {review.status || "Unknown"}
                  </span>
                </div>

                {/* Statistics */}
                <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

                  <div className="rounded-lg border border-slate-800 bg-[#0b1020] p-5">
                    <p className="text-sm text-slate-400">
                      Total Findings
                    </p>
                    <p className="mt-2 text-3xl font-bold text-white">
                      {totalFindings}
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-800 bg-[#0b1020] p-5">
                    <p className="text-sm text-slate-400">
                      Review Status
                    </p>
                    <p className="mt-2 text-xl font-semibold capitalize text-green-400">
                      {review.status || "Unknown"}
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-800 bg-[#0b1020] p-5">
                    <p className="text-sm text-slate-400">
                      Created At
                    </p>
                    <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-white">
                      <Clock size={15} className="text-blue-400" />
                      {review.created_at
                        ? new Date(review.created_at).toLocaleString()
                        : "Unavailable"}
                    </p>
                  </div>

                </div>
              </div>

              {/* Severity Overview */}
              <div className="rounded-xl border border-slate-800 bg-[#111a2e] p-6">
                <h2 className="mb-5 text-lg font-semibold">
                  Severity Overview
                </h2>

                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">

                  <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-4">
                    <p className="text-sm text-red-400">Critical</p>
                    <p className="mt-2 text-2xl font-bold text-white">
                      {criticalCount}
                    </p>
                  </div>

                  <div className="rounded-lg border border-orange-500/20 bg-orange-500/5 p-4">
                    <p className="text-sm text-orange-400">High</p>
                    <p className="mt-2 text-2xl font-bold text-white">
                      {highCount}
                    </p>
                  </div>

                  <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-4">
                    <p className="text-sm text-yellow-400">Medium</p>
                    <p className="mt-2 text-2xl font-bold text-white">
                      {mediumCount}
                    </p>
                  </div>

                  <div className="rounded-lg border border-blue-500/20 bg-blue-500/5 p-4">
                    <p className="text-sm text-blue-400">Low / Info</p>
                    <p className="mt-2 text-2xl font-bold text-white">
                      {lowCount}
                    </p>
                  </div>

                </div>
              </div>

              {/* Detected Issues */}
              <div className="rounded-xl border border-slate-800 bg-[#111a2e] p-6">

                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-white">
                      Detected Issues
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Findings identified during code analysis.
                    </p>
                  </div>

                  <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-400">
                    {totalFindings} Issues
                  </span>
                </div>

                {findings.length === 0 ? (
                  <div className="py-10 text-center">
                    <CheckCircle
                      size={42}
                      className="mx-auto mb-3 text-green-400"
                    />
                    <h3 className="font-semibold text-white">
                      No Findings Detected
                    </h3>
                    <p className="mt-2 text-sm text-slate-400">
                      No issues were identified in this review.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {findings.map((finding, index) => {
                      const severity =
                        finding.severity || finding.level || "info";

                      const severityStyle =
                        getSeverityStyle(severity);

                      const SeverityIcon = severityStyle.icon;

                      return (
                        <div
                          key={finding.id || index}
                          className="rounded-xl border border-slate-700 bg-[#0d1528] p-5 transition hover:border-slate-600"
                        >

                          <div className="flex flex-wrap items-center justify-between gap-3">

                            <div className="flex items-center gap-3">
                              <div className="rounded-lg bg-slate-800 p-2">
                                <SeverityIcon
                                  size={19}
                                  className="text-slate-300"
                                />
                              </div>

                              <div>
                                <h3 className="font-semibold text-white">
                                  {finding.title ||
                                    finding.rule_id ||
                                    finding.code ||
                                    `Finding ${index + 1}`}
                                </h3>

                                <p className="mt-1 text-xs text-slate-500">
                                  Finding #{index + 1}
                                </p>
                              </div>
                            </div>

                            <span
                              className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${severityStyle.badge}`}
                            >
                              {severity}
                            </span>

                          </div>

                          <p className="mt-4 text-sm leading-6 text-slate-300">
                            {finding.message ||
                              finding.description ||
                              "No description available."}
                          </p>

                          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-slate-800 pt-4 text-xs text-slate-500">
                            <span>
                              File: {finding.file_path || finding.file || "N/A"}
                            </span>

                            <span>
                              Line: {finding.line_number ?? finding.line ?? "N/A"}
                            </span>

                            {finding.rule_id && (
                              <span>
                                Rule: {finding.rule_id}
                              </span>
                            )}
                          </div>

                          {(finding.recommendation ||
                            finding.suggestion ||
                            finding.recommendation_text) && (
                            <div className="mt-4 rounded-lg border border-blue-500/10 bg-blue-500/5 p-4">

                              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-blue-400">
                                <Info size={16} />
                                Recommendation
                              </div>

                              <p className="text-sm leading-6 text-slate-300">
                                {finding.recommendation ||
                                  finding.suggestion ||
                                  finding.recommendation_text}
                              </p>

                            </div>
                          )}

                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Review Summary */}
              {review.summary && (
                <div className="rounded-xl border border-slate-800 bg-[#111a2e] p-6">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="rounded-lg bg-purple-500/10 p-2">
                      <Info size={20} className="text-purple-400" />
                    </div>

                    <h2 className="text-lg font-semibold text-white">
                      Review Summary
                    </h2>
                  </div>

                  <p className="whitespace-pre-wrap text-sm leading-7 text-slate-300">
                    {review.summary}
                  </p>
                </div>
              )}

              {/* Corrected Code */}
              {review.corrected_code && (
                <div className="rounded-xl border border-slate-800 bg-[#111a2e] p-6">

                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-green-500/10 p-2">
                        <FileCode2
                          size={20}
                          className="text-green-400"
                        />
                      </div>

                      <div>
                        <h2 className="text-lg font-semibold text-white">
                          Corrected Code
                        </h2>
                        <p className="text-xs text-slate-500">
                          Suggested corrected source code
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={handleCopyCode}
                      className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800"
                    >
                      <Copy size={15} />
                      {copied ? "Copied!" : "Copy Code"}
                    </button>
                  </div>

                  <div className="overflow-hidden rounded-lg border border-slate-800 bg-[#080e1c]">
                    <div className="flex items-center gap-2 border-b border-slate-800 px-4 py-3">
                      <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-green-400" />

                      <span className="ml-2 text-xs text-slate-500">
                        corrected_code
                      </span>
                    </div>

                    <pre className="max-h-[500px] overflow-auto p-5 text-sm leading-7 text-green-300">
                      <code>{review.corrected_code}</code>
                    </pre>
                  </div>

                </div>
              )}

            </>
          )}

        </section>
      </main>
    </div>
  );
}

export default ReviewDetails;
