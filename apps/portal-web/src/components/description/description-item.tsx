"use client";

import * as React from "react";

import { TextTruncate } from "@/components/text-truncate";
import type { TextTruncateProps } from "@/components/text-truncate/text-truncate";
import { cn } from "@/lib/utils";

import { useDescriptionContext } from "./description";

type DescriptionItemProps = React.HTMLAttributes<HTMLDivElement> & {
  label?: React.ReactNode;
  layout?: "horizontal" | "vertical";
  // 没有值时显示的默认值，优先级高于description的配置
  defaultValue?: React.ReactNode;
  // truncate配置，可以是boolean，true表示启用超出截断，也可以是对象，对象的格式为{ lines: number, maxLength: number, suffix: string } 优先级高于description的配置
  truncate?:
    | boolean
    | Pick<TextTruncateProps, "lines" | "maxLength" | "suffix">;
};

function DescriptionItem({
  label,
  className,
  layout = "vertical",
  children,
  defaultValue,
  truncate,
  ...props
}: DescriptionItemProps) {
  const context = useDescriptionContext();

  // 确定最终使用的默认值：item 的 defaultValue 优先级高于 context 的 defaultValue
  const finalDefaultValue =
    defaultValue !== undefined ? defaultValue : context?.defaultValue ?? "--";

  // 确定最终使用的 truncate 配置：item 的 truncate 优先级高于 context 的 truncate
  const finalTruncate =
    truncate !== undefined ? truncate : context?.truncate ?? false;

  // 判断 children 是否为空值
  const isEmpty = (value: React.ReactNode): boolean => {
    return value == null || value === "";
  };

  // 获取显示的内容
  const displayContent = isEmpty(children) ? finalDefaultValue : children;

  // 处理 truncate 配置
  const truncateConfig =
    finalTruncate === false
      ? null
      : typeof finalTruncate === "boolean"
        ? { lines: 1 }
        : finalTruncate;

  // 渲染内容：如果需要截断且内容是字符串，使用 TextTruncate；否则直接渲染
  const renderContent = () => {
    if (truncateConfig && typeof displayContent === "string") {
      return (
        <TextTruncate
          text={displayContent}
          lines={truncateConfig.lines}
          maxLength={truncateConfig.maxLength}
          suffix={truncateConfig.suffix}
        />
      );
    }
    return <>{displayContent}</>;
  };

  const isTruncatingString =
    truncateConfig && typeof displayContent === "string";

  return (
    <div
      className={cn(
        layout === "horizontal" && "flex",
        isTruncatingString && "min-w-0",
        className,
      )}
      {...props}
    >
      <div
        className={cn(
          "dark:text-base-content/35 text-foreground/60 mb-2 h-5",
          layout === "horizontal" && "mr-1",
        )}
      >
        {label}
      </div>
      <div className="min-h-[20px] whitespace-pre-line break-words">
        {renderContent()}
      </div>
    </div>
  );
}

export { DescriptionItem };
