"use client";

import { useMaterial } from "@/app/(admin)/bm/context";
import { ControlledDataTable } from "@/components/data-table";

import { useResourceColumns } from "./resource-columns";

export function ResourceTable() {
  const { currentMaterial, archived } = useMaterial();
  const data = currentMaterial?.resources ?? [];

  const columns = useResourceColumns({ archived });

  return (
    <div className="flex-1 overflow-auto px-6">
      <ControlledDataTable
        className="bg-card border-border h-full rounded-lg border-[0.5px]"
        columns={columns}
        data={data}
        tableScroll={false}
        showPagination={false}
        context={{ disableEdit: archived }}
      />
    </div>
  );
}
