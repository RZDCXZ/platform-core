// apps/portal-web/src/contexts/topbar.tsx
"use client";

import { useState } from "react";

import { type IBreadcrumbItem } from "@/components/page-title";
import { createHookedContext } from "@/hooks/create-hooked-context";

const useHook = () => {
  const [breadcrumbs, setBreadcrumbs] = useState<IBreadcrumbItem[]>([]);

  return {
    breadcrumbs,
    setBreadcrumbs,
  };
};

const [useTopbarContext, TopbarContextProvider] = createHookedContext(useHook);

export { useTopbarContext, TopbarContextProvider };
