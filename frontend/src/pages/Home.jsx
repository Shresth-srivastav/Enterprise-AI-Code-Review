
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  Code2,
  BrainCircuit,
  Bug,
  GitBranch,
  ArrowRight,
  CheckCircle2,
  Lock,
  Zap,
  Search,
} from "lucide-react";

function Home() {
  const features = [
    {
      icon: BrainCircuit,
      title: "AI-Powered Code Review",
      description:
        "Use AI-assisted analysis to identify potential problems and receive actionable code improvement suggestions.",
    },
    {
      icon: Search,
      title: "Static Code Analysis",
      description:
        "Analyze Python and JavaScript source code using language-specific static analyzers.",
    },
    {
      icon: ShieldCheck,
      title: "Security Findings",
      description:
        "Highlight potential security issues and understand where your code may need attention.",
    },
    {
      icon: GitBranch,
      title: "Hybrid Review",
      description:
        "Combine static analysis and AI-assisted review in a unified code review workflow.",
    },
    {
      icon: Bug,
      title: "Review Findings",
      description:
        "Inspect detected issues, their severity, summaries, and suggested corrected code.",
    },
    {
      icon: Lock,
      title: "Secure Workspace",
      description:
        "Use authenticated accounts and user-specific project and review workspaces.",
    },
  ];

  const steps = [
    {
      number: "01",
      title: "Create an account",
      description:
        "Register your CodeGuard account and sign in to access your workspace.",
    },
    {
      number: "02",
      title: "Create a project",
      description:
        "Add a project and select its supported programming language.",
    },
    {
      number: "03",
      title: "Submit your code",
      description:
        "Create a code review and choose the available review approach.",
    },
    {
      number: "04",
      title: "Review the findings",
      description:
        "Inspect analysis results, summaries, and suggested corrections.",
    },
  ];

  return (
    <div className="min-h-screen overflow-hidden bg-[#0b1020] text-white">

      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0b1020]/95 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">

          <Link to="/" className="flex items-center gap-2">
            <ShieldCheck size={34} className="text-blue-400" />
            <span className="text-xl font-bold tracking-tight">
              CodeGuard
            </span>
          </Link>

          <div className="hidden items-center gap-8 text-sm text-gray-400 md:flex">
            <a href="#home" className="transition hover:text-white">
              Home
            </a>
            <a href="#about" className="transition hover:text-white">
              About
            </a>
            <a href="#features" className="transition hover:text-white">
              Features
            </a>
            <a href="#how-it-works" className="transition hover:text-white">
              How to Use
            </a>
            <Link to="/documentation" className="transition hover:text-white">
              Documentation
            </Link>
            <Link to="/contact" className="transition hover:text-white">
              Contact
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="hidden rounded-lg px-4 py-2 text-sm font-medium text-gray-300 transition hover:text-white sm:block"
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

      {/* Hero Section */}
      <main>
        <section
          id="home"
          className="relative mx-auto flex max-w-7xl flex-col items-center gap-14 px-6 py-24 lg:flex-row lg:px-10 lg:py-32"
        >
          <div className="pointer-events-none absolute left-1/2 top-10 -z-0 h-96 w-96 -translate-x-1/2 rounded-full bg-blue-600/10 blur-[120px]" />

          <div className="relative z-10 flex-1">

            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-2 text-sm text-blue-300">
              <Zap size={15} />
              Enterprise AI Code Review Platform
            </div>

            <h1 className="max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Write Better Code.
              <span className="mt-2 block text-blue-400">
                Find Issues Earlier.
              </span>
            </h1>

            <p className="mt-7 max-w-2xl text-base leading-8 text-gray-400 sm:text-lg">
              CodeGuard combines AI-assisted code review and static analysis
              to help developers identify potential issues, understand
              findings, and improve code quality.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3.5 font-semibold transition hover:bg-blue-500"
              >
                Get Started
                <ArrowRight size={18} />
              </Link>

              <a
                href="#features"
                className="rounded-lg border border-white/15 px-6 py-3.5 font-semibold text-gray-200 transition hover:border-blue-400 hover:bg-white/5"
              >
                Explore Features
              </a>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm text-gray-400">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-blue-400" />
                AI-assisted review
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-blue-400" />
                Static analysis
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-blue-400" />
                Unified workspace
              </span>
            </div>

          </div>

          {/* Code Preview */}
          <div className="relative z-10 w-full flex-1">
            <div className="rounded-2xl border border-white/10 bg-[#111a2e] p-5 shadow-2xl shadow-blue-950/30 sm:p-7">

              <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <Code2 size={20} className="text-blue-400" />
                  <span className="font-semibold">Code Review</span>
                </div>

                <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs text-green-400">
                  Analysis Preview
                </span>
              </div>

              <div className="space-y-4 font-mono text-sm">
                <div className="rounded-lg bg-[#0b1020] p-4">
                  <p className="mb-3 text-gray-500">
                    # Example source code
                  </p>
                  <p className="text-purple-300">def process_user(user):</p>
                  <p className="pl-5 text-gray-300">
                    return user
                  </p>
                </div>

                <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-4">
                  <div className="mb-2 flex items-center gap-2 text-yellow-400">
                    <Bug size={16} />
                    <span className="font-semibold">Review Finding</span>
                  </div>
                  <p className="text-sm leading-6 text-gray-300">
                    Potential issue detected. Review the source code and
                    evaluate the suggested improvement.
                  </p>
                </div>

                <div className="rounded-lg border border-green-500/20 bg-green-500/5 p-4">
                  <div className="mb-2 flex items-center gap-2 text-green-400">
                    <CheckCircle2 size={16} />
                    <span className="font-semibold">Review Summary</span>
                  </div>
                  <p className="text-sm leading-6 text-gray-300">
                    Review findings and suggested corrections are presented
                    in one workspace.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-gray-500">
                <span>CodeGuard Analysis Interface</span>
                <span>AI + Static Analysis</span>
              </div>

            </div>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="border-y border-white/10 bg-[#10182a]">
          <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
            <div className="mx-auto max-w-3xl text-center">

              <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">
                About CodeGuard
              </p>

              <h2 className="text-3xl font-bold sm:text-4xl">
                A Smarter Approach to Code Review
              </h2>

              <p className="mt-6 text-base leading-8 text-gray-400">
                CodeGuard is an Enterprise AI Code Review Platform designed
                to bring AI-assisted review and static code analysis into
                one organized developer workspace. It helps developers
                inspect code, understand findings, and manage their review
                workflow.
              </p>

            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="mx-auto max-w-7xl px-6 py-24 lg:px-10">

          <div className="mb-14 max-w-2xl">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">
              Platform Capabilities
            </p>

            <h2 className="text-3xl font-bold sm:text-4xl">
              Everything in One Code Review Workspace
            </h2>

            <p className="mt-5 leading-7 text-gray-400">
              Explore the core capabilities available in the CodeGuard platform.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="rounded-xl border border-white/10 bg-[#111a2e] p-7 transition hover:-translate-y-1 hover:border-blue-500/40"
                >
                  <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10">
                    <Icon size={25} className="text-blue-400" />
                  </div>

                  <h3 className="text-lg font-semibold">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-gray-400">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>

        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="border-y border-white/10 bg-[#10182a]"
        >
          <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10">

            <div className="mx-auto mb-14 max-w-2xl text-center">
              <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">
                Getting Started
              </p>

              <h2 className="text-3xl font-bold sm:text-4xl">
                How to Use CodeGuard
              </h2>

              <p className="mt-5 leading-7 text-gray-400">
                Follow these steps to start managing your code reviews.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step) => (
                <div
                  key={step.number}
                  className="rounded-xl border border-white/10 bg-[#111a2e] p-6"
                >
                  <span className="text-3xl font-bold text-blue-400">
                    {step.number}
                  </span>

                  <h3 className="mt-5 font-semibold">
                    {step.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-gray-400">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-12 text-center">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold transition hover:bg-blue-500"
              >
                Start Using CodeGuard
                <ArrowRight size={18} />
              </Link>
            </div>

          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-7xl px-6 py-24 lg:px-10">
          <div className="rounded-2xl border border-blue-500/20 bg-gradient-to-br from-blue-600/15 to-[#111a2e] px-6 py-16 text-center sm:px-12">

            <ShieldCheck size={44} className="mx-auto text-blue-400" />

            <h2 className="mt-6 text-3xl font-bold sm:text-4xl">
              Ready to Review Your Code?
            </h2>

            <p className="mx-auto mt-5 max-w-xl leading-7 text-gray-400">
              Create your account and explore the CodeGuard code review workspace.
            </p>

            <Link
              to="/register"
              className="mt-8 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-7 py-3.5 font-semibold transition hover:bg-blue-500"
            >
              Create Your Account
              <ArrowRight size={18} />
            </Link>

          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#080d19]">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between lg:px-10">

          <Link to="/" className="flex items-center gap-2">
            <ShieldCheck size={27} className="text-blue-400" />
            <span className="font-bold">CodeGuard</span>
          </Link>

          <p className="text-sm text-gray-500">
            Enterprise AI Code Review Platform.
          </p>

          <div className="flex flex-wrap gap-5 text-sm text-gray-400">
            <Link to="/login" className="hover:text-white">
              Sign In
            </Link>
            <Link to="/register" className="hover:text-white">
              Sign Up
            </Link>
            <Link to="/contact" className="hover:text-white">
              Contact
            </Link>
          </div>

        </div>

        <div className="border-t border-white/5 py-5 text-center text-xs text-gray-600">
          © {new Date().getFullYear()} CodeGuard. All rights reserved.
        </div>
      </footer>

    </div>
  );
}

export default Home;
