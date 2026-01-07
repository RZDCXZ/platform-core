"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Trash2 } from "lucide-react";
import { useMemo } from "react";

import { createLabelAction } from "@/app/(admin)/dce/components/label/action";
import { MediaAssetPreview } from "@/app/(admin)/dce/components/media-asset-preview";
import {
  createColumnHelper,
  EditableCellCombobox,
  EditableCellInput,
  EditableCellTextarea,
  TableActions,
  type TableAction,
} from "@/components/data-table";
import { EditableCellMediaAsset } from "@/components/data-table/editable-cells/editable-cell-media-asset";
import { EditableCellTimeRangePicker } from "@/components/data-table/editable-cells/editable-cell-time-range-picker";
import { useConfirmDialog } from "@/components/dialog";
import { MediaAssetField } from "@/components/reource-uploader/media-asset/types";
import type { PodcastWithAccessPolicy } from "@/features/podcast";
import { PresetLabelKey } from "@/features/resource-label";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

import { deletePodcastAction } from "./action";
import { editPodcastSchema, timeRangeSchema } from "./schema";
import { PodcastWithExpandInfo } from "./types";
import { usePodcast } from "./use-podcast";

const columnHelper = createColumnHelper<PodcastWithExpandInfo>();

export const usePodcastColumns = () => {
  const {
    currentTab,
    handleUpdate,
    handleUpdatePodcastWithAccessPolicy,
    tunedLlmOptions,
    tunedLlmOptionsForEdit,
    labelOptions,
    scopesOptions,
    deviceSeriesOptions,
    characterOptions,
  } = usePodcast();

  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dce.edit],
  });

  const { confirm } = useConfirmDialog();
  const toaster = useToast();

  const handleDelete = async (podcast: PodcastWithAccessPolicy) => {
    try {
      await confirm({
        title: "确认删除",
        description: (
          <div>
            您即将删除播客 <b>{podcast.title}</b>。您确定要继续吗？
          </div>
        ),
        onConfirm: async () => {
          const response = await deletePodcastAction(podcast.id);
          if (response.success) {
            toaster.success("播客删除成功");
          } else {
            toaster.error(response.message || "播客删除失败");
          }
        },
      });
    } catch {
      toaster.error("删除失败，请重试");
    }
  };

  const columns = useMemo(
    () => [
      columnHelper.accessor("title", {
        id: "title",
        header: "播客标题",
        meta: {
          fixed: "left",
          tabs: ["base-info", "tech-info", "config-info"],
          inlineEditing: true,
        },
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="title"
            rowIndex={row.index}
            schema={editPodcastSchema.shape.title}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdate(row.original.id, columnId, value)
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
      columnHelper.accessor("mediaAssets", {
        id: "cover-preview",
        header: "封面",
        meta: { tabs: ["base-info"] },
        cell: ({ row }) => (
          <MediaAssetPreview
            key={row.original.id}
            assets={row.original.mediaAssets?.cover}
          />
        ),
      }),
      ...(canEdit
        ? [
            columnHelper.accessor("mediaAssets", {
              id: "media-assets",
              header: "多媒体资源",
              meta: { tabs: ["base-info"] },
              cell: ({ row, table }) => {
                const mediaAssets: MediaAssetField[] = [
                  {
                    label: "封面",
                    id: "cover",
                    value: row.original.mediaAssets?.cover || {},
                    presetLabelKeys: [PresetLabelKey.PODCASTS_COVER],
                    dir: uploadPaths.podcast.mediaAssets.cover(row.original.id),
                  },
                ];

                return (
                  <EditableCellMediaAsset
                    value={mediaAssets}
                    table={table}
                    canView={false}
                    title={`播客"${row.original.title}"的多媒体资源`}
                    onUpdate={(data) => {
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里受到返回值的问题，只能是 any
                      const norm = (v: any) =>
                        v == null || v === "" ? null : v;
                      const coverUrl =
                        data.cover?.gif?.url || data.cover?.image?.url || null;

                      const oldCoverUrl =
                        row.original.mediaAssets?.cover?.gif?.url ||
                        row.original.mediaAssets?.cover?.image?.url ||
                        null;

                      const updateData: Record<string, unknown> = {
                        mediaAssets: data,
                      };

                      if (norm(coverUrl) !== norm(oldCoverUrl)) {
                        updateData.coverImageUrl = coverUrl;
                      }
                      handleUpdate(row.original.id, "_batch", updateData);
                    }}
                  />
                );
              },
            }),
          ]
        : []),
      columnHelper.accessor("labels", {
        id: "labels",
        header: "Label",
        size: 400,
        meta: { tabs: ["base-info"], inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="labelIds"
            editorProps={{
              options: labelOptions,
              classNames: "w-full",
              multiple: true,
              placeholder: "请选择或创建Label",
              searchAble: true,
              createAble: true,
              onCreateOption: async (inputValue) => {
                // 创建新label的逻辑
                const newLabel = await createLabelAction(
                  {
                    name: inputValue.trim(),
                    color: "#8c8c8c",
                  },
                  false, // 为了保证交互，不调用这里的revalidatePath，而是通过updateLabelAction的revalidatePath确保labelOptions的同步
                );
                //把新Label添加到labelOptions中
                labelOptions.push({
                  value: newLabel.data?.id ?? "",
                  label: newLabel.data?.name ?? "",
                  color: newLabel.data?.color ?? "#8c8c8c",
                });
                // 返回
                return {
                  value: newLabel.data?.id ?? "",
                  label: newLabel.data?.name ?? "",
                  color: newLabel.data?.color ?? "#8c8c8c",
                };
              },
            }}
            dataFieldName="labels"
            rowIndex={row.index}
            schema={editPodcastSchema.shape.labelIds}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdate(row.original.id, columnId, value)
            }
            value={row.original.labels?.map((label) => label.id) || []}
            valueTransformForTable={(value: unknown) => {
              if (Array.isArray(value)) {
                return value.map((id: unknown) => ({ id }));
              }
              return value;
            }}
          />
        ),
      }),
      columnHelper.accessor("settings", {
        id: "open-time",
        header: "开放时间",
        size: 210,
        meta: { tabs: ["base-info"], inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellTimeRangePicker
            columnId="settings.openTime"
            rowIndex={row.index}
            schema={timeRangeSchema.optional()}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdate(row.original.id, columnId, value)
            }
            value={row.original.settings?.openTime}
          />
        ),
      }),
      columnHelper.accessor("virtualDeviceCount", {
        id: "virtual-device-count",
        header: "虚拟设备数量",
        meta: { tabs: ["base-info"] },
        cell: ({ cell }) => <div>{cell.getValue() ?? 0}</div>,
      }),
      columnHelper.accessor("description", {
        id: "description",
        header: "播客简介",
        meta: { tabs: ["base-info"] },
        cell: ({ row, getValue, table }) => (
          <EditableCellTextarea
            columnId="description"
            rowIndex={row.index}
            schema={editPodcastSchema.shape.description}
            title={`播客"${row.original.title}"的播客简介`}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdate(row.original.id, columnId, value)
            }
            value={getValue()}
          />
        ),
      }),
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
            schema={editPodcastSchema.shape.shelfToScopes}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdatePodcastWithAccessPolicy(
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
            schema={editPodcastSchema.shape.shelfToDeviceSeries}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdatePodcastWithAccessPolicy(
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
            schema={editPodcastSchema.shape.shelfToCharacters}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdatePodcastWithAccessPolicy(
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
      columnHelper.display({
        id: "actions-base",
        header: "操作",
        meta: { fixed: "right", tabs: ["base-info"] },
        cell: ({ row }) => {
          const actions: TableAction<PodcastWithAccessPolicy>[] = [
            {
              type: "button",
              label: "删除",
              icon: Trash2,
              className: "text-error/70! hover:bg-error/5!",
              permissions: [permissions.dce.delete],
              handler: () => {
                handleDelete(row.original);
              },
            },
          ];
          return <TableActions actions={actions} data={row.original} />;
        },
      }),
      columnHelper.accessor("tunedLLM", {
        id: "tuned-llm",
        header: "预训练大模型",
        size: 400,
        meta: { tabs: ["tech-info"], inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="tunedLLMId"
            dataFieldName="tunedLLM"
            editorProps={{
              options: tunedLlmOptionsForEdit,
              classNames: "w-full text-sm",
              placeholder: "请选择预训练大模型",
              searchAble: true,
            }}
            rowIndex={row.index}
            schema={editPodcastSchema.shape.tunedLLMId}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdate(row.original.id, columnId, value)
            }
            valueTransformForTable={(value: unknown) =>
              value ? { id: value } : null
            }
            value={row.original.tunedLLM?.id}
          />
        ),
      }),
      columnHelper.accessor("tunedLLMBackup", {
        id: "tuned-llm-backup",
        header: "备用模型",
        size: 400,
        meta: { tabs: ["tech-info"], inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="tunedLLMBackupId"
            dataFieldName="tunedLLMBackup"
            editorProps={{
              allowClear: true,
              options: tunedLlmOptionsForEdit,
              classNames: "w-full text-sm",
              placeholder: "请选择备用模型",
              searchAble: true,
            }}
            rowIndex={row.index}
            schema={editPodcastSchema.shape.tunedLLMBackupId}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdate(row.original.id, columnId, value)
            }
            valueTransformForTable={(value: unknown) =>
              value ? { id: value } : null
            }
            value={row.original.tunedLLMBackup?.id}
          />
        ),
      }),
      columnHelper.accessor("prompt", {
        id: "prompt",
        header: "提示词",
        meta: { tabs: ["tech-info"] },
        cell: ({ row, getValue, table }) => (
          <EditableCellTextarea
            columnId="prompt"
            rowIndex={row.index}
            schema={editPodcastSchema.shape.prompt}
            title={`播客"${row.original.title}"的提示词`}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdate(row.original.id, columnId, value)
            }
            value={getValue()}
          />
        ),
      }),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intended
    [
      tunedLlmOptions,
      tunedLlmOptionsForEdit,
      labelOptions,
      scopesOptions,
      deviceSeriesOptions,
      characterOptions,
      canEdit,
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
