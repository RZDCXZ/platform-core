// apps/portal-web/src/contexts/topbar.tsx
"use client";

import { useState } from "react";

import { IBreadcrumbItem } from "@/app/(admin)/(layout)/slots/page-title";
import { createHookedContext } from "@/hooks/create-hooked-context";

const useHook = () => {
  const [breadcrumbs, setBreadcrumbs] = useState<IBreadcrumbItem[]>([]);
  const [showBack, setShowBack] = useState(false);

  return {
    breadcrumbs,
    setBreadcrumbs,
    showBack,
    setShowBack,
  };
};

const [useTopbarContext, TopbarContextProvider] = createHookedContext(useHook);

export { useTopbarContext, TopbarContextProvider };
