// UI 组件 - 可以独立使用
export { ConfirmDialog } from "./confirm-dialog";
export type { ConfirmDialogProps } from "./confirm-dialog";

// 上下文和 Hook - 用于全局调用
export { ConfirmDialogProvider, useConfirmDialog } from "./confirm-dialog-context";

// 向后兼容的默认导出
export { ConfirmDialog as default } from "./confirm-dialog";
