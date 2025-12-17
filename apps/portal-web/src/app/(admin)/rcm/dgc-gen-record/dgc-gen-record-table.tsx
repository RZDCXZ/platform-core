"use client";

import dayjs from "dayjs";

import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { ExportModal } from "@/components/xlsx-export-modal";
import { listDeviceGiftCards } from "@/features/device-gift-card";
import { stringToSortingState } from "@/helpers/search";

import {
  useDgcGenRecordColumns,
  useDgcGenRecordExportColumns,
} from "./dgc-gen-record-columns";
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
      <TableCard>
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
      </TableCard>
      {exportVisible && exportData && (
        <ExportModal
          api={listDeviceGiftCards}
          args={{ genRecordId: exportData.id }}
          columns={exportColumns}
          filename={`设备礼品卡批量生成${dayjs(exportData.createAt).format("YYYY-MM-DD")}.xlsx`}
          onClose={handleCloseExport}
          title="设备礼品卡批量生成导出"
        />
      )}
    </>
  );
}
