"use client";

import { ControlledDataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { ExportModal } from "@/components/xlsx-export-modal";
import dayjs from "@/dayjs-config";
import { listGiftCards } from "@/features/gift-card";
import { stringToSortingState } from "@/helpers/search";

import {
  useGicGenRecordColumns,
  useGicGenRecordExportColumns,
} from "./gic-gen-record-columns";
import { GicGenRecordTableToolbar } from "./gic-gen-record-toolbar";
import { useGicGenRecord } from "./use-gic-gen-record";

export function GicGenRecordTable() {
  const {
    gicGenRecords,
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
  } = useGicGenRecord();

  const handleCloseExport = () => {
    setExportVisible(false);
    setExportData(null);
  };

  const gicGenRecordColumns = useGicGenRecordColumns();
  const exportColumns = useGicGenRecordExportColumns();

  return (
    <>
      <Card className="flex grow flex-col overflow-hidden !rounded-lg !py-0 shadow-sm">
        <CardContent className="flex h-full flex-col !px-0 !pb-0">
          <div className="flex-1 overflow-auto">
            <ControlledDataTable
              columns={gicGenRecordColumns}
              data={gicGenRecords}
              onPageChange={handlePageChange}
              onSortChange={handleSortChange}
              pageIndex={pageIndex}
              pageSize={pageSize}
              sorting={sorting ? stringToSortingState(sorting) : []}
              tableScroll={false}
              total={total}
              showPagination={false}
              toolbarComponent={GicGenRecordTableToolbar}
            />
          </div>
        </CardContent>
      </Card>
      {exportVisible && exportData && (
        <ExportModal
          api={listGiftCards}
          args={{ genRecordId: exportData.id }}
          columns={exportColumns}
          filename={`BubblePal通用礼品卡${dayjs(exportData.createAt).format("YYYY-MM-DD")}.xlsx`}
          onClose={handleCloseExport}
          title="通用礼品卡批量生成导出"
        />
      )}
    </>
  );
}

