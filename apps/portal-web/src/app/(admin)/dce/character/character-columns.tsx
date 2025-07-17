"use client";

import { PenLine, Trash2 } from "lucide-react";

import {
  createColumnHelper,
  EditableCellColorPicker,
  EditableCellInput,
  EditableCellCombobox,
  EditableCellTextarea,
  type UpdateFieldDto,
} from "@/components/data-table";
import { FilePreview } from "@/components/file-preview";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { MediaAssetsEditCell } from "@/components/upload-with-resource/media-assets-edit-cell";
import type { Character } from "@/features/character";
import { PresetLabelKey } from "@/features/resource-label";

import { AuthorInfoEditCell } from "./author-edit-cell";
import { editCharacterSchema } from "./schema";

const columnHelper = createColumnHelper<Character>();

export const getCharacterColumns = ({
  handleUpdate,
  onDelete,
  canDelete,
  canEdit,
  seriesOptions,
  tagOptions,
  genderOptions,
  typeOptions,
  tunedLlmOptions = [],
  voiceOptions = [],
  setCharacter,
  setOpenDrawer,
}: {
  handleUpdate: (props: UpdateFieldDto) => void;
  onDelete: (id: string) => void;
  canDelete: boolean;
  canEdit: boolean;
  seriesOptions: { label: string; value: number }[];
  tagOptions: { label: string; value: string; color: string }[];
  genderOptions: { label: string; value: string }[];
  typeOptions: { label: string; value: string }[];
  tunedLlmOptions: { label: string; value: string }[];
  voiceOptions: { label: string; value: string }[];
  setCharacter: (character: Character) => void;
  setOpenDrawer: (open: string | false) => void;
}) => {
  const columns = [
    columnHelper.accessor("name", {
      id: "name",
      header: "角色名称",
      size: 160,
      meta: {
        fixed: "left",
        tabs: ["base-info", "tech-info", "trigger-info", "figurine-info"],
      },
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="name"
          rowIndex={row.index}
          schema={editCharacterSchema.shape.name}
          table={table}
          updateField={handleUpdate}
          value={cell.getValue()}
        />
      ),
    }),
    columnHelper.accessor("mediaAssets", {
      id: "avatar-preview",
      header: "头像",
      size: 60,
      meta: { tabs: ["base-info"] },
      cell: ({ row }) => {
        const mediaAssets = row.original.mediaAssets?.avatar;
        const asset =
          mediaAssets?.riv ||
          mediaAssets?.mp4 ||
          mediaAssets?.gif ||
          mediaAssets?.image;

        return (
          <div className="flex items-center justify-center">
            {asset?.url ? (
              <FilePreview file={asset.url} className="size-11 rounded-full" />
            ) : (
              <div className="text-foreground/35 flex size-[44px] items-center justify-center">
                无
              </div>
            )}
          </div>
        );
      },
    }),
    columnHelper.accessor("mediaAssets", {
      id: "advertise-avatar-preview",
      header: "广告头像",
      size: 60,
      meta: { tabs: ["base-info"] },
      cell: ({ row }) => {
        const mediaAssets = row.original.mediaAssets?.advertiseAvatar;
        const asset =
          mediaAssets?.riv ||
          mediaAssets?.mp4 ||
          mediaAssets?.gif ||
          mediaAssets?.image;

        return (
          <div className="flex items-center justify-center">
            {asset?.url ? (
              <FilePreview file={asset.url} className="size-11 rounded-full" />
            ) : (
              <div className="text-foreground/35 flex size-[44px] items-center justify-center">
                无
              </div>
            )}
          </div>
        );
      },
    }),
    columnHelper.accessor("mediaAssets", {
      id: "portrait-preview",
      header: "肖像图",
      size: 60,
      meta: { tabs: ["base-info"] },
      cell: ({ row }) => {
        const mediaAssets = row.original.mediaAssets?.portrait;
        const asset =
          mediaAssets?.riv ||
          mediaAssets?.mp4 ||
          mediaAssets?.gif ||
          mediaAssets?.image;

        return (
          <div className="flex items-center justify-center">
            {asset?.url ? (
              <FilePreview file={asset.url} className="size-11 rounded-full" />
            ) : (
              <div className="text-foreground/35 flex size-[44px] items-center justify-center">
                无
              </div>
            )}
          </div>
        );
      },
    }),
    columnHelper.accessor("mediaAssets", {
      id: "background-preview",
      header: "背景",
      size: 60,
      meta: { tabs: ["base-info"] },
      cell: ({ row }) => {
        const mediaAssets = row.original.mediaAssets?.background;
        const asset =
          mediaAssets?.riv ||
          mediaAssets?.mp4 ||
          mediaAssets?.gif ||
          mediaAssets?.image;

        return (
          <div className="flex items-center justify-center">
            {asset?.url ? (
              <FilePreview file={asset.url} className="size-11 rounded-full" />
            ) : (
              <div className="text-foreground/35 flex size-[44px] items-center justify-center">
                无
              </div>
            )}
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
                  label: "头像",
                  field: "avatar",
                  mediaAssets: row.original.mediaAssets?.avatar || {},
                  presetLabelKeys: [PresetLabelKey.CHARACTER_AVATAR],
                },
                {
                  label: "广告头像",
                  field: "advertiseAvatar",
                  mediaAssets: row.original.mediaAssets?.advertiseAvatar || {},
                  presetLabelKeys: [PresetLabelKey.CHARACTER_AD_AVATAR],
                },
                {
                  label: "肖像图",
                  field: "portrait",
                  mediaAssets: row.original.mediaAssets?.portrait || {},
                  presetLabelKeys: [PresetLabelKey.CHARACTER_PORTRAIT_PHOTO],
                },
                {
                  label: "背景",
                  field: "background",
                  mediaAssets: row.original.mediaAssets?.background || {},
                  presetLabelKeys: [PresetLabelKey.CHARACTER_BACKGROUND],
                },
              ];

              return (
                <MediaAssetsEditCell
                  dir="portal/character"
                  mediaAssets={mediaAssets}
                  id={row.original.id}
                  row={row}
                  table={table}
                  hideView
                  onUpdate={(data) => {
                    // 提取头像和肖像图URL，优先级：gif > image
                    const avatarUrl =
                      data.mediaAssets?.avatar?.gif?.url ||
                      data.mediaAssets?.avatar?.image?.url ||
                      null;
                    const portraitUrl =
                      data.mediaAssets?.portrait?.gif?.url ||
                      data.mediaAssets?.portrait?.image?.url ||
                      null;

                    // 构建批量更新的数据对象
                    const updateData: Record<string, unknown> = {
                      mediaAssets: data.mediaAssets,
                    };

                    // 只有当值发生变化时才添加到更新数据中
                    if (avatarUrl !== row.original.avatar) {
                      updateData.avatar = avatarUrl;
                    }

                    if (portraitUrl !== row.original.portraitPhotoUrl) {
                      updateData.portraitPhotoUrl = portraitUrl;
                    }

                    // 一次性批量更新所有字段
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
    columnHelper.accessor("type", {
      id: "type",
      header: "角色类型",
      size: 160,
      meta: { tabs: ["base-info"] },
      cell: ({ row, table }) => (
        <EditableCellCombobox
          columnId="type"
          editorProps={{
            options: typeOptions,
            searchAble: false,
          }}
          rowIndex={row.index}
          schema={editCharacterSchema.shape.type}
          table={table}
          updateField={handleUpdate}
          value={row.original.type}
        />
      ),
    }),
    columnHelper.accessor("series", {
      id: "series",
      header: "系列",
      size: 160,
      meta: { tabs: ["base-info"] },
      cell: ({ row, table }) => (
        <EditableCellCombobox
          columnId="series"
          editorProps={{
            options: seriesOptions,
            classNames: "w-full",
            multiple: true,
            placeholder: "请选择系列",
            searchAble: true,
            createAble: true,
            validateCreateValue: (inputValue: string): boolean =>
              !isNaN(Number(inputValue)) && inputValue.trim() !== "",
          }}
          renderType="text"
          rowIndex={row.index}
          schema={editCharacterSchema.shape.series}
          table={table}
          updateField={handleUpdate}
          value={row.original.series}
        />
      ),
    }),
    columnHelper.accessor("gender", {
      id: "gender",
      header: "角色性别",
      size: 120,
      meta: { tabs: ["base-info"] },
      cell: ({ row, table }) => (
        <EditableCellCombobox
          columnId="gender"
          editorProps={{
            options: genderOptions,
            classNames: "w-full",
            placeholder: "请选择角色性别",
            searchAble: false,
          }}
          rowIndex={row.index}
          schema={editCharacterSchema.shape.gender}
          table={table}
          updateField={handleUpdate}
          value={row.original.gender}
        />
      ),
    }),
    columnHelper.accessor("age", {
      id: "age",
      header: "角色年龄",
      size: 120,
      meta: { tabs: ["base-info"] },
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="age"
          onlyNumber
          rowIndex={row.index}
          schema={editCharacterSchema.shape.age}
          table={table}
          updateField={handleUpdate}
          value={cell.getValue() || ""}
        />
      ),
    }),
    columnHelper.accessor("genderString", {
      id: "gender-string",
      header: "自定义性别",
      size: 120,
      meta: { tabs: ["base-info"] },
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="genderString"
          rowIndex={row.index}
          schema={editCharacterSchema.shape.genderString}
          table={table}
          updateField={handleUpdate}
          value={cell.getValue() || ""}
        />
      ),
    }),
    columnHelper.accessor("ageString", {
      id: "age-string",
      header: "自定义年龄",
      size: 120,
      meta: { tabs: ["base-info"] },
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="ageString"
          rowIndex={row.index}
          schema={editCharacterSchema.shape.ageString}
          table={table}
          updateField={handleUpdate}
          value={cell.getValue() || ""}
        />
      ),
    }),
    columnHelper.accessor("keywords", {
      id: "keywords",
      header: "搜索关键字",
      size: 160,
      meta: { tabs: ["base-info"] },
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="keywords"
          rowIndex={row.index}
          schema={editCharacterSchema.shape.keywords}
          table={table}
          updateField={handleUpdate}
          value={cell.getValue() || ""}
        />
      ),
    }),
    columnHelper.accessor("tags", {
      id: "tags",
      header: "角色标签",
      size: 360,
      meta: { tabs: ["base-info"] },
      cell: ({ row, table }) => (
        <EditableCellCombobox
          columnId="tagIds"
          editorProps={{
            options: tagOptions,
            classNames: "w-full",
            multiple: true,
            placeholder: "请选择标签",
            searchAble: true,
          }}
          dataFieldName="tags"
          rowIndex={row.index}
          schema={editCharacterSchema.shape.tagIds}
          table={table}
          updateField={handleUpdate}
          value={row.original.tags?.map((tag) => tag.id) || []}
          valueTransformForTable={(value: unknown) => {
            if (Array.isArray(value)) {
              // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- 历史遗留问题
              return value.map((id: unknown) => ({ id }));
            }
            return value;
          }}
        />
      ),
    }),
    columnHelper.accessor("bgColor", {
      id: "bg-color",
      header: "背景色",
      size: 160,
      meta: { tabs: ["base-info"] },
      cell: ({ row, getValue, table }) => (
        <EditableCellColorPicker
          columnId="bgColor"
          rowIndex={row.index}
          schema={editCharacterSchema.shape.bgColor}
          table={table}
          updateField={handleUpdate}
          value={getValue() || ""}
        />
      ),
    }),
    columnHelper.accessor("intro", {
      id: "intro",
      header: "角色介绍",
      size: 100,
      meta: { tabs: ["base-info"] },
      cell: ({ row, getValue, table }) => (
        <EditableCellTextarea
          columnId="intro"
          rowIndex={row.index}
          schema={editCharacterSchema.shape.intro}
          title="角色介绍"
          table={table}
          updateField={handleUpdate}
          value={getValue()}
        />
      ),
    }),
    columnHelper.accessor("story", {
      id: "story",
      header: "角色故事",
      size: 100,
      meta: { tabs: ["base-info"] },
      cell: ({ row, getValue, table }) => (
        <EditableCellTextarea
          columnId="story"
          rowIndex={row.index}
          schema={editCharacterSchema.shape.story}
          title="角色故事"
          table={table}
          updateField={handleUpdate}
          value={getValue()}
        />
      ),
    }),
    columnHelper.accessor("animator", {
      id: "animator",
      header: "作者信息",
      size: 100,
      meta: { tabs: ["base-info"] },
      cell: ({ row, table }) => (
        <AuthorInfoEditCell
          animator={row.original.animator}
          designer={row.original.designer}
          id={row.original.id}
          row={row}
          table={table}
        />
      ),
    }),
    columnHelper.accessor("voice", {
      id: "voice",
      header: "声音资源",
      size: 320,
      meta: { tabs: ["tech-info"] },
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
          schema={editCharacterSchema.shape.voiceId}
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
      id: "prompt",
      header: "提示词",
      size: 120,
      meta: { tabs: ["tech-info"] },
      cell: ({ row, getValue, table }) => (
        <EditableCellTextarea
          columnId="prompt"
          rowIndex={row.index}
          schema={editCharacterSchema.shape.prompt}
          title="提示词"
          updateField={handleUpdate}
          value={getValue()}
          table={table}
        />
      ),
    }),
    columnHelper.accessor("tunedLLM", {
      id: "tuned-llm",
      header: "预训练大模型",
      size: 320,
      meta: { tabs: ["tech-info"] },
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
          schema={editCharacterSchema.shape.tunedLLMId}
          table={table}
          updateField={handleUpdate}
          value={row.original.tunedLLM?.id}
          valueTransformForTable={(value: unknown) =>
            value ? { id: value } : null
          }
        />
      ),
    }),
    columnHelper.accessor("triggerCount", {
      id: "trigger-count",
      header: "触发器总数",
      size: 160,
      meta: { tabs: ["trigger-info"] },
      cell: ({ cell }) => <>{cell.getValue()}</>,
    }),
    columnHelper.accessor("figurineCount", {
      id: "figurine-count",
      header: "小塑像总数",
      size: 160,
      meta: { tabs: ["figurine-info"] },
      cell: ({ cell }) => <>{cell.getValue()}</>,
    }),
    ...(canDelete
      ? [
          columnHelper.display({
            id: "actions",
            header: "操作",
            size: 60,
            meta: { tabs: ["base-info", "tech-info"] },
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
    ...(canEdit || canDelete
      ? [
          columnHelper.display({
            id: "trigger-info-actions",
            header: "操作",
            size: 160,
            meta: { tabs: ["trigger-info"] },
            cell: ({ row }) => (
              <div className="inline-flex w-fit space-x-2">
                {canEdit ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        aria-label="Dummy edit trigger"
                        variant="ghost"
                        onClick={() => {
                          setCharacter(row.original);
                          setOpenDrawer("trigger");
                        }}
                      >
                        <PenLine size={20} />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>编辑</TooltipContent>
                  </Tooltip>
                ) : null}

                {canDelete ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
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
                ) : null}
              </div>
            ),
          }),
        ]
      : []),
    ...(canEdit || canDelete
      ? [
          columnHelper.display({
            id: "figurine-info-actions",
            header: "操作",
            size: 160,
            meta: { tabs: ["figurine-info"] },
            cell: ({ row }) => (
              <div className="inline-flex w-fit space-x-2">
                {canEdit ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        aria-label="Dummy edit figurine"
                        variant="ghost"
                        onClick={() => {
                          setCharacter(row.original);
                          setOpenDrawer("figurine");
                        }}
                      >
                        <PenLine size={20} />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>编辑</TooltipContent>
                  </Tooltip>
                ) : null}

                {canDelete ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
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
                ) : null}
              </div>
            ),
          }),
        ]
      : []),
  ];

  return columns;
};
