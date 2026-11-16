
"use client";

import { useState } from "react";
import Link from "next/link";

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const passwordsMatch = password === confirmPassword;

  return (
    <main className="min-h-screen bg-[#FAF8F5] text-[#443832] lg:grid lg:grid-cols-[38%_62%]">

      {/* Left Brand Panel */}
      <aside className="relative flex min-h-[210px] flex-col justify-between overflow-hidden border-b border-[#E8DCD1] p-6 sm:p-10 lg:h-screen lg:min-h-screen lg:border-b-0 lg:border-r">

        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#8B624B] text-white">
              <span className="text-lg font-bold">T</span>
            </div>

            <span className="text-xl font-bold tracking-tight">
              TALK2BIZZ<span className="text-[#C18B68]">.</span>
            </span>
          </Link>

          <span className="text-[10px] tracking-[0.2em] text-[#79685D]">
            BUSINESS AUTOMATION
          </span>
        </div>

        {/* Geometric Illustration */}
        <div className="absolute left-0 right-0 top-1/2 hidden -translate-y-1/2 px-10 lg:block">
          <svg viewBox="0 0 400 350" fill="none" className="w-full">
            <g stroke="#8B624B" strokeWidth="1.15">
              <path d="M90 160 190 95 290 160 190 225 90 160Z" />
              <path d="M90 160v95l100 65v-95L90 160Z" />
              <path d="M190 225 290 160v95l-100 65v-95Z" />
              <path d="M120 140 120 65 190 20 190 95" />
              <path d="M190 20 260 65 260 140" />
              <path d="M120 65 190 110 260 65" />
              <path d="M150 120V85l40-25 40 25v35l-40 25-40-25Z" />
              <path d="M150 120v50l40 25v-50" />
              <path d="M230 120v50l-40 25" />
              <path d="M90 255v35l100 60 100-60v-35" />
              <path d="M190 295v55" />
              <path d="M65 180h-25v70h25" />
              <path d="M290 180h25v70h-25" />
            </g>

            <g fill="#C18B68">
              <circle cx="90" cy="160" r="3" />
              <circle cx="190" cy="95" r="3" />
              <circle cx="290" cy="160" r="3" />
              <circle cx="190" cy="350" r="3" />
            </g>
          </svg>

          <div className="mt-8 flex items-center justify-between border-t border-[#E8DCD1] pt-4 text-[9px] tracking-[0.2em] text-[#79685D]">
            <span>FIG. 002 — YOUR NEXT CHAPTER</span>
            <span>TB / 02</span>
          </div>
        </div>

        {/* Brand Message */}
        <div className="mt-10 hidden lg:block">
          <p className="font-serif text-4xl leading-[1.15]">
            Build smarter.
            <br />
            <span className="italic">Grow further.</span>
          </p>

          <p className="mt-5 max-w-xs text-xs leading-6 text-[#79685D]">
            Bring your business discovery, lead management and
            AI-powered sales operations into one connected workspace.
          </p>
        </div>

        <div className="hidden items-center justify-between border-t border-[#E8DCD1] pt-5 text-[9px] tracking-[0.15em] text-[#79685D] lg:flex">
          <span>EST. 2026 — TALK2BIZZ</span>
          <span>AI-POWERED BUSINESS WORKSPACE</span>
        </div>
      </aside>

      {/* Register Section */}
      <section className="flex min-h-[calc(100vh-210px)] flex-col px-6 py-8 sm:px-12 lg:h-screen lg:min-h-screen lg:overflow-y-auto lg:px-20 lg:py-10 xl:px-28">

        <header className="flex items-center justify-between">
          <span className="text-[10px] font-medium tracking-[0.2em] text-[#79685D]">
            ACCOUNT / 02
          </span>

          <Link
            href="/login"
            className="text-xs text-[#79685D] transition hover:text-[#8B624B]"
          >
            Already a member?{" "}
            <span className="text-[#443832] underline underline-offset-4">
              Sign in
            </span>
          </Link>
        </header>

        <div className="mx-auto w-full max-w-[440px] flex-1 py-12 lg:flex-none lg:py-10">

          {/* Heading */}
          <div className="mb-10">
            <p className="mb-5 text-[10px] font-medium tracking-[0.25em] text-[#8B624B]">
              GET STARTED WITH TALK2BIZZ
            </p>

            <h1 className="font-serif text-5xl font-normal leading-[1.05] tracking-[-0.045em] sm:text-6xl">
              Create
              <br />
              <span className="italic">account.</span>
            </h1>

            <p className="mt-6 text-sm leading-7 text-[#79685D]">
              Set up your account and bring your business operations
              into one intelligent workspace.
            </p>
          </div>

          {/* Registration Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();

              if (password !== confirmPassword) {
                return;
              }
            }}
            className="space-y-6"
          >
            {/* Full Name */}
            <div>
              <label
                htmlFor="name"
                className="mb-3 block text-[10px] font-semibold tracking-[0.18em]"
              >
                FULL NAME
              </label>

              <input
                id="name"
                type="text"
                placeholder="Enter your full name"
                required
                autoComplete="name"
                className="w-full border-b border-[#D8C9BD] bg-transparent py-3.5 text-sm outline-none transition placeholder:text-[#B3A49A] focus:border-[#8B624B]"
              />
            </div>

            {/* Business Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-3 block text-[10px] font-semibold tracking-[0.18em]"
              >
                BUSINESS EMAIL ADDRESS
              </label>

              <input
                id="email"
                type="email"
                placeholder="name@company.com"
                required
                autoComplete="email"
                className="w-full border-b border-[#D8C9BD] bg-transparent py-3.5 text-sm outline-none transition placeholder:text-[#B3A49A] focus:border-[#8B624B]"
              />
            </div>

            {/* Business Name */}
            <div>
              <label
                htmlFor="business"
                className="mb-3 block text-[10px] font-semibold tracking-[0.18em]"
              >
                BUSINESS NAME
              </label>

              <input
                id="business"
                type="text"
                placeholder="Enter your business name"
                required
                autoComplete="organization"
                className="w-full border-b border-[#D8C9BD] bg-transparent py-3.5 text-sm outline-none transition placeholder:text-[#B3A49A] focus:border-[#8B624B]"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-3 block text-[10px] font-semibold tracking-[0.18em]"
              >
                PASSWORD
              </label>

              <div className="flex items-center border-b border-[#D8C9BD] transition focus-within:border-[#8B624B]">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-[#B3A49A]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[10px] tracking-wider text-[#79685D] hover:text-[#8B624B]"
                >
                  {showPassword ? "HIDE" : "SHOW"}
                </button>
              </div>

              <p className="mt-2 text-[10px] text-[#A18B7C]">
                Use at least 8 characters.
              </p>
            </div>

            {/* Confirm Password */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-3 block text-[10px] font-semibold tracking-[0.18em]"
              >
                CONFIRM PASSWORD
              </label>

              <div className="flex items-center border-b border-[#D8C9BD] transition focus-within:border-[#8B624B]">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Re-enter your password"
                  required
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-[#B3A49A]"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  className="text-[10px] tracking-wider text-[#79685D] hover:text-[#8B624B]"
                >
                  {showConfirmPassword ? "HIDE" : "SHOW"}
                </button>
              </div>

              {confirmPassword && !passwordsMatch && (
                <p className="mt-2 text-xs text-red-600">
                  Passwords do not match.
                </p>
              )}
            </div>

            {/* Terms */}
            <div className="flex items-start gap-3 pt-2">
              <input
                id="terms"
                type="checkbox"
                required
                className="mt-0.5 h-4 w-4 shrink-0 accent-[#8B624B]"
              />

              <label
                htmlFor="terms"
                className="text-xs leading-5 text-[#79685D]"
              >
                I agree to the{" "}
                <Link
                  href="/terms"
                  className="text-[#8B624B] underline underline-offset-2"
                >
                  Terms and Conditions
                </Link>{" "}
                and{" "}
                <Link
                  href="/privacy-policy"
                  className="text-[#8B624B] underline underline-offset-2"
                >
                  Privacy Policy
                </Link>
                .
              </label>
            </div>

            {/* Create Account */}
            <button
              type="submit"
              disabled={!passwordsMatch || !password || !confirmPassword}
              className="group flex w-full items-center justify-between bg-[#8B624B] px-6 py-5 text-white transition hover:bg-[#704C39] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="text-xs font-semibold tracking-[0.15em]">
                CREATE MY ACCOUNT
              </span>

              <span className="text-lg transition-transform group-hover:translate-x-1">
                ↗
              </span>
            </button>
          </form>

          <p className="mt-7 text-center text-[10px] leading-5 text-[#A18B7C]">
            Your account information will be securely managed
            once authentication is connected.
          </p>
        </div>

        {/* Footer */}
        <footer className="mt-auto flex flex-col justify-between gap-3 border-t border-[#E8DCD1] pt-5 text-[9px] tracking-[0.12em] text-[#A18B7C] sm:flex-row">
          <span>© 2026 TALK2BIZZ. ALL RIGHTS RESERVED.</span>

          <div className="flex gap-5">
            <Link href="/privacy-policy">PRIVACY</Link>
            <Link href="/terms">TERMS</Link>
          </div>
        </footer>

      </section>
    </main>
  );
}
