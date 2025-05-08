"use client";

import React from "react";

import { Button } from "@repo/ui/button";
import {
  createColumnHelper,
  EditableCellInput,
  EditableCellSelect,
  type UpdateFieldDto,
} from "@repo/ui/data-table";
import { Trash } from "@repo/ui/icons";

import { PermissionGuard } from "@/components/permission-guard";
import { permissions } from "@/lib/route";

import { wdtWarehouseEditSchema } from "./schema";
import type { ListWarehouse } from "./use-edit-warehouse";

const columnHelper = createColumnHelper<ListWarehouse>();

export const getEditWarehouseColumns = ({
  handleUpdate,
  onDelete,
}: {
  handleUpdate: (props: UpdateFieldDto) => void;
  onDelete: (id: string) => void;
}) => {
  return [
    columnHelper.accessor("name", {
      header: "仓库名",
      size: 300,
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="name"
          rowIndex={row.index}
          schema={wdtWarehouseEditSchema.shape.name}
          table={table}
          updateField={handleUpdate}
          value={cell.getValue()}
        />
      ),
    }),
    columnHelper.accessor("type", {
      header: "仓库属性",
      size: 500,
      cell: ({ row, table }) => (
        <EditableCellSelect
          columnId="type"
          editorProps={{
            options: [
              { label: "普通仓", value: "NORMAL" },
              { label: "售后仓", value: "AFTER_SALE" },
            ],
            className: "w-full !w-[500px]",
          }}
          rowIndex={row.index}
          schema={wdtWarehouseEditSchema.shape.type}
          table={table}
          updateField={handleUpdate}
          value={row.original.type}
        />
      ),
    }),
    columnHelper.display({
      id: "actions",
      header: "操作",
      cell: ({ row }) => (
        <WarehouseEditTableAction id={row.original.id} onDelete={onDelete} />
      ),
    }),
  ];
};

function WarehouseEditTableAction({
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
