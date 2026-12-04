
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  LayoutDashboard,
  FolderOpen,
  Code2,
  History,
  LogOut,
  Plus,
  Search,
  RefreshCw,
  Upload,
  X,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import projectService from "../services/projectService";

function Projects() {
  const { logout } = useAuth();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: "",
    language: "python",
    source_type: "upload",
    github_url: "",
    default_branch: "main",
  });

  const loadProjects = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await projectService.getProjects();
      setProjects(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to load projects."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const filteredProjects = projects.filter((project) =>
    project.name?.toLowerCase().includes(search.toLowerCase())
  );

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCreateProject = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const payload = {
        name: form.name.trim(),
        language: form.language,
        source_type: form.source_type,
      };

      if (form.source_type === "github") {
        payload.github_url = form.github_url.trim();
        payload.default_branch = form.default_branch.trim() || "main";
      }

      await projectService.createProject(payload);

      setForm({
        name: "",
        language: "python",
        source_type: "upload",
        github_url: "",
        default_branch: "main",
      });

      setShowModal(false);
      await loadProjects();
    } catch (err) {
      const data = err.response?.data;

      setError(
        typeof data === "object"
          ? Object.entries(data)
              .map(([field, messages]) =>
                `${field}: ${
                  Array.isArray(messages)
                    ? messages.join(", ")
                    : String(messages)
                }`
              )
              .join(" | ")
          : "Unable to create project."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const navigation = [
    { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { label: "Projects", icon: FolderOpen, path: "/projects" },
    { label: "Code Reviews", icon: Code2, path: "/code-reviews" },
    { label: "Review History", icon: History, path: "/history" },
  ];

  return (
    <div className="flex min-h-screen bg-[#0b1020] text-white">

      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-white/10 bg-[#10172a] p-5 md:flex md:flex-col">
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
            const active = item.label === "Projects";

            return (
              <Link
                key={item.label}
                to={item.path}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm ${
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
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-gray-400 hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1">

        <header className="flex h-20 items-center justify-between border-b border-white/10 px-5 md:px-8">
          <div>
            <h1 className="text-lg font-semibold">Projects</h1>
            <p className="text-xs text-gray-500">
              Manage your code repositories
            </p>
          </div>

          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 font-semibold">
            CG
          </div>
        </header>

        <div className="p-5 md:p-8">

          <section className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold">Your Projects</h2>
              <p className="mt-2 text-sm text-gray-400">
                Create and manage projects for code analysis.
              </p>
            </div>

            <button
              onClick={() => {
                setError("");
                setShowModal(true);
              }}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold hover:bg-blue-500"
            >
              <Plus size={18} />
              Create Project
            </button>
          </section>

          {error && (
            <div className="mb-6 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
              {error}
            </div>
          )}

          {/* Search */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="relative w-full max-w-md">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
              />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search projects..."
                className="w-full rounded-lg border border-white/10 bg-[#111a2e] py-3 pl-11 pr-4 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <button
              onClick={loadProjects}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-3 text-sm text-gray-300 hover:bg-white/5"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          {/* Project Cards */}
          {loading ? (
            <p className="text-sm text-gray-400">Loading projects...</p>
          ) : filteredProjects.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#111a2e] py-16 text-center">
              <FolderOpen
                size={38}
                className="mx-auto mb-4 text-gray-500"
              />
              <h3 className="font-semibold">No projects found</h3>
              <p className="mt-2 text-sm text-gray-500">
                Create a project to start reviewing your code.
              </p>
              <button
                onClick={() => setShowModal(true)}
                className="mt-5 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold hover:bg-blue-500"
              >
                Create your first project
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 2xl:grid-cols-3">
              {filteredProjects.map((project) => (
                <div
                  key={project.id}
                  className="rounded-xl border border-white/10 bg-[#111a2e] p-5 transition hover:border-blue-500/40"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <div className="rounded-lg bg-blue-500/10 p-3">
                      <Code2 size={23} className="text-blue-400" />
                    </div>

                    <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs text-green-400">
                      Active
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold">
                    {project.name}
                  </h3>

                  <p className="mt-2 text-sm capitalize text-gray-400">
                    {project.language || "Unknown language"}
                  </p>

                  <div className="mt-5 flex items-center gap-2 border-t border-white/10 pt-4 text-xs text-gray-500">
                    {project.source_type === "github" ? (
                      <Code2 size={15} />
                    ) : (
                      <Upload size={15} />
                    )}

                    {project.source_type || "upload"}
                  </div>
                </div>
              ))}
            </div>
          )}

          <p className="mt-6 text-sm text-gray-500">
            {projects.length} project(s) in your workspace
          </p>
        </div>
      </main>

      {/* Create Project Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl border border-white/10 bg-[#111a2e] p-6">

            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">Create New Project</h2>
                <p className="mt-1 text-sm text-gray-400">
                  Add a project to your workspace.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-white"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="space-y-5">

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Project Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter project name"
                  required
                  className="w-full rounded-lg border border-white/10 bg-[#0b1020] px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Programming Language
                </label>
                <select
                  name="language"
                  value={form.language}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-white/10 bg-[#0b1020] px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="python">Python</option>
                  <option value="javascript">JavaScript</option>
                  <option value="mixed">Mixed</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Project Source
                </label>
                <select
                  name="source_type"
                  value={form.source_type}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-white/10 bg-[#0b1020] px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="upload">Upload</option>
                  <option value="github">GitHub</option>
                </select>
              </div>

              {form.source_type === "github" && (
                <>
                  <div>
                    <label className="mb-2 block text-sm text-gray-300">
                      GitHub Repository URL
                    </label>
                    <input
                      type="url"
                      name="github_url"
                      value={form.github_url}
                      onChange={handleChange}
                      placeholder="https://github.com/username/repository"
                      required
                      className="w-full rounded-lg border border-white/10 bg-[#0b1020] px-4 py-3 text-sm outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-gray-300">
                      Default Branch
                    </label>
                    <input
                      type="text"
                      name="default_branch"
                      value={form.default_branch}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-white/10 bg-[#0b1020] px-4 py-3 text-sm outline-none focus:border-blue-500"
                    />
                  </div>
                </>
              )}

              <div className="flex justify-end gap-3 border-t border-white/10 pt-5">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-lg border border-white/10 px-4 py-3 text-sm text-gray-300 hover:bg-white/5"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold hover:bg-blue-500 disabled:opacity-50"
                >
                  {submitting ? "Creating..." : "Create Project"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Projects;
