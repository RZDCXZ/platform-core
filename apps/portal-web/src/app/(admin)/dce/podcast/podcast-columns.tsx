"use client";

import { ShoppingCart, Trash2 } from "lucide-react";

import {
  createColumnHelper,
  EditableCellInput,
  EditableCellCombobox,
  EditableCellTextarea,
  type UpdateFieldDto,
} from "@/components/data-table";
import { EditableCellTimeRangePicker } from "@/components/data-table/editable-cells/editable-cell-time-range-picker";
import { FilePreview } from "@/components/file-preview";
import { SmartTagList } from "@/components/smart-tag-list";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { MediaAssetsEditCell } from "@/components/upload-with-resource/media-assets-edit-cell";
import type { PodcastWithAccessPolicy } from "@/features/podcast";
import { PresetLabelKey } from "@/features/resource-label";

import { editPodcastSchema, timeRangeSchema } from "./schema";

const columnHelper = createColumnHelper<PodcastWithAccessPolicy>();

export const getPodcastColumns = ({
  tunedLlmOptions = [],
  handleUpdate,
  handleDeletePodcast,
  handleShowShelfDrawer,
  canDelete,
  canEdit,
  canShelf,
}: {
  tunedLlmOptions: { label: string; value: string }[];
  handleUpdate: (props: UpdateFieldDto) => void;
  handleDeletePodcast: (podcastId: string, podcastTitle: string) => void;
  handleShowShelfDrawer: (
    show: boolean,
    podcast?: PodcastWithAccessPolicy,
  ) => void;
  canDelete: boolean;
  canEdit: boolean;
  canShelf: boolean;
}) => {
  const columns = [
    columnHelper.accessor("title", {
      id: "title",
      header: "播客标题",
      size: 300,
      meta: { fixed: "left", tabs: ["base-info", "tech-info"] },
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="title"
          rowIndex={row.index}
          schema={editPodcastSchema.shape.title}
          table={table}
          updateField={handleUpdate}
          value={cell.getValue()}
        />
      ),
    }),
    columnHelper.accessor("mediaAssets", {
      id: "cover-preview",
      header: "封面",
      size: 60,
      meta: { tabs: ["base-info"] },
      cell: ({ row }) => {
        const mediaAssets = row.original.mediaAssets?.cover;
        const asset =
          mediaAssets?.riv ||
          mediaAssets?.mp4 ||
          mediaAssets?.gif ||
          mediaAssets?.image;

        return (
          <div>
            <div className="flex items-center justify-center">
              {asset?.url ? (
                <FilePreview file={asset.url} className="rounded" />
              ) : (
                <div className="text-foreground/35 flex size-[44px] items-center justify-center">
                  无
                </div>
              )}
            </div>
          </div>
        );
      },
    }),
    ...(canEdit
      ? [
          columnHelper.accessor("mediaAssets", {
            id: "media-assets",
            header: "多媒体资源",
            size: 100,
            meta: { tabs: ["base-info"] },
            cell: ({ row, table }) => {
              const mediaAssets = [
                {
                  label: "封面",
                  field: "cover",
                  mediaAssets: row.original.mediaAssets?.cover || {},
                  presetLabelKeys: [PresetLabelKey.PODCAST_COVER],
                },
              ];

              return (
                <MediaAssetsEditCell
                  dir="portal/podcast"
                  mediaAssets={mediaAssets}
                  id={row.original.id}
                  row={row}
                  table={table}
                  hideView
                  onUpdate={(data) => {
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里受到返回值的问题，只能是 any
                    const norm = (v: any) => (v == null || v === "" ? null : v);
                    const coverUrl =
                      data.mediaAssets?.cover?.gif?.url ||
                      data.mediaAssets?.cover?.image?.url ||
                      null;

                    const oldCoverUrl =
                      row.original.mediaAssets?.cover?.gif?.url ||
                      row.original.mediaAssets?.cover?.image?.url ||
                      null;

                    const updateData: Record<string, unknown> = {
                      mediaAssets: data.mediaAssets,
                    };

                    if (norm(coverUrl) !== norm(oldCoverUrl)) {
                      updateData.coverImageUrl = coverUrl;
                    }
                    handleUpdate({
                      rowIndex: row.index,
                      columnId: "_batch",
                      value: updateData,
                    });
                  }}
                />
              );
            },
          }),
        ]
      : []),
    columnHelper.accessor("settings", {
      id: "open-time",
      header: "开放时间",
      size: 168,
      meta: { tabs: ["base-info"] },
      cell: ({ row, table }) => (
        <EditableCellTimeRangePicker
          columnId="settings.openTime"
          rowIndex={row.index}
          schema={timeRangeSchema.optional()}
          table={table}
          updateField={handleUpdate}
          value={row.original.settings?.openTime}
        />
      ),
    }),
    columnHelper.accessor("virtualDeviceCount", {
      id: "virtual-device-count",
      header: "虚拟设备数量",
      size: 84,
      meta: { tabs: ["base-info"] },
      cell: ({ cell }) => <div>{cell.getValue() ?? 0}</div>,
    }),
    columnHelper.accessor("description", {
      id: "description",
      header: "播客简介",
      size: 100,
      meta: { tabs: ["base-info"] },
      cell: ({ row, getValue, table }) => (
        <EditableCellTextarea
          columnId="description"
          rowIndex={row.index}
          schema={editPodcastSchema.shape.description}
          title="播客简介"
          table={table}
          updateField={handleUpdate}
          value={getValue()}
        />
      ),
    }),
    columnHelper.display({
      id: "characters",
      header: "已上架于角色",
      meta: { tabs: ["base-info"] },
      cell: ({ row }) => {
        if (Array.isArray(row.original.accessPolicies)) {
          const policies = row.original.accessPolicies;
          return policies.length > 0 ? (
            <div className="w-60">
              <SmartTagList
                tags={policies.map((item, index) => ({
                  value: item.id || index,
                  label: item.character?.name || item.scope,
                  color: "#00a4da",
                }))}
                renderType="tag"
                className="w-full"
              />
            </div>
          ) : null;
        }
        return null;
      },
    }),
    ...(canEdit || canDelete || canShelf
      ? [
          columnHelper.display({
            id: "actions-base",
            header: "操作",
            size: 76,
            meta: { fixed: "right", tabs: ["base-info"] },
            cell: ({ row }) => (
              <div className="inline-flex w-fit space-x-3">
                {canShelf && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <ShoppingCart
                        className="cursor-pointer"
                        size={16}
                        onClick={() =>
                          handleShowShelfDrawer(true, row.original)
                        }
                      />
                    </TooltipTrigger>
                    <TooltipContent>上架于角色</TooltipContent>
                  </Tooltip>
                )}
                {canDelete && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Trash2
                        className="text-error/70 cursor-pointer"
                        size={16}
                        onClick={() =>
                          handleDeletePodcast(
                            row.original.id,
                            row.original.title,
                          )
                        }
                      />
                    </TooltipTrigger>
                    <TooltipContent>删除</TooltipContent>
                  </Tooltip>
                )}
              </div>
            ),
          }),
        ]
      : []),
    columnHelper.accessor("tunedLLM", {
      id: "tuned-llm",
      header: "预训练大模型",
      size: 384,
      meta: { tabs: ["tech-info"] },
      cell: ({ row, table }) => (
        <EditableCellCombobox
          columnId="tunedLLMId"
          dataFieldName="tunedLLM"
          editorProps={{
            options: tunedLlmOptions,
            classNames: "w-full text-sm",
            placeholder: "请选择预训练大模型",
            searchAble: true,
          }}
          rowIndex={row.index}
          schema={editPodcastSchema.shape.tunedLLMId}
          table={table}
          updateField={handleUpdate}
          valueTransformForTable={(value: unknown) =>
            value ? { id: value } : null
          }
          value={row.original.tunedLLM?.id}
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
          title="提示词"
          table={table}
          updateField={handleUpdate}
          value={getValue()}
        />
      ),
    }),
  ];

  return columns;
};
