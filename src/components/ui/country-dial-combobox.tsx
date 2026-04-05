"use client";

import { useMemo, useState } from "react";
import { ChevronsUpDown } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import {
  COUNTRY_DIAL_LIST,
  labelForDialCode,
} from "@/lib/country-codes";

type CountryDialComboboxProps = {
  value: string;
  onValueChange: (dialCode: string) => void;
  disabled?: boolean;
  className?: string;
  id?: string;
};

export function CountryDialCombobox({
  value,
  onValueChange,
  disabled,
  className,
  id,
}: CountryDialComboboxProps) {
  const [open, setOpen] = useState(false);
  const display = useMemo(() => labelForDialCode(value), [value]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        id={id}
        disabled={disabled}
        type="button"
        className={cn(
          buttonVariants({ variant: "outline", size: "default" }),
          "h-9 w-full justify-between px-3 font-normal",
          className
        )}
      >
        <span className="truncate text-left">{display}</span>
        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
      </PopoverTrigger>
      <PopoverContent
        className="w-[min(100vw-1rem,22rem)] p-0"
        align="start"
      >
        <Command>
          <CommandInput placeholder="Search country or dial code…" />
          <CommandList>
            <CommandEmpty>No country found.</CommandEmpty>
            <CommandGroup>
              {COUNTRY_DIAL_LIST.map((c) => (
                <CommandItem
                  key={`${c.iso}-${c.dialCode}`}
                  value={`${c.name} ${c.dialCode} ${c.iso}`}
                  onSelect={() => {
                    onValueChange(c.dialCode);
                    setOpen(false);
                  }}
                >
                  {c.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
