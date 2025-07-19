"use client";

import { Trash2 } from "lucide-react";
import React from "react";

import {
  createColumnHelper,
  EditableCellInput,
  EditableCellCombobox,
  type UpdateFieldDto,
} from "@/components/data-table";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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
}) => [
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
      <EditableCellCombobox
        columnId="type"
        editorProps={{
          options: [
            { label: "普通仓", value: "NORMAL" },
            { label: "售后仓", value: "AFTER_SALE" },
          ],
          classNames: "w-full w-[500px]!",
          searchAble: false,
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
    size: 1,
    cell: ({ row }) => (
      <WarehouseEditTableAction id={row.original.id} onDelete={onDelete} />
    ),
  }),
];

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
        <Tooltip>
          <TooltipTrigger>
            <Button
              aria-label="Dummy delete partner"
              className="text-error/70! hover:bg-error/20!"
              variant="ghost"
              data-cy="partner-delete-button"
              onClick={(event) => {
                event.stopPropagation();
                onDelete(id);
              }}
            >
              <Trash2 size={16} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>删除</TooltipContent>
        </Tooltip>
      </PermissionGuard>
    </div>
  );
}
