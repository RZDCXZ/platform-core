"use client";

import { Trash2 } from "lucide-react";

import { editVoiceTechInfoSchema } from "@/app/(admin)/dce/voice/schema";
import {
  createColumnHelper,
  EditableCellInput,
  EditableCellCombobox,
  EditableCellTextarea,
} from "@/components/data-table";
import type { UpdateFieldDto } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Voice } from "@/features/voice";

const columnHelper = createColumnHelper<Voice>();
export const getVoiceTechInfoColumns = ({
  handleUpdate,
  ttsModelOptions,
  onDelete,
  canDelete,
}: {
  handleUpdate: (props: UpdateFieldDto) => void;
  ttsModelOptions: { label: string; value: string }[];
  onDelete: (id: string) => void;
  canDelete: boolean;
}) => [
  columnHelper.accessor("name", {
    header: "声音名称",
    size: 160,
    meta: { fixed: "left" },
    cell: ({ cell, row, table }) => (
      <EditableCellInput
        columnId="name"
        rowIndex={row.index}
        schema={editVoiceTechInfoSchema.shape.name}
        table={table}
        updateField={handleUpdate}
        value={cell.getValue()}
      />
    ),
  }),

  columnHelper.accessor("ttsModel.name", {
    header: "声音模型",
    size: 160,
    cell: ({ row, table }) => (
      <EditableCellCombobox
        columnId="ttsModelId"
        dataFieldName="ttsModel"
        editorProps={{
          options: ttsModelOptions,
          classNames: "w-full",
          searchAble: true,
        }}
        rowIndex={row.index}
        schema={editVoiceTechInfoSchema.shape.ttsModelId}
        table={table}
        updateField={handleUpdate}
        valueTransformForTable={(value: unknown) =>
          value ? { id: value } : null
        }
        value={row.original.ttsModel?.id}
      />
    ),
  }),
  columnHelper.accessor("parameter", {
    header: "参数配置",
    size: 100,
    cell: ({ row, getValue, table }) => (
      <EditableCellTextarea
        columnId="parameter"
        rowIndex={row.index}
        schema={editVoiceTechInfoSchema.shape.parameter}
        title="参数配置"
        updateField={handleUpdate}
        value={getValue()}
        table={table}
      />
    ),
  }),
  ...(canDelete
    ? [
        columnHelper.display({
          id: "actions",
          header: "操作",
          size: 50,
          cell: ({ row }) => (
            <div className="inline-flex w-fit space-x-2">
              <Tooltip>
                <TooltipTrigger>
                  <Button
                    aria-label="Dummy delete partner"
                    className="text-error/70! hover:bg-error/20!"
                    variant="ghost"
                    data-cy="partner-delete-button"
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
