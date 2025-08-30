"use client";
import React, { useEffect } from "react";

import { useTopbarContext } from "@/contexts/topbar";

import type { ReactNode } from "react";

export interface IBreadcrumbItem {
  label: string;
  path?: string;
  active?: boolean;
}

export interface PageTitleProps {
  breadCrumbItems?: IBreadcrumbItem[];
  title?: string | ReactNode;
  otherItems?: ReactNode;
  centerItems?: ReactNode;
  showBack?: boolean;
}

export function PageTitle({
  title,
  breadCrumbItems,
  centerItems,
  showBack = false,
}: PageTitleProps) {
  const { setBreadcrumbs, setShowBack } = useTopbarContext();
  useEffect(() => {
    if (breadCrumbItems) setBreadcrumbs(breadCrumbItems);
  }, [breadCrumbItems, setBreadcrumbs]);

  useEffect(() => {
    setShowBack(showBack);
    return () => setShowBack(false);
  }, [showBack, setShowBack]);

  // 当title、centerItems任意一个有值时，才渲染div
  if (!title && centerItems === undefined) {
    return null;
  }

  return (
    <div className="flex items-center justify-between">
      {title && <h3 className="text-lg font-medium">{title}</h3>}
      {centerItems !== null && centerItems}
    </div>
  );
}
