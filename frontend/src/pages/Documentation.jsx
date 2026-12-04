
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  Terminal,
  UserPlus,
  FolderPlus,
  Code2,
  Search,
  BrainCircuit,
  FileText,
  ArrowRight,
  CheckCircle2,
  BookOpen,
  Server,
  Database,
} from "lucide-react";

function Documentation() {
  const sections = [
    { id: "overview", title: "Overview" },
    { id: "requirements", title: "Requirements" },
    { id: "installation", title: "Installation" },
    { id: "account", title: "Create an Account" },
    { id: "project", title: "Create a Project" },
    { id: "review", title: "Submit Code for Review" },
    { id: "results", title: "Understand Review Results" },
  ];

  const steps = [
    {
      number: "01",
      title: "Create an account",
      description:
        "Open the Sign Up page, enter your full name, username, email address and password, then create your account.",
      icon: UserPlus,
    },
    {
      number: "02",
      title: "Create a project",
      description:
        "Sign in to your workspace, open Projects and create a project. Select the supported programming language.",
      icon: FolderPlus,
    },
    {
      number: "03",
      title: "Submit your code",
      description:
        "Open Code Reviews, select your project, provide source code and choose the available review type.",
      icon: Code2,
    },
    {
      number: "04",
      title: "Inspect findings",
      description:
        "Open the completed review to inspect detected issues, severity, summary and suggested corrected code.",
      icon: Search,
    },
  ];

  return (
    <div className="min-h-screen bg-[#0b1020] text-white">

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0b1020]/95 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
          <Link to="/" className="flex items-center gap-2">
            <ShieldCheck size={32} className="text-blue-400" />
            <span className="text-xl font-bold">CodeGuard</span>
          </Link>

          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="text-sm text-gray-400 transition hover:text-white"
            >
              Home
            </Link>

            <Link
              to="/contact"
              className="text-sm text-gray-400 transition hover:text-white"
            >
              Contact
            </Link>

            <Link
              to="/login"
              className="rounded-lg px-4 py-2 text-sm font-medium text-gray-300 hover:text-white"
            >
              Sign In
            </Link>

            <Link
              to="/register"
              className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold transition hover:bg-blue-500"
            >
              Get Started
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="border-b border-white/10 bg-[#10182a]">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-2 text-sm text-blue-300">
              <BookOpen size={16} />
              CodeGuard Documentation
            </div>

            <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
              Documentation &
              <span className="block text-blue-400">
                Developer Guide
              </span>
            </h1>

            <p className="mt-6 text-base leading-8 text-gray-400 sm:text-lg">
              Learn how to set up CodeGuard, create projects, submit
              source code for analysis and understand your code review
              results.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold transition hover:bg-blue-500"
              >
                Get Started
                <ArrowRight size={18} />
              </Link>

              <Link
                to="/"
                className="rounded-lg border border-white/15 px-6 py-3 font-semibold text-gray-300 transition hover:bg-white/5"
              >
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Documentation Content */}
      <main className="mx-auto grid max-w-7xl gap-12 px-6 py-16 lg:grid-cols-[260px_1fr] lg:px-10">

        {/* Sidebar */}
        <aside className="h-fit rounded-xl border border-white/10 bg-[#111a2e] p-5 lg:sticky lg:top-28">
          <h2 className="mb-5 text-sm font-bold uppercase tracking-wider text-gray-400">
            On this page
          </h2>

          <nav className="flex flex-col gap-3">
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="text-sm text-gray-400 transition hover:text-blue-400"
              >
                {section.title}
              </a>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <div className="min-w-0 space-y-16">

          {/* Overview */}
          <section id="overview" className="scroll-mt-28">
            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-blue-400">
              Introduction
            </p>

            <h2 className="text-3xl font-bold">What is CodeGuard?</h2>

            <p className="mt-5 leading-8 text-gray-400">
              CodeGuard is an Enterprise AI Code Review Platform that
              combines AI-assisted code review and static code analysis
              in one developer workspace.
            </p>

            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-[#111a2e] p-5">
                <BrainCircuit className="mb-4 text-blue-400" size={27} />
                <h3 className="font-semibold">AI-Assisted Review</h3>
                <p className="mt-2 text-sm leading-6 text-gray-400">
                  Uses an AI review engine to identify potential
                  problems and suggest improvements.
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#111a2e] p-5">
                <Search className="mb-4 text-blue-400" size={27} />
                <h3 className="font-semibold">Static Analysis</h3>
                <p className="mt-2 text-sm leading-6 text-gray-400">
                  Analyzes supported Python and JavaScript source code
                  using language-specific analyzers.
                </p>
              </div>
            </div>
          </section>

          {/* Requirements */}
          <section id="requirements" className="scroll-mt-28">
            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-blue-400">
              Before You Begin
            </p>

            <h2 className="text-3xl font-bold">System Requirements</h2>

            <p className="mt-4 leading-7 text-gray-400">
              For local development, prepare the following tools and
              configuration.
            </p>

            <div className="mt-6 space-y-3">
              {[
                ["Python", "Python 3.11 environment used during development."],
                ["Node.js and npm", "Required to run the React + Vite frontend."],
                ["Database", "SQLite is configured as the development database."],
                ["Gemini API", "A valid Gemini API key is required for AI-assisted reviews."],
              ].map(([title, description]) => (
                <div
                  key={title}
                  className="flex gap-4 rounded-xl border border-white/10 bg-[#111a2e] p-5"
                >
                  <CheckCircle2 className="mt-1 shrink-0 text-blue-400" size={19} />
                  <div>
                    <h3 className="font-semibold">{title}</h3>
                    <p className="mt-1 text-sm leading-6 text-gray-400">
                      {description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Installation */}
          <section id="installation" className="scroll-mt-28">
            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-blue-400">
              Setup
            </p>

            <h2 className="text-3xl font-bold">Installation & Setup</h2>

            <p className="mt-4 leading-7 text-gray-400">
              Follow these commands from your project directory to
              prepare the development environment.
            </p>

            <div className="mt-7 space-y-6">
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Terminal size={20} className="text-blue-400" />
                  <h3 className="font-semibold">1. Backend Setup</h3>
                </div>

                <pre className="overflow-x-auto rounded-xl border border-white/10 bg-[#080d19] p-5 text-sm leading-7 text-green-300"><code>{`# Activate virtual environment
venv\\Scripts\\Activate.ps1

# Install dependencies
pip install -r requirements.txt

# Apply database migrations
python manage.py migrate

# Start Django server
python manage.py runserver`}</code></pre>
              </div>

              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Code2 size={20} className="text-blue-400" />
                  <h3 className="font-semibold">2. Frontend Setup</h3>
                </div>

                <pre className="overflow-x-auto rounded-xl border border-white/10 bg-[#080d19] p-5 text-sm leading-7 text-green-300"><code>{`# Open frontend directory
cd frontend

# Install packages
npm install

# Start development server
npm run dev`}</code></pre>
              </div>

              <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-5">
                <div className="flex items-center gap-2">
                  <Server size={20} className="text-blue-400" />
                  <h3 className="font-semibold">Development URLs</h3>
                </div>

                <p className="mt-3 text-sm text-gray-400">
                  Frontend: http://localhost:5173
                </p>
                <p className="mt-2 text-sm text-gray-400">
                  Backend: http://127.0.0.1:8000
                </p>
              </div>
            </div>
          </section>

          {/* Account */}
          <section id="account" className="scroll-mt-28">
            <h2 className="text-3xl font-bold">Create an Account</h2>

            <p className="mt-4 leading-7 text-gray-400">
              A CodeGuard account is required to access the private
              development workspace.
            </p>

            <ol className="mt-6 space-y-4">
              {[
                "Open the Sign Up page.",
                "Enter your full name, username and email address.",
                "Create a password that meets the password requirements.",
                "Confirm your password and submit the registration form.",
                "After registration, sign in with your account credentials.",
              ].map((item, index) => (
                <li key={item} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-500/15 text-sm font-bold text-blue-400">
                    {index + 1}
                  </span>
                  <p className="pt-1 text-sm leading-6 text-gray-400">{item}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* Project */}
          <section id="project" className="scroll-mt-28">
            <h2 className="text-3xl font-bold">Create a Project</h2>

            <p className="mt-4 leading-7 text-gray-400">
              Projects organize the code you want to review.
            </p>

            <div className="mt-6 rounded-xl border border-white/10 bg-[#111a2e] p-6">
              <FolderPlus size={27} className="mb-4 text-blue-400" />

              <ol className="space-y-3 text-sm leading-6 text-gray-400">
                <li>1. Sign in to your CodeGuard account.</li>
                <li>2. Open the Projects section.</li>
                <li>3. Select the option to create a new project.</li>
                <li>4. Enter a project name.</li>
                <li>5. Select the source type and supported language.</li>
                <li>6. Save the project.</li>
              </ol>

              <p className="mt-5 border-t border-white/10 pt-4 text-xs leading-6 text-gray-500">
                Supported languages currently include Python,
                JavaScript and mixed projects.
              </p>
            </div>
          </section>

          {/* Review */}
          <section id="review" className="scroll-mt-28">
            <h2 className="text-3xl font-bold">Submit Code for Review</h2>

            <p className="mt-4 leading-7 text-gray-400">
              CodeGuard provides different review approaches depending
              on the selected review type.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {[
                ["Static", "Runs the available static analysis."],
                ["AI", "Uses AI-assisted code review."],
                ["Hybrid", "Combines static analysis and AI review."],
              ].map(([title, description]) => (
                <div
                  key={title}
                  className="rounded-xl border border-white/10 bg-[#111a2e] p-5"
                >
                  <h3 className="font-semibold text-blue-400">{title}</h3>
                  <p className="mt-3 text-sm leading-6 text-gray-400">
                    {description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-xl border border-white/10 bg-[#111a2e] p-6">
              <h3 className="mb-4 font-semibold">Review workflow</h3>
              <div className="space-y-3">
                {steps.slice(1).map((step) => {
                  const Icon = step.icon;
                  return (
                    <div key={step.number} className="flex gap-3">
                      <Icon className="mt-1 shrink-0 text-blue-400" size={19} />
                      <p className="text-sm leading-6 text-gray-400">
                        {step.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Results */}
          <section id="results" className="scroll-mt-28">
            <h2 className="text-3xl font-bold">Understand Review Results</h2>

            <p className="mt-4 leading-7 text-gray-400">
              After a review has been processed, open its details to
              inspect the available analysis information.
            </p>

            <div className="mt-6 space-y-4">
              {[
                ["Findings", "Detected potential issues and their associated details."],
                ["Severity", "The severity classification assigned to findings."],
                ["Summary", "A concise overview of the review results."],
                ["Corrected Code", "Suggested corrected code when provided by the review engine."],
              ].map(([title, description]) => (
                <div
                  key={title}
                  className="rounded-xl border border-white/10 bg-[#111a2e] p-5"
                >
                  <h3 className="font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-gray-400">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Final CTA */}
          <section className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-8 text-center sm:p-12">
            <FileText size={38} className="mx-auto text-blue-400" />

            <h2 className="mt-5 text-2xl font-bold sm:text-3xl">
              Ready to Start with CodeGuard?
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-gray-400">
              Create your account and explore the CodeGuard code review
              workspace.
            </p>

            <Link
              to="/register"
              className="mt-7 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold transition hover:bg-blue-500"
            >
              Create Your Account
              <ArrowRight size={18} />
            </Link>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#080d19]">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-6 py-9 sm:flex-row sm:items-center sm:justify-between lg:px-10">
          <Link to="/" className="flex items-center gap-2 font-bold">
            <ShieldCheck className="text-blue-400" size={26} />
            CodeGuard
          </Link>

          <p className="text-sm text-gray-500">
            Enterprise AI Code Review Platform.
          </p>

          <div className="flex gap-5 text-sm text-gray-400">
            <Link to="/" className="hover:text-white">Home</Link>
            <Link to="/contact" className="hover:text-white">Contact</Link>
            <Link to="/login" className="hover:text-white">Sign In</Link>
          </div>
        </div>

        <div className="border-t border-white/5 py-5 text-center text-xs text-gray-600">
          © {new Date().getFullYear()} CodeGuard. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

export default Documentation;
