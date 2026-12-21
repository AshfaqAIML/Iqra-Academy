import type { ComponentProps, ReactNode } from "react";

const controlClass =
  "w-full rounded-md border border-line bg-surface-raised px-3 py-2 text-base text-ink placeholder:text-ink-muted/60 focus:border-primary focus:outline-none";

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: ReactNode;
  htmlFor: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-base font-medium">
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-sm text-ink-muted">{hint}</p>}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function Input({ className = "", ...rest }: ComponentProps<"input">) {
  return <input {...rest} className={`${controlClass} ${className}`} />;
}

export function Textarea({ className = "", ...rest }: ComponentProps<"textarea">) {
  return <textarea {...rest} className={`${controlClass} leading-8 ${className}`} />;
}

export function Select({ className = "", children, ...rest }: ComponentProps<"select">) {
  return (
    <select {...rest} className={`${controlClass} ${className}`}>
      {children}
    </select>
  );
}

export function Checkbox({ label, ...rest }: ComponentProps<"input"> & { label: ReactNode }) {
  return (
    <label className="flex items-center gap-2.5 text-base">
      <input type="checkbox" {...rest} className="size-4 accent-[var(--pk-primary)]" />
      <span>{label}</span>
    </label>
  );
}

export function Radio({ label, ...rest }: ComponentProps<"input"> & { label: ReactNode }) {
  return (
    <label className="flex items-center gap-2.5 text-base">
      <input type="radio" {...rest} className="size-4 accent-[var(--pk-primary)]" />
      <span>{label}</span>
    </label>
  );
}
