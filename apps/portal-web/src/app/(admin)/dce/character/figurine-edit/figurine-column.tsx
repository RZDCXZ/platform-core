import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Trash2 } from "lucide-react";

import { editFigurineInfoSchema } from "@/app/(admin)/dce/character/schema";
import { createColumnHelper, EditableCellInput } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { MediaAssetsEditCell } from "@/components/upload-with-resource/media-assets-edit-cell";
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
    size: 160,
    meta: { inlineEditing: true },
    cell: ({ cell, row, table }) => (
      <EditableCellInput
        columnId="name"
        rowIndex={row.index}
        schema={editFigurineInfoSchema.shape.name}
        table={table}
        updateField={handleUpdate}
        value={cell.getValue()}
      />
    ),
  }),
  columnHelper.display({
    id: "mediaAssets",
    header: "小塑像内容",
    size: 100,
    cell: ({ row, table }) => {
      const mediaAssets = [
        {
          label: "小塑像形象",
          field: "figure",
          mediaAssets: row.original.figure || {},
          presetLabelKeys: [PresetLabelKey.FIGURINE_FORM],
          dir: uploadPaths.figurine.mediaAsset.figure(row.original.id),
        },
        {
          label: "封面",
          field: "cover",
          mediaAssets: row.original.cover || {},
          presetLabelKeys: [PresetLabelKey.FIGURINE_COVER],
          dir: uploadPaths.figurine.mediaAsset.cover(row.original.id),
        },
        {
          label: "头像",
          field: "avatar",
          mediaAssets: row.original.avatar || {},
          presetLabelKeys: [PresetLabelKey.FIGURINE_AVATAR],
          dir: uploadPaths.figurine.mediaAsset.avatar(row.original.id),
        },
      ];

      return (
        <MediaAssetsEditCell
          dir={uploadPaths.common.resource}
          id={row.original.id}
          mediaAssets={mediaAssets}
          tilte="小塑像内容"
          onUpdate={(data) => {
            handleUpdate({
              rowIndex: row.index,
              data: {
                figure: data.mediaAssets?.figure,
                cover: data.mediaAssets?.cover,
                avatar: data.mediaAssets?.avatar,
              },
            });
          }}
          row={row}
          table={table}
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
