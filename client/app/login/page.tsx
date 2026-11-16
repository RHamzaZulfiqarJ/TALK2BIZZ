
"use client";

import { useState } from "react";
import Link from "next/link";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);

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
            <span>FIG. 001 — BUSINESS INTELLIGENCE</span>
            <span>TB / 01</span>
          </div>
        </div>

        {/* Brand Message */}
        <div className="mt-10 hidden lg:block">
          <p className="font-serif text-4xl leading-[1.15]">
            Smarter business.
            <br />
            <span className="italic">Meaningful growth.</span>
          </p>

          <p className="mt-5 max-w-xs text-xs leading-6 text-[#79685D]">
            Discover potential customers, manage leads and coordinate
            AI-powered sales operations with human supervision.
          </p>
        </div>

        <div className="hidden items-center justify-between border-t border-[#E8DCD1] pt-5 text-[9px] tracking-[0.15em] text-[#79685D] lg:flex">
          <span>EST. 2026 — TALK2BIZZ</span>
          <span>AI-POWERED BUSINESS WORKSPACE</span>
        </div>
      </aside>

      {/* Login Section */}
      <section className="flex min-h-[calc(100vh-210px)] flex-col px-6 py-8 sm:px-12 lg:h-screen lg:min-h-screen lg:overflow-y-auto lg:px-20 lg:py-10 xl:px-28">

        <header className="flex items-center justify-between">
          <span className="text-[10px] font-medium tracking-[0.2em] text-[#79685D]">
            ACCOUNT / 01
          </span>

          <Link
            href="/register"
            className="text-xs text-[#79685D] transition hover:text-[#8B624B]"
          >
            New here?{" "}
            <span className="text-[#443832] underline underline-offset-4">
              Create account
            </span>
          </Link>
        </header>

        <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center py-12 lg:py-10">

          <div className="mb-12">
            <p className="mb-5 text-[10px] font-medium tracking-[0.25em] text-[#8B624B]">
              YOUR BUSINESS WORKSPACE AWAITS
            </p>

            <h1 className="font-serif text-5xl font-normal leading-[1.05] tracking-[-0.045em] sm:text-6xl">
              Welcome
              <br />
              <span className="italic">back.</span>
            </h1>

            <p className="mt-6 text-sm leading-7 text-[#79685D]">
              Sign in to your TALK2BIZZ account and continue managing
              your business discovery, leads and AI sales operations.
            </p>
          </div>

          <form
            onSubmit={(e) => e.preventDefault()}
            className="space-y-8"
          >
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-3 block text-[10px] font-semibold tracking-[0.18em]"
              >
                EMAIL ADDRESS
              </label>

              <input
                id="email"
                type="email"
                placeholder="name@example.com"
                required
                className="w-full border-b border-[#D8C9BD] bg-transparent py-4 text-sm outline-none transition placeholder:text-[#B3A49A] focus:border-[#8B624B]"
              />
            </div>

            {/* Password */}
            <div>
              <div className="mb-3 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="text-[10px] font-semibold tracking-[0.18em]"
                >
                  PASSWORD
                </label>

                <Link
                  href="/forgot-password"
                  className="text-xs text-[#79685D] transition hover:text-[#8B624B]"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="flex items-center border-b border-[#D8C9BD] transition focus-within:border-[#8B624B]">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  required
                  className="w-full bg-transparent py-4 text-sm outline-none placeholder:text-[#B3A49A]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[10px] tracking-wider text-[#79685D] hover:text-[#8B624B]"
                >
                  {showPassword ? "HIDE" : "SHOW"}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between">
              <label className="flex cursor-pointer items-center gap-3 text-xs text-[#79685D]">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-[#8B624B]"
                />
                Remember me
              </label>

              <span className="text-[10px] tracking-wider text-[#B3A49A]">
                SECURE ACCESS
              </span>
            </div>

            {/* Sign In */}
            <button
              type="submit"
              className="group flex w-full items-center justify-between bg-[#8B624B] px-6 py-5 text-white transition hover:bg-[#704C39]"
            >
              <span className="text-xs font-semibold tracking-[0.15em]">
                SIGN IN TO TALK2BIZZ
              </span>

              <span className="text-lg transition-transform group-hover:translate-x-1">
                ↗
              </span>
            </button>
          </form>

          {/* Divider */}
          <div className="my-9 flex items-center gap-5">
            <div className="h-px flex-1 bg-[#E8DCD1]" />
            <span className="text-[9px] tracking-[0.15em] text-[#B3A49A]">
              OR CONTINUE WITH
            </span>
            <div className="h-px flex-1 bg-[#E8DCD1]" />
          </div>

          {/* Google Sign In */}
          <button
            type="button"
            className="flex w-full items-center justify-center gap-3 border border-[#D8C9BD] py-4 text-xs font-medium transition hover:border-[#8B624B] hover:bg-[#F1E6DC]"
          >
            <svg viewBox="0 0 48 48" className="h-4 w-4">
              <path fill="#4285F4" d="M43.6 24.5c0-1.5-.1-3-.4-4.4H24v8.3h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.7c3.9-3.6 6-8.9 6-15.2Z" />
              <path fill="#34A853" d="M24 44c5.6 0 10.3-1.9 13.7-5.2L31 33.7c-1.9 1.3-4.2 2-7 2-5.4 0-9.9-3.7-11.5-8.6H5.6v5.4A20.7 20.7 0 0 0 24 44Z" />
              <path fill="#FBBC05" d="M12.5 27.1a12.4 12.4 0 0 1 0-7.9v-5.4H5.6a20.8 20.8 0 0 0 0 18.7l6.9-5.4Z" />
              <path fill="#EA4335" d="M24 11.5c3 0 5.7 1 7.8 3l5.9-5.9C34.1 5.3 29.5 3.5 24 3.5A20.7 20.7 0 0 0 5.6 13.8l6.9 5.4c1.6-4.9 6.1-7.7 11.5-7.7Z" />
            </svg>
            Continue with Google
          </button>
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
