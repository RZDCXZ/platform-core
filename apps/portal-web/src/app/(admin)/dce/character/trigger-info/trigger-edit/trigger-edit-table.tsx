"use client";

import { DataTable } from "@repo/ui/data-table";
import { useMemo } from "react";

import { useTrigger } from "@/app/(admin)/dce/character/trigger-info/use-trigger";
import { useCharacter } from "@/app/(admin)/dce/character/use-character";

import { getTriggerEditColumns } from "./trigger-column";

export function TriggerEditTable() {
  const { canDelete } = useCharacter();
  const { handleUpdateTrigger, showDeleteConfirm, triggerOptions, triggers } =
    useTrigger();
  const columns = useMemo(
    () =>
      getTriggerEditColumns({
        handleUpdate: handleUpdateTrigger,
        triggerOptions,
        onDelete: showDeleteConfirm,
        canDelete,
      }),
    [canDelete, handleUpdateTrigger, showDeleteConfirm, triggerOptions],
  );

  return (
    <div className="flex-1 overflow-auto">
      <DataTable className="h-full" columns={columns} data={triggers} />
    </div>
  );
}
