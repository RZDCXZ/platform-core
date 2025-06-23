"use client";

import { Check, ChevronsUpDown } from "lucide-react";
import { useState, useMemo } from "react";

import { Button } from "@/components/ui/button";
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export interface ControlledComboboxOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

export interface ControlledComboboxProps {
  options: ControlledComboboxOption[];
  onChange?: (value: string | number, option: ControlledComboboxOption) => void;
  value?: string | number;
  classNames?: string;
  searchAble?: boolean; // 是否支持搜索
  placeholder?: string;
}

export function ControlledCombobox({
  options,
  onChange,
  value,
  classNames,
  searchAble = false,
  placeholder = "请选择...",
}: ControlledComboboxProps) {
  const [open, setOpen] = useState(false);

  // 获取选中的选项
  const selectedOption = useMemo(
    () => options.find((option) => option.value === value),
    [options, value],
  );

  // 处理选项选择
  const handleSelect = (optionLabel: string) => {
    const option = options.find((opt) => opt.label === optionLabel);
    if (!option || option.disabled) return;

    onChange?.(option.value, option);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen} modal>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("w-full justify-between text-xs", classNames)}
          size="sm"
        >
          <span className="truncate">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <ChevronsUpDown className="opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[var(--radix-popover-trigger-width)] p-0"
        align="start"
      >
        <Command>
          {searchAble ? (
            <CommandInput
              placeholder="搜索选项..."
              className="placeholder:text-muted-foreground!"
            />
          ) : null}
          <CommandList>
            <CommandEmpty>未找到选项。</CommandEmpty>
            <CommandGroup>
              {options.map((option) => {
                const isSelected = value === option.value;
                return (
                  <CommandItem
                    key={option.value}
                    value={option.label}
                    disabled={option.disabled}
                    onSelect={() => {
                      handleSelect(option.label);
                    }}
                    className={cn(
                      option.disabled && "cursor-not-allowed opacity-50",
                    )}
                  >
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="flex-1 truncate text-left">
                          {option.label}
                        </span>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{option.label}</p>
                      </TooltipContent>
                    </Tooltip>
                    {isSelected ? <Check className="h-4 w-4" /> : null}
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
