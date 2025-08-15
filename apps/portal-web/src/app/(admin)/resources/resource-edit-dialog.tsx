"use client";

import { Loader2, Check, X } from "lucide-react";
import React from "react";

import { DuplicateConfirmDialog } from "@/app/(admin)/resources/resource-duplicate-confirm-dialog";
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

import { useResource } from "./use-resource";

interface ResourceEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function ResourceEditDialog({ open, onOpenChange }: ResourceEditDialogProps) {
  const {
    resourceToEdit,
    editForm,
    handleEditResource,
    isEditLoading,
    setValueEdit,
    resourceLabelOptions,
    hideResourceEdit,
    showEditDuplicateConfirm,
    handleEditOverwrite,
    handleEditCancelOverwrite,
  } = useResource();

  if (!resourceToEdit || !open) return null;

  const handleCancel = () => {
    hideResourceEdit();
    onOpenChange(false);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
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
                      dir="portal/resources"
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

      <DuplicateConfirmDialog
        open={showEditDuplicateConfirm}
        isLoading={isEditLoading}
        onConfirm={handleEditOverwrite}
        onCancel={handleEditCancelOverwrite}
      />
    </>
  );
}

export { ResourceEditDialog };
