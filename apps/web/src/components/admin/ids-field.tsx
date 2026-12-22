"use client";

import { Badge } from "@goplay/ui/components/badge";
import { Button } from "@goplay/ui/components/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@goplay/ui/components/command";
import { Popover, PopoverContent, PopoverTrigger } from "@goplay/ui/components/popover";
import { Check, ChevronsUpDown, X } from "lucide-react";
import { useId, useState } from "react";
import { Controller, useFormContext } from "react-hook-form";

import { Field } from "@/components/admin/fields";
import { groupBy } from "@/lib/group-by";

export type IdOption = { id: number; name: string; group?: string | null };

/** Pick any number of linked items (services, products, categories) by name. */
export function IdsField({
  name,
  label,
  hint,
  options,
}: {
  name: string;
  label: string;
  hint?: string;
  options: IdOption[];
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const { control } = useFormContext();
  const byId = new Map(options.map((o) => [o.id, o]));
  const groups = groupBy(options, (o) => o.group ?? "");

  return (
    <Field id={id} name={name} label={label} hint={hint}>
      <Controller
        control={control}
        name={name}
        render={({ field }) => {
          const value = (field.value as number[]) ?? [];
          const toggle = (optionId: number) =>
            field.onChange(
              value.includes(optionId) ? value.filter((v) => v !== optionId) : [...value, optionId],
            );
          return (
            <div className="grid gap-2">
              <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                  <Button
                    id={id}
                    type="button"
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="justify-between font-normal"
                  >
                    {value.length ? `${value.length} selected` : "Choose…"}
                    <ChevronsUpDown className="opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-(--radix-popover-trigger-width) p-0" align="start">
                  <Command>
                    <CommandInput placeholder="Search…" />
                    <CommandList>
                      <CommandEmpty>Nothing found.</CommandEmpty>
                      {[...groups.entries()].map(([group, items]) => (
                        <CommandGroup key={group} heading={group || undefined}>
                          {items.map((o) => (
                            <CommandItem
                              key={o.id}
                              value={`${o.name} ${o.group ?? ""} ${o.id}`}
                              onSelect={() => toggle(o.id)}
                            >
                              <Check
                                className={value.includes(o.id) ? "opacity-100" : "opacity-0"}
                              />
                              {o.name}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      ))}
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              {value.length ? (
                <div className="flex flex-wrap gap-1.5">
                  {value.map((v) => (
                    <Badge key={v} variant="secondary" className="gap-1">
                      {byId.get(v)?.name ?? `#${v}`}
                      <button
                        type="button"
                        aria-label={`Remove ${byId.get(v)?.name ?? v}`}
                        onClick={() => toggle(v)}
                        className="hover:text-destructive"
                      >
                        <X className="size-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              ) : null}
            </div>
          );
        }}
      />
    </Field>
  );
}
