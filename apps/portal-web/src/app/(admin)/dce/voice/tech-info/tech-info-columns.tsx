"use client";

import { Button } from "@repo/ui/button";
import type { UpdateFieldDto } from "@repo/ui/data-table";
import {
  createColumnHelper,
  EditableCellInput,
  EditableCellSelect,
  EditableCellTextarea,
} from "@repo/ui/data-table";
import { Trash } from "@repo/ui/icons";

import type { Voice } from "@/features/voice";
import { editVoiceTechInfoSchema } from "../schema";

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
    size: 200,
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
    size: 400,
    cell: ({ row, table }) => (
      <EditableCellSelect
        columnId="ttsModelId"
        dataFieldName="ttsModel"
        editorProps={{
          options: ttsModelOptions,
          className: "w-full !w-[400px]",
        }}
        rowIndex={row.index}
        schema={editVoiceTechInfoSchema.shape.ttsModelId}
        table={table}
        updateField={handleUpdate}
        valueTransformForTable={(value) => {
          return value ? { id: value } : null;
        }}
        value={row.original.ttsModel?.id}
      />
    ),
  }),
  columnHelper.accessor("parameter", {
    header: "参数配置",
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
          cell: ({ row }) => (
            <div className="inline-flex w-fit space-x-2">
              <Button
                aria-label="Dummy delete partner"
                className="!text-error/70 hover:!bg-error/20"
                color="ghost"
                data-cy="partner-delete-button"
                onClick={(event) => {
                  event.stopPropagation();
                  onDelete(row.original.id);
                }}
                shape="square"
                size="sm"
              >
                <Trash size={16} />
              </Button>
            </div>
          ),
        }),
      ]
    : []),
];
