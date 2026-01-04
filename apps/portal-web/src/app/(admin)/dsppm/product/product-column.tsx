"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Trash2 } from "lucide-react";

import { MediaAssetPreview } from "@/app/(admin)/dce/components/media-asset-preview";
import {
  createColumnHelper,
  EditableCellColorPicker,
  EditableCellCombobox,
  EditableCellInput,
  TableAction,
  TableActions,
  UpdateFieldDto,
} from "@/components/data-table";
import { EditableCellMediaAsset } from "@/components/data-table/editable-cells/editable-cell-media-asset";
import { useConfirmDialog } from "@/components/dialog";
import { MediaAssetField } from "@/components/reource-uploader/media-asset/types";
import { capabilitiesOptions, type Product } from "@/features/product";
import { PresetLabelKey } from "@/features/resource-label";
import { useToast } from "@/hooks/use-toast";

import { deleteProductAction, updateProductAction } from "./action";
import { editProductSchema } from "./schema";
import { useProduct } from "./use-product";

const columnHelper = createColumnHelper<Product>();

export const useProductColumns = () => {
  const { canDelete, products } = useProduct();
  const toaster = useToast();
  const { confirm } = useConfirmDialog();
  const handleUpdateProduct = async ({
    rowIndex,
    columnId,
    value,
  }: UpdateFieldDto) => {
    const product = products[rowIndex];
    try {
      const response = await updateProductAction(product.id, {
        [columnId]: value,
      });
      if (!response.success) {
        toaster.error(response.message || "产品列表更新失败");
      }
    } catch {
      toaster.error("更新失败，请重试");
    }
  };
  return [
    columnHelper.accessor("name", {
      header: "产品名",
      meta: {
        fixed: "left",
        inlineEditing: true,
      },
      cell: ({ row, table }) => (
        <EditableCellInput
          columnId="name"
          rowIndex={row.index}
          schema={editProductSchema.shape.name}
          table={table}
          updateField={handleUpdateProduct}
          value={row.original.name}
          editorProps={{
            classNames: {
              input: "field-sizing-content",
            },
          }}
        />
      ),
    }),
    columnHelper.accessor("id", {
      header: "产品 ID",
      cell: ({ cell }) => <span className="font-mono">{cell.getValue()}</span>,
    }),

    columnHelper.accessor("media", {
      id: "focusIcon-preview",
      header: "聚焦头像",
      meta: { tabs: ["base-info"] },
      cell: ({ row }) => (
        <MediaAssetPreview
          key={row.original.id}
          assets={row.original.media?.focusIcon}
        />
      ),
    }),

    columnHelper.accessor("media", {
      id: "icon-preview",
      header: "图标",
      meta: { tabs: ["base-info"] },
      cell: ({ row }) => (
        <MediaAssetPreview
          key={row.original.id}
          assets={row.original.media?.icon}
        />
      ),
    }),

    columnHelper.accessor("media", {
      id: "greyIcon-preview",
      header: "灰色图标",
      meta: { tabs: ["base-info"] },
      cell: ({ row }) => (
        <MediaAssetPreview
          key={row.original.id}
          assets={row.original.media?.greyIcon}
        />
      ),
    }),

    columnHelper.accessor("media", {
      id: "portrait-preview",
      header: "正面",
      meta: { tabs: ["base-info"] },
      cell: ({ row }) => (
        <MediaAssetPreview
          key={row.original.id}
          assets={row.original.media?.portrait}
        />
      ),
    }),

    columnHelper.accessor("media", {
      id: "portraitAlt-preview",
      header: "45°角",
      meta: { tabs: ["base-info"] },
      cell: ({ row }) => (
        <MediaAssetPreview
          key={row.original.id}
          assets={row.original.media?.portraitAlt}
        />
      ),
    }),

    columnHelper.accessor("media", {
      id: "pairing-preview",
      header: "配对",
      meta: { tabs: ["base-info"] },
      cell: ({ row }) => (
        <MediaAssetPreview
          key={row.original.id}
          assets={row.original.media?.pairing}
        />
      ),
    }),

    columnHelper.accessor("media", {
      id: "description-preview",
      header: "产品说明",
      meta: { tabs: ["base-info"] },
      cell: ({ row }) => (
        <MediaAssetPreview
          key={row.original.id}
          assets={row.original.media?.description}
        />
      ),
    }),

    columnHelper.accessor("media", {
      header: "多媒体资源",
      cell: ({ row, table }) => {
        const mediaAssets: MediaAssetField[] = [
          {
            label: "聚焦图标",
            id: "focusIcon",
            value: row.original.media?.focusIcon || {},
            presetLabelKeys: [PresetLabelKey.PRODUCT_FOCUS_ICON],
            dir: uploadPaths.product.mediaAsset.focusIcon(row.original.id),
          },
          {
            label: "图标",
            id: "icon",
            value: row.original.media?.icon || {},
            presetLabelKeys: [PresetLabelKey.PRODUCT_ICON],
            dir: uploadPaths.product.mediaAsset.icon(row.original.id),
          },
          {
            label: "灰色图标",
            id: "greyIcon",
            value: row.original.media?.greyIcon || {},
            presetLabelKeys: [PresetLabelKey.PRODUCT_GRAY_ICON],
            dir: uploadPaths.product.mediaAsset.greyIcon(row.original.id),
          },
          {
            label: "正面",
            id: "portrait",
            value: row.original.media?.portrait || {},
            presetLabelKeys: [PresetLabelKey.PRODUCT_FRONT_VIEW],
            dir: uploadPaths.product.mediaAsset.portrait(row.original.id),
          },
          {
            label: "45°角",
            id: "portraitAlt",
            value: row.original.media?.portraitAlt || {},
            dir: uploadPaths.product.mediaAsset.portraitAlt(row.original.id),
            presetLabelKeys: [PresetLabelKey.PRODUCT_ANGLE_VIEW],
          },
          {
            label: "配对",
            id: "pairing",
            value: row.original.media?.pairing || {},
            presetLabelKeys: [PresetLabelKey.PRODUCT_PAIRING_VIDEO],
            dir: uploadPaths.product.mediaAsset.pairing(row.original.id),
          },
          {
            label: "产品说明",
            id: "description",
            value: row.original.media?.description || {},
            presetLabelKeys: [PresetLabelKey.PRODUCT_DESCRIPTION],
            dir: uploadPaths.product.mediaAsset.description(row.original.id),
          },
        ];

        return (
          <EditableCellMediaAsset
            value={mediaAssets}
            table={table}
            title={`产品"${row.original.name}"的多媒体资源`}
            onUpdate={(data) => {
              handleUpdateProduct({
                rowIndex: row.index,
                columnId: "media",
                value: data,
              });
            }}
          />
        );
      },
    }),
    columnHelper.accessor("model", {
      header: "产品代号",
      meta: { inlineEditing: true },
      cell: ({ row, table }) => (
        <EditableCellInput
          columnId="model"
          rowIndex={row.index}
          schema={editProductSchema.shape.model}
          table={table}
          updateField={handleUpdateProduct}
          value={row.original.model || ""}
          editorProps={{
            classNames: {
              input: "field-sizing-content",
            },
          }}
        />
      ),
    }),
    columnHelper.accessor("sku", {
      header: "SKU",
      meta: { inlineEditing: true },
      cell: ({ row, table }) => (
        <EditableCellInput
          columnId="sku"
          rowIndex={row.index}
          schema={editProductSchema.shape.sku}
          table={table}
          updateField={handleUpdateProduct}
          value={row.original.sku}
          editorProps={{
            classNames: {
              input: "field-sizing-content",
            },
          }}
        />
      ),
    }),
    columnHelper.accessor("barcode", {
      header: "条码",
      meta: { inlineEditing: true },
      cell: ({ row, table }) => (
        <EditableCellInput
          columnId="barcode"
          rowIndex={row.index}
          schema={editProductSchema.shape.barcode}
          table={table}
          updateField={handleUpdateProduct}
          value={row.original.barcode || ""}
          editorProps={{
            classNames: {
              input: "field-sizing-content",
            },
          }}
        />
      ),
    }),
    columnHelper.accessor("themeCssColor", {
      header: "主题颜色",
      cell: ({ row, table }) => (
        <EditableCellColorPicker
          columnId="themeCssColor"
          rowIndex={row.index}
          schema={editProductSchema.shape.themeCssColor}
          table={table}
          updateField={handleUpdateProduct}
          value={row.original.themeCssColor || ""}
        />
      ),
    }),
    columnHelper.accessor("capatibilities", {
      header: "功能列表",
      size: 320,
      meta: { inlineEditing: true },
      cell: ({ row, table }) => (
        <EditableCellCombobox
          columnId="capatibilities"
          editorProps={{
            options: capabilitiesOptions,
            classNames: "w-full min-w-24!",
            placeholder: "请选择功能列表",
            multiple: true,
            createAble: true,
            searchAble: true,
          }}
          rowIndex={row.index}
          schema={editProductSchema.shape.capabilities}
          table={table}
          updateField={handleUpdateProduct}
          value={row.original.capatibilities}
        />
      ),
    }),
    columnHelper.accessor("guaranteeDays", {
      header: "保修天数",
      meta: { inlineEditing: true },
      cell: ({ row, table }) => (
        <EditableCellInput
          columnId="guaranteeDays"
          onlyNumber
          rowIndex={row.index}
          schema={editProductSchema.shape.guaranteeDays}
          table={table}
          updateField={handleUpdateProduct}
          value={row.original.guaranteeDays || 0}
          editorProps={{
            classNames: {
              input: "field-sizing-content",
            },
          }}
        />
      ),
    }),

    ...(canDelete
      ? [
          columnHelper.display({
            id: "actions",
            header: "操作",
            meta: {
              fixed: "right",
            },
            cell: ({ row }) => {
              const actions: TableAction<Product>[] = [
                {
                  type: "button",
                  label: "删除",
                  icon: Trash2,
                  handler: async () => {
                    try {
                      await confirm({
                        title: "确认删除",
                        description: `您即将删除产品 ${row.original.name}。您确定要继续吗？`,
                        onConfirm: async () => {
                          const response = await deleteProductAction(
                            row.original.id,
                          );
                          if (response.success) {
                            toaster.success("产品删除成功");
                          } else {
                            toaster.error(response.message || "产品删除失败");
                          }
                        },
                      });
                    } catch {
                      toaster.error("删除失败，请重试");
                    }
                  },
                  className: "text-error/70! hover:bg-error/5!",
                },
              ];
              return <TableActions actions={actions} data={row.original} />;
            },
          }),
        ]
      : []),
  ];
};
