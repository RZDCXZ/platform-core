"use client";

import dayjs from "@repo/ts-utils/dayjs";

import { ControlledDataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { ExportModal } from "@/components/xlsx-export-modal";
import { listDevice } from "@/features/device";
import { stringToSortingState } from "@/helpers/search";

import { CreateProductionDialog } from "./create-production-dialog";
import { getProductionColumns, getProductionExportColumns } from "./production-columns";
import { ProductionTableToolbar } from "./production-table-toolbar";
import { useProduction } from "./use-production";

export function ProductionTable() {
  const {
    deviceGenRecords,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
    createDialogOpen,
    exportVisible,
    exportData,
    handleCloseExport,
    canDownload,
    skuProductMap,
  } = useProduction();

  const columns = getProductionColumns({ canDownload, skuProductMap });
  return (
    <>
      <Card className="flex grow flex-col overflow-hidden !rounded-lg !py-0 shadow-sm">
        <CardContent className="flex h-full flex-col !px-0 !pb-0">
          <div className="flex-1 overflow-auto">
            <ControlledDataTable
              columns={columns}
              data={deviceGenRecords}
              onPageChange={handlePageChange}
              onSortChange={handleSortChange}
              pageIndex={pageIndex}
              pageSize={pageSize}
              sorting={sorting ? stringToSortingState(sorting) : []}
              tableScroll={false}
              total={total}
              showPagination={false}
              toolbarComponent={ProductionTableToolbar}
            />
          </div>
        </CardContent>
      </Card>
      <CreateProductionDialog open={createDialogOpen} />
      {exportVisible && exportData && (
        <ExportModal
          api={listDevice}
          args={{ genRecordId: exportData.id }}
          columns={getProductionExportColumns(skuProductMap)}
          filename={`生产管理${dayjs(exportData.createAt).format("YYYY-MM-DD")}.xlsx`}
          onClose={handleCloseExport}
          title="生产管理导出"
          total={exportData.quantity}
        />
      )}
    </>
  );
}
