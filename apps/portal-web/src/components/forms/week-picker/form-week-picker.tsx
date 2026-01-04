import { Info } from "lucide-react";
import { useMemo } from "react";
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
import dayjs from "@/dayjs-config";

import { WeekPicker, type WeekPickerProps } from "./week-picker";

export interface FormWeekPickerProps<T extends FieldValues>
  extends Omit<WeekPickerProps, "value" | "onChange"> {
  // React Hook Form
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
  tooltipContent?: string;
}

// 生成默认的 tooltip 内容
function generateDefaultTooltip(minDate?: Date, maxDate?: Date): string {
  if (minDate && maxDate) {
    const minDateStr = dayjs(minDate).format("YYYY-MM-DD");
    const maxDateStr = dayjs(maxDate).format("YYYY-MM-DD");
    return `可选择${minDateStr}至${maxDateStr}之间的日期,自动计算周次`;
  }

  if (minDate) {
    const minDateStr = dayjs(minDate).format("YYYY-MM-DD");
    return `可选择${minDateStr}及之后的日期,自动计算周次`;
  }

  if (maxDate) {
    const maxDateStr = dayjs(maxDate).format("YYYY-MM-DD");
    return `可选择${maxDateStr}之前的日期,自动计算周次`;
  }

  return "自动计算周次";
}

export function FormWeekPicker<T extends FieldValues>({
  name,
  control,
  label,
  description,
  tooltipContent,
  ...weekPickerProps
}: FormWeekPickerProps<T>) {
  // 生成最终的 tooltip 内容
  const finalTooltip = useMemo(() => {
    // 如果用户传入了自定义 tooltip，使用用户的
    if (tooltipContent !== undefined) {
      return tooltipContent;
    }

    // 否则根据 minDate 和 maxDate 自动生成
    return generateDefaultTooltip(
      weekPickerProps.minDate,
      weekPickerProps.maxDate,
    );
  }, [tooltipContent, weekPickerProps.minDate, weekPickerProps.maxDate]);

  // 只有当 finalTooltip 有内容时才显示 tooltip
  const shouldShowTooltip = finalTooltip && label;

  return (
    <FormField
      name={name}
      control={control}
      render={({ field }) => (
        <FormItem>
          {/* Label + Tooltip */}
          {label && (
            <div className="flex items-center gap-1.5">
              <FormLabel className="text-foreground/60 text-sm font-normal leading-5">
                {label}
              </FormLabel>
              {shouldShowTooltip && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="text-foreground/60 h-4 w-4 cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent
                    side="top"
                    className="w-fit max-w-[280px] whitespace-normal"
                  >
                    {finalTooltip}
                  </TooltipContent>
                </Tooltip>
              )}
            </div>
          )}

          <FormControl>
            <WeekPicker {...weekPickerProps} {...field} />
          </FormControl>

          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
