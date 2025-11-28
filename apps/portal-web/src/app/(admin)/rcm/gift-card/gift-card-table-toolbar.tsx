"use client";

import dayjs from "dayjs";
import { Download, Plus } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { ExportModal } from "@/components/xlsx-export-modal";
import { listGiftCards } from "@/features/gift-card";
import { permissions } from "@/lib/route";
import { SearchParamsType } from "@/types/search";

import { CreateGiftCardDialog } from "./create-gift-card-dialog";
import { useGiftCardColumns } from "./gift-card-columns";
import { toQuery } from "./helper";
import { useGiftCard } from "./use-gift-card";

export function GiftCardTableToolbar({
  pagination,
}: {
  pagination?: React.ReactNode;
}) {
  const { giftCards, mfrs, sellers } = useGiftCard();
  const [showCreateDialog, setShowCreateDialog] = useState<boolean>(false);
  const [showExportDialog, setShowExportDialog] = useState<boolean>(false);
  const searchParams = useSearchParams();
  const columns = useGiftCardColumns();

  return (
    <>
      <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
        <div className="flex gap-2">
          <PermissionGuard
            requiredPermissions={[permissions.rcm.giftCard.create]}
          >
            <Button
              className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
              variant="outline"
              onClick={() => setShowCreateDialog(true)}
            >
              <Plus size={16} />
              新建礼品卡
            </Button>
          </PermissionGuard>

          <PermissionGuard
            requiredPermissions={[permissions.rcm.giftCard.export]}
          >
            <Button
              className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
              variant="outline"
              onClick={() => setShowExportDialog(true)}
              disabled={giftCards.length === 0}
            >
              <Download size={16} />
              导出
            </Button>
          </PermissionGuard>
        </div>
        <div className="ml-auto">{pagination}</div>

        <CreateGiftCardDialog
          open={showCreateDialog}
          onOpenChange={setShowCreateDialog}
        />
      </div>

      {showExportDialog && (
        <ExportModal
          api={listGiftCards}
          args={toQuery(
            Object.fromEntries(
              searchParams?.entries() || [],
            ) as SearchParamsType,
            {
              deviceMfrIds: mfrs.map((mfr) => mfr.id),
              deviceSellerIds: sellers.map((seller) => seller.id),
            },
          )}
          columns={columns}
          filename={`通用礼品卡${dayjs().format("YYYY-MM-DD")}.xlsx`}
          onClose={() => setShowExportDialog(false)}
          title="通用礼品卡导出"
        />
      )}
    </>
  );
}
