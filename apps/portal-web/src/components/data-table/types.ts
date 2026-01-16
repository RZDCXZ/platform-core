import type { Table } from "@tanstack/react-table";
import type { LucideIcon } from "lucide-react";
import type { z } from "zod";

export interface UpdateFieldDto {
  rowIndex: number;
  columnId: string;
  value: unknown;
  data?: unknown;
}

export type ValueTransform = (value: unknown) => unknown;

export interface EditableCellProps {
  columnId: string;
  rowIndex: number;
  value: unknown;
  error?: string;
  schema: z.ZodTypeAny;
  updateField: (props: UpdateFieldDto) => void;
  valueTransForm?: ValueTransform;
  table: TableType;
  disableEdit?: boolean;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- The table component is generic and can accept any data type
export type TableType = Table<any>;

export interface TableContext {
  disableEdit?: boolean;
}

export type TableActionType = "button" | "link";

export interface TableAction<TData = unknown> {
  /**
   * 操作类型
   */
  type: TableActionType;

  /**
   * 操作标签，用于 Tooltip 显示
   */
  label: string;

  /**
   * 自定义图标
   */
  icon: LucideIcon;

  /**
   * 权限控制，需要的权限列表
   */
  permissions?: string[];

  /**
   * 链接地址，当 type 为 'link' 时使用，支持字符串或函数
   */
  href?: string | ((data: TData) => string);

  /**
   * 自定义 CSS 类名
   */
  className?: string;

  /**
   * 通用事件处理器
   */
  handler?: (data: TData) => void;

  /**
   * 条件隐藏，返回 true 时隐藏该操作
   */
  hidden?: (data: TData) => boolean;

  /**
   * 自定义渲染函数，完全替换默认渲染
   */
  renderAction?: (data: TData) => React.ReactNode;
}

export interface TableActionsProps<TData = unknown> {
  /**
   * 操作配置数组
   */
  actions: TableAction<TData>[];

  /**
   * 当前行数据
   */
  data: TData;

  /**
   * 自定义容器类名
   */
  className?: string;
}
