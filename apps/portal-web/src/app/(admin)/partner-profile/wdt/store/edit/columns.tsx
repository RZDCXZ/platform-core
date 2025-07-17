"use client";

import { Trash2 } from "lucide-react";
import React from "react";

import {
  createColumnHelper,
  EditableCellInput,
  EditableCellCombobox,
} from "@/components/data-table";
import type { UpdateFieldDto } from "@/components/data-table";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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
}) => [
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
      <EditableCellCombobox
        columnId="reseller"
        editorProps={{
          options: resellers,
          classNames: "w-full w-[500px]!",
          searchAble: true,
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
      <EditableCellCombobox
        columnId="outboundType"
        editorProps={{
          options: [
            { label: "零售", value: "RETAIL" },
            { label: "批发", value: "WHOLESALE" },
          ],
          classNames: "w-full w-[500px]!",
          searchAble: false,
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
    size: 1,
    cell: ({ row }) => (
      <StoreEditTableAction id={row.original.id} onDelete={onDelete} />
    ),
  }),
];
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
        <Tooltip>
          <TooltipTrigger asChild>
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
