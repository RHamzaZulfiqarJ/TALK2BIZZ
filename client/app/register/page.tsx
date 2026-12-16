"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { AuthShell, PasswordToggle } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { FormField, Input } from "@/components/ui/form-field";
import { useToast } from "@/components/ui/toast";
import { authApi, toApiError } from "@/lib/api";

type Field = "first_name" | "last_name" | "email" | "password" | "confirm_password";

export default function Register() {
  const router = useRouter();
  const toast = useToast();

  const [form, setForm] = useState<Record<Field, string>>({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    confirm_password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: "" }));
    setFormError("");
  }

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors({});
    setFormError("");

    const newErrors: Record<string, string> = {};
    if (form.first_name.trim().length < 2) newErrors.first_name = "First name must contain at least 2 characters.";
    if (form.last_name.trim().length < 2) newErrors.last_name = "Last name must contain at least 2 characters.";
    if (!form.email.trim()) newErrors.email = "Email address is required.";
    if (form.password.length < 8) newErrors.password = "Password must contain at least 8 characters.";
    if (form.password.length > 128) newErrors.password = "Password cannot exceed 128 characters.";
    if (form.confirm_password !== form.password) newErrors.confirm_password = "Passwords do not match.";
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      await authApi.register({
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      toast.success("Account created", "Sign in with your new email and password.");
      router.push("/login");
    } catch (caught) {
      const error = toApiError(caught);
      setErrors(error.fieldErrors);
      setFormError(error.message);
    } finally {
      setLoading(false);
    }
  }

  const field = (name: Field) => ({
    id: name,
    name,
    value: form[name],
    onChange: handleChange,
    invalid: !!errors[name],
  });

  return (
    <AuthShell
      title="Create your account"
      description="Set up access to your TALK2BIZZ workspace."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-foreground underline-offset-4 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleRegister} noValidate className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="First name" htmlFor="first_name" error={errors.first_name}>
            <Input {...field("first_name")} autoComplete="given-name" />
          </FormField>
          <FormField label="Last name" htmlFor="last_name" error={errors.last_name}>
            <Input {...field("last_name")} autoComplete="family-name" />
          </FormField>
        </div>

        <FormField label="Email" htmlFor="email" error={errors.email}>
          <Input {...field("email")} type="email" autoComplete="email" placeholder="name@company.com" />
        </FormField>

        <FormField label="Password" htmlFor="password" error={errors.password} hint="At least 8 characters.">
          <div className="relative">
            <Input
              {...field("password")}
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              className="pr-14"
            />
            <PasswordToggle shown={showPassword} onToggle={() => setShowPassword((value) => !value)} />
          </div>
        </FormField>

        <FormField label="Confirm password" htmlFor="confirm_password" error={errors.confirm_password}>
          <Input {...field("confirm_password")} type={showPassword ? "text" : "password"} autoComplete="new-password" />
        </FormField>

        {formError && (
          <p role="alert" className="rounded-md border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive">
            {formError}
          </p>
        )}

        <Button type="submit" size="lg" disabled={loading} className="h-10 w-full">
          {loading && <Loader2 className="animate-spin" />}
          {loading ? "Creating account..." : "Create account"}
        </Button>
      </form>
    </AuthShell>
  );
}
