"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Loader2, Check, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { FormInput } from "@/components/forms/input";
import { FormNumberInput } from "@/components/forms/number-input";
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
import { FormPartnerSelect } from "@/features/partner/react";
import { FormResourceSelect } from "@/features/resource-policy/react";

import {
  createResourcePolicyAction,
  updateResourcePolicyAction,
} from "./action";
import {
  createResourcePolicySchema,
  CreateResourcePolicySchemaType,
  editResourcePolicySchema,
  EditResourcePolicySchemaType,
} from "./schema";
import { useResourcePolicy } from "./use-resource-policy";

export function CreateResourcePolicyModal() {
  const {
    showCreateModal,
    setShowCreateModal,
    showEditModal,
    setShowEditModal,
    currentPolicy,
    toaster,
  } = useResourcePolicy();
  const [isLoading, setIsLoading] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  const createForm = useForm<CreateResourcePolicySchemaType>({
    resolver: zodResolver(createResourcePolicySchema),
    defaultValues: {
      scopeLevel: "PARTNER",
      resourceType: undefined,
      displayName: "",
      title: "",
      scope: "",
      resource: "",
      displayOrder: undefined,
      description: "",
      thumbnail: "",
    },
  });

  const editForm = useForm<EditResourcePolicySchemaType>({
    resolver: zodResolver(editResourcePolicySchema),
    defaultValues: {
      scopeLevel: "PARTNER",
      resourceType: undefined,
      displayName: "",
      title: "",
      scope: "",
      resource: "",
      displayOrder: undefined,
      description: "",
      thumbnail: "",
    },
  });

  const {
    handleSubmit: handleSubmitCreate,
    reset: resetCreate,
    setError: setErrorCreate,
  } = createForm;

  const {
    handleSubmit: handleSubmitEdit,
    reset: resetEdit,
    setError: setErrorEdit,
  } = editForm;

  // 当编辑模式开启时，初始化表单数据
  useEffect(() => {
    if (showEditModal && currentPolicy) {
      setIsEditMode(true);
      resetEdit({
        scopeLevel: "PARTNER",
        resourceType: currentPolicy.resourceType,
        displayName: currentPolicy.displayName || "",
        title: currentPolicy.title || "",
        scope: currentPolicy.scope.split(":")[0] || "",
        resource: currentPolicy.resource || "",
        displayOrder: currentPolicy.displayOrder,
        description: currentPolicy.description || "",
        thumbnail: currentPolicy.thumbnail || "",
      });
    } else if (showCreateModal) {
      setIsEditMode(false);
      resetCreate();
    }
  }, [showEditModal, showCreateModal, currentPolicy, resetEdit, resetCreate]);

  const handleCreateResourcePolicy = handleSubmitCreate(async (data) => {
    setIsLoading(true);
    const response = await createResourcePolicyAction({
      ...data,
    });
    if (response.success) {
      toaster.success("资源访问策略创建成功");
      resetCreate();
      setShowCreateModal(false);
    } else if (response.errors) {
      Object.entries(response.errors).forEach(([key, value]) => {
        setErrorCreate(key as keyof CreateResourcePolicySchemaType, {
          message: value,
        });
      });
    } else {
      toaster.error(response.message || "资源访问策略创建失败");
    }
    setIsLoading(false);
  });

  const handleEditResourcePolicy = handleSubmitEdit(async (data) => {
    if (!currentPolicy) return;
    setIsLoading(true);
    const { ...updateData } = data;
    const response = await updateResourcePolicyAction(
      currentPolicy.id,
      updateData,
    );
    if (response.success) {
      toaster.success("资源访问策略更新成功");
      resetEdit();
      setShowEditModal(false);
    } else if (response.errors) {
      Object.entries(response.errors).forEach(([key, value]) => {
        setErrorEdit(key as keyof EditResourcePolicySchemaType, {
          message: value,
        });
      });
    } else {
      toaster.error(response.message || "资源访问策略更新失败");
    }
    setIsLoading(false);
  });

  const isOpen = showCreateModal || showEditModal;
  const setIsOpen = (open: boolean) => {
    if (!open) {
      setShowCreateModal(false);
      setShowEditModal(false);
    }
  };

  const title = isEditMode ? "编辑资源访问策略" : "新建资源访问策略";
  const handleSubmit = isEditMode
    ? handleEditResourcePolicy
    : handleCreateResourcePolicy;
  const form = isEditMode ? editForm : createForm;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="bg-card w-[460px] gap-0 p-0">
        <DialogHeader className="border-b-[0.5px] border-[#2222220D] px-5 py-4">
          <DialogTitle className="text-sm font-medium">{title}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleSubmit} className="contents">
            <DialogBody className="p-0">
              <div className="flex flex-col gap-6 border-b-[0.5px] border-[#2222220D] p-5">
                <FormInput
                  name="title"
                  label="标题 (非必填)"
                  control={form.control}
                  placeholder="请输入"
                  allowClear
                />
                <div className="flex flex-col gap-2">
                  <FormPartnerSelect
                    control={form.control}
                    name="scope"
                    label="资源访问策略"
                    placeholder="请选择合作伙伴"
                    allowClear
                    classNames="h-9"
                  />
                  <FormResourceSelect
                    control={form.control}
                    resourceTypeField="resourceType"
                    resourceField="resource"
                    setValue={form.setValue}
                    containerClassName="border h-9 rounded-lg px-3 py-2 mb-2"
                  />
                </div>
                <FormNumberInput
                  name="displayOrder"
                  label="展示顺序"
                  placeholder="请输入正整数"
                  control={form.control}
                  min={1}
                />
                <FormInput
                  name="displayName"
                  label="显示名称 (非必填)"
                  placeholder="请输入"
                  control={form.control}
                  allowClear
                />
                <FormInput
                  name="description"
                  label="描述 (非必填)"
                  control={form.control}
                  placeholder="请输入"
                  allowClear
                />
                <FormUpload
                  className="mb-6"
                  label="缩略图 (非必填)"
                  accept="image/*"
                  control={form.control}
                  dir={uploadPaths.resourcePolicy.thumbnail(
                    isEditMode && currentPolicy?.id
                      ? currentPolicy.id
                      : undefined
                  )}
                  defaultFiles={
                    isEditMode && currentPolicy?.thumbnail
                      ? [currentPolicy.thumbnail]
                      : []
                  }
                  listType="media"
                  mode="media"
                  name="thumbnail"
                  uploadInputClassName="w-[120px] h-[120px] rounded-lg"
                  uploadItemPreviewClassName="w-[120px] h-[120px] rounded-lg"
                  uploadItemClassName="w-[120px] h-[120px] rounded-lg"
                  fileThumbnailClassName="w-[120px] h-[120px] rounded-lg"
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
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Check className="size-4" />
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
                  <X className="size-4" />
                  取消
                </Button>
              </DialogClose>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
