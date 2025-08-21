import { useMemo } from "react";
import { ControllerProps, FieldValues, Path } from "react-hook-form";

import {
  ControlledCombobox,
  ControlledComboboxProps,
} from "@/components/forms/combobox";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { deliveryRecordStatusOptions } from "../dto";

export type DeliveryRecordStatusProps = Omit<
  ControlledComboboxProps,
  "options"
>;

export function DeliveryRecordStatusSelect(props: DeliveryRecordStatusProps) {
  const options = useMemo(
    () =>
      deliveryRecordStatusOptions.map((status) => ({
        label: status.text,
        value: status.value,
      })),
    [],
  );

  return (
    <ControlledCombobox
      {...props}
      options={options}
      searchAble
      placeholder={props.placeholder || "请选择"}
    />
  );
}

interface FormDeliveryRecordStatusSelectProps<T extends FieldValues>
  extends Omit<DeliveryRecordStatusProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
}

export function FormDeliveryRecordStatusSelect<T extends FieldValues>({
  name,
  control,
  label,
  description,
  ...rest
}: FormDeliveryRecordStatusSelectProps<T>) {
  return (
    <FormField
      name={name}
      control={control}
      render={({ field }) => (
        <FormItem>
          {label ? (
            <FormLabel className="text-foreground/60 text-sm font-normal">
              {label}
            </FormLabel>
          ) : null}
          <FormControl>
            <DeliveryRecordStatusSelect {...rest} {...field} />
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
