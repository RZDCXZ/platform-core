"use client";

import { ControlledDataTable } from "@/components/data-table";
import type { Label } from "@/features/label";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { useLabelColumns } from "./label-columns";
import { LabelTableToolbar } from "./label-table-toolbar";

interface LabelTableProps {
  labels: Label[];
  loading?: boolean;
  onRefresh?: () => void;
}

export function LabelTable({
  labels,
  loading = false,
  onRefresh,
}: LabelTableProps) {
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dce.label.edit],
  });

  const { columns } = useLabelColumns(onRefresh);

  return (
    <div className="flex-1 overflow-x-auto overflow-y-hidden">
      <ControlledDataTable
        data={labels}
        columns={columns}
        showPagination={false}
        tableScroll={true}
        context={{ disableEdit: !canEdit }}
        loading={loading}
        toolbarComponent={(props) => (
          <LabelTableToolbar {...props} onRefresh={onRefresh} />
        )}
      />
    </div>
  );
}
