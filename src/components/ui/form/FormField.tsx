import type { ReactNode } from "react";
import { FormError } from "./FormError";

type FormFieldProps = {
  label?: string;
  error?: string;
  htmlFor?: string;
  children: ReactNode;
};

export function FormField({ label, error, htmlFor, children }: FormFieldProps) {
  return (
    <div className="flex w-full flex-col gap-2">
      {label && (
        <label
          htmlFor={htmlFor}
          className="text-sm font-medium text-foreground"
        >
          {label}
        </label>
      )}

      {children}

      <FormError message={error} />
    </div>
  );
}
