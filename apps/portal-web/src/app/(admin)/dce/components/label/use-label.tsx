"use client";

import { useState } from "react";

import type { Label } from "@/features/label/type";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";

import { updateLabelAction } from "./action";

interface UseLabelProps {
  labels: Label[];
}

const useHook = ({ labels }: UseLabelProps) => {
  const toaster = useToast();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [toBeDeleteLabel, setToBeDeleteLabel] = useState<Label | undefined>();
  const handleUpdateLabel = async (
    id: string,
    columnId: string,
    value: unknown,
  ) => {
    try {
      const response = await updateLabelAction(id, {
        [columnId]: value,
      });
      if (response.success) {
        toaster.success("Label列表更新成功");
      } else if (response.errors) {
        const errorMessages = Object.values(response.errors);
        const errorMessage = errorMessages[0] || "Label列表更新失败";
        toaster.error(errorMessage);
      } else {
        toaster.error(response.message || "Label列表更新失败");
      }
    } catch {
      toaster.error("更新失败，请重试");
    }
  };
  const showDeleteConfirm = (label?: Label) => {
    setToBeDeleteLabel(label);
  };

  return {
    labels,
    showCreateModal,
    setShowCreateModal,
    handleUpdateLabel,
    toBeDeleteLabel,
    setToBeDeleteLabel,
    showDeleteConfirm,
  };
};

const [useLabel, LabelProvider] = createHookedContext(useHook);
export { LabelProvider, useLabel };
