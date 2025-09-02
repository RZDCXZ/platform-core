"use client";

import { useState } from "react";

import type { UpdateFieldDto } from "@/components/data-table";
import { Label } from "@/features/label";
import { createHookedContext } from "@/hooks/create-hooked-context";

const useHook = () => {
  const [showDialog, setShowDialog] = useState(false);
  const [toBeDeleteLabel, setToBeDeleteLabel] = useState<Label | undefined>();
  const handleUpdateLabel = (params: UpdateFieldDto) => {
    // eslint-disable-next-line no-console -- TODO: 实现更新功能
    console.log(params);
  };
  const showDeleteConfirm = (label?: Label) => {
    setToBeDeleteLabel(label);
  };

  return {
    showDialog,
    setShowDialog,
    handleUpdateLabel,
    toBeDeleteLabel,
    setToBeDeleteLabel,
    showDeleteConfirm,
  };
};

const [useLabel, LabelProvider] = createHookedContext(useHook);
export { LabelProvider, useLabel };
