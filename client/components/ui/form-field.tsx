import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

/**
 * Label + control + hint/error, for dashboard forms. Pass the API's
 * `error.fieldErrors[name]` as `error` to show server validation messages.
 *
 *   <FormField label="City" htmlFor="city" error={errors.city}>
 *     <Input id="city" name="city" invalid={!!errors.city} />
 *   </FormField>
 */
export function FormField({
  label,
  htmlFor,
  error,
  hint,
  required,
  children,
  className,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="text-xs font-semibold text-[#443832]">
        {label}
        {required && <span className="ml-0.5 text-[#9B3B32]" aria-hidden>*</span>}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} className="text-xs text-[#9B3B32]">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-[#79685D]">{hint}</p>
      )}
    </div>
  );
}

const controlClasses =
  "w-full rounded-xl border border-[#E8DCD1] bg-white px-3.5 py-2.5 text-sm text-[#443832] outline-none transition placeholder:text-[#A18B7C] focus:border-[#C18B68] focus:ring-3 focus:ring-[#C18B68]/20 disabled:bg-[#FAF8F5] disabled:opacity-70";
const invalidClasses = "border-[#9B3B32] focus:border-[#9B3B32] focus:ring-[#9B3B32]/15";

type WithInvalid = { invalid?: boolean };

export function Input({ invalid, className, id, ...props }: InputHTMLAttributes<HTMLInputElement> & WithInvalid) {
  return (
    <input
      id={id}
      aria-invalid={invalid || undefined}
      aria-describedby={invalid && id ? `${id}-error` : undefined}
      className={cn(controlClasses, invalid && invalidClasses, className)}
      {...props}
    />
  );
}

export function Textarea({ invalid, className, id, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & WithInvalid) {
  return (
    <textarea
      id={id}
      aria-invalid={invalid || undefined}
      aria-describedby={invalid && id ? `${id}-error` : undefined}
      className={cn(controlClasses, "min-h-24", invalid && invalidClasses, className)}
      {...props}
    />
  );
}

export function Select({ invalid, className, id, ...props }: SelectHTMLAttributes<HTMLSelectElement> & WithInvalid) {
  return (
    <select
      id={id}
      aria-invalid={invalid || undefined}
      aria-describedby={invalid && id ? `${id}-error` : undefined}
      className={cn(controlClasses, invalid && invalidClasses, className)}
      {...props}
    />
  );
}
