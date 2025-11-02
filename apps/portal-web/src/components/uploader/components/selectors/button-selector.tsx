"use client";

/**
 * 按钮文件选择器
 * 使用 @rpldy/upload-button 实现普通按钮选择文件
 */

import { asUploadButton, UploadButtonProps } from "@rpldy/upload-button";
import { Upload } from "lucide-react";
import React from "react";

import { Button } from "@/components/ui/button";
import { useLayout } from "@/components/uploader/hooks/use-layout";
import { cn } from "@/lib/utils";

/**
 * 按钮选择器属性
 */
export interface ButtonSelectorProps extends UploadButtonProps {
  /** 自定义样式类名 */
  className?: string;
}

/**
 * 基础按钮组件
 */
const BaseButton: React.FC<UploadButtonProps & ButtonSelectorProps> = ({
  className,
  ...props
}) => {
  const { buttonConfig, showSelector } = useLayout();
  const {
    text,
    showIcon,
    variant,
    size,
    className: configClassName,
    icon,
    help,
  } = buttonConfig;

  const IconComponent = icon ? <>{icon}</> : <Upload className="h-4 w-4" />;

  return (
    showSelector && (
      <div className="space-x-3">
        <Button
          variant={variant}
          size={size}
          className={cn(configClassName, className)}
          {...props}
        >
          {showIcon && IconComponent}
          {text}
        </Button>
        {help && (
          <span className="text-muted-foreground mt-1 text-sm">{help}</span>
        )}
      </div>
    )
  );
};

/**
 * 按钮文件选择器
 */
export const ButtonSelector = asUploadButton(BaseButton);
