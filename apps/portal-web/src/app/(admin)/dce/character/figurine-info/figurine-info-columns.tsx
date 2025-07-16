"use client";

import { PenLine, Trash2 } from "lucide-react";

import { editCharacterFigurineInfoSchema } from "@/app/(admin)/dce/character/schema";
import { createColumnHelper, EditableCellInput } from "@/components/data-table";
import type { UpdateFieldDto } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { type Character } from "@/features/character";

const columnHelper = createColumnHelper<Character>();

export const getFigurineInfoColumns = ({
  handleUpdate,
  onDelete,
  canDelete,
  setCharacter,
  setOpenDrawer,
}: {
  handleUpdate: (props: UpdateFieldDto) => void;
  onDelete: (id: string) => void;
  canDelete: boolean;
  setCharacter: (character: Character) => void;
  setOpenDrawer: (open: boolean) => void;
}) => [
  columnHelper.accessor("name", {
    header: "角色名称",
    size: 320,
    meta: { fixed: "left" },
    cell: ({ cell, row, table }) => (
      <EditableCellInput
        columnId="name"
        rowIndex={row.index}
        schema={editCharacterFigurineInfoSchema.shape.name}
        table={table}
        updateField={handleUpdate}
        value={cell.getValue()}
      />
    ),
  }),
  columnHelper.accessor("figurineCount", {
    header: "小塑像总数",
    cell: ({ cell }) => <>{cell.getValue()}</>,
  }),
  ...(canDelete
    ? [
        columnHelper.display({
          id: "actions",
          header: "操作",
          cell: ({ row }) => (
            <div className="inline-flex w-fit space-x-2">
              <Tooltip>
                <TooltipTrigger>
                  <Button
                    aria-label="Dummy edit trigger"
                    variant="ghost"
                    onClick={() => {
                      setCharacter(row.original);
                      setOpenDrawer(true);
                    }}
                  >
                    <PenLine size={20} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>编辑</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger>
                  <Button
                    aria-label="Dummy delete character"
                    className="text-error/70! hover:bg-error/20!"
                    variant="ghost"
                    data-cy="character-delete-button"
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
