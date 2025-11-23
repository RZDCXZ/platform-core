"use client";

import dayjs from "dayjs";

import { ControlledDataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { ExportModal } from "@/components/xlsx-export-modal";
import { listDeviceGiftCards } from "@/features/device-gift-card";
import { stringToSortingState } from "@/helpers/search";

import { useDgcGenRecordColumns, useDgcGenRecordExportColumns } from "./dgc-gen-record-columns";
import { DgcGenRecordTableToolbar } from "./dgc-gen-record-toolbar";
import { useDgcGenRecord } from "./use-dgc-gen-record";

export function DgcGenRecordTable() {
  const {
    dgcGenRecords,
    total,
    pageIndex,
    pageSize,
    sorting,
    handleSortChange,
    handlePageChange,
    exportVisible,
    exportData,
    setExportVisible,
    setExportData,
  } = useDgcGenRecord();

  const handleCloseExport = () => {
    setExportVisible(false);
    setExportData(null);
  };

  const dgcGenRecordColumns = useDgcGenRecordColumns();
  const exportColumns = useDgcGenRecordExportColumns();
  return (
    <>
      <Card className="flex grow flex-col overflow-hidden !rounded-lg !py-0 shadow-sm">
        <CardContent className="flex h-full flex-col !px-0 !pb-0">
          <div className="flex-1 overflow-auto">
            <ControlledDataTable
              columns={dgcGenRecordColumns}
              data={dgcGenRecords}
              onPageChange={handlePageChange}
              onSortChange={handleSortChange}
              pageIndex={pageIndex}
              pageSize={pageSize}
              sorting={sorting ? stringToSortingState(sorting) : []}
              tableScroll={false}
              total={total}
              showPagination={false}
              toolbarComponent={DgcGenRecordTableToolbar}
            />
          </div>
        </CardContent>
      </Card>

      {exportVisible && exportData && (
        <ExportModal
          api={listDeviceGiftCards}
          args={{ genRecordId: exportData.id }}
          columns={exportColumns}
          filename={`BubblePal设备礼品卡${dayjs(exportData.createAt).format("YYYY-MM-DD")}.xlsx`}
          onClose={handleCloseExport}
          title="BubblePal设备礼品卡导出"
        />
      )}
    </>

  );
}
