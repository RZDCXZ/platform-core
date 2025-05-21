"use client";

import { Plus } from "lucide-react";

import { ControlledDataTable } from "@/components/data-table";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { stringToSortingState } from "@/helpers/search";
import { permissions } from "@/lib/route";

import { CreateProductModal } from "./create-product";
import { DeleteProductModal } from "./delete-product";
import { getProductColumns } from "./product-column";
import { useProduct } from "./use-product";

export function ProductTable() {
  const {
    products,
    handlePageChange,
    handleSortChange,
    handleUpdateProduct,
    pageIndex,
    pageSize,
    sorting,
    total,
    setShowCreateModal,
    canDelete,
    showDeleteConfirm,
  } = useProduct();

  const columns = getProductColumns({
    handleUpdate: handleUpdateProduct,
    onDelete: showDeleteConfirm,
    canDelete,
  });

  return (
    <>
      <Card className="flex grow flex-col overflow-hidden">
        <CardContent className="pb-0! h-full">
          <div className="flex flex-none items-center justify-between">
            <PermissionGuard requiredPermissions={[permissions.dce.create]}>
              <Button
                className="no-underline! outline-hidden! ml-auto"
                onClick={() => {
                  setShowCreateModal(true);
                }}
                variant="link"
              >
                <Plus size={16} />
                新增
              </Button>
            </PermissionGuard>
          </div>

          <div className="flex-1 overflow-auto">
            <ControlledDataTable
              columns={columns}
              data={products}
              onPageChange={handlePageChange}
              onSortChange={handleSortChange}
              pageIndex={pageIndex}
              pageSize={pageSize}
              sorting={sorting ? stringToSortingState(sorting) : []}
              tableScroll={false}
              total={total}
            />
          </div>
        </CardContent>
      </Card>
      <CreateProductModal />
      <DeleteProductModal />
    </>
  );
}
