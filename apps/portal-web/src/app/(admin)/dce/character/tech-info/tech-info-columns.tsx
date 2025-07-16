"use client";

import { Trash2 } from "lucide-react";

import {
  editCharacterBaseInfoSchema,
  editCharacterTechInfoSchema,
} from "@/app/(admin)/dce/character/schema";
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
import { type Character } from "@/features/character";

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
    size: 320,
    meta: { fixed: "left" },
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
    size: 320,
    cell: ({ row, table }) => (
      <EditableCellCombobox
        columnId="voiceId"
        dataFieldName="voice"
        editorProps={{
          options: voiceOptions,
          classNames: "w-full w-[400px]!",
          placeholder: "请选择声音",
          searchAble: true,
        }}
        rowIndex={row.index}
        schema={editCharacterTechInfoSchema.shape.voiceId}
        table={table}
        updateField={handleUpdate}
        value={row.original.voice?.id}
        valueTransformForTable={(value: unknown) =>
          value ? { id: value } : null
        }
      />
    ),
  }),
  columnHelper.accessor("prompt", {
    header: "提示词",
    size: 120,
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
    size: 320,
    cell: ({ row, table }) => (
      <EditableCellCombobox
        columnId="tunedLLMId"
        dataFieldName="tunedLLM"
        editorProps={{
          options: tunedLlmOptions,
          classNames: "w-full w-[400px]!",
          placeholder: "请选择预训练大模型",
          searchAble: true,
        }}
        rowIndex={row.index}
        schema={editCharacterTechInfoSchema.shape.tunedLLMId}
        table={table}
        updateField={handleUpdate}
        value={row.original.tunedLLM?.id}
        valueTransformForTable={(value: unknown) =>
          value ? { id: value } : null
        }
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
