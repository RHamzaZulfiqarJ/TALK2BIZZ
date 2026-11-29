
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Register() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    user_fname: "",
    user_lname: "",
    user_email: "",
    user_password: "",
    confirm_password: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setFormError("");
  };

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setErrors({});
    setFormError("");

    const newErrors: Record<string, string> = {};

    if (form.user_fname.trim().length < 2) {
      newErrors.user_fname = "First name must contain at least 2 characters.";
    }

    if (form.user_lname.trim().length < 2) {
      newErrors.user_lname = "Last name must contain at least 2 characters.";
    }

    if (!form.user_email.trim()) {
      newErrors.user_email = "Email address is required.";
    }

    if (form.user_password.length < 8) {
      newErrors.user_password = "Password must contain at least 8 characters.";
    }

    if (form.user_password.length > 128) {
      newErrors.user_password = "Password cannot exceed 128 characters.";
    }

    if (form.confirm_password !== form.user_password) {
      newErrors.confirm_password = "Passwords do not match.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/auth/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            user_fname: form.user_fname.trim(),
            user_lname: form.user_lname.trim(),
            user_email: form.user_email.trim(),
            user_password: form.user_password,
          }),
        }
      );

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        if (Array.isArray(data?.detail)) {
          const backendErrors: Record<string, string> = {};

          data.detail.forEach((issue: {
            loc?: (string | number)[];
            msg?: string;
          }) => {
            const field = issue.loc?.[issue.loc.length - 1];

            if (typeof field === "string") {
              backendErrors[field] = issue.msg || "Invalid value.";
            }
          });

          setErrors(backendErrors);
          setFormError("Please correct the highlighted fields.");
        } else {
          setFormError(
            typeof data?.detail === "string"
              ? data.detail
              : "Unable to create your account. Please try again."
          );
        }

        return;
      }

      router.push("/Login");
    } catch {
      setFormError("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full border-b border-[#c9c7c0] bg-transparent py-3 text-sm outline-none transition placeholder:text-[#aaa89f] focus:border-[#861b40]";

  const renderError = (field: string) =>
    errors[field] ? (
      <p className="mt-2 text-xs text-red-600">{errors[field]}</p>
    ) : null;

  return (
    <main className="min-h-screen bg-[#f8f7f4] text-[#171715] lg:grid lg:grid-cols-[38%_62%]">

      {/* LEFT PANEL */}

      <aside className="relative flex min-h-[210px] flex-col justify-between overflow-hidden border-b border-[#deddd8] p-6 sm:p-10 lg:min-h-screen lg:border-b-0 lg:border-r">

        <div className="flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold tracking-[-0.08em]">
            NEXORA<span className="text-[#861b40]">.</span>
          </Link>

          <span className="text-[10px] tracking-[0.2em] text-[#77756f]">
            DIGITAL WORKSPACE
          </span>
        </div>

        <div className="absolute left-0 right-0 top-1/2 hidden -translate-y-1/2 px-10 lg:block">
          <svg viewBox="0 0 400 350" fill="none" className="w-full">
            <g stroke="#292923" strokeWidth="1.15">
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

            <g fill="#861b40">
              <circle cx="90" cy="160" r="3" />
              <circle cx="190" cy="95" r="3" />
              <circle cx="290" cy="160" r="3" />
              <circle cx="190" cy="350" r="3" />
            </g>
          </svg>

          <div className="mt-8 flex items-center justify-between border-t border-[#deddd8] pt-4 text-[9px] tracking-[0.2em] text-[#77756f]">
            <span>FIG. 001 — SYSTEM ARCHITECTURE</span>
            <span>NX / 01</span>
          </div>
        </div>

        <div className="mt-10 hidden lg:block">
          <p className="font-serif text-4xl leading-[1.15]">
            Ideas become
            <br />
            <span className="italic">real things.</span>
          </p>

          <p className="mt-5 max-w-xs text-xs leading-6 text-[#77756f]">
            One connected environment for your projects, people and ideas.
            Everything starts here.
          </p>
        </div>

        <div className="hidden items-center justify-between border-t border-[#deddd8] pt-5 text-[9px] tracking-[0.15em] text-[#77756f] lg:flex">
          <span>EST. 2026 — NEXORA</span>
          <span>31° 28' N / 74° 17' E</span>
        </div>

      </aside>

      {/* RIGHT PANEL */}

      <section className="flex min-h-[calc(100vh-210px)] flex-col justify-between px-6 py-8 sm:px-12 lg:min-h-screen lg:px-20 lg:py-10 xl:px-28">

        <header className="flex items-center justify-between">
          <span className="text-[10px] font-medium tracking-[0.2em] text-[#77756f]">
            ACCOUNT / 02
          </span>

          <Link
            href="/Login"
            className="text-xs text-[#77756f] transition hover:text-[#861b40]"
          >
            Already registered?{" "}
            <span className="text-[#171715] underline underline-offset-4">
              Login
            </span>
          </Link>
        </header>

        <div className="mx-auto w-full max-w-[440px] py-12 lg:py-10">

          <div className="mb-9">
            <p className="mb-5 text-[10px] font-medium tracking-[0.25em] text-[#861b40]">
              YOUR WORKSPACE STARTS HERE
            </p>

            <h1 className="font-serif text-5xl font-normal leading-[1.05] tracking-[-0.045em] sm:text-6xl">
              Create
              <br />
              <span className="italic">account.</span>
            </h1>

            <p className="mt-5 text-sm leading-7 text-[#77756f]">
              Create your account and start building your workspace.
              Everything begins with you.
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-5">

            {/* FIRST NAME */}

            <div>
              <label
                htmlFor="user_fname"
                className="mb-2 block text-[10px] font-semibold tracking-[0.18em]"
              >
                FIRST NAME
              </label>

              <input
                id="user_fname"
                name="user_fname"
                value={form.user_fname}
                onChange={handleChange}
                placeholder="Your first name"
                autoComplete="given-name"
                required
                aria-invalid={!!errors.user_fname}
                className={inputClass}
              />

              {renderError("user_fname")}
            </div>

            {/* LAST NAME */}

            <div>
              <label
                htmlFor="user_lname"
                className="mb-2 block text-[10px] font-semibold tracking-[0.18em]"
              >
                LAST NAME
              </label>

              <input
                id="user_lname"
                name="user_lname"
                value={form.user_lname}
                onChange={handleChange}
                placeholder="Your last name"
                autoComplete="family-name"
                required
                aria-invalid={!!errors.user_lname}
                className={inputClass}
              />

              {renderError("user_lname")}
            </div>

            {/* EMAIL */}

            <div>
              <label
                htmlFor="user_email"
                className="mb-2 block text-[10px] font-semibold tracking-[0.18em]"
              >
                EMAIL ADDRESS
              </label>

              <input
                id="user_email"
                name="user_email"
                type="email"
                value={form.user_email}
                onChange={handleChange}
                placeholder="name@example.com"
                autoComplete="email"
                required
                aria-invalid={!!errors.user_email}
                className={inputClass}
              />

              {renderError("user_email")}
            </div>

            {/* PASSWORD */}

            <div>
              <label
                htmlFor="user_password"
                className="mb-2 block text-[10px] font-semibold tracking-[0.18em]"
              >
                PASSWORD
              </label>

              <div className="flex items-center border-b border-[#c9c7c0] transition focus-within:border-[#861b40]">
                <input
                  id="user_password"
                  name="user_password"
                  type={showPassword ? "text" : "password"}
                  value={form.user_password}
                  onChange={handleChange}
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                  required
                  aria-invalid={!!errors.user_password}
                  className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-[#aaa89f]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[10px] tracking-wider text-[#77756f] hover:text-[#861b40]"
                >
                  {showPassword ? "HIDE" : "SHOW"}
                </button>
              </div>

              {renderError("user_password")}
            </div>

            {/* CONFIRM PASSWORD */}

            <div>
              <label
                htmlFor="confirm_password"
                className="mb-2 block text-[10px] font-semibold tracking-[0.18em]"
              >
                CONFIRM PASSWORD
              </label>

              <input
                id="confirm_password"
                name="confirm_password"
                type={showPassword ? "text" : "password"}
                value={form.confirm_password}
                onChange={handleChange}
                placeholder="Enter password again"
                autoComplete="new-password"
                required
                aria-invalid={!!errors.confirm_password}
                className={inputClass}
              />

              {renderError("confirm_password")}
            </div>

            {/* GENERAL ERROR */}

            {formError && (
              <div
                role="alert"
                className="border border-red-200 bg-red-50 px-4 py-3 text-xs leading-5 text-red-700"
              >
                {formError}
              </div>
            )}

            {/* SUBMIT */}

            <button
              type="submit"
              disabled={loading}
              className="group flex w-full items-center justify-between bg-[#861b40] px-6 py-5 text-white transition hover:bg-[#68132f] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className="text-xs font-semibold tracking-[0.15em]">
                {loading ? "CREATING ACCOUNT..." : "CREATE NEXORA ACCOUNT"}
              </span>

              <span className="text-lg transition-transform group-hover:translate-x-1">
                {loading ? "..." : "↗"}
              </span>
            </button>

          </form>

          <p className="mt-7 text-center text-xs text-[#77756f]">
            By creating an account, you agree to our{" "}
            <Link href="/terms" className="text-[#171715] underline underline-offset-4">
              Terms
            </Link>
            .
          </p>

        </div>

        <footer className="flex flex-col justify-between gap-3 border-t border-[#deddd8] pt-5 text-[9px] tracking-[0.12em] text-[#96948c] sm:flex-row">
          <span>© 2026 NEXORA. ALL RIGHTS RESERVED.</span>

          <div className="flex gap-5">
            <Link href="/privacy">PRIVACY</Link>
            <Link href="/terms">TERMS</Link>
          </div>
        </footer>

      </section>
    </main>
  );
}
