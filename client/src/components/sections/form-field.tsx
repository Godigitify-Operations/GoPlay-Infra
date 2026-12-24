import { useId } from "react";

import { Input } from "@/components/ui/input";
import { formCopy } from "@/content/en/enquiries";

type FormFieldProps = {
  label: string;
  type?: "text" | "email" | "tel" | "password" | "textarea";
  options?: readonly string[];
  autoComplete?: string;
  optional?: boolean;
};

const controlClass =
  "h-11 w-full rounded-lg border border-input bg-card px-3 text-base md:text-base";

export function FormField({
  label,
  type = "text",
  options,
  autoComplete,
  optional,
}: FormFieldProps) {
  const id = useId();

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-medium">
        {label}
        {optional && (
          <span className="font-normal text-muted-foreground">
            {" "}
            {formCopy.optional}
          </span>
        )}
      </label>
      {options ? (
        <select id={id} className={controlClass}>
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      ) : type === "textarea" ? (
        <textarea id={id} rows={4} className={`${controlClass} h-auto py-2`} />
      ) : (
        <Input
          id={id}
          type={type}
          autoComplete={autoComplete}
          className={controlClass}
        />
      )}
    </div>
  );
}
