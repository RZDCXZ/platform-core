"use client";

import { ProductTopicTableToolbar } from "@/app/(admin)/dsppm/product/product-topic-table-toolbar.tsx";
import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";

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
    canDelete,
    showDeleteConfirm,
    canEdit,
  } = useProduct();

  const columns = getProductColumns({
    handleUpdate: handleUpdateProduct,
    onDelete: showDeleteConfirm,
    canDelete,
  });

  return (
    <>
      <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
        <div className="bg-card grow overflow-auto">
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
            context={{ disableEdit: !canEdit }}
            showPagination={false}
            toolbarComponent={ProductTopicTableToolbar}
          />
        </div>
      </NakedCard>
      <CreateProductModal />
      <DeleteProductModal />
    </>
  );
}
