import React from "react";

import { TextTruncate } from "@/components/text-truncate";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

import type { ReactNode } from "react";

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
        <Breadcrumb className="hidden p-0 sm:inline">
          <BreadcrumbList>
            {breadCrumbItems.map((breadCrumbItem, index) => (
              <React.Fragment key={`${index + 1}`}>
                <BreadcrumbItem>
                  {breadCrumbItem.active ? (
                    <span className="text-foreground text-sm font-normal">
                      <TextTruncate
                        maxLength={10}
                        text={breadCrumbItem.label}
                      />
                    </span>
                  ) : (
                    <BreadcrumbLink
                      className="text-foreground text-sm font-normal"
                      href={breadCrumbItem.path}
                    >
                      <TextTruncate
                        maxLength={10}
                        text={breadCrumbItem.label}
                      />
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
                {index < breadCrumbItems.length - 1 && <BreadcrumbSeparator />}
              </React.Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
      ) : null}
    </div>
  );
}
