"use client";

/**
 * A native <select> inside a GET <form> that submits itself on change
 * (searchParams-driven filtering works without any other client JS — the
 * form's Apply button still submits without JavaScript). The server page
 * re-renders from the new query string.
 */
export function AutoSubmitSelect({
  name,
  defaultValue = "",
  options,
  ariaLabel,
  className = "",
}: {
  name: string;
  defaultValue?: string;
  options: readonly { value: string; label: string }[];
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <select
      name={name}
      defaultValue={defaultValue}
      aria-label={ariaLabel}
      className={className}
      onChange={(e) => e.currentTarget.form?.requestSubmit()}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
