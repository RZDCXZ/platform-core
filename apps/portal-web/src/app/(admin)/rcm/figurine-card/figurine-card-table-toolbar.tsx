"use client";

import dayjs from "dayjs";
import { Download, Plus } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { ExportModal } from "@/components/xlsx-export-modal";
import { listFigurinesCard } from "@/features/figurine-card";
import { permissions } from "@/lib/route";
import { SearchParamsType } from "@/types/search";

import { useFigurineCardColumns } from "./figurine-card-columns";
import { toQuery } from "./helper";
import { useFigurineCard } from "./use-figurine-card";

export function FigurineCardTableToolbar({
  pagination,
}: {
  pagination?: React.ReactNode;
}) {
  const { setShowCreateDialog, figurineCards } = useFigurineCard();
  const [showExportDialog, setShowExportDialog] = useState<boolean>(false);
  const searchParams = useSearchParams();
  const columns = useFigurineCardColumns();

  return (
    <>
      <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
        <div className="flex gap-2">
          <PermissionGuard
            requiredPermissions={[permissions.rcm.figurineCard.create]}
          >
            <Button
              className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
              variant="outline"
              onClick={() => setShowCreateDialog(true)}
            >
              <Plus size={16} />
              新建F卡
            </Button>
          </PermissionGuard>
          <PermissionGuard
            requiredPermissions={[permissions.rcm.figurineCard.export]}
          >
            <Button
              className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
              variant="outline"
              onClick={() => setShowExportDialog(true)}
              disabled={!figurineCards.length}
            >
              <Download size={16} />
              导出
            </Button>
          </PermissionGuard>
        </div>
        <div className="ml-auto">{pagination}</div>
      </div>
      {showExportDialog && (
        <ExportModal
          api={listFigurinesCard}
          args={toQuery(
            Object.fromEntries(
              searchParams?.entries() || [],
            ) as SearchParamsType,
          )}
          columns={columns}
          filename={`F卡${dayjs().format("YYYY-MM-DD")}.xlsx`}
          onClose={() => setShowExportDialog(false)}
          title="F 卡导出"
        />
      )}
    </>
  );
}
