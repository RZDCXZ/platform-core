"use client";

import React from "react";

import { Button } from "@repo/ui/button";
import type { UpdateFieldDto } from "@repo/ui/data-table";
import {
  createColumnHelper,
  EditableCellInput,
  EditableCellSelect,
} from "@repo/ui/data-table";
import { Trash } from "@repo/ui/icons";

import { PermissionGuard } from "@/components/permission-guard";
import { permissions } from "@/lib/route";

import { wdtStoreEditSchema } from "./schema";
import type { ListStore, Reseller } from "./use-edit-store";

const columnHelper = createColumnHelper<ListStore>();
export const getEditStoreColumns = ({
  handleUpdate,
  onDelete,
  resellers,
}: {
  handleUpdate: (props: UpdateFieldDto) => void;
  onDelete: (id: string) => void;
  resellers: Reseller[];
}) => {
  return [
    columnHelper.accessor("name", {
      header: "店铺名",
      size: 260,
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="name"
          rowIndex={row.index}
          schema={wdtStoreEditSchema.shape.name}
          table={table}
          updateField={handleUpdate}
          value={cell.getValue()}
        />
      ),
    }),
    columnHelper.accessor("reseller", {
      header: "经销商",
      size: 500,
      cell: ({ row, table }) => (
        <EditableCellSelect
          columnId="reseller"
          editorProps={{
            options: resellers,
            className: "w-full !w-[500px]",
          }}
          rowIndex={row.index}
          schema={wdtStoreEditSchema.shape.reseller}
          table={table}
          updateField={handleUpdate}
          value={row.original.reseller}
        />
      ),
    }),
    columnHelper.accessor("outboundType", {
      header: "销售类型",
      size: 500,
      cell: ({ row, table }) => (
        <EditableCellSelect
          columnId="outboundType"
          editorProps={{
            options: [
              { label: "零售", value: "RETAIL" },
              { label: "批发", value: "WHOLESALE" },
            ],
            className: "w-full !w-[500px]",
          }}
          rowIndex={row.index}
          schema={wdtStoreEditSchema.shape.outboundType}
          table={table}
          updateField={handleUpdate}
          value={row.original.outboundType}
        />
      ),
    }),
    columnHelper.display({
      id: "actions",
      header: "操作",
      cell: ({ row }) => (
        <StoreEditTableAction id={row.original.id} onDelete={onDelete} />
      ),
    }),
  ];
};
function StoreEditTableAction({
  onDelete,
  id,
}: {
  onDelete: (id: string) => void;
  id: string;
}) {
  return (
    <div className="inline-flex w-fit space-x-2">
      <PermissionGuard
        requiredPermissions={[permissions.partnerProfile.delete]}
      >
        <Button
          aria-label="Dummy delete partner"
          className="!text-error/70 hover:!bg-error/20"
          color="ghost"
          data-cy="partner-delete-button"
          onClick={(event) => {
            event.stopPropagation();
            onDelete(id);
          }}
          shape="square"
          size="sm"
        >
          <Trash size={16} />
        </Button>
      </PermissionGuard>
    </div>
  );
}
