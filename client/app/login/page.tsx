
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Login() {
    const [showPassword, setShowPassword] = useState(false);

    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const [errors, setErrors] = useState<{
        email?: string;
        password?: string;
    }>({});

    const [formError, setFormError] = useState("");

    const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setErrors({});
        setFormError("");

        const newErrors: typeof errors = {};

        if (!email.trim()) {
            newErrors.email = "Email address is required.";
        }

        if (!password) {
            newErrors.password = "Password is required.";
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify({
                    user_email: email.trim(),
                    user_password: password,
                }),
            });

            const data = await response.json().catch(() => null);

            if (!response.ok) {
                // Handle FastAPI validation errors (422)
                if (Array.isArray(data?.detail)) {
                    const fieldErrors: typeof errors = {};

                    data.detail.forEach((issue: { loc?: (string | number)[]; msg?: string }) => {
                        const field = issue.loc?.[issue.loc.length - 1];

                        if (field === "user_email") {
                            fieldErrors.email = issue.msg || "Invalid email address.";
                        } else if (field === "user_password") {
                            fieldErrors.password = issue.msg || "Invalid password.";
                        }
                    });

                    setErrors(fieldErrors);
                    setFormError("Please check the highlighted fields and try again.");
                } else {
                    setFormError(
                        typeof data?.detail === "string" ? data.detail : "Unable to sign in. Please try again.",
                    );
                }

                return;
            }

            router.replace("/Dashboard");
            router.refresh();
        } catch {
            setFormError("Unable to connect to the server. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-[#f8f7f4] text-[#171715] lg:grid lg:grid-cols-[38%_62%]">
            <aside className="relative flex min-h-[210px] flex-col justify-between overflow-hidden border-b border-[#deddd8] p-6 sm:p-10 lg:min-h-screen lg:border-b-0 lg:border-r">
                <div className="flex items-center justify-between">
                    <Link href="/" className="text-2xl font-bold tracking-[-0.08em]">
                        NEXORA<span className="text-[#861b40]">.</span>
                    </Link>

                    <span className="text-[10px] tracking-[0.2em] text-[#77756f]">DIGITAL WORKSPACE</span>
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
                        One connected environment for your projects, people and ideas. Everything starts here.
                    </p>
                </div>

                <div className="hidden items-center justify-between border-t border-[#deddd8] pt-5 text-[9px] tracking-[0.15em] text-[#77756f] lg:flex">
                    <span>EST. 2026 — NEXORA</span>
                    <span>31° 28' N / 74° 17' E</span>
                </div>
            </aside>

            <section className="flex min-h-[calc(100vh-210px)] flex-col justify-between px-6 py-8 sm:px-12 lg:min-h-screen lg:px-20 lg:py-10 xl:px-28">
                <header className="flex items-center justify-between">
                    <span className="text-[10px] font-medium tracking-[0.2em] text-[#77756f]">ACCOUNT / 01</span>

                    <Link href="/Register" className="text-xs text-[#77756f] transition hover:text-[#861b40]">
                        New here? <span className="text-[#171715] underline underline-offset-4">Create account</span>
                    </Link>
                </header>

                <div className="mx-auto w-full max-w-[440px] py-16 lg:py-10">
                    <div className="mb-12">
                        <p className="mb-5 text-[10px] font-medium tracking-[0.25em] text-[#861b40]">
                            YOUR WORKSPACE AWAITS
                        </p>

                        <h1 className="font-serif text-5xl font-normal leading-[1.05] tracking-[-0.045em] sm:text-6xl">
                            Welcome
                            <br />
                            <span className="italic">back.</span>
                        </h1>

                        <p className="mt-6 text-sm leading-7 text-[#77756f]">
                            Sign in to your account and pick up where you left off. Your workspace is ready.
                        </p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-8">
                        <div>
                            <label htmlFor="email" className="mb-3 block text-[10px] font-semibold tracking-[0.18em]">
                                EMAIL ADDRESS
                            </label>

                            <input
                                id="email"
                                type="email"
                                placeholder="name@example.com"
                                required
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    setErrors((prev) => ({ ...prev, email: undefined }));
                                }}
                                aria-invalid={!!errors.email}
                                className="w-full border-b border-[#c9c7c0] bg-transparent py-4 text-sm outline-none transition placeholder:text-[#aaa89f] focus:border-[#861b40]"
                            />

                            {errors.email && <p className="mt-2 text-xs text-red-600">{errors.email}</p>}
                        </div>

                        <div>
                            <div className="mb-3 flex items-center justify-between">
                                <label htmlFor="password" className="text-[10px] font-semibold tracking-[0.18em]">
                                    PASSWORD
                                </label>

                                <Link
                                    href="/forgot-password"
                                    className="text-xs text-[#77756f] transition hover:text-[#861b40]"
                                >
                                    Forgot password?
                                </Link>
                            </div>

                            <div className="flex items-center border-b border-[#c9c7c0] transition focus-within:border-[#861b40]">
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter your password"
                                    required
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        setErrors((prev) => ({ ...prev, password: undefined }));
                                    }}
                                    aria-invalid={!!errors.password}
                                    className="w-full bg-transparent py-4 text-sm outline-none placeholder:text-[#aaa89f]"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="text-[10px] tracking-wider text-[#77756f] hover:text-[#861b40]"
                                >
                                    {showPassword ? "HIDE" : "SHOW"}
                                </button>
                                {errors.password && <p className="mt-2 text-xs text-red-600">{errors.password}</p>}
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center justify-between">
                                <span className="text-xs text-[#77756f]">Session duration: 24 hours</span>

                                <span className="text-[10px] tracking-wider text-[#aaa89f]">SECURE ACCESS</span>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="group flex w-full items-center justify-between bg-[#861b40] px-6 py-5 text-white transition hover:bg-[#68132f] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <span className="text-xs font-semibold tracking-[0.15em]">
                                {loading ? "SIGNING IN..." : "SIGN IN TO NEXORA"}
                            </span>

                            <span className="text-lg transition-transform group-hover:translate-x-1">
                                {loading ? "..." : "↗"}
                            </span>
                        </button>

                        {formError && (
                            <div
                                role="alert"
                                className="border border-red-200 bg-red-50 px-4 py-3 text-xs leading-5 text-red-700"
                            >
                                {formError}
                            </div>
                        )}
                    </form>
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
