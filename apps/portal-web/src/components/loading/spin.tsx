import * as React from "react";
import { ClipLoader } from "react-spinners";

import { cn } from "@/lib/utils";

export interface SpinProps {
  /** 是否显示加载状态 */
  spinning?: boolean;
  /** 加载提示文字 */
  tip?: string;
  /** 加载指示器的尺寸 */
  size?: "small" | "default" | "large";
  /** 自定义类名 */
  className?: string;
  /** 子组件 */
  children?: React.ReactNode;
  /** 延迟显示加载效果的时间（防止闪烁） */
  delay?: number;
}

const sizeMap = {
  small: 16,
  default: 20,
  large: 24,
};

export function Spin({
  spinning = false,
  tip = "正在加载...",
  size = "default",
  className,
  children,
  delay = 0,
}: SpinProps) {
  const [isVisible, setIsVisible] = React.useState(delay === 0 && spinning);

  React.useEffect(() => {
    if (spinning) {
      if (delay > 0) {
        const timer = setTimeout(() => {
          setIsVisible(true);
        }, delay);
        return () => clearTimeout(timer);
      } else {
        setIsVisible(true);
      }
    } else {
      setIsVisible(false);
    }
  }, [spinning, delay]);

  const spinnerSize = sizeMap[size];

  if (!children) {
    // 独立使用时，只显示 spinner
    return isVisible ? (
      <div className={cn("flex flex-col items-center gap-2", className)}>
        <ClipLoader
          size={spinnerSize}
          color="hsl(var(--primary))"
          loading={true}
        />
        {tip && (
          <div className="text-sm text-muted-foreground">
            {tip}
          </div>
        )}
      </div>
    ) : null;
  }

  // 包装模式
  return (
    <div className={cn("relative", className)}>
      {children}
      {isVisible && (
        <div
          className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-background/60"
          data-testid="spin-overlay"
        >
          <div className="flex flex-col items-center gap-2">
            <ClipLoader
              size={spinnerSize}
              color="hsl(var(--primary))"
              loading={true}
            />
            {tip && (
              <div className="text-sm text-muted-foreground">
                {tip}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
