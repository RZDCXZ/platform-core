"use client";

import { useMaterial } from "@/app/(admin)/bm/material/use-material";
import { ControlledDataTable } from "@/components/data-table";

import { useResourceColumns } from "./resource-columns";

export function ResourceTable() {
  const { currentMaterial } = useMaterial();
  const data = currentMaterial?.resources ?? [];

  const columns = useResourceColumns();

  return (
    <div className="flex-1 overflow-auto px-6">
      <ControlledDataTable
        className="bg-card border-border h-full rounded-lg border-[0.5px]"
        columns={columns}
        data={data}
        tableScroll={false}
        showPagination={false}
      />
    </div>
  );
}
