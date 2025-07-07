"use client";

import { Trash2 } from "lucide-react";

import { editCharacterBaseInfoSchema } from "@/app/(admin)/dce/character/schema";
import {
  createColumnHelper,
  EditableCellColorPicker,
  EditableCellInput,
  EditableCellCombobox,
  EditableCellTextarea,
  type UpdateFieldDto,
} from "@/components/data-table";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { EditableCellUploadWithResource } from "@/components/upload-with-resource/editable-cell-upload";
import { MediaAssetsEditCell } from "@/components/upload-with-resource/media-assets-edit-cell";
import type { Character } from "@/features/character";
import { PresetLabelKey } from "@/features/resource-label";

import { AuthorInfoEditCell } from "./author-edit-cell";

const columnHelper = createColumnHelper<Character>();

export const getBaseInfoColumns = ({
  handleUpdate,
  onDelete,
  canDelete,
  seriesOptions,
  tagOptions,
  genderOptions,
  typeOptions,
}: {
  handleUpdate: (props: UpdateFieldDto) => void;
  onDelete: (id: string) => void;
  canDelete: boolean;
  seriesOptions: { label: string; value: number }[];
  tagOptions: { label: string; value: string; color: string }[];
  genderOptions: { label: string; value: string }[];
  typeOptions: { label: string; value: string }[];
}) => [
  columnHelper.accessor("name", {
    header: "角色名称",
    size: 160,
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
  columnHelper.accessor("type", {
    header: "角色类型",
    size: 160,
    cell: ({ row, table }) => (
      <EditableCellCombobox
        columnId="type"
        editorProps={{
          options: typeOptions,
          searchAble: false,
        }}
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.type}
        table={table}
        updateField={handleUpdate}
        value={row.original.type}
      />
    ),
  }),
  columnHelper.accessor("avatar", {
    header: "角色头像",
    size: 100,
    cell: ({ row, table }) => (
      <EditableCellUploadWithResource
        allowedResourceTypes={["image/"]}
        presetLabelKeys={[PresetLabelKey.CHARACTER_AVATAR]}
        syncResource
        columnId="avatar"
        editorProps={{
          accept: "image/*",
          defaultFiles: row.original.avatar ? [row.original.avatar] : [],
          multiple: false,
          maxFiles: 1,
          dir: "portal/character",
        }}
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.avatar}
        table={table}
        updateField={handleUpdate}
        uploadInputClassName="w-19 h-19 rounded-full bg-[#1E23281A] border-0"
        uploadItemClassName="w-19 h-19 rounded-full border-0"
        uploadItemPreviewClassName="rounded-full"
      />
    ),
  }),
  columnHelper.accessor("portraitPhotoUrl", {
    header: "肖像图",
    size: 100,
    cell: ({ row, table }) => (
      <EditableCellUploadWithResource
        allowedResourceTypes={["image/"]}
        presetLabelKeys={[PresetLabelKey.CHARACTER_PORTRAIT_PHOTO]}
        syncResource
        columnId="portraitPhotoUrl"
        editorProps={{
          accept: "image/*",
          defaultFiles: row.original.portraitPhotoUrl
            ? [row.original.portraitPhotoUrl]
            : [],
          multiple: false,
          maxFiles: 1,
          dir: "portal/character",
        }}
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.portraitPhotoUrl}
        table={table}
        updateField={handleUpdate}
        uploadInputClassName="w-19 h-19 rounded-full bg-[#1E23281A] border-0"
        uploadItemClassName="w-19 h-19 rounded-full border-0"
        uploadItemPreviewClassName="rounded-full"
      />
    ),
  }),
  columnHelper.accessor("series", {
    header: "系列",
    size: 160,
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
        schema={editCharacterBaseInfoSchema.shape.series}
        table={table}
        updateField={handleUpdate}
        value={row.original.series}
      />
    ),
  }),
  columnHelper.accessor("gender", {
    header: "角色性别",
    size: 120,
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
        schema={editCharacterBaseInfoSchema.shape.gender}
        table={table}
        updateField={handleUpdate}
        value={row.original.gender}
      />
    ),
  }),
  columnHelper.accessor("age", {
    header: "角色年龄",
    size: 120,
    cell: ({ cell, row, table }) => (
      <EditableCellInput
        columnId="age"
        onlyNumber
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.age}
        table={table}
        updateField={handleUpdate}
        value={cell.getValue() || ""}
      />
    ),
  }),
  columnHelper.accessor("genderString", {
    header: "自定义性别",
    size: 120,
    cell: ({ cell, row, table }) => (
      <EditableCellInput
        columnId="genderString"
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.genderString}
        table={table}
        updateField={handleUpdate}
        value={cell.getValue() || ""}
      />
    ),
  }),
  columnHelper.accessor("ageString", {
    header: "自定义年龄",
    size: 120,
    cell: ({ cell, row, table }) => (
      <EditableCellInput
        columnId="ageString"
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.ageString}
        table={table}
        updateField={handleUpdate}
        value={cell.getValue() || ""}
      />
    ),
  }),
  columnHelper.accessor("keywords", {
    header: "搜索关键字",
    size: 160,
    cell: ({ cell, row, table }) => (
      <EditableCellInput
        columnId="keywords"
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.keywords}
        table={table}
        updateField={handleUpdate}
        value={cell.getValue() || ""}
      />
    ),
  }),
  columnHelper.accessor("tags", {
    header: "角色标签",
    size: 360,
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
        schema={editCharacterBaseInfoSchema.shape.tagIds}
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
    header: "背景色",
    size: 160,
    cell: ({ row, getValue, table }) => (
      <EditableCellColorPicker
        columnId="bgColor"
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.bgColor}
        table={table}
        updateField={handleUpdate}
        value={getValue() || ""}
      />
    ),
  }),
  columnHelper.accessor("intro", {
    header: "角色介绍",
    size: 100,
    cell: ({ row, getValue, table }) => (
      <EditableCellTextarea
        columnId="intro"
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.intro}
        title="角色介绍"
        table={table}
        updateField={handleUpdate}
        value={getValue()}
      />
    ),
  }),
  columnHelper.accessor("story", {
    header: "角色故事",
    size: 100,
    cell: ({ row, getValue, table }) => (
      <EditableCellTextarea
        columnId="story"
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.story}
        title="角色故事"
        table={table}
        updateField={handleUpdate}
        value={getValue()}
      />
    ),
  }),
  columnHelper.accessor("animator", {
    header: "作者信息",
    size: 100,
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
  columnHelper.accessor("mediaAssets", {
    header: "多媒体资源",
    size: 100,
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
          onUpdate={(data) => {
            handleUpdate({
              rowIndex: row.index,
              columnId: "mediaAssets",
              value: data.mediaAssets,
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
          size: 50,
          header: "操作",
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
