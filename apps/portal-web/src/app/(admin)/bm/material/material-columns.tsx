"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Archive, Eye, Trash2 } from "lucide-react";
import { useMemo } from "react";

import { createSupplierAction } from "src/app/(admin)/bm/components/supplier/action";

import {
  createColumnHelper,
  EditableCellCombobox,
  EditableCellInput,
  EditableCellTextarea,
  EditableCellUpload,
  TableActions,
  type TableAction,
} from "@/components/data-table";
import dayjs from "@/dayjs-config";
import type { Material } from "@/features/material";
import { textureOptions, toMaterialTypeName } from "@/features/material";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { editMaterialSchema } from "./schema";
import { useMaterial } from "./use-material";

const columnHelper = createColumnHelper<Material>();

export const useMaterialColumns = () => {
  const {
    currentTab,
    handleUpdateMaterial,
    setOpenDrawer,
    setCurrentMaterial,
    setArchiveModalOpen,
    supplierOptions,
    setDeleteModalOpen,
  } = useMaterial();

  const { hasPermission: canArchive } = usePermission({
    requiredPermissions: [permissions.bm.material.archive],
  });

  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.bm.material.delete],
  });

  const columns = useMemo(
    () => [
      columnHelper.accessor("name", {
        id: "name",
        header: "物料名称",
        meta: {
          fixed: "left",
          tabs: ["base-info", "resource", "sub-material"],
          inlineEditing: true,
        },
        maxSize: 240,
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="name"
            rowIndex={row.index}
            schema={editMaterialSchema.shape.name}
            table={table}
            updateField={handleUpdateMaterial}
            value={cell.getValue()}
            editorProps={{
              classNames: {
                input: "field-sizing-content",
              },
            }}
          />
        ),
      }),
      columnHelper.accessor("code", {
        id: "code",
        header: "物料号",
        meta: { tabs: ["base-info"] },
        cell: ({ cell }) => <div>{cell.getValue()}</div>,
      }),
      columnHelper.accessor("picture", {
        id: "picture",
        header: "物料图片",
        meta: { tabs: ["base-info", "resource", "sub-material"] },
        cell: ({ row, table }) => (
          <EditableCellUpload
            columnId="picture"
            editorProps={{
              accept: "image/*",
              defaultFiles: row.original.picture ? [row.original.picture] : [],
              multiple: false,
              maxFiles: 1,
              dir: uploadPaths.material.picture(row.original.id),
            }}
            rowIndex={row.index}
            schema={editMaterialSchema.shape.picture}
            table={table}
            updateField={handleUpdateMaterial}
            uploadInputClassName="w-11 h-11 rounded bg-[#1E23281A] border-0"
            uploadItemClassName="w-11 h-11 rounded border-0"
            uploadItemPreviewClassName="rounded"
            iconClassName="size-3"
            overlayClassName="rounded"
          />
        ),
      }),
      columnHelper.accessor("type", {
        id: "type",
        header: "分类",
        meta: { tabs: ["base-info"] },
        maxSize: 220,
        cell: ({ getValue }) => (
          <div className="text-sm">{toMaterialTypeName(getValue())}</div>
        ),
      }),
      columnHelper.display({
        id: "texture",
        header: "材质",
        size: 160,
        meta: { tabs: ["base-info"], inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="texture"
            editorProps={{
              allowClear: true,
              options: textureOptions,
              searchAble: false,
              classNames: "w-full text-sm",
            }}
            rowIndex={row.index}
            schema={editMaterialSchema.shape.texture}
            table={table}
            updateField={handleUpdateMaterial}
            value={row.original.texture}
          />
        ),
      }),
      columnHelper.display({
        id: "color",
        header: "颜色",
        meta: { tabs: ["base-info"] },
        cell: () => <div className="text-muted-foreground">暂未实现</div>,
      }),
      columnHelper.accessor("week", {
        id: "week",
        header: "周次日期",
        meta: { tabs: ["base-info"] },
        cell: ({ cell }) => {
          const date = cell.getValue();
          if (!date) return <div className="text-muted-foreground">-</div>;
          const formatted = dayjs(date).format("YYYY-MM-DD");
          const weekNum = dayjs(date).week();
          return <div>{`${formatted} ${weekNum}周`}</div>;
        },
      }),
      columnHelper.accessor("description", {
        id: "description",
        header: "规格描述",
        meta: { tabs: ["base-info"] },
        cell: ({ row, getValue, table }) => (
          <EditableCellTextarea
            columnId="description"
            rowIndex={row.index}
            schema={editMaterialSchema.shape.description}
            title="规格描述"
            table={table}
            updateField={handleUpdateMaterial}
            value={getValue() || ""}
          />
        ),
      }),
      columnHelper.accessor("suppliers", {
        id: "suppliers",
        header: "供应商",
        meta: { tabs: ["base-info"], inlineEditing: true },
        size: 320,
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="supplierIds"
            editorProps={{
              options: supplierOptions,
              classNames: "w-full",
              multiple: true,
              placeholder: "请选择供应商",
              searchAble: true,
              createAble: true,
              onCreateOption: async (inputValue) => {
                // 创建新supplier的逻辑
                const newSupplier = await createSupplierAction(
                  {
                    name: inputValue.trim(),
                  },
                  false, // 为了保证交互，不调用这里的revalidatePath，而是通过updateLabelAction的revalidatePath确保labelOptions的同步
                );
                //把新Supplier添加到supplierOptions中
                supplierOptions.push({
                  value: newSupplier.data?.id ?? "",
                  label: newSupplier.data?.name ?? "",
                });
                // 返回
                return {
                  value: newSupplier.data?.id ?? "",
                  label: newSupplier.data?.name ?? "",
                };
              },
            }}
            dataFieldName="suppliers"
            rowIndex={row.index}
            schema={editMaterialSchema.shape.supplierIds}
            table={table}
            updateField={handleUpdateMaterial}
            value={row.original.suppliers?.map((supplier) => supplier.id) || []}
            valueTransformForTable={(value: unknown) => {
              if (Array.isArray(value)) {
                return value.map((id: unknown) => ({ id }));
              }
              return value;
            }}
          />
        ),
      }),
      columnHelper.accessor("remark", {
        id: "remark",
        header: "备注",
        meta: { tabs: ["base-info"] },
        cell: ({ row, getValue, table }) => (
          <EditableCellTextarea
            columnId="remark"
            rowIndex={row.index}
            schema={editMaterialSchema.shape.remark}
            title="备注"
            table={table}
            updateField={handleUpdateMaterial}
            value={getValue() || ""}
          />
        ),
      }),
      columnHelper.accessor("bom", {
        id: "sub-material-bom",
        header: "子物料",
        meta: { tabs: ["sub-material"] },
        minSize: 600,
        maxSize: 600,
        cell: ({ row, table, cell }) => {
          const bomItems = cell.getValue() || [];
          const bomOptions = bomItems.map((item) => ({
            label: item.material.name,
            value: item.material.id,
          }));
          const selectedValues = bomItems.map((item) => item.material.id);

          return (
            <EditableCellCombobox
              columnId="bom"
              editorProps={{
                options: bomOptions,
                classNames: "w-full text-sm",
                placeholder: "请选择子物料",
                multiple: true,
                searchAble: true,
              }}
              rowIndex={row.index}
              schema={editMaterialSchema.shape.bom}
              table={table}
              updateField={() => {}}
              value={selectedValues}
            />
          );
        },
      }),
      columnHelper.display({
        id: "resource-count",
        header: "资源数量",
        meta: { tabs: ["resource"] },
        cell: ({ row }) => <div>{row.original.resources?.length ?? 0}</div>,
      }),
      columnHelper.display({
        id: "drawer-actions",
        header: "操作",
        meta: { fixed: "right", tabs: ["sub-material", "resource"] },
        cell: ({ row }) => {
          const drawerType = currentTab === "sub-material" ? "bom" : "resource";
          const actions: TableAction<Material>[] = [
            {
              type: "button",
              label: "查看",
              icon: Eye,
              permissions: [permissions.bm.material.view],
              handler: (material: Material) => {
                setCurrentMaterial(material);
                setOpenDrawer(drawerType);
              },
            },
          ];
          return <TableActions actions={actions} data={row.original} />;
        },
      }),
      ...(canArchive || canDelete
        ? [
            columnHelper.display({
              id: "actions",
              header: "操作",
              meta: { fixed: "right", tabs: ["base-info"] },
              cell: ({ row }) => {
                const actions: TableAction<Material>[] = [
                  {
                    type: "button",
                    label: "存档",
                    icon: Archive,
                    permissions: [permissions.bm.material.archive],
                    handler: (material: Material) => {
                      setCurrentMaterial(material);
                      setArchiveModalOpen(true);
                    },
                  },
                  {
                    type: "button",
                    label: "删除",
                    icon: Trash2,
                    className: "text-error/70! hover:bg-error/5!",
                    permissions: [permissions.bm.material.delete],
                    handler: (material: Material) => {
                      setCurrentMaterial(material);
                      setDeleteModalOpen(true);
                    },
                  },
                ];
                return <TableActions actions={actions} data={row.original} />;
              },
            }),
          ]
        : []),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 函数不依赖外部状态
    [handleUpdateMaterial, canArchive, canDelete, currentTab, supplierOptions],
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
