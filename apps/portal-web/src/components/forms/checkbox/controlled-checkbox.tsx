import { CheckboxProps } from "@radix-ui/react-checkbox";

import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

export interface ControlledCheckboxProps extends CheckboxProps {
  className?: string;
  label: string;
  disabled?: boolean;
}

export function ControlledCheckbox({
  checked,
  onCheckedChange,
  disabled = false,
  label,
  className,
  ...props
}: ControlledCheckboxProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 bg-transparent text-sm",
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
    >
      <Checkbox
        checked={checked}
        onCheckedChange={onCheckedChange}
        {...props}
      />
      <span>{label}</span>
    </div>
  );
}
