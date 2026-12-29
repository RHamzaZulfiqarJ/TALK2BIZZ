"use client";

import { useState, type FormEvent } from "react";

import { PasswordToggle } from "@/components/auth/auth-shell";
import { FormDialog, FormDialogBody, FormDialogFooter, formDialogForm } from "@/components/ui/form-dialog";
import { FormField, Input } from "@/components/ui/form-field";
import { useToast } from "@/components/ui/toast";
import { toApiError, usersApi, type NewUser } from "@/lib/api";

type Errors = Partial<Record<keyof NewUser, string>>;

const EMPTY: NewUser = { first_name: "", last_name: "", email: "", password: "" };

/** The same rules as the server (UserCreate), checked before sending. */
function validate(values: NewUser): Errors {
  const errors: Errors = {};
  if (values.first_name.trim().length < 2) errors.first_name = "Enter at least 2 characters.";
  if (values.last_name.trim().length < 2) errors.last_name = "Enter at least 2 characters.";
  if (!values.email.trim()) errors.email = "Enter an email address.";
  if (values.password.length < 8) errors.password = "Use at least 8 characters.";
  return errors;
}

/** Settings → Users → Add user (admin only). New accounts are operators (decision D-020). */
export function AddUserDialog({
  open,
  onOpenChange,
  onAdded,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdded: () => void;
}) {
  const toast = useToast();
  const [saving, setSaving] = useState(false);

  async function add(input: NewUser) {
    setSaving(true);
    try {
      const user = await usersApi.create(input);
      toast.success(`${user.first_name} ${user.last_name} was added as an operator.`);
      onOpenChange(false);
      onAdded();
    } finally {
      setSaving(false);
    }
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      saving={saving}
      title="Add user"
      description="They join as an operator. You can make them an admin afterwards."
      className="w-[30rem]"
    >
      <AddUserForm saving={saving} onSubmit={add} onCancel={() => onOpenChange(false)} />
    </FormDialog>
  );
}

function AddUserForm({
  saving,
  onSubmit,
  onCancel,
}: {
  saving: boolean;
  /** Throws when the API refuses; the form shows why. */
  onSubmit: (input: NewUser) => Promise<void>;
  onCancel: () => void;
}) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const showErrors = (next: Errors) => {
      setErrors(next);
      const first = (Object.keys(EMPTY) as (keyof NewUser)[]).find((field) => next[field]);
      if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    };

    setFormError("");
    const found = validate(values);
    showErrors(found);
    if (Object.keys(found).length > 0) return;

    try {
      await onSubmit({
        first_name: values.first_name.trim(),
        last_name: values.last_name.trim(),
        email: values.email.trim(),
        password: values.password,
      });
    } catch (caught) {
      const error = toApiError(caught);
      if (error.status === 409) showErrors({ email: error.message });
      else {
        showErrors(error.fieldErrors);
        setFormError(error.message);
      }
    }
  }

  const field = (name: keyof NewUser) => ({
    id: `user-${name}`,
    name,
    value: values[name],
    disabled: saving,
    invalid: !!errors[name],
    onChange: (event: { target: { value: string } }) => {
      const { value } = event.target;
      setValues((previous) => ({ ...previous, [name]: value }));
      setErrors((previous) => ({ ...previous, [name]: undefined }));
    },
  });
  const label = (name: keyof NewUser) => ({ htmlFor: `user-${name}`, error: errors[name], required: true });

  return (
    <form onSubmit={submit} noValidate className={formDialogForm}>
      <FormDialogBody>
        <FormField label="First name" {...label("first_name")}>
          <Input {...field("first_name")} maxLength={100} autoComplete="off" />
        </FormField>
        <FormField label="Last name" {...label("last_name")}>
          <Input {...field("last_name")} maxLength={100} autoComplete="off" />
        </FormField>
        <FormField label="Email" {...label("email")} className="sm:col-span-2">
          <Input {...field("email")} type="email" autoComplete="off" placeholder="name@company.com" />
        </FormField>
        <FormField
          label="Password"
          {...label("password")}
          hint="At least 8 characters. Share it with them privately."
          className="sm:col-span-2"
        >
          <div className="relative">
            <Input
              {...field("password")}
              type={showPassword ? "text" : "password"}
              maxLength={128}
              autoComplete="new-password"
              className="pr-14"
            />
            <PasswordToggle shown={showPassword} onToggle={() => setShowPassword((shown) => !shown)} />
          </div>
        </FormField>
      </FormDialogBody>
      <FormDialogFooter saving={saving} submitLabel="Add user" error={formError} onCancel={onCancel} />
    </form>
  );
}
