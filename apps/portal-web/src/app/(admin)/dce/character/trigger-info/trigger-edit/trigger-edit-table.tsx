"use client";

import {
  DataTable,
} from "@repo/ui/data-table";
import { useMemo } from "react";
import { useCharacter } from "../../use-character";
import { useTrigger } from "@/app/(admin)/dce/character/trigger-info/use-trigger";
import { getTriggerEditColumns } from "./trigger-column";

export const TriggerEditTable = () => {
  const { canDelete } = useCharacter();
  const {
    handleUpdateTrigger,
    showDeleteConfirm,
    triggerOptions,
    triggers,
    isLoading,
  } = useTrigger();
  const columns = useMemo(() => {
    return getTriggerEditColumns({
      handleUpdate: handleUpdateTrigger,
      triggerOptions,
      onDelete: showDeleteConfirm,
      canDelete,
    });
  }, [canDelete, handleUpdateTrigger, showDeleteConfirm, triggerOptions]);

  return (
    <div className="flex-1 overflow-auto">
      <DataTable
        className="h-full"
        columns={columns}
        data={triggers}
        loading={isLoading}
      />
    </div>
  );
};
