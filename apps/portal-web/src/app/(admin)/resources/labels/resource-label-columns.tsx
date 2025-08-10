"use client";

import { Trash2 } from "lucide-react";

import {
  createColumnHelper,
  EditableCellColorPicker,
  EditableCellInput,
  type UpdateFieldDto,
} from "@/components/data-table";
import { SmartTagList } from "@/components/smart-tag-list";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { ResourceLabel } from "@/features/resource-label/types";

import { editResourceLabelSchema } from "./schema";

const columnHelper = createColumnHelper<ResourceLabel>();

export const getResourceLabelColumns = ({
  handleUpdate,
  onDelete,
  canDelete,
  fieldErrors,
}: {
  handleUpdate: (props: UpdateFieldDto) => void;
  onDelete: (id: string) => void;
  canDelete: boolean;
  fieldErrors: Record<string, string>;
}) => [
  columnHelper.display({
    id: "tagPreview",
    header: "标签效果",
    size: 280,
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <SmartTagList
          tags={[
            {
              value: row.original.id,
              label: row.original.name,
              color: row.original.color,
            },
          ]}
          renderType="tag"
        />
      </div>
    ),
  }),
  columnHelper.accessor("name", {
    header: "标签名",
    size: 280,
    cell: ({ row, table }) => (
      <EditableCellInput
        columnId="name"
        rowIndex={row.index}
        schema={editResourceLabelSchema.shape.name}
        table={table}
        updateField={handleUpdate}
        value={row.original.name}
      />
    ),
  }),
  columnHelper.accessor("key", {
    header: "标签key",
    size: 280,
    cell: ({ row, table }) => (
      <EditableCellInput
        columnId="key"
        rowIndex={row.index}
        schema={editResourceLabelSchema.shape.key}
        table={table}
        updateField={handleUpdate}
        value={row.original.key || ""}
        fieldError={fieldErrors[`${row.index}-key`]}
      />
    ),
  }),
  columnHelper.accessor("description", {
    header: "标签描述",
    size: 376,
    cell: ({ row, table }) => (
      <EditableCellInput
        columnId="description"
        rowIndex={row.index}
        schema={editResourceLabelSchema.shape.description}
        table={table}
        updateField={handleUpdate}
        value={row.original.description || ""}
      />
    ),
  }),
  columnHelper.accessor("color", {
    header: "标签颜色",
    size: 136,
    cell: ({ row, table }) => (
      <EditableCellColorPicker
        columnId="color"
        rowIndex={row.index}
        schema={editResourceLabelSchema.shape.color}
        table={table}
        updateField={handleUpdate}
        value={row.original.color || ""}
      />
    ),
  }),
  ...(canDelete
    ? [
        columnHelper.display({
          id: "actions",
          header: "操作",
          size: 80,
          cell: ({ row }) => (
            <div className="inline-flex w-fit space-x-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    aria-label="删除资源标签"
                    className="text-error/70! hover:bg-error/20!"
                    variant="ghost"
                    onClick={(event) => {
                      event.stopPropagation();
                      onDelete(row.original.id);
                    }}
                    size="sm"
                  >
                    <Trash2 size={20} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>删除</TooltipContent>
              </Tooltip>
            </div>
          ),
        }),
      ]
    : []),
];
