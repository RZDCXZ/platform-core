import { type Table } from "@tanstack/react-table";
import { Download, Upload } from "lucide-react";
import { useMemo } from "react";

import { useSeries } from "@/app/(admin)/dcpam/partners/[id]/series/use-series.tsx";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { type Character } from "@/features/character";
import { ShelfStatus } from "@/features/common/shelf";
import { permissions } from "@/lib/route";

interface CharacterToolbarProps {
  table?: Table<Character>;
  pagination?: React.ReactNode;
}

export function CharacterToolbar({ pagination }: CharacterToolbarProps) {
  const { deviceSeries, showAllResourcePolicyOperation } = useSeries();

  const isAllListed = useMemo(() => {
    if (!deviceSeries.length) return true;
    return deviceSeries.every((series) => series.resourcePolicy);
  }, [deviceSeries]);

  const isAllUnlisted = useMemo(() => {
    if (!deviceSeries.length) return true;
    return deviceSeries.every((series) => !series.resourcePolicy);
  }, [deviceSeries]);

  return (
    <div className="bg-card border-border-table flex items-center justify-between border-b-[0.5px] p-4">
      <div className="flex items-center justify-center gap-3">
        <PermissionGuard requiredPermissions={[permissions.dcpam.edit]}>
          <Button
            className="gap-1.5 rounded-lg"
            variant="outline"
            disabled={isAllListed}
            onClick={() => {
              showAllResourcePolicyOperation(ShelfStatus.LIST);
            }}
            size="sm"
          >
            <Upload size={16} />
            <span>该页全上架</span>
          </Button>
          <Button
            className="gap-1.5 rounded-lg"
            variant="outline"
            disabled={isAllUnlisted}
            onClick={() => {
              showAllResourcePolicyOperation(ShelfStatus.UNLIST);
            }}
            size="sm"
          >
            <Download size={16} />
            <span>该页全下架</span>
          </Button>
        </PermissionGuard>
      </div>
      {pagination}
    </div>
  );
}
