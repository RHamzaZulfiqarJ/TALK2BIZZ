"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { AuthShell, PasswordToggle } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { FormField, Input } from "@/components/ui/form-field";
import { authApi, toApiError } from "@/lib/api";

export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState("");

  // Already signed in? Go straight to the dashboard.
  useEffect(() => {
    const controller = new AbortController();
    authApi
      .getMe(controller.signal)
      .then(() => router.replace("/dashboard"))
      .catch(() => {});
    return () => controller.abort();
  }, [router]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors({});
    setFormError("");

    const newErrors: typeof errors = {};
    if (!email.trim()) newErrors.email = "Email address is required.";
    if (!password) newErrors.password = "Password is required.";
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      await authApi.login(email.trim(), password);
      router.replace("/dashboard");
      router.refresh();
    } catch (caught) {
      const error = toApiError(caught);
      setErrors({ email: error.fieldErrors.email, password: error.fieldErrors.password });
      setFormError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Sign in to TALK2BIZZ"
      description="Use the email and password for your workspace."
      footer={
        <>
          New here?{" "}
          <Link href="/register" className="font-medium text-foreground underline-offset-4 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleLogin} noValidate className="space-y-5">
        <FormField label="Email" htmlFor="email" error={errors.email}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="name@company.com"
            value={email}
            invalid={!!errors.email}
            onChange={(event) => {
              setEmail(event.target.value);
              setErrors((previous) => ({ ...previous, email: undefined }));
            }}
          />
        </FormField>

        <FormField label="Password" htmlFor="password" error={errors.password}>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              invalid={!!errors.password}
              onChange={(event) => {
                setPassword(event.target.value);
                setErrors((previous) => ({ ...previous, password: undefined }));
              }}
              className="pr-14"
            />
            <PasswordToggle shown={showPassword} onToggle={() => setShowPassword((value) => !value)} />
          </div>
        </FormField>

        {formError && (
          <p role="alert" className="rounded-md border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive">
            {formError}
          </p>
        )}

        <Button type="submit" size="lg" disabled={loading} className="h-10 w-full">
          {loading && <Loader2 className="animate-spin" />}
          {loading ? "Signing in..." : "Sign in"}
        </Button>

        <p className="text-center text-xs text-muted-foreground">Sessions last 24 hours.</p>
      </form>
    </AuthShell>
  );
}
