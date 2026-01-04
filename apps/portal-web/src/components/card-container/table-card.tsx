import { cn } from "@/lib/utils";

/*
 * TableCard - 专为表格设计的卡片容器
 *
 * 采用三层结构确保阴影显示且滚动正常：
 * - 外层：负责显示 shadow、border、rounded（无 overflow-hidden）
 * - 中层：创建 BFC（有 overflow-hidden）
 * - 内层：实际滚动容器（有 overflow-auto）
 */

interface TableCardProps {
  className?: string;
  children?: React.ReactNode;
}

export function TableCard({ className, children }: TableCardProps) {
  return (
    <div
      className={cn(
        "bg-card border-border shadow-card flex size-full min-h-0 flex-col gap-0 rounded-lg border-[0.5px]",
        className,
      )}
    >
      <div className="bg-card min-h-0 grow overflow-hidden">
        <div className="h-full overflow-auto">{children}</div>
      </div>
    </div>
  );
}
