"use client";

import { Check, X } from "lucide-react";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { BatchShelfDialog } from "./batch-shelf-dialog";
import { ShelfDialog } from "./shelf-dialog";
import { SortList } from "./sort-list";
import { useVoice } from "./use-voices";
import { getVoiceColumns } from "./voices-columns";
import { VoiceDetailDialog } from "./voices-detail-dialog";
import { VoiceToolbar } from "./voices-toolbar";

function VoiceTable() {
  const {
    voices,
    showAccessPolicyOperation,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
    showShelfDialog,
    showBatchShelfDialog,
    showSortVoiceModal,
    setShowSortVoiceModal,
    handleSetDisplayOrder,
    resetSortList,
    voiceDetail,
    showDetailDialog,
    showVoiceDetail,
    hideVoiceDetail
  } = useVoice();

  const { hasPermission } = usePermission({
    requiredPermissions: [permissions.cdcc.publish],
  });

  const voiceColumns = getVoiceColumns({
    onSetPolicy: hasPermission ? showAccessPolicyOperation : undefined,
    canPublish: hasPermission,
    onShowDetail: showVoiceDetail,
  });

  return (
    <>
      <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
        <div className="bg-card grow overflow-auto">
          <ControlledDataTable
            columns={voiceColumns}
            data={voices}
            loading={false}
            onPageChange={handlePageChange}
            onSortChange={handleSortChange}
            pageIndex={pageIndex}
            pageSize={pageSize}
            sorting={sorting ? stringToSortingState(sorting) : []}
            total={total}
            showPagination={false}
            toolbarComponent={VoiceToolbar}
          />
        </div>
      </NakedCard>

      <Dialog
        open={showSortVoiceModal}
        onOpenChange={(open) => {
          setShowSortVoiceModal(open);
          if (!open) {
            resetSortList();
          }
        }}
      >
        <DialogContent className="p-0">
          <DialogHeader>
            <DialogTitle className="border-separate border-b-[0.5px] px-5 py-4 text-sm">
              上架声音排序
            </DialogTitle>
            <SortList />
          </DialogHeader>
          <DialogFooter className="border-separate gap-3 border-t-[0.5px] px-5 py-3">
            <Button
              type="button"
              size="sm"
              onClick={handleSetDisplayOrder}
              className="rounded-lg"
            >
              <Check size={16} />
              确认
            </Button>
            <DialogClose asChild>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="rounded-lg"
              >
                <X size={16} />
                取消
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ShelfDialog open={showShelfDialog} />
      <BatchShelfDialog open={showBatchShelfDialog} />
      <VoiceDetailDialog
        voice={voiceDetail}
        open={showDetailDialog}
        onOpenChange={(open) => {
          if (!open) {
            hideVoiceDetail();
          }
        }}
      />
    </>
  );
}

export { VoiceTable };
