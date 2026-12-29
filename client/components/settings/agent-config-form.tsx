"use client";

import { useState, type FormEvent } from "react";

import { FormDialog, FormDialogBody, FormDialogFooter, formDialogForm } from "@/components/ui/form-dialog";
import { FormField, Input, Textarea } from "@/components/ui/form-field";
import { useToast } from "@/components/ui/toast";
import { agentConfigsApi, toApiError, type AgentConfig, type AgentConfigInput } from "@/lib/api";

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

/** Dialog with the agent config form (admin only): a new config, or a new version prefilled from `base`. */
export function AgentConfigFormDialog({
  base,
  open,
  onOpenChange,
  onSaved,
}: {
  base?: AgentConfig;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}) {
  const toast = useToast();
  const [saving, setSaving] = useState(false);

  async function save({ name, ...content }: AgentConfigInput) {
    setSaving(true);
    try {
      if (base) {
        const config = await agentConfigsApi.createVersion(base.id, content);
        toast.success(`${config.name} version ${config.version} was created.`);
      } else {
        const config = await agentConfigsApi.create({ name, ...content });
        toast.success(`${config.name} was created.`);
      }
      onOpenChange(false);
      onSaved();
    } finally {
      setSaving(false);
    }
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      saving={saving}
      title={base ? `New version of ${base.name}` : "New agent config"}
      description={
        base
          ? `Starts from version ${base.version}. Earlier versions do not change.`
          : "Saved as version 1. Later changes become new versions."
      }
    >
      <AgentConfigForm base={base} saving={saving} onSubmit={save} onCancel={() => onOpenChange(false)} />
    </FormDialog>
  );
}

/** The form's starting text for a new version of `config`. */
function toValues(config: AgentConfig): Values {
  return {
    name: config.name,
    persona_name: config.persona_name,
    organisation_name: config.organisation_name,
    offering_summary: config.offering_summary,
    disclosure_text: config.disclosure_text,
    min_price_pkr: String(config.min_price_pkr),
    max_price_pkr: String(config.max_price_pkr),
    max_discount_pct: String(config.max_discount_pct),
    script_goals: config.script_goals ?? "",
  };
}

function AgentConfigForm({
  base,
  saving,
  onSubmit,
  onCancel,
}: {
  base?: AgentConfig;
  saving: boolean;
  /** Throws when the API refuses; the form shows why. */
  onSubmit: (input: AgentConfigInput) => Promise<void>;
  onCancel: () => void;
}) {
  const [values, setValues] = useState<Values>(base ? toValues(base) : EMPTY);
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
      if (error.status === 409 && !base) showErrors({ name: error.message });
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
      setErrors((previous) => ({
        ...previous,
        [name]: undefined,
        // The range error sits on the maximum but may be fixed by changing the minimum.
        ...(name === "min_price_pkr" && { max_price_pkr: undefined }),
      }));
    },
  });
  const label = (name: TextField) => ({ htmlFor: `config-${name}`, error: errors[name], required: name in REQUIRED });

  return (
    <form onSubmit={submit} noValidate className={formDialogForm}>
      <FormDialogBody>
        {!base && (
          <FormField label="Config name" {...label("name")} hint="Cannot be changed later." className="sm:col-span-2">
            <Input {...field("name")} maxLength={100} placeholder="automation-basic" autoComplete="off" />
          </FormField>
        )}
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
      </FormDialogBody>
      <FormDialogFooter saving={saving} submitLabel={base ? "Create version" : "Create config"} error={formError} onCancel={onCancel} />
    </form>
  );
}
