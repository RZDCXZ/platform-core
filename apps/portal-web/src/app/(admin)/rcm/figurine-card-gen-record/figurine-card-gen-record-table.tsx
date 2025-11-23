"use client";

import { ControlledDataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { ExportModal } from "@/components/xlsx-export-modal";
import dayjs from "@/dayjs-config";
import { listFigurinesCard } from "@/features/figurine-card";
import { stringToSortingState } from "@/helpers/search";

import { useFigurineCardGenRecordColumns, useFigurineCardGenRecordExportColumns } from "./figurine-card-gen-record-columns";
import { FigurineCardGenRecordTableToolbar } from "./figurine-card-gen-record-table-toolbar";
import { useFigurineCardGenRecord } from "./use-figurine-card-gen-record";

export function FigurineCardGenRecordTable() {
  const {
    figurineCardGenRecords,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
    exportVisible,
    exportData,
    setExportVisible,
    setExportData,
  } = useFigurineCardGenRecord();
  const handleCloseExport = () => {
    setExportVisible(false);
    setExportData(null);
  };
  const columns = useFigurineCardGenRecordColumns();
  const exportColumns = useFigurineCardGenRecordExportColumns();

  return (
    <>
      <Card className="flex grow flex-col overflow-hidden !rounded-lg !py-0 shadow-sm">
        <CardContent className="flex h-full flex-col !px-0 !pb-0">
          <div className="flex-1 overflow-auto">
            <ControlledDataTable
              columns={columns}
              data={figurineCardGenRecords}
              onPageChange={handlePageChange}
              onSortChange={handleSortChange}
              pageIndex={pageIndex}
              pageSize={pageSize}
              sorting={sorting ? stringToSortingState(sorting) : []}
              tableScroll={false}
              total={total}
              showPagination={false}
              toolbarComponent={FigurineCardGenRecordTableToolbar}
            />
          </div>
        </CardContent>
      </Card>
      {exportVisible && exportData && (
        <ExportModal
          api={listFigurinesCard}
          args={{ genRecordId: exportData.id }}
          columns={exportColumns}
          filename={`F卡批量生成${dayjs(exportData.createAt).format("YYYY-MM-DD")}.xlsx`}
          onClose={handleCloseExport}
          title="F卡批量生成导出"
        />
      )}
    </>
  );
}

