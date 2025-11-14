"use client";

import { useMaterial } from "@/app/(admin)/bm/context";
import { ControlledDataTable } from "@/components/data-table";

import { useResourceColumns } from "./resource-columns";

export function ResourceTable() {
  const { currentMaterial, archived } = useMaterial();
  const data = currentMaterial?.resources ?? [];

  const columns = useResourceColumns({ archived });

  return (
    <div className="h-full overflow-auto px-4 pb-4">
      <ControlledDataTable
        className="bg-card border-border rounded-lg border-[0.5px]"
        columns={columns}
        data={data}
        tableScroll={false}
        showPagination={false}
        context={{ disableEdit: archived }}
      />
    </div>
  );
}
