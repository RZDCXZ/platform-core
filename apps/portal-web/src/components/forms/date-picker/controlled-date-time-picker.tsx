import { DatePicker } from "@/components/date-picker";
import { cn } from "@/lib/utils";

export interface ControlledDateTimePickerProps {
  value?: Date;
  onChange?: (date: Date | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  showIcon?: boolean;
  iconPosition?: "left" | "right";
  isClearable?: boolean;
  "aria-invalid"?: boolean; // 添加错误状态支持
}

export function ControlledDateTimePicker({
  value,
  onChange,
  placeholder = "请选择发送时间",
  disabled,
  className,
  showIcon = true,
  iconPosition = "right",
  isClearable = false,
  "aria-invalid": ariaInvalid,
}: ControlledDateTimePickerProps) {
  const handleConfirm = (date: Date | null) => {
    onChange?.(date || undefined);
  };

  return (
    <DatePicker
      className={cn(
        "h-9 w-full cursor-default rounded-lg border-[0.5px] bg-transparent px-3 py-2 text-sm",
        disabled && "cursor-not-allowed opacity-50",
        className,
        ariaInvalid && "border-destructive", // 添加错误样式
      )}
      dateFormat="yyyy-MM-dd HH:mm"
      onConfirm={handleConfirm}
      selected={value}
      onChange={handleConfirm}
      showTimeSelect
      showIcon={showIcon}
      toggleCalendarOnIconClick={true}
      iconPosition={iconPosition}
      placeholderText={placeholder}
      disabled={disabled}
      locale="zh-CN"
      timeIntervals={15}
      isClearable={isClearable}
    />
  );
}
