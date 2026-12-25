import { useId } from "react";

import { Input } from "@/components/ui/input";
import { formCopy } from "@/content/en/enquiries";

type FormFieldProps = {
  label: string;
  name?: string;
  type?: "text" | "email" | "tel" | "password" | "textarea";
  options?: readonly string[];
  autoComplete?: string;
  optional?: boolean;
  defaultValue?: string;
};

const controlClass =
  "h-11 w-full rounded-lg border border-input bg-card px-3 text-base md:text-base";

export function FormField({
  label,
  name,
  type = "text",
  options,
  autoComplete,
  optional,
  defaultValue,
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
        <select
          id={id}
          name={name}
          defaultValue={defaultValue}
          className={controlClass}
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : type === "textarea" ? (
        <textarea
          id={id}
          name={name}
          rows={4}
          defaultValue={defaultValue}
          className={`${controlClass} h-auto py-2`}
        />
      ) : (
        <Input
          id={id}
          name={name}
          type={type}
          autoComplete={autoComplete}
          defaultValue={defaultValue}
          className={controlClass}
        />
      )}
    </div>
  );
}
