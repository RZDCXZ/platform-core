import { zodResolver } from "@hookform/resolvers/zod";
import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Check, Loader2, X } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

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
import { useToast } from "@/hooks/use-toast";

import {
  createResourceWithBaseInfo,
  createResourceWithLabelMerge,
} from "./action";
import { DuplicateConfirmDialog } from "./resource-duplicate-confirm-dialog";
import { createResourceSchema, CreateResourceSchemaType } from "./schema";
import { useResource } from "./use-resource";

export function CreateResourceModal() {
  const {
    showCreateModal,
    setShowCreateModal,
    resourceLabelOptions,
    partnerId,
    initialLabelId,
  } = useResource();
  const toaster = useToast();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showDuplicateConfirm, setShowDuplicateConfirm] = useState(false);
  const [pendingData, setPendingData] =
    useState<CreateResourceSchemaType | null>(null);

  const createForm = useForm<CreateResourceSchemaType>({
    resolver: zodResolver(createResourceSchema),
    defaultValues: {
      name: "",
      url: "",
      partnerId: partnerId || "",
      labelIds: initialLabelId ? [initialLabelId] : [],
    },
  });
  const {
    handleSubmit: handleSubmitCreate,
    setError: setErrorCreate,
    reset: resetCreate,
    setValue: setValueCreate,
  } = createForm;

  const handleCreateResource = handleSubmitCreate(async (data) => {
    setIsLoading(true);
    // 判断是否使用智能创建（有初始标签时）
    if (initialLabelId) {
      // 使用智能创建，会自动处理已存在资源的标签合并
      const response = await createResourceWithLabelMerge(data);
      if (response.success) {
        toaster.success("资源创建成功");
        resetCreate();
        setShowCreateModal(false);
      } else if (response.errors) {
        Object.entries(response.errors).forEach(([key, value]) => {
          setErrorCreate(key as keyof CreateResourceSchemaType, {
            message: value,
          });
        });
      } else {
        toaster.error(response.message || "资源创建失败");
      }
    } else {
      // 使用原有的创建逻辑（包含覆盖确认）
      const response = await createResourceWithBaseInfo(data);
      if (response.success) {
        toaster.success("资源创建成功");
        resetCreate();
        setShowCreateModal(false);
      } else if (response.errorCode === "DUPLICATE_PARTNER_KEY") {
        // 出现重复key错误时，显示确认对话框
        setPendingData(data);
        setShowDuplicateConfirm(true);
      } else if (response.errors) {
        Object.entries(response.errors).forEach(([key, value]) => {
          setErrorCreate(key as keyof CreateResourceSchemaType, {
            message: value,
          });
        });
      } else {
        toaster.error(response.message || "资源创建失败");
      }
    }
    setIsLoading(false);
  });
  const handleOverwrite = async () => {
    if (!pendingData) return;
    setIsLoading(true);
    setShowDuplicateConfirm(false);
    const response = await createResourceWithBaseInfo({
      ...pendingData,
      overwrite: true,
    });
    if (response.success) {
      toaster.success("资源覆盖成功");
      resetCreate();
      setShowCreateModal(false);
    } else {
      toaster.error(response.message || "资源覆盖失败");
    }
    setIsLoading(false);
    setPendingData(null);
  };
  const handleCancelOverwrite = () => {
    setShowDuplicateConfirm(false);
    setShowCreateModal(false);
    resetCreate();
    setPendingData(null);
  };
  return (
    <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
      <DialogContent className="bg-card gap-0 p-0">
        <DialogHeader className="border-b-[0.5px] border-[#2222220D] px-5 py-4">
          <DialogTitle className="text-sm font-medium">新建资源</DialogTitle>
        </DialogHeader>
        <Form {...createForm}>
          <form onSubmit={handleCreateResource} className="contents">
            <DialogBody className="p-0">
              <div className="flex flex-col gap-6 border-b-[0.5px] border-[#2222220D] p-5">
                <FormUpload
                  label="内容"
                  control={createForm.control}
                  dir={uploadPaths.portal.resources}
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
