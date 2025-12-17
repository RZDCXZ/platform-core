"use client";

import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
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
      <TableCard>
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
      </TableCard>
      {exportVisible && exportData && (
        <ExportModal
          api={listGiftCards}
          args={{ genRecordId: exportData.id }}
          columns={exportColumns}
          filename={`通用礼品卡批量生成${dayjs(exportData.createAt).format("YYYY-MM-DD")}.xlsx`}
          onClose={handleCloseExport}
          title="通用礼品卡批量生成导出"
        />
      )}
    </>
  );
}
