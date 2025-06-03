"use client";

import { Check, X } from "lucide-react";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { stringToSortingState } from "@/helpers/search";

import { getPartnerColumns } from "./partner-columns";
import { PartnerTableToolbar } from "./partner-table-toolbar";
import { usePartners } from "./use-partners";

function PartnerTable() {
  const {
    partners,
    partnerToBeDelete,
    handleDeletePartner,
    showDeletePartnerConfirmation,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
  } = usePartners();

  const partnerColumns = getPartnerColumns({
    onDelete: showDeletePartnerConfirmation,
  });

  return (
    <>
      <NakedCard className="flex max-h-full w-full flex-col overflow-hidden bg-transparent">
        <div className="bg-card grow overflow-auto">
          <ControlledDataTable
            columns={partnerColumns}
            data={partners}
            loading={false}
            onPageChange={handlePageChange}
            onSortChange={handleSortChange}
            pageIndex={pageIndex}
            pageSize={pageSize}
            sorting={sorting ? stringToSortingState(sorting) : []}
            total={total}
            showPagination={false}
            toolbarComponent={PartnerTableToolbar}
          />
        </div>
      </NakedCard>

      <AlertDialog open={!!partnerToBeDelete}>
        <AlertDialogContent className="p-0">
          <AlertDialogHeader>
            <AlertDialogTitle className="border-separate border-b-[0.5px] px-5 py-4 text-sm">
              确认删除
            </AlertDialogTitle>
            <AlertDialogDescription className="px-5 py-3">
              您即将删除合作伙伴 <b>{partnerToBeDelete?.name}</b>
              。您确定要继续吗？
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="border-separate gap-3 border-t-[0.5px] px-5 py-3">
            <AlertDialogAction
              className="rounded-lg"
              onClick={handleDeletePartner}
            >
              <Check size={16} />
              确认
            </AlertDialogAction>
            <AlertDialogCancel
              className="rounded-lg"
              onClick={() => {
                showDeletePartnerConfirmation();
              }}
            >
              <X size={16} />
              取消
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export { PartnerTable };
