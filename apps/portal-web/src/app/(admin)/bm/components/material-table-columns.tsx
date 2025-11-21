"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Archive, ArchiveX, Eye, Trash2 } from "lucide-react";
import { useMemo } from "react";

import {
  deleteMaterialAction,
  updateMaterialAction,
} from "src/app/(admin)/bm/action";
import { createSupplierAction } from "src/app/(admin)/bm/components/supplier/action";

import { useMaterial } from "@/app/(admin)/bm/context";
import {
  editMaterialBomSchema,
  editMaterialSchema,
} from "@/app/(admin)/bm/schema";
import {
  createColumnHelper,
  EditableCellCombobox,
  EditableCellTextarea,
  // EditableCellUpload,
  EditableCellUploader,
  TableActions,
  type TableAction,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
// import { FilePreview } from "@/components/file-preview";
import { TextTruncate } from "@/components/text-truncate";
import { FileTypeAlias } from "@/components/uploader/types";
import dayjs from "@/dayjs-config";
import type { Material } from "@/features/material";
import {
  colorOptions,
  textureOptions,
  toMaterialTypeName,
} from "@/features/material";
import {
  renderColorDisplay,
  renderColorOption,
} from "@/features/material/react";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

const columnHelper = createColumnHelper<Material>();

export const useMaterialColumns = () => {
  const {
    currentTab,
    handleUpdateMaterial,
    handleUpdateBom,
    setOpenDrawer,
    setCurrentMaterial,
    supplierOptions,
    archived,
    getFilteredBomOptions,
  } = useMaterial();

  const { confirm } = useConfirmDialog();
  const toaster = useToast();

  const { hasPermission: canArchive } = usePermission({
    requiredPermissions: [permissions.bm.material.archive],
  });

  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.bm.material.delete],
  });

  const { hasPermission: canRestore } = usePermission({
    requiredPermissions: [permissions.bm.materialArchived.restore],
  });

  const handleDelete = async (material: Material) => {
    try {
      await confirm({
        title: "确认删除",
        description: (
          <div>
            您即将删除物料: <b>{material.name}</b>
            。您确定要继续吗？
          </div>
        ),
        onConfirm: async () => {
          const response = await deleteMaterialAction(material.id);
          if (response.success) {
            toaster.success("物料删除成功");
          } else {
            toaster.error(response.message || "物料删除失败");
          }
        },
      });
    } catch {
      toaster.error("删除失败，请重试");
    }
  };

  const handleArchive = async (material: Material) => {
    try {
      await confirm({
        title: "确认存档",
        description: "是否将该物料存档？存档后不可编辑物料信息。",
        onConfirm: async () => {
          const response = await updateMaterialAction(material.id, {
            archived: true,
            archiveAt: new Date(),
          });
          if (response.success) {
            toaster.success("物料存档成功");
          } else {
            toaster.error(response.message || "物料存档失败");
          }
        },
      });
    } catch {
      toaster.error("存档失败，请重试");
    }
  };

  const handleRestore = async (material: Material) => {
    try {
      await confirm({
        title: "确认恢复",
        description: "是否将该物料从存档状态恢复？",
        onConfirm: async () => {
          const response = await updateMaterialAction(material.id, {
            archived: false,
            archiveAt: undefined,
          });
          if (response.success) {
            toaster.success("物料恢复成功");
          } else {
            toaster.error(response.message || "物料恢复失败");
          }
        },
      });
    } catch {
      toaster.error("恢复失败，请重试");
    }
  };

  // 是否为已存档模式
  const isArchivedMode = archived;

  const columns = useMemo(
    () => [
      columnHelper.accessor("name", {
        id: "name",
        header: "物料名称",
        meta: {
          fixed: "left",
          tabs: ["base-info", "resource", "sub-material"],
          inlineEditing: !isArchivedMode,
        },
        maxSize: 240,
        cell: ({ cell }) => <TextTruncate lines={1} text={cell.getValue()} />,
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
          <EditableCellUploader
            columnId="picture"
            key={row.original.id}
            rowIndex={row.index}
            schema={editMaterialSchema.shape.picture}
            table={table}
            updateField={handleUpdateMaterial}
            editorProps={{
              accept: [FileTypeAlias.IMAGE],
              upload: {
                uploadDir: uploadPaths.material.picture(row.original.id),
              },
              readonly: isArchivedMode,
            }}
            value={row.original.picture}
          />
        )
        // cell: ({ row, table }) =>
        //   isArchivedMode ? (
        //     row.original.picture ? (
        //       <FilePreview
        //         file={row.original.picture}
        //         className="size-11 rounded"
        //       />
        //     ) : (
        //       <div className="text-muted-foreground">-</div>
        //     )
        //   ) : (
        //     <EditableCellUpload
        //       columnId="picture"
        //       editorProps={{
        //         accept: "image/*",
        //         defaultFiles: row.original.picture
        //           ? [row.original.picture]
        //           : [],
        //         multiple: false,
        //         maxFiles: 1,
        //         dir: uploadPaths.material.picture(row.original.id),
        //       }}
        //       rowIndex={row.index}
        //       schema={editMaterialSchema.shape.picture}
        //       table={table}
        //       updateField={handleUpdateMaterial}
        //       uploadInputClassName="w-11 h-11 rounded bg-[#1E23281A] border-0"
        //       uploadItemClassName="w-11 h-11 rounded border-0"
        //       uploadItemPreviewClassName="rounded"
        //       iconClassName="size-3"
        //       overlayClassName="rounded"
        //     />
        //   ),
      }),
      columnHelper.accessor((row) => row.type, {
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
        meta: { tabs: ["base-info"], inlineEditing: !isArchivedMode },
        cell: ({ row, table }) =>
          isArchivedMode ? (
            <div>
              {textureOptions.find(
                (option) => option.value === row.original.texture,
              )?.label || "-"}
            </div>
          ) : (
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
        meta: { tabs: ["base-info"], inlineEditing: !isArchivedMode },
        size: 206,
        cell: ({ row, table }) => {
          return isArchivedMode ? (
            renderColorDisplay(row.original.color)
          ) : (
            <EditableCellCombobox
              columnId="color"
              editorProps={{
                allowClear: true,
                options: colorOptions,
                searchAble: false,
                placeholder: "请选择颜色",
                classNames: "w-full text-sm",
                renderOption: renderColorOption,
                renderValue: renderColorDisplay,
              }}
              renderType="text"
              rowIndex={row.index}
              schema={editMaterialSchema.shape.color}
              table={table}
              updateField={handleUpdateMaterial}
              value={row.original.color}
            />
          );
        },
      }),
      columnHelper.accessor("week", {
        id: "week",
        header: "周次日期",
        meta: { tabs: ["base-info"] },
        cell: ({ cell }) => {
          const date = cell.getValue();
          if (!date) return <div className="text-muted-foreground">-</div>;
          const formatted = dayjs(date).format("YYYY-MM-DD");
          const weekNum = dayjs(date).diff("2023-12-31", "weeks");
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
            updateField={isArchivedMode ? () => {} : handleUpdateMaterial}
            value={getValue() || ""}
          />
        ),
      }),
      columnHelper.accessor("suppliers", {
        id: "suppliers",
        header: "供应商",
        meta: { tabs: ["base-info"], inlineEditing: !isArchivedMode },
        size: 320,
        cell: ({ row, table }) => {
          if (isArchivedMode) {
            const suppliers = row.original.suppliers || [];
            const supplierOptions = suppliers.map((s) => ({
              label: s.name,
              value: s.id,
            }));
            const selectedValues = suppliers.map((s) => s.id);

            return (
              <EditableCellCombobox
                columnId="supplierIds"
                editorProps={{
                  options: supplierOptions,
                  classNames: "w-full",
                  multiple: true,
                  placeholder: "请选择供应商",
                  searchAble: true,
                }}
                dataFieldName="suppliers"
                rowIndex={row.index}
                schema={editMaterialSchema.shape.supplierIds}
                table={table}
                updateField={() => {}}
                value={selectedValues}
              />
            );
          }

          return (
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
              value={
                row.original.suppliers?.map((supplier) => supplier.id) || []
              }
              valueTransformForTable={(value: unknown) => {
                if (Array.isArray(value)) {
                  return value.map((id: unknown) => ({ id }));
                }
                return value;
              }}
            />
          );
        },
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
            updateField={isArchivedMode ? () => {} : handleUpdateMaterial}
            value={getValue() || ""}
          />
        ),
      }),
      columnHelper.accessor("bom", {
        id: "sub-material-bom",
        header: "子物料",
        meta: { tabs: ["sub-material"], inlineEditing: true },
        size: 600,
        cell: ({ row, table }) => {
          // 获取可选择的选项
          const availableOptions = getFilteredBomOptions(
            row.original.id,
            row.original.bom,
          );

          // 获取已选择的选项
          const selectedOptions = (row.original.bom || [])
            .filter(
              (item) =>
                item && item.material && item.material.id && item.material.name,
            )
            .map((item) => ({
              label: item.material.name,
              value: item.material.id,
            }));

          // 合并可用选项和已选择选项，去重处理
          const allOptions = [...availableOptions];
          selectedOptions.forEach((selectedOption) => {
            if (
              !allOptions.some(
                (option) => option.value === selectedOption.value,
              )
            ) {
              allOptions.push(selectedOption);
            }
          });

          return (
            <EditableCellCombobox
              columnId="bom"
              editorProps={{
                options: allOptions,
                classNames: "w-full text-sm",
                placeholder: "请选择子物料",
                multiple: true,
                searchAble: true,
              }}
              rowIndex={row.index}
              schema={editMaterialBomSchema.shape.bom}
              table={table}
              updateField={handleUpdateBom}
              value={
                row.original.bom
                  ?.filter((item) => item && item.material && item.material.id)
                  .map((item) => item.material.id) || []
              }
              valueTransformForTable={(value: unknown) => {
                if (Array.isArray(value)) {
                  return value.map((id: unknown) => ({ id }));
                }
                return value;
              }}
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
      // 已存档页面：恢复操作
      ...(isArchivedMode && canRestore
        ? [
            columnHelper.display({
              id: "actions",
              header: "操作",
              meta: { fixed: "right", tabs: ["base-info"] },
              cell: ({ row }) => {
                const actions: TableAction<Material>[] = [
                  {
                    type: "button",
                    label: "恢复",
                    icon: ArchiveX,
                    permissions: [permissions.bm.materialArchived.restore],
                    handler: (material: Material) => {
                      handleRestore(material);
                    },
                  },
                ];
                return <TableActions actions={actions} data={row.original} />;
              },
            }),
          ]
        : []),
      // 物料列表页面：存档、删除操作
      ...(!isArchivedMode && (canArchive || canDelete)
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
                      handleArchive(material);
                    },
                  },
                  {
                    type: "button",
                    label: "删除",
                    icon: Trash2,
                    className: "text-error/70! hover:bg-error/5!",
                    permissions: [permissions.bm.material.delete],
                    handler: (material: Material) => {
                      handleDelete(material);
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
    [
      handleUpdateMaterial,
      canArchive,
      canDelete,
      canRestore,
      currentTab,
      supplierOptions,
      isArchivedMode,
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
