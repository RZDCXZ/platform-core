import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Trash2 } from "lucide-react";

import { editFigurineInfoSchema } from "@/app/(admin)/dce/character/schema";
import { createColumnHelper, EditableCellInput } from "@/components/data-table";
import { EditableCellMediaAsset } from "@/components/data-table/editable-cells/editable-cell-media-asset";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { type Figurine } from "@/features/figurine";
import { PresetLabelKey } from "@/features/resource-label";

const columnHelper = createColumnHelper<Figurine>();

export const getFigurineEditColumns = ({
  handleUpdate,
  onDelete,
  canDelete,
}: {
  handleUpdate: (props: {
    rowIndex: number;
    columnId?: string;
    value?: unknown;
    data?: Record<string, unknown>;
  }) => void;
  onDelete: (figurine: Figurine) => void;
  canDelete: boolean;
}) => [
  columnHelper.accessor("name", {
    header: "小塑像名称",
    meta: { inlineEditing: true },
    cell: ({ cell, row, table }) => (
      <EditableCellInput
        columnId="name"
        rowIndex={row.index}
        schema={editFigurineInfoSchema.shape.name}
        table={table}
        updateField={({ rowIndex, columnId, value, data }) =>
          handleUpdate({
            rowIndex,
            columnId,
            value,
            data: data as Record<string, unknown>,
          })
        }
        value={cell.getValue()}
        editorProps={{
          classNames: {
            input: "field-sizing-content",
          },
        }}
      />
    ),
  }),
  columnHelper.display({
    id: "mediaAssets",
    header: "小塑像内容",
    size: 100,
    cell: ({ row, table }) => {
      const mediaAssetFields = [
        {
          label: "小塑像形象",
          id: "figure",
          value: row.original.figure,
          dir: uploadPaths.figurine.mediaAsset.figure(row.original.id),
          presetLabelKeys: [PresetLabelKey.FIGURINE_FORM],
        },
        {
          label: "封面",
          id: "cover",
          value: row.original.cover,
          dir: uploadPaths.figurine.mediaAsset.cover(row.original.id),
          presetLabelKeys: [PresetLabelKey.FIGURINE_COVER],
        },
        {
          label: "头像",
          id: "avatar",
          value: row.original.avatar,
          dir: uploadPaths.figurine.mediaAsset.avatar(row.original.id),
          presetLabelKeys: [PresetLabelKey.FIGURINE_AVATAR],
        },
      ];

      return (
        <EditableCellMediaAsset
          value={mediaAssetFields}
          canView={true}
          title={`小塑像"${row.original.name}"的小塑像内容`}
          table={table}
          onUpdate={(mediaAsset) => {
            handleUpdate({
              rowIndex: row.index,
              data: mediaAsset,
            });
          }}
        />
      );
    },
  }),
  ...(canDelete
    ? [
        columnHelper.display({
          id: "actions",
          header: "操作",
          size: 50,
          meta: { fixed: "right" },
          cell: ({ row }) => (
            <div className="inline-flex w-fit space-x-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    aria-label="Dummy delete partner"
                    className="text-error/70! hover:bg-error/20!"
                    variant="ghost"
                    data-cy="partner-delete-button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onDelete(row.original);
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
