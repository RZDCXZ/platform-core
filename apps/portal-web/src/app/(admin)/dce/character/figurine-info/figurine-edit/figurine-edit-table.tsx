"use client";

import { useMemo } from "react";

import { useFigurine } from "@/app/(admin)/dce/character/figurine-info/use-figurine";
import { useCharacter } from "@/app/(admin)/dce/character/use-character";
import { ControlledDataTable } from "@/components/data-table";

import { getFigurineEditColumns } from "./figurine-column";

export function FigurineEditTable() {
  const { canDelete, canEdit } = useCharacter();
  const { handleUpdateFigurine, showDeleteConfirm, figurines } = useFigurine();
  const columns = useMemo(
    () =>
      getFigurineEditColumns({
        handleUpdate: handleUpdateFigurine,
        onDelete: showDeleteConfirm,
        canDelete,
      }),
    [canDelete, handleUpdateFigurine, showDeleteConfirm],
  );

  return (
    <div className="flex-1 overflow-auto px-6">
      <ControlledDataTable
        className="bg-card border-border h-full rounded-lg border-[0.5px]"
        columns={columns}
        data={figurines}
        tableScroll={false}
        context={{ disableEdit: !canEdit }}
        showPagination={false}
      />
    </div>
  );
}
