"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Trash2 } from "lucide-react";
import { useMemo } from "react";

import { MediaAssetPreview } from "@/app/(admin)/dce/components/media-asset-preview";
import {
  createColumnHelper,
  EditableCellInput,
  EditableCellTextarea,
  TableActions,
  type TableAction,
} from "@/components/data-table";
import { EditableCellMediaAsset } from "@/components/data-table/editable-cells/editable-cell-media-asset";
import { MediaAssetField } from "@/components/reource-uploader/media-asset/types";
import type { Album } from "@/features/album";
import { PresetLabelKey } from "@/features/resource-label";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { editAlbumSchema } from "./schema";
import { useAlbum } from "./use-album";

const columnHelper = createColumnHelper<Album>();

export const useAlbumColumns = () => {
  const {
    currentTab,
  } = useAlbum();
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dce.edit],
  });
  const columns = useMemo(
    () => [
      columnHelper.accessor("title", {
        id: "title",
        header: "专辑名称",
        maxSize: 480,
        meta: {
          fixed: "left",
          tabs: ["base-info"],
          inlineEditing: true,
        },
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="title"
            rowIndex={row.index}
            schema={editAlbumSchema.shape.title}
            table={table}
            updateField={() => { }}
            editorProps={{
              classNames: {
                input: "field-sizing-content",
              },
            }}
            value={cell.getValue()}
          />
        ),
      }),
      columnHelper.accessor("albumAssets", {
        id: "cover-preview",
        header: "封面",
        meta: { tabs: ["base-info"] },
        cell: ({ row }) => (
          <MediaAssetPreview key={row.original.id} assets={row.original.albumAssets?.cover} />
        ),
      }),

      ...(canEdit ? [
        columnHelper.accessor("albumAssets", {
          id: "media-assets",
          header: "多媒体资源",
          meta: { tabs: ["base-info"] },
          cell: ({ row, table }) => {
            const mediaAssets: MediaAssetField[] = [
              {
                label: "封面",
                id: "cover",
                value: row.original.albumAssets?.cover || {},
                presetLabelKeys: [PresetLabelKey.PODCASTS_COVER],
                dir: uploadPaths.podcast.mediaAssets.cover(row.original.id),
              },
            ];

            return (
              <EditableCellMediaAsset
                value={mediaAssets}
                table={table}
                canView={false}
                title="多媒体资源"
                onUpdate={() => { }}
              />
            );
          },
        }),
      ] : []),
      columnHelper.accessor("description", {
        id: "description",
        header: "专辑介绍",
        meta: { tabs: ["base-info"] },
        cell: ({ row, getValue, table }) => (
          <EditableCellTextarea
            columnId="description"
            rowIndex={row.index}
            schema={editAlbumSchema.shape.description}
            title="专辑简介"
            table={table}
            updateField={() => { }}
            value={getValue()}
          />
        ),
      }),
      columnHelper.display({
        id: "actions",
        header: "操作",
        meta: { fixed: "right", tabs: ["base-info"] },
        cell: ({ row }) => {
          const actions: TableAction<Album>[] = [
            {
              type: "button",
              label: "删除",
              icon: Trash2,
              className: "text-error/70! hover:bg-error/5!",
              permissions: [permissions.dce.delete],
              handler: () => { },
            },
          ];
          return <TableActions actions={actions} data={row.original} />;
        },
      }),
    ],
    [canEdit],
  );

  const columnVisibility = useMemo(() => {
    const visibility: Record<string, boolean> = {};

    columns.forEach((column) => {
      if (column.id) {
        const isVisible =
          column.meta?.tabs?.includes(currentTab || "") ?? false;
        visibility[column.id] = isVisible;
      }
    });

    return visibility;
  }, [columns, currentTab]);

  return { columns, columnVisibility };
};

