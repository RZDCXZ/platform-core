import type { ReactNode } from "react";

import { Breadcrumbs, BreadcrumbsItem } from "@repo/ui/breadcrumbs";

export interface IBreadcrumbItem {
  label: string;
  path?: string;
  active?: boolean;
}

export interface PageTitleProps {
  breadCrumbItems?: IBreadcrumbItem[];
  title: string | ReactNode;
  otherItems?: ReactNode;
  centerItems?: ReactNode;
}

export function PageTitle({
  title,
  breadCrumbItems,
  centerItems,
}: PageTitleProps) {
  return (
    <div className="flex items-center justify-between">
      <h3 className="text-lg font-medium">{title}</h3>
      {centerItems !== null && centerItems}
      {breadCrumbItems ? (
        <Breadcrumbs className="hidden p-0 sm:inline">
          {breadCrumbItems.map((breadCrumbItem, index) => {
            return (
              <BreadcrumbsItem href={breadCrumbItem.path} key={`${index + 1}`}>
                {breadCrumbItem.label}
              </BreadcrumbsItem>
            );
          })}
        </Breadcrumbs>
      ) : null}
    </div>
  );
}
