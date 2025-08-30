import { RadioGroupProps } from "@radix-ui/react-radio-group";

import { FormControl, FormItem, FormLabel } from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";

export interface ControlledRadioGroupProps extends RadioGroupProps {
  classNames?: {
    wrapper?: string;
    item?: string;
    label?: string;
  };
  items: RadioGroupItemType[];
}
interface RadioGroupItemType {
  value: string;
  label: React.ReactNode;
  disabled?: boolean;
}

export function ControlledRadioGroup({
  classNames,
  items,
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  ...props
}: ControlledRadioGroupProps) {
  return (
    <div
      className={cn(
        "flex h-9 items-center bg-transparent",
        disabled && "cursor-not-allowed opacity-50",
        classNames?.wrapper,
      )}
    >
      <RadioGroup
        {...props}
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        className="flex h-full items-center"
      >
        {items.map(({ value: v, label: l, disabled: d = false }) => (
          <FormItem
            key={v}
            className={cn("flex items-center gap-2", classNames?.item)}
          >
            <FormControl>
              <RadioGroupItem
                value={v}
                disabled={d}
                className="cursor-pointer"
              />
            </FormControl>
            <FormLabel
              className={cn("cursor-pointer font-normal", classNames?.label)}
            >
              {l}
            </FormLabel>
          </FormItem>
        ))}
      </RadioGroup>
    </div>
  );
}
