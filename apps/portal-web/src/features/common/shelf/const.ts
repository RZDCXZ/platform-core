/**
 * 上下架状态枚举
 */
export enum ShelfStatus {
  /** 已上架 */
  LIST = "put",
  /** 已下架 */
  UNLIST = "remove",
}

/**
 * 上下架状态标签映射
 */
export const SHELF_STATUS_LABELS = {
  [ShelfStatus.LIST]: "已上架",
  [ShelfStatus.UNLIST]: "已下架",
} as const;

/**
 * 上下架状态选项（用于下拉选择器）
 */
export const SHELF_STATUS_OPTIONS = [
  {
    label: SHELF_STATUS_LABELS[ShelfStatus.LIST],
    value: ShelfStatus.LIST,
  },
  {
    label: SHELF_STATUS_LABELS[ShelfStatus.UNLIST],
    value: ShelfStatus.UNLIST,
  },
];
