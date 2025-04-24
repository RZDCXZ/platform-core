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
    cell: ({ cell, row }) => (
      <EditableCellInput
        columnId="name"
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.name}
        updateField={handleUpdate}
        value={cell.getValue()}
      />
    ),
  }),
  columnHelper.accessor("voice", {
    header: "声音资源",
    cell: ({ row }) => (
      <EditableCellSelect
        columnId="voiceId"
        editorProps={{
          options: voiceOptions,
          className: "w-full !min-w-24",
          placeholder: "请选择声音",
        }}
        rowIndex={row.index}
        schema={editCharacterTechInfoSchema.shape.voiceId}
        updateField={handleUpdate}
        value={row.original.voice?.id}
      />
    ),
  }),
  columnHelper.accessor("prompt", {
    header: "提示词",
    cell: ({ row, getValue }) => (
      <EditableCellTextarea
        columnId="prompt"
        rowIndex={row.index}
        schema={editCharacterTechInfoSchema.shape.prompt}
        title="提示词"
        updateField={handleUpdate}
        value={getValue()}
      />
    ),
  }),
  columnHelper.accessor("tunedLLM", {
    header: "预训练大模型",
    cell: ({ row }) => (
      <EditableCellSelect
        columnId="tunedLLMId"
        editorProps={{
          options: tunedLlmOptions,
          className: "w-full !min-w-24",
          placeholder: "请选择预训练大模型",
        }}
        rowIndex={row.index}
        schema={editCharacterTechInfoSchema.shape.tunedLLMId}
        updateField={handleUpdate}
        value={row.original.tunedLLM?.id}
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
