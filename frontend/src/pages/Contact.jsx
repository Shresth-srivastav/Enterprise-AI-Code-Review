
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  Mail,
  Code2,
  ArrowRight,
  ExternalLink,
  MessageCircle,
} from "lucide-react";

function Contact() {
  const contacts = [
    {
      title: "Email",
      description: "For project-related queries and support.",
      value: "shresthsri73@gmail.com",
      href: "mailto:shresthsri73@gmail.com",
      icon: Mail,
      action: "Send Email",
    },
    {
      title: "LinkedIn",
      description: "Connect with the developer professionally.",
      value: "LinkedIn Profile",
      href: "https://www.linkedin.com/in/shresthsrivastav/",
      icon: MessageCircle,
      action: "Visit LinkedIn",
    },
    {
      title: "GitHub",
      description: "Explore the source code and development work.",
      value: "GitHub Profile",
      href: "https://github.com/Shresth-srivastav",
      icon: Code2,
      action: "Visit GitHub",
    },
  ];

  return (
    <div className="min-h-screen bg-[#0b1020] text-white">

      {/* Navbar */}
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
              to="/documentation"
              className="text-sm text-gray-400 transition hover:text-white"
            >
              Documentation
            </Link>

            <Link
              to="/login"
              className="text-sm font-medium text-gray-300 transition hover:text-white"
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
        <div className="mx-auto max-w-7xl px-6 py-20 text-center lg:px-10">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/10">
            <MessageCircle size={32} className="text-blue-400" />
          </div>

          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">
            Get in Touch
          </p>

          <h1 className="text-4xl font-bold sm:text-5xl">
            Contact <span className="text-blue-400">CodeGuard</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl leading-8 text-gray-400">
            Have a question about CodeGuard or want to discuss the project?
            Connect with the developer through the following channels.
          </p>
        </div>
      </section>

      {/* Contact Cards */}
      <main className="mx-auto max-w-7xl px-6 py-20 lg:px-10">

        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold">Connect With the Developer</h2>

          <p className="mt-4 text-gray-400">
            Choose your preferred way to get in touch.
          </p>
        </div>

        <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3">
          {contacts.map((contact) => {
            const Icon = contact.icon;

            return (
              <div
                key={contact.title}
                className="flex flex-col rounded-2xl border border-white/10 bg-[#111a2e] p-7 transition hover:-translate-y-1 hover:border-blue-500/40"
              >
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-500/10">
                  <Icon size={28} className="text-blue-400" />
                </div>

                <h3 className="text-xl font-bold">{contact.title}</h3>

                <p className="mt-3 min-h-12 text-sm leading-6 text-gray-400">
                  {contact.description}
                </p>

                <p className="mt-5 break-all text-sm font-medium text-blue-300">
                  {contact.value}
                </p>

                <a
                  href={contact.href}
                  target={contact.title === "Email" ? undefined : "_blank"}
                  rel={contact.title === "Email" ? undefined : "noopener noreferrer"}
                  className="mt-7 inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold transition hover:bg-blue-500"
                >
                  {contact.action}
                  <ExternalLink size={16} />
                </a>
              </div>
            );
          })}
        </div>

        {/* Project Information */}
        <section className="mt-20 rounded-2xl border border-blue-500/20 bg-gradient-to-br from-blue-600/10 to-[#111a2e] p-8 sm:p-12">
          <div className="mx-auto max-w-3xl text-center">
            <ShieldCheck size={42} className="mx-auto text-blue-400" />

            <h2 className="mt-6 text-3xl font-bold">
              About the Project
            </h2>

            <p className="mt-5 leading-8 text-gray-400">
              CodeGuard is an Enterprise AI Code Review Platform
              developed to help developers identify potential code
              issues through AI-assisted review and static analysis.
              It brings project management, code review findings
              and suggested corrections into one workspace.
            </p>

            <Link
              to="/documentation"
              className="mt-8 inline-flex items-center gap-2 font-semibold text-blue-400 transition hover:text-blue-300"
            >
              Explore Documentation
              <ArrowRight size={18} />
            </Link>
          </div>
        </section>

        {/* Back Home */}
        <div className="mt-12 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-white"
          >
            Back to Home
            <ArrowRight size={16} />
          </Link>
        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#080d19]">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-6 py-9 sm:flex-row sm:items-center sm:justify-between lg:px-10">
          <Link to="/" className="flex items-center gap-2 font-bold">
            <ShieldCheck size={26} className="text-blue-400" />
            CodeGuard
          </Link>

          <p className="text-sm text-gray-500">
            Enterprise AI Code Review Platform.
          </p>

          <div className="flex gap-5 text-sm text-gray-400">
            <Link to="/documentation" className="hover:text-white">
              Documentation
            </Link>
            <Link to="/login" className="hover:text-white">
              Sign In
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

export default Contact;
