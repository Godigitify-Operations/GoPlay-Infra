"use client";

/**
 * Form fields for the admin, bound to react-hook-form by name. Each shows its
 * label, an optional hint and the error from Zod or FastAPI.
 */
import { Button } from "@goplay/ui/components/button";
import { Input } from "@goplay/ui/components/input";
import { Label } from "@goplay/ui/components/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@goplay/ui/components/select";
import { Switch } from "@goplay/ui/components/switch";
import { Textarea } from "@goplay/ui/components/textarea";
import { cn } from "@goplay/ui/lib/utils";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useId, type ReactNode } from "react";
import { Controller, get, useFieldArray, useFormContext } from "react-hook-form";

import { slugify } from "@/lib/admin/schemas";
import { groupBy } from "@/lib/group-by";

type FieldProps = { name: string; label: string; hint?: ReactNode; className?: string };

function useFieldError(name: string): string | undefined {
  const {
    formState: { errors },
  } = useFormContext();
  const error = get(errors, name) as { message?: string } | undefined;
  return error?.message;
}

export function Field({
  id,
  name,
  label,
  hint,
  className,
  children,
}: FieldProps & { id: string; children: ReactNode }) {
  const error = useFieldError(name);
  return (
    <div className={cn("grid gap-1.5", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

export function TextField({
  multiline,
  rows = 4,
  placeholder,
  ...props
}: FieldProps & { multiline?: boolean; rows?: number; placeholder?: string }) {
  const id = useId();
  const { control } = useFormContext();
  const error = useFieldError(props.name);
  return (
    <Field id={id} {...props}>
      <Controller
        control={control}
        name={props.name}
        render={({ field }) => {
          const common = {
            id,
            placeholder,
            "aria-invalid": !!error,
            "aria-describedby": error ? `${id}-error` : undefined,
            value: (field.value as string | null) ?? "",
            onBlur: field.onBlur,
            // Empty optional text is stored as null.
            onChange: (e: { target: { value: string } }) => field.onChange(e.target.value || null),
          };
          return multiline ? <Textarea rows={rows} {...common} /> : <Input {...common} />;
        }}
      />
    </Field>
  );
}

/** Slug input with a button that builds it from another field (e.g. the name). */
export function SlugField({
  from,
  prefix,
  ...props
}: FieldProps & { from: string; prefix: string }) {
  const id = useId();
  const { control, getValues, setValue } = useFormContext();
  const error = useFieldError(props.name);
  return (
    <Field id={id} hint={`The page address: ${prefix}your-slug`} {...props}>
      <div className="flex gap-2">
        <Controller
          control={control}
          name={props.name}
          render={({ field }) => (
            <Input
              id={id}
              aria-invalid={!!error}
              value={(field.value as string) ?? ""}
              onBlur={field.onBlur}
              onChange={(e) => field.onChange(e.target.value.toLowerCase())}
            />
          )}
        />
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            setValue(props.name, slugify(String(getValues(from) ?? "")), {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
        >
          From name
        </Button>
      </div>
    </Field>
  );
}

export function NumberField({ nullable, ...props }: FieldProps & { nullable?: boolean }) {
  const id = useId();
  const { control } = useFormContext();
  return (
    <Field id={id} {...props}>
      <Controller
        control={control}
        name={props.name}
        render={({ field }) => (
          <Input
            id={id}
            type="number"
            inputMode="numeric"
            value={field.value === null || field.value === undefined ? "" : String(field.value)}
            onBlur={field.onBlur}
            onChange={(e) => {
              const raw = e.target.value;
              field.onChange(raw === "" ? (nullable ? null : 0) : Number(raw));
            }}
          />
        )}
      />
    </Field>
  );
}

export type Choice = { value: string; label: string; group?: string | null };

const NONE = "__none__";

/** Select from a list. Values may be strings or numeric ids (`numeric`). */
export function SelectField({
  choices,
  numeric,
  allowNone,
  placeholder = "Choose…",
  ...props
}: FieldProps & {
  choices: Choice[];
  numeric?: boolean;
  allowNone?: string;
  placeholder?: string;
}) {
  const id = useId();
  const { control } = useFormContext();
  const groups = groupBy(choices, (c) => c.group ?? "");
  return (
    <Field id={id} {...props}>
      <Controller
        control={control}
        name={props.name}
        render={({ field }) => (
          <Select
            value={field.value === null || field.value === undefined ? NONE : String(field.value)}
            onValueChange={(v) => field.onChange(v === NONE ? null : numeric ? Number(v) : v)}
          >
            <SelectTrigger id={id} className="w-full" onBlur={field.onBlur}>
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
              {allowNone ? <SelectItem value={NONE}>{allowNone}</SelectItem> : null}
              {[...groups.entries()].map(([group, items]) => (
                <SelectGroup key={group}>
                  {group ? <SelectLabel>{group}</SelectLabel> : null}
                  {items.map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
        )}
      />
    </Field>
  );
}

export function SwitchField(props: FieldProps) {
  const id = useId();
  const { control } = useFormContext();
  return (
    <div className={cn("flex items-start gap-3", props.className)}>
      <Controller
        control={control}
        name={props.name}
        render={({ field }) => (
          <Switch id={id} checked={!!field.value} onCheckedChange={field.onChange} />
        )}
      />
      <div className="grid gap-0.5">
        <Label htmlFor={id}>{props.label}</Label>
        {props.hint ? <p className="text-xs text-muted-foreground">{props.hint}</p> : null}
      </div>
    </div>
  );
}

function MoveButtons({
  index,
  count,
  move,
  remove,
}: {
  index: number;
  count: number;
  move: (from: number, to: number) => void;
  remove: (index: number) => void;
}) {
  return (
    <div className="flex shrink-0 gap-1">
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        aria-label="Move up"
        disabled={index === 0}
        onClick={() => move(index, index - 1)}
      >
        <ArrowUp />
      </Button>
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        aria-label="Move down"
        disabled={index === count - 1}
        onClick={() => move(index, index + 1)}
      >
        <ArrowDown />
      </Button>
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        aria-label="Remove"
        onClick={() => remove(index)}
      >
        <Trash2 />
      </Button>
    </div>
  );
}

/** An ordered list of rows; `columns` are the sub-fields of each row (e.g. label, value). */
export function RowsField({
  name,
  label,
  hint,
  columns,
  addLabel = "Add row",
  stacked = false,
}: FieldProps & {
  columns: { key: string; label: string; multiline?: boolean; rows?: number }[];
  addLabel?: string;
  /** Put a row's inputs under each other (for long text). */
  stacked?: boolean;
}) {
  const { control, register } = useFormContext();
  const { fields, append, remove, move } = useFieldArray({ control, name: name as never });
  const error = useFieldError(name);
  const blank = Object.fromEntries(columns.map((c) => [c.key, ""]));
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-1 text-sm font-medium">{label}</legend>
      {hint ? <p className="-mt-1 text-xs text-muted-foreground">{hint}</p> : null}
      {fields.map((row, index) => (
        <div key={row.id} className="flex items-start gap-2">
          <div className={cn("flex flex-1 gap-2", stacked && "flex-col")}>
            {columns.map((c) =>
              c.multiline ? (
                <Textarea
                  key={c.key}
                  rows={c.rows ?? 2}
                  aria-label={c.label}
                  placeholder={c.label}
                  {...register(`${name}.${index}.${c.key}`)}
                />
              ) : (
                <Input
                  key={c.key}
                  aria-label={c.label}
                  placeholder={c.label}
                  {...register(`${name}.${index}.${c.key}`)}
                />
              ),
            )}
          </div>
          <MoveButtons index={index} count={fields.length} move={move} remove={remove} />
        </div>
      ))}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <div>
        <Button type="button" variant="outline" size="sm" onClick={() => append(blank as never)}>
          <Plus /> {addLabel}
        </Button>
      </div>
    </fieldset>
  );
}
