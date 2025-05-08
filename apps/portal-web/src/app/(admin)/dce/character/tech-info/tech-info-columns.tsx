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

import {
  editCharacterBaseInfoSchema,
  editCharacterTechInfoSchema,
} from "../schema";
import { Character } from "@/features/character";

const columnHelper = createColumnHelper<Character>();

export const getTechInfoColumns = ({
  handleUpdate,
  onDelete,
  canDelete,
  tunedLlmOptions,
  voiceOptions,
}: {
  handleUpdate: (props: UpdateFieldDto) => void;
  onDelete: (id: string) => void;
  canDelete: boolean;
  tunedLlmOptions: { label: string; value: string }[];
  voiceOptions: { label: string; value: string }[];
}) => [
  columnHelper.accessor("name", {
    header: "角色名称",
    size: 200,
    cell: ({ cell, row, table }) => (
      <EditableCellInput
        columnId="name"
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.name}
        table={table}
        updateField={handleUpdate}
        value={cell.getValue()}
      />
    ),
  }),
  columnHelper.accessor("voice", {
    header: "声音资源",
    size: 400,
    cell: ({ row, table }) => (
      <EditableCellSelect
        columnId="voiceId"
        dataFieldName="voice"
        editorProps={{
          options: voiceOptions,
          className: "w-full !w-[400px]",
          placeholder: "请选择声音",
        }}
        rowIndex={row.index}
        schema={editCharacterTechInfoSchema.shape.voiceId}
        table={table}
        updateField={handleUpdate}
        value={row.original.voice?.id}
        valueTransformForTable={(value) => {
          return value ? { id: value } : null;
        }}
      />
    ),
  }),
  columnHelper.accessor("prompt", {
    header: "提示词",
    cell: ({ row, getValue, table }) => (
      <EditableCellTextarea
        columnId="prompt"
        rowIndex={row.index}
        schema={editCharacterTechInfoSchema.shape.prompt}
        title="提示词"
        updateField={handleUpdate}
        value={getValue()}
        table={table}
      />
    ),
  }),
  columnHelper.accessor("tunedLLM", {
    header: "预训练大模型",
    size: 400,
    cell: ({ row, table }) => (
      <EditableCellSelect
        columnId="tunedLLMId"
        dataFieldName="tunedLLM"
        editorProps={{
          options: tunedLlmOptions,
          className: "w-full !w-[400px]",
          placeholder: "请选择预训练大模型",
        }}
        rowIndex={row.index}
        schema={editCharacterTechInfoSchema.shape.tunedLLMId}
        table={table}
        updateField={handleUpdate}
        value={row.original.tunedLLM?.id}
        valueTransformForTable={(value) => {
          return value ? { id: value } : null;
        }}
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
