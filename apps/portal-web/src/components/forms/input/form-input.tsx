import { Info } from "lucide-react";
import {
  type ControllerProps,
  type FieldValues,
  type Path,
} from "react-hook-form";

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { ControlledInput, type ControlledInputProps } from "./controlled-input";

interface FormControlledInputProps<T extends FieldValues>
  extends Omit<ControlledInputProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
  labelTooltip?: string;
}

export function FormInput<T extends FieldValues>({
  name,
  control,
  label,
  description,
  labelTooltip,
  ...inputProps
}: FormControlledInputProps<T>) {
  return (
    <FormField
      name={name}
      control={control}
      render={({ field }) => (
        <FormItem>
          {label ? (
            <div className="flex items-center gap-1.5">
              <FormLabel className="text-foreground/60 text-sm font-normal leading-5">
                {label}
              </FormLabel>
              {labelTooltip ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="text-foreground/60 h-4 w-4" />
                  </TooltipTrigger>
                  <TooltipContent
                    side="top"
                    className="w-fit max-w-[280px] whitespace-normal text-pretty break-words"
                  >
                    {labelTooltip}
                  </TooltipContent>
                </Tooltip>
              ) : null}
            </div>
          ) : null}
          <FormControl>
            {field.disabled ? (
              <div>{field.value || "--"}</div>
            ) : (
              <ControlledInput {...inputProps} {...field} />
            )}
          </FormControl>
          {description ? (
            <FormDescription>{description}</FormDescription>
          ) : null}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
