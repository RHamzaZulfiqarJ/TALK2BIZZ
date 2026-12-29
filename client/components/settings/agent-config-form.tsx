"use client";

import { useState, type FormEvent } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Loader2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FormField, Input, Textarea } from "@/components/ui/form-field";
import { useToast } from "@/components/ui/toast";
import { agentConfigsApi, toApiError, type AgentConfigInput } from "@/lib/api";

type TextField = Exclude<keyof AgentConfigInput, "is_active">;
type Values = Record<TextField, string>;
type Errors = Partial<Record<TextField, string>>;

const EMPTY: Values = {
  name: "",
  persona_name: "",
  organisation_name: "",
  offering_summary: "",
  disclosure_text: "",
  min_price_pkr: "",
  max_price_pkr: "",
  max_discount_pct: "0",
  script_goals: "",
};

const REQUIRED: Partial<Record<TextField, string>> = {
  name: "Enter a name.",
  persona_name: "Enter the name the agent uses.",
  organisation_name: "Enter the organisation.",
  offering_summary: "Describe what is offered.",
  disclosure_text: "Enter the notice read at the start of the call.",
  min_price_pkr: "Enter the minimum price.",
  max_price_pkr: "Enter the maximum price.",
};

/** "20,000" -> 20000; NaN unless it is a whole number. */
function parsePrice(text: string) {
  const digits = text.replace(/[,\s]/g, "");
  return /^\d+$/.test(digits) ? Number(digits) : NaN;
}

/** "" -> 0; NaN unless it is a plain number with up to 2 decimals. */
function parsePercent(text: string) {
  const value = text.trim() || "0";
  return /^\d+(\.\d{1,2})?$/.test(value) ? Number(value) : NaN;
}

/** The same rules as the server (AgentConfigCreate), checked before sending. */
function validate(values: Values): Errors {
  const errors: Errors = {};
  for (const [field, message] of Object.entries(REQUIRED) as [TextField, string][]) {
    if (!values[field].trim()) errors[field] = message;
  }
  const min = parsePrice(values.min_price_pkr);
  const max = parsePrice(values.max_price_pkr);
  if (!errors.min_price_pkr && Number.isNaN(min)) errors.min_price_pkr = "Use a whole number, e.g. 20000.";
  if (!errors.max_price_pkr && Number.isNaN(max)) errors.max_price_pkr = "Use a whole number, e.g. 60000.";
  else if (max < min) errors.max_price_pkr = "The maximum price must be at least the minimum price.";
  const discount = parsePercent(values.max_discount_pct);
  if (Number.isNaN(discount) || discount > 100) errors.max_discount_pct = "Use a number from 0 to 100, with up to 2 decimals.";
  return errors;
}

/** Dialog with the form for a new agent config (admin only). */
export function CreateAgentConfigDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: () => void;
}) {
  const toast = useToast();
  const [saving, setSaving] = useState(false);

  async function create(input: AgentConfigInput) {
    setSaving(true);
    try {
      const config = await agentConfigsApi.create(input);
      toast.success(`${config.name} was created.`);
      onOpenChange(false);
      onCreated();
    } finally {
      setSaving(false);
    }
  }

  return (
    // A click outside does not close it, so a half-filled form is not lost by accident.
    <Dialog.Root open={open} onOpenChange={(next) => !saving && onOpenChange(next)} disablePointerDismissal>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[40rem] max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col rounded-xl border bg-popover text-popover-foreground shadow-lg transition-[scale,opacity] duration-200 ease-out data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0">
          <div className="flex items-start justify-between gap-4 border-b px-6 py-4">
            <div>
              <Dialog.Title className="text-base font-semibold tracking-tight">New agent config</Dialog.Title>
              <Dialog.Description className="mt-0.5 text-sm text-muted-foreground">
                Saved as version 1. Later changes become new versions.
              </Dialog.Description>
            </div>
            <Dialog.Close
              aria-label="Close"
              disabled={saving}
              className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" aria-hidden />
            </Dialog.Close>
          </div>
          <AgentConfigForm saving={saving} onSubmit={create} onCancel={() => onOpenChange(false)} />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function AgentConfigForm({
  saving,
  onSubmit,
  onCancel,
}: {
  saving: boolean;
  /** Throws when the API refuses; the form shows why. */
  onSubmit: (input: AgentConfigInput) => Promise<void>;
  onCancel: () => void;
}) {
  const [values, setValues] = useState<Values>(EMPTY);
  const [isActive, setIsActive] = useState(true);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const showErrors = (next: Errors) => {
      setErrors(next);
      const first = (Object.keys(EMPTY) as TextField[]).find((field) => next[field]);
      if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    };

    setFormError("");
    const found = validate(values);
    showErrors(found);
    if (Object.keys(found).length > 0) return;

    try {
      await onSubmit({
        name: values.name.trim(),
        persona_name: values.persona_name.trim(),
        organisation_name: values.organisation_name.trim(),
        offering_summary: values.offering_summary.trim(),
        disclosure_text: values.disclosure_text.trim(),
        min_price_pkr: parsePrice(values.min_price_pkr),
        max_price_pkr: parsePrice(values.max_price_pkr),
        max_discount_pct: parsePercent(values.max_discount_pct),
        script_goals: values.script_goals.trim() || null,
        is_active: isActive,
      });
    } catch (caught) {
      const error = toApiError(caught);
      if (error.status === 409) showErrors({ name: error.message });
      else {
        showErrors(error.fieldErrors);
        setFormError(error.message);
      }
    }
  }

  const field = (name: TextField) => ({
    id: `config-${name}`,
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
  const label = (name: TextField) => ({ htmlFor: `config-${name}`, error: errors[name], required: name in REQUIRED });

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-col">
      <div className="grid gap-5 overflow-y-auto px-6 py-5 sm:grid-cols-2">
        <FormField label="Config name" {...label("name")} hint="Cannot be changed later." className="sm:col-span-2">
          <Input {...field("name")} maxLength={100} placeholder="automation-basic" autoComplete="off" />
        </FormField>
        <FormField label="Agent name" {...label("persona_name")} hint="How the caller introduces themselves.">
          <Input {...field("persona_name")} maxLength={100} autoComplete="off" />
        </FormField>
        <FormField label="Organisation" {...label("organisation_name")}>
          <Input {...field("organisation_name")} maxLength={200} autoComplete="off" />
        </FormField>
        <FormField label="Offer" {...label("offering_summary")} className="sm:col-span-2">
          <Textarea {...field("offering_summary")} maxLength={4000} />
        </FormField>
        <FormField
          label="Opening notice"
          {...label("disclosure_text")}
          hint="Read out before anything else. It must say who is calling and that an AI is used."
          className="sm:col-span-2"
        >
          <Textarea {...field("disclosure_text")} maxLength={4000} />
        </FormField>
        <FormField label="Minimum price (PKR)" {...label("min_price_pkr")}>
          <Input {...field("min_price_pkr")} inputMode="numeric" placeholder="20000" autoComplete="off" />
        </FormField>
        <FormField label="Maximum price (PKR)" {...label("max_price_pkr")}>
          <Input {...field("max_price_pkr")} inputMode="numeric" placeholder="60000" autoComplete="off" />
        </FormField>
        <FormField label="Maximum discount (%)" {...label("max_discount_pct")} hint="0 means no discount.">
          <Input {...field("max_discount_pct")} inputMode="decimal" autoComplete="off" />
        </FormField>
        <FormField label="Call goals" {...label("script_goals")} hint="Optional." className="sm:col-span-2">
          <Textarea {...field("script_goals")} maxLength={4000} />
        </FormField>
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input
            type="checkbox"
            checked={isActive}
            disabled={saving}
            onChange={(event) => setIsActive(event.target.checked)}
            className="size-4 accent-primary"
          />
          Active: can be chosen for calls
        </label>
      </div>

      <div className="border-t px-6 py-4">
        {formError && (
          <p role="alert" className="mb-3 text-sm text-destructive">
            {formError}
          </p>
        )}
        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" size="lg" onClick={onCancel} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" size="lg" disabled={saving}>
            {saving && <Loader2 className="animate-spin" aria-hidden />} Create config
          </Button>
        </div>
      </div>
    </form>
  );
}
