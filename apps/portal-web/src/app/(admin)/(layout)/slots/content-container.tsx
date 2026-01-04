import { cn } from "@/lib/utils";

import { PageTitle, PageTitleProps } from "./page-title";

interface IContainerProps {
  children: React.ReactNode;
  className?: string;
  pageTitle?: PageTitleProps;
}

/**
 * 页面容器组件，用于包裹 Topbar 下面的内容
 * 提供统一的页面布局样式：flex 布局、固定高度、垂直间距等
 */
export function ContentContainer({
  children,
  className = "",
  pageTitle,
}: IContainerProps) {
  return (
    <div
      className={cn("flex size-full flex-col gap-y-6 overflow-auto", className)}
    >
      {pageTitle && <PageTitle {...pageTitle} />}
      {children}
    </div>
  );
}
