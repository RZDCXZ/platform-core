"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useMemo } from "react";

import { MediaAssetPreview } from "@/app/(admin)/dce/components/media-asset-preview";
import {
  createColumnHelper,
  EditableCellInput,
  EditableCellTextarea,
  EditableCellCombobox,
  TableActions,
  type TableAction,
} from "@/components/data-table";
import { EditableCellCustomContent } from "@/components/data-table/editable-cells/editable-cell-custom-content";
import { EditableCellMediaAsset } from "@/components/data-table/editable-cells/editable-cell-media-asset";
import { useConfirmDialog } from "@/components/dialog";
import { MediaAssetField } from "@/components/reource-uploader/media-asset/types";
import type { Album } from "@/features/album";
import { PresetLabelKey } from "@/features/resource-label";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

import { updateAlbumAction, deleteAlbumAction } from "./action";
import { editAlbumSchema } from "./schema";
import { AlbumWithExpandInfo } from "./types";
import { useAlbum } from "./use-album";

const columnHelper = createColumnHelper<AlbumWithExpandInfo>();

export const useAlbumColumns = ({
  onAudioTrackView,
  onAudioTrackEdit,
}: {
  onAudioTrackView: (album: Album) => void;
  onAudioTrackEdit: (album: Album) => void;
}) => {
  const {
    currentTab,
    scopesOptions,
    deviceSeriesOptions,
    characterOptions,
    handleUpdateAlbumWithAccessPolicy,
  } = useAlbum();
  const toaster = useToast();
  const router = useRouter();
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dce.edit],
  });
  // 检查删除权限
  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.dce.delete],
  });
  const { confirm } = useConfirmDialog();

  const handleUpdateAlbum = useCallback(
    async (albumId: string, columnId: string, value: unknown) => {
      try {
        const response = await updateAlbumAction(albumId, {
          [columnId]: value,
        });
        if (response.success) {
          toaster.success("专辑更新成功");
        } else {
          toaster.error(response.message || "专辑更新失败");
          router.refresh();
        }
      } catch {
        toaster.error("更新失败，请重试");
      }
    },
    [toaster, router],
  );

  const handleDelete = useCallback(
    async (albumToDelete: Album) => {
      try {
        await confirm({
          title: "确认删除",
          description: (
            <div>
              您即将删除专辑 <b>{albumToDelete.title}</b>
              。您确定要继续吗？
            </div>
          ),
          onConfirm: async () => {
            const response = await deleteAlbumAction(albumToDelete.id);
            if (response.success) {
              toaster.success("专辑删除成功");
            } else {
              toaster.error(response.message || "专辑删除失败");
            }
          },
        });
      } catch {
        toaster.error("删除失败，请重试");
      }
    },
    [confirm, toaster],
  );
  const columns = useMemo(
    () => [
      columnHelper.accessor("title", {
        id: "title",
        header: "专辑名称",
        meta: {
          fixed: "left",
          tabs: ["base-info", "config-info"],
          inlineEditing: true,
        },
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="title"
            rowIndex={row.index}
            schema={editAlbumSchema.shape.title}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateAlbum(row.original.id, columnId, value)
            }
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
          <MediaAssetPreview
            key={row.original.id}
            assets={row.original.albumAssets?.cover}
          />
        ),
      }),
      columnHelper.accessor("suitableAge", {
        id: "suitableAge",
        header: "适合年龄",
        meta: { tabs: ["base-info"], inlineEditing: true },
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="suitableAge"
            onlyNumber
            rowIndex={row.index}
            schema={editAlbumSchema.shape.suitableAge}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateAlbum(row.original.id, columnId, String(value))
            }
            editorProps={{
              classNames: {
                input: "field-sizing-content",
              },
            }}
            value={cell.getValue() || ""}
          />
        ),
      }),

      ...(canEdit
        ? [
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
                    presetLabelKeys: [PresetLabelKey.ALBUM_COVER],
                    dir: uploadPaths.album.mediaAssets.cover(row.original.id),
                  },
                ];

                return (
                  <EditableCellMediaAsset
                    value={mediaAssets}
                    table={table}
                    canView={false}
                    title={`专辑"${row.original.title}"的多媒体资源`}
                    onUpdate={(data) => {
                      handleUpdateAlbum(row.original.id, "albumAssets", data);
                    }}
                  />
                );
              },
            }),
          ]
        : []),
      columnHelper.accessor("description", {
        id: "description",
        header: "专辑介绍",
        meta: { tabs: ["base-info"] },
        cell: ({ row, getValue, table }) => (
          <EditableCellTextarea
            columnId="description"
            rowIndex={row.index}
            schema={editAlbumSchema.shape.description}
            title={`专辑"${row.original.title}"的专辑介绍`}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateAlbum(row.original.id, columnId, value)
            }
            value={getValue()}
          />
        ),
      }),
      columnHelper.display({
        id: "audio-track",
        header: "歌单管理",
        meta: { tabs: ["base-info"] },
        cell: ({ row, table }) => (
          <EditableCellCustomContent
            table={table}
            onView={() => onAudioTrackView(row.original)}
            onEdit={() => onAudioTrackEdit(row.original)}
          />
        ),
      }),
      ...(canDelete
        ? [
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
                    handler: () => handleDelete(row.original),
                  },
                ];
                return <TableActions actions={actions} data={row.original} />;
              },
            }),
          ]
        : []),
      // 配置信息相关列
      columnHelper.accessor("shelfToScopes", {
        id: "shelfToScopes",
        header: "已上架于 APP",
        minSize: 400,
        maxSize: 400,
        meta: { tabs: ["config-info"], inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="shelfToScopes"
            editorProps={{
              options: scopesOptions,
              classNames: "w-full",
              multiple: true,
              placeholder: "请选择 APP",
              searchAble: true,
            }}
            dataFieldName="shelfToScopes"
            rowIndex={row.index}
            schema={editAlbumSchema.shape.shelfToScopes}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateAlbumWithAccessPolicy(
                row.original.id,
                columnId,
                value,
              )
            }
            value={row.original.shelfToScopes?.map((item) => item.value) || []}
            valueTransformForTable={(val: unknown) => {
              if (Array.isArray(val)) {
                return val.map((val: unknown) => ({
                  value: val,
                }));
              }
              return val;
            }}
            disableEdit={!row.original.canShelf}
          />
        ),
      }),
      columnHelper.accessor("shelfToDeviceSeries", {
        id: "shelfToDeviceSeries",
        header: "已上架于设备系列",
        minSize: 400,
        maxSize: 400,
        meta: { tabs: ["config-info"], inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="shelfToDeviceSeries"
            editorProps={{
              options: deviceSeriesOptions,
              classNames: "w-full",
              multiple: true,
              placeholder: "请选择设备系列",
              searchAble: true,
            }}
            dataFieldName="shelfToDeviceSeries"
            rowIndex={row.index}
            schema={editAlbumSchema.shape.shelfToDeviceSeries}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateAlbumWithAccessPolicy(
                row.original.id,
                columnId,
                value,
              )
            }
            value={
              row.original.shelfToDeviceSeries?.map((item) => item.value) || []
            }
            valueTransformForTable={(val: unknown) => {
              if (Array.isArray(val)) {
                return val.map((val: unknown) => ({
                  value: val,
                }));
              }
              return val;
            }}
            disableEdit={!row.original.canShelf}
          />
        ),
      }),
      columnHelper.accessor("shelfToCharacters", {
        id: "shelfToCharacters",
        header: "已上架于角色",
        minSize: 400,
        maxSize: 400,
        meta: { tabs: ["config-info"], inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="shelfToCharacters"
            editorProps={{
              options: characterOptions,
              classNames: "w-full",
              multiple: true,
              placeholder: "请选择角色",
              searchAble: true,
            }}
            dataFieldName="shelfToCharacters"
            rowIndex={row.index}
            schema={editAlbumSchema.shape.shelfToCharacters}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateAlbumWithAccessPolicy(
                row.original.id,
                columnId,
                value,
              )
            }
            value={
              row.original.shelfToCharacters?.map((item) => item.value) || []
            }
            valueTransformForTable={(val: unknown) => {
              if (Array.isArray(val)) {
                return val.map((val: unknown) => ({
                  value: val,
                }));
              }
              return val;
            }}
            disableEdit={!row.original.canShelf}
          />
        ),
      }),
    ],
    [
      canEdit,
      canDelete,
      handleDelete,
      handleUpdateAlbum,
      handleUpdateAlbumWithAccessPolicy,
      scopesOptions,
      deviceSeriesOptions,
      characterOptions,
      onAudioTrackView,
      onAudioTrackEdit,
    ],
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
