"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Check, Loader2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { useConfirmDialog } from "@/components/dialog";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { FormUpload } from "@/components/forms/upload";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";

import { updqateResourceById } from "./action";
import { editResourceSchema, EditResourceSchemaType } from "./schema";
import { useResource } from "./use-resource";

function ResourceEditDialog() {
  const {
    resourceToEdit,
    resourceLabelOptions,
    showEditDialog,
    setResourceToEdit,
    setShowEditDialog,
    partnerId,
  } = useResource();
  const { confirm } = useConfirmDialog();
  const toaster = useToast();
  const [isEditLoading, setIsEditLoading] = useState<boolean>(false);
  const handleCancel = () => {
    hideResourceEdit();
  };

  // 编辑表单
  const editForm = useForm<EditResourceSchemaType>({
    resolver: zodResolver(editResourceSchema),
    defaultValues: {
      name: "",
      url: "",
      labelIds: [],
      key: "",
      contentType: "",
      partnerId: partnerId || "",
    },
  });
  const {
    handleSubmit: handleSubmitEdit,
    setError: setErrorEdit,
    reset: resetEdit,
    setValue: setValueEdit,
  } = editForm;
  useEffect(() => {
    if (resourceToEdit) {
      resetEdit({
        name: resourceToEdit.name,
        url: resourceToEdit.url,
        labelIds: (resourceToEdit.labels || []).map((label) => label.id),
        key: resourceToEdit.key,
        contentType: resourceToEdit.contentType || "",
        partnerId: partnerId,
      });
    }
  }, [resourceToEdit, resetEdit, partnerId]);
  if (!resourceToEdit || !showEditDialog) return null;

  const hideResourceEdit = () => {
    setResourceToEdit(null);
    setShowEditDialog(false);
    resetEdit();
  };
  // 设置编辑表单错误
  const setEditErrors = (errors: Record<string, string>) => {
    Object.entries(errors).forEach(([key, value]) => {
      setErrorEdit(key as keyof EditResourceSchemaType, { message: value });
    });
  };
  // 编辑资源提交
  const handleEditResource = handleSubmitEdit(async (data) => {
    if (!resourceToEdit) return;
    setIsEditLoading(true);
    const response = await updqateResourceById(resourceToEdit.id, data);
    if (response.success) {
      toaster.success("资源已更新");
      hideResourceEdit();
    } else if (response.errorCode === "DUPLICATE_PARTNER_KEY") {
      // 出现重复key错误时，显示确认对话框
      try {
        await confirm({
          title: "文件重复",
          description: "已经有相同的文件存在，是否覆盖？",
          confirmText: "是",
          cancelText: "否",
          onConfirm: async () => {
            const overwriteResponse = await updqateResourceById(
              resourceToEdit.id,
              {
                ...data,
                overwrite: true,
              },
            );
            if (overwriteResponse.success) {
              toaster.success("资源覆盖成功");
              hideResourceEdit();
            } else {
              toaster.error(overwriteResponse.message || "资源覆盖失败");
            }
          },
        });
      } catch {
        toaster.error("覆盖失败，请重试");
      }
    } else if (response.errors) {
      setEditErrors(response.errors);
    } else {
      toaster.error(response.message || "资源更新失败");
    }
    setIsEditLoading(false);
  });
  return (
    <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="bg-card text-foreground/85 flex h-[528px] w-[460px] !max-w-none flex-col gap-0 overflow-hidden p-0">
          {/* 标题栏 */}
          <DialogHeader className="h-13 border-border/40 flex justify-center border-b px-5 py-4">
            <DialogTitle
              className="truncate text-sm"
              title={resourceToEdit.name}
            >
              编辑资源
            </DialogTitle>
          </DialogHeader>

          {/* 表单内容 */}
          <div className="flex h-full flex-1 flex-col overflow-auto p-5">
            <Form {...editForm}>
              <form
                onSubmit={handleEditResource}
                className="flex h-full flex-col"
              >
                <DialogBody className="p-0">
                  <div className="flex flex-1 flex-col gap-4">
                    <FormUpload
                      label="内容"
                      control={editForm.control}
                      defaultFiles={
                        resourceToEdit.url ? [resourceToEdit.url] : []
                      }
                      dir={uploadPaths.resource.url(resourceToEdit.id)}
                      listType="media"
                      mode="media"
                      name="url"
                      onUploadResult={(files) => {
                        if (files[0]) {
                          setValueEdit("contentType", files[0].mimeType);
                          if (files[0].hash) {
                            setValueEdit("key", files[0].hash);
                          }
                          if (
                            files[0].nameWithoutExtension &&
                            !editForm.getValues("name")
                          ) {
                            setValueEdit("name", files[0].nameWithoutExtension);
                          }
                        }
                      }}
                      uploadInputClassName="w-[120px] h-[120px] rounded bg-[#1E23281A] border-[1px] radius-[4px]"
                      uploadItemClassName="w-[120px] h-[120px] rounded border-[1px] radius-[4px]"
                      uploadItemPreviewClassName="rounded"
                      hashFile
                    />
                    <FormInput
                      control={editForm.control}
                      name="name"
                      label="资源名"
                      placeholder="文件名"
                    />
                    <FormCombobox
                      control={editForm.control}
                      classNames="overflow-hidden text-sm border-border/70"
                      multiple
                      allowClear
                      name="labelIds"
                      options={resourceLabelOptions}
                      placeholder="请选择"
                      label="标签（非必填）"
                      searchAble
                      placeholderClassName="text-sm"
                    />
                    <FormInput
                      control={editForm.control}
                      name="contentType"
                      label="文件类型（非必填）"
                      placeholder="文件类型"
                    />
                  </div>
                </DialogBody>
                {/* 底部按钮 */}
                <div className="mt-6 flex justify-end gap-3">
                  <Button
                    className="h-[32px] w-[70px] rounded text-xs"
                    color="primary"
                    disabled={isEditLoading}
                    size="sm"
                    type="submit"
                  >
                    {isEditLoading ? (
                      <Loader2 className="animate-spin" size={12} />
                    ) : (
                      <Check size={12} />
                    )}
                    确定
                  </Button>
                  <Button
                    className="h-[32px] w-[70px] rounded text-xs"
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleCancel}
                  >
                    <X size={12} />
                    取消
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        </DialogContent>
      </Dialog>
  );
}

export { ResourceEditDialog };
