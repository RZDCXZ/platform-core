import { PageTitle } from "@/components/page-title/page-title";
import type { PageTitleProps } from "@/components/page-title/page-title";
import { cn } from "@/lib/utils";

import type { JSX } from "react";

export interface PageContainerProps {
  children?: JSX.Element | JSX.Element[];
  className?: string;
  contentClassName?: string;
  title: string | JSX.Element;
  breadCrumbItems?: PageTitleProps["breadCrumbItems"];
  layout?: "vertical" | "horizontal";
}

export function PageContainer({
  children,
  className,
  contentClassName,
  title,
  breadCrumbItems,
  layout = "vertical",
}: PageContainerProps) {
  return (
    <div className={cn("flex min-h-full w-full flex-col", className)}>
      {title || breadCrumbItems ? (
        <PageTitle breadCrumbItems={breadCrumbItems} title={title} />
      ) : null}
      <div
        className={cn(
          "flex-1",
          "min-[320px]:mt-4",
          "md:mt-6",
          "bg-[#F2F5F8]",
          contentClassName,
        )}
      >
        <div
          className={cn(
            layout === "vertical" && "space-y-4 md:space-y-6",
            layout === "horizontal" && "grid gap-4 md:grid-cols-2 md:gap-6",
            "h-full",
            contentClassName,
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
