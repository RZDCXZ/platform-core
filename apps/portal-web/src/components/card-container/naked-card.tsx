import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/*
 * 这个组件是一个无内边距的Card容器 用于包装Table等不需要内边距的内容 统一外边框/圆角/阴影
 */

type NakedCardProps = React.ComponentProps<typeof Card>;

export function NakedCard({ className, ...props }: NakedCardProps) {
  return (
    <Card
      className={cn(
        "p-0! bg-card border-border gap-0 rounded-lg border-[0.5px] border-none shadow-[0px_1px_2px_-1px_rgba(0,0,0,0.1),0px_1px_3px_0px_rgba(0,0,0,0.1)]",
        className,
      )}
      {...props}
    />
  );
}
