import Link from "next/link";
import { ArrowUpRight, ArrowRight, Sparkles } from "lucide-react";

const footerLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "#about" },
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#workflow" },
];

const quickLinks = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Contact Us", href: "/contact" },
  { label: "Help Center", href: "/help-center" },
];

export default function Footer() {
  return (
    <>
      {/* Standalone Call to Action Section */}
      <section className="bg-[#FAF8F5] px-6 py-16 md:px-12 md:py-20">
        <div className="mx-auto max-w-[1440px]">
          <div className="relative overflow-hidden rounded-[2rem] border border-[#D8B99F]/30 bg-[#F1E6DC] p-8 text-[#443832] shadow-lg shadow-black/10 md:p-16 lg:p-20">

            {/* Decorative Background */}
            <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border border-[#8B624B]/20" />
            <div className="pointer-events-none absolute -right-10 -top-14 h-52 w-52 rounded-full border border-[#8B624B]/20" />
            <div className="pointer-events-none absolute -bottom-32 -left-20 h-64 w-64 rounded-full bg-[#D8B99F]/20 blur-3xl" />

            {/* CTA Content */}
            <div className="relative flex flex-col justify-between gap-10 md:flex-row md:items-center">
              <div>
                <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#8B624B]/20 bg-white/60 px-4 py-2">
                  <Sparkles className="h-4 w-4 text-[#8B624B]" />
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#79685D]">
                    Let's get started
                  </span>
                </div>

                <h2 className="max-w-2xl text-4xl font-semibold leading-tight tracking-tight md:text-6xl">
                  Ready to make
                  <span className="font-serif font-normal italic text-[#8B624B]">
                    {" "}connections?
                  </span>
                </h2>

                <p className="mt-6 max-w-lg text-base leading-7 text-[#79685D]">
                  Discover potential businesses, uncover opportunities,
                  and manage approved sales conversations with TALK2BIZZ.
                </p>
              </div>

              <Link
                href="/Login"
                className="group inline-flex w-fit shrink-0 items-center gap-3 rounded-full bg-[#8B624B] px-7 py-4 text-sm font-semibold text-white shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:bg-[#C18B68] hover:shadow-lg"
              >
                Get Started
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Separate Footer */}
      <footer className="relative overflow-hidden bg-[#443832] px-6 text-[#FAF8F5] md:px-12">

        <div className="mx-auto max-w-[1440px]">

          {/* Footer Main Content */}
          <div className="grid gap-12 border-b border-white/15 py-14 md:grid-cols-[1.1fr_1fr] md:gap-16 lg:grid-cols-[1.3fr_1fr_1fr] lg:py-16">

            {/* Brand Column */}
            <div>
              <Link
                href="/"
                className="text-2xl font-black tracking-[-1.5px] text-[#FAF8F5] transition-colors duration-300 hover:text-[#D8B99F]"
              >
                TALK2BIZZ<span className="text-[#C18B68]">.</span>
              </Link>

              <p className="mt-4 max-w-sm text-sm leading-7 text-[#E8DCD1]">
                Smarter business discovery, meaningful connections,
                and human-supervised sales automation.
              </p>
            </div>

            {/* Right Column 1: Explore */}
            <div>
              <p className="mb-6 text-xs font-semibold uppercase tracking-[0.18em] text-[#D8B99F]">
                Explore TALK2BIZZ
              </p>

              <nav className="flex flex-col items-start gap-4">
                {footerLinks.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    className="text-sm font-medium text-[#E8DCD1] transition-all duration-300 hover:translate-x-1 hover:text-[#D8B99F]"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            </div>

            {/* Right Column 2: Quick Links */}
            <div>
              <p className="mb-6 text-xs font-semibold uppercase tracking-[0.18em] text-[#D8B99F]">
                Quick Links
              </p>

              <nav className="flex flex-col items-start gap-4">
                {quickLinks.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    className="text-sm font-medium text-[#E8DCD1] transition-all duration-300 hover:translate-x-1 hover:text-[#D8B99F]"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            </div>

          </div>

          {/* Copyright */}
          <div className="flex flex-col justify-between gap-4 py-7 text-xs text-[#D8B99F] sm:flex-row sm:items-center">
            <p>
              © 2026 TALK2BIZZ. All rights reserved.
            </p>

            <a
              href="#top"
              className="group inline-flex items-center gap-2 font-medium transition-colors duration-300 hover:text-white"
            >
              Back to top
              <ArrowRight className="h-3 w-3 -rotate-90 transition-transform duration-300 group-hover:-translate-y-1" />
            </a>
          </div>

        </div>
      </footer>
    </>
  );
}