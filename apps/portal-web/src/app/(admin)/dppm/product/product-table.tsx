"use client";

import { Button } from "@repo/ui/button";
import { Card, CardBody } from "@repo/ui/cards";
import { ControlledDataTable } from "@repo/ui/data-table";
import { Plus } from "@repo/ui/icons";

import { useProduct } from "./use-product";
import { PermissionGuard } from "@/components/permission-guard";
import { stringToSortingState } from "@/helpers/search";
import { permissions } from "@/lib/route";
import { CreateProductModal } from "./create-product";
import { DeleteProductModal } from "./delete-product";
import { getProductColumns } from "./product-column";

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
    createRef,
    isLoading,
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
      <Card className="flex flex-col flex-grow overflow-hidden">
        <CardBody className="h-full !pb-0">
          <div className="flex justify-between items-center flex-none">
            <PermissionGuard requiredPermissions={[permissions.dce.create]}>
              <Button
                className="!no-underline ml-auto !outline-none"
                onClick={() => createRef.current?.showModal()}
                startIcon={<Plus size={16} />}
                variant="link"
              >
                新增
              </Button>
            </PermissionGuard>
          </div>

          <div className="flex-1 overflow-auto">
            <ControlledDataTable
              columns={columns}
              data={products}
              loading={isLoading}
              onPageChange={handlePageChange}
              onSortChange={handleSortChange}
              pageIndex={pageIndex}
              pageSize={pageSize}
              sorting={sorting ? stringToSortingState(sorting) : []}
              tableScroll={false}
              total={total}
            />
          </div>
        </CardBody>
      </Card>
      <CreateProductModal />
      <DeleteProductModal />
    </>
  );
}
