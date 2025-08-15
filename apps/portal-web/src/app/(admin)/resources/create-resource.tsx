import { Check, Loader2, X } from "lucide-react";

import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { FormUpload } from "@/components/forms/upload";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";

import { DuplicateConfirmDialog } from "./resource-duplicate-confirm-dialog";
import { useResource } from "./use-resource";

export function CreateResourceModal() {
  const {
    showCreateModal,
    setShowCreateModal,
    createForm,
    handleCreateResource,
    isLoading,
    resourceLabelOptions,
    setValueCreate,
    showDuplicateConfirm,
    handleOverwrite,
    handleCancelOverwrite,
  } = useResource();

  return (
    <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
      <DialogContent className="bg-card gap-0 p-0">
        <DialogHeader className="border-b-[0.5px] border-[#2222220D] px-5 py-4">
          <DialogTitle className="text-sm font-medium">新建资源</DialogTitle>
        </DialogHeader>
        <Form {...createForm}>
          <form onSubmit={handleCreateResource} className="contents">
            <DialogBody className="p-0" >
              <div className="flex flex-col gap-6 border-b-[0.5px] border-[#2222220D] p-5">
                <FormUpload
                  label="内容"
                  control={createForm.control}
                  dir="portal/resources"
                  listType="media"
                  mode="media"
                  name="url"
                  onUploadResult={(files) => {
                    if (files[0]) {
                      setValueCreate("contentType", files[0].mimeType);
                      if (files[0].hash) {
                        setValueCreate("key", files[0].hash);
                      }
                      if (
                        files[0].nameWithoutExtension &&
                        !createForm.getValues("name")
                      ) {
                        setValueCreate("name", files[0].nameWithoutExtension);
                      }
                    }
                  }}
                  uploadInputClassName="w-[120px] h-[120px] rounded bg-[#1E23281A] border-[1px] radius-[4px]"
                  uploadItemClassName="w-[120px] h-[120px] rounded border-[1px] radius-[4px]"
                  uploadItemPreviewClassName="rounded"
                  hashFile
                />
                <FormInput
                  control={createForm.control}
                  name="name"
                  label="资源名"
                  placeholder="文件名"
                />
                <FormCombobox
                  control={createForm.control}
                  multiple
                  allowClear
                  name="labelIds"
                  options={resourceLabelOptions}
                  placeholder="请选择"
                  label="标签 (非必填)"
                  searchAble
                  placeholderClassName="text-sm"
                />
                <FormInput
                  control={createForm.control}
                  name="contentType"
                  label="文件类型 (非必填)"
                  placeholder="文件类型"
                />
              </div>
            </DialogBody>
            <DialogFooter className="gap-3 px-5 py-3">
              <Button
                color="primary"
                disabled={isLoading}
                size="sm"
                type="submit"
                className="w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
              >
                {isLoading ? (
                  <Loader2 size={16} className="size-4 animate-spin" />
                ) : (
                  <Check size={16} className="size-4" />
                )}
                确定
              </Button>
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
                >
                  <X size={16} className="size-4" />
                  取消
                </Button>
              </DialogClose>
            </DialogFooter>
          </form>
          <DuplicateConfirmDialog
            open={showDuplicateConfirm}
            isLoading={isLoading}
            onConfirm={handleOverwrite}
            onCancel={handleCancelOverwrite}
          />
        </Form>
      </DialogContent>
    </Dialog>
  );
}
