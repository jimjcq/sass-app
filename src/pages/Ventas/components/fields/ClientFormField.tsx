

import type { InputHTMLAttributes, ReactNode } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";

export type FieldStatus = "normal" | "focused" | "valid" | "error";

interface Props extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "onChange"
> {
  label: string;
  required?: boolean;
  optional?: boolean;
  status?: FieldStatus;
  error?: string;
  hint?: string;
  icon?: ReactNode;
  action?: ReactNode;
  onValueChange?: (value: string) => void;
}

const statusClasses: Record<FieldStatus, string> = {
  normal: "border-neutral-300 focus:border-blue-600",
  focused: "border-blue-600",
  valid: "border-green-600",
  error: "border-red-600",
};

export default function ClientFormField({
  label,
  required = false,
  optional = false,
  status = "normal",
  error,
  hint,
  icon,
  action,
  onValueChange,
  className = "",
  ...inputProps
}: Props) {
  const currentStatus: FieldStatus = error ? "error" : status;

  return (
    <div className="w-full space-y-1.5">
      <label
        htmlFor={inputProps.id}
        className="flex items-center justify-between gap-2 text-sm font-medium text-neutral-800"
      >
        <span className="flex items-center gap-2">
          {icon}
          {label}
          {required && <span className="text-blue-600">*</span>}
        </span>

        {optional && (
          <span className="text-xs font-normal text-neutral-400">
            Opcional
          </span>
        )}
      </label>

      <div className="flex items-center gap-2">
        <input
          {...inputProps}
          onChange={(event) => onValueChange?.(event.target.value)}
          aria-invalid={currentStatus === "error"}
          aria-describedby={
            error
              ? `${inputProps.id}-error`
              : hint
                ? `${inputProps.id}-hint`
                : undefined
          }
          className={`min-w-0 flex-1 border-b-2 bg-transparent px-1 py-3 text-base text-neutral-900 outline-none transition-colors duration-200 placeholder:text-neutral-400 ${statusClasses[currentStatus]} ${className}`}
        />

        {action}
      </div>

      {error ? (
        <p
          id={`${inputProps.id}-error`}
          className="flex items-center gap-1 text-xs text-red-600"
        >
          <AlertCircle size={13} />
          {error}
        </p>
      ) : currentStatus === "valid" ? (
        <p className="flex items-center gap-1 text-xs text-green-600">
          <CheckCircle2 size={13} />
          Dato válido.
        </p>
      ) : hint ? (
        <p
          id={`${inputProps.id}-hint`}
          className="text-xs text-neutral-400"
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
}
