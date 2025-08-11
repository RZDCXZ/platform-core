"use client";

import React from "react";

import { partnerColumns } from "@/app/(admin)/dcpam/partners/partner-columns";
import { PartnerTopicTableToolbar } from "@/app/(admin)/dcpam/partners/partner-topic-table-toolbar.tsx";
import { usePartners } from "@/app/(admin)/dcpam/partners/use-partners";
import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";

import { PartnerDetailDialog } from "./partner-detail-dialog";

function PartnerTable() {
  const {
    partners,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
    partnerDetail,
    showPartnerDetail,
    hidePartnerDetail,
    showDetailDialog
  } = usePartners();

  const columns = partnerColumns({ onShowDetail: showPartnerDetail });

  return (
    <>

      <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
        <div className="bg-card grow overflow-auto">
          <ControlledDataTable
            columns={columns}
            data={partners}
            loading={false}
            onPageChange={handlePageChange}
            onSortChange={handleSortChange}
            pageIndex={pageIndex}
            pageSize={pageSize}
            sorting={sorting ? stringToSortingState(sorting) : []}
            total={total}
            tableScroll={false}
            showPagination={false}
            toolbarComponent={PartnerTopicTableToolbar}
          />
        </div>
      </NakedCard>
      <PartnerDetailDialog
        partner={partnerDetail}
        open={showDetailDialog}
        onOpenChange={(open) => {
          if (!open) {
            hidePartnerDetail();
          }
        }}
      />
    </>
  );
}

export { PartnerTable };
