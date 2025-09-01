"use client";

import { useState } from "react";

import type { UpdateFieldDto } from "@/components/data-table";
import { createHookedContext } from "@/hooks/create-hooked-context";

const useHook = () => {
  const [showDialog, setShowDialog] = useState(false);

  const handleUpdateLabel = (params: UpdateFieldDto) => {
    // eslint-disable-next-line no-console -- TODO: 实现更新功能
    console.log(params);
  };

  return {
    showDialog,
    setShowDialog,
    handleUpdateLabel,
  };
};

const [useLabel, LabelProvider] = createHookedContext(useHook);
export { LabelProvider, useLabel };
