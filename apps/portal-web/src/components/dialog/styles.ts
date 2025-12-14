/**
 * 弹窗组件的共享样式常量
 *
 * 用于保持所有弹窗组件的样式一致性
 */
export const DIALOG_STYLES = {
  /** 对话框内容容器的基础样式 */
  content: "bg-card gap-0 p-0 flex flex-col max-w-[500px]",

  /** 对话框标题头部的基础样式 */
  header: "border-b px-5 py-4",

  /** 对话框标题文字的基础样式 */
  title: "text-sm font-medium pr-8",

  /** 对话框底部按钮区域的基础样式 */
  footer: "gap-3 px-5 py-3 border-t",

  /** 对话框主体内容区域的基础样式 */
  body: "flex-1",

  /** 表单对话框主体的特殊样式 */
  formBody: "p-5 flex flex-col gap-6",
} as const;
