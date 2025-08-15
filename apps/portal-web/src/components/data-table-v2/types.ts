// 表格列配置类型 - 专门用于列宽度和显示配置
export interface TableColumnConfig {
  size?: number | string; // 固定宽度（px）
  minSize?: number; // 最小宽度（px）
  maxSize?: number; // 最大宽度（px）
  grow?: boolean | number; // 弹性增长因子（0-n）
}

// 使用模块扩展来添加自定义属性到 TanStack Table 的类型中
declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-object-type -- module augmentation
  interface ColumnDefBase<TData, TValue = unknown> extends TableColumnConfig {}
}

export { createColumnHelper, type ColumnDef } from "@tanstack/react-table";

// 预定义列宽配置
export const displayColumnDefOptions: Record<string, TableColumnConfig> = {
  datetime: { size: 176 },
  date: { size: 120 },
  actions: { minSize: 64 },
} as const;
