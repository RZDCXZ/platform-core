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
import {
  FormResourceSelect,
  FormScopeSelect,
} from "@/features/access-policy/react";

import { createAccessPolicyAction, updateAccessPolicyAction } from "./action";
import {
  createAccessPolicySchema,
  CreateAccessPolicySchemaType,
  editAccessPolicySchema,
  EditAccessPolicySchemaType,
} from "./schema";
import { useAccessPolicy } from "./use-access-policy";

export function CreateAccessPolicyModal() {
  const {
    showCreateModal,
    setShowCreateModal,
    showEditModal,
    setShowEditModal,
    currentPolicy,
    toaster,
  } = useAccessPolicy();
  const [isLoading, setIsLoading] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  const createForm = useForm<CreateAccessPolicySchemaType>({
    resolver: zodResolver(createAccessPolicySchema),
    defaultValues: {
      scopeLevel: undefined,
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

  const editForm = useForm<EditAccessPolicySchemaType>({
    resolver: zodResolver(editAccessPolicySchema),
    defaultValues: {
      scopeLevel: undefined,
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
        scopeLevel: currentPolicy.scopeLevel,
        resourceType: currentPolicy.resourceType,
        displayName: currentPolicy.displayName || "",
        title: currentPolicy.title || "",
        scope: currentPolicy.scope.split(":")[0] || "",
        resource: currentPolicy.resource || "",
        displayOrder: currentPolicy.displayOrder,
        description: currentPolicy.discription || "",
        thumbnail: currentPolicy.thumbnail || "",
      });
    } else if (showCreateModal) {
      setIsEditMode(false);
      resetCreate();
    }
  }, [showEditModal, showCreateModal, currentPolicy, resetEdit, resetCreate]);

  const handleCreateAccessPolicy = handleSubmitCreate(async (data) => {
    setIsLoading(true);
    const response = await createAccessPolicyAction({ ...data });
    if (response.success) {
      toaster.success("访问策略创建成功");
      resetCreate();
      setShowCreateModal(false);
    } else if (response.errors) {
      Object.entries(response.errors).forEach(([key, value]) => {
        setErrorCreate(key as keyof CreateAccessPolicySchemaType, {
          message: value,
        });
      });
    } else {
      toaster.error(response.message || "访问策略创建失败");
    }
    setIsLoading(false);
  });

  const handleEditAccessPolicy = handleSubmitEdit(async (data) => {
    if (!currentPolicy) return;
    setIsLoading(true);
    const { ...updateData } = data;
    const response = await updateAccessPolicyAction(
      currentPolicy.id,
      updateData,
    );
    if (response.success) {
      toaster.success("访问策略更新成功");
      resetEdit();
      setShowEditModal(false);
    } else if (response.errors) {
      Object.entries(response.errors).forEach(([key, value]) => {
        setErrorEdit(key as keyof EditAccessPolicySchemaType, {
          message: value,
        });
      });
    } else {
      toaster.error(response.message || "访问策略更新失败");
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

  const title = isEditMode ? "编辑访问策略" : "新建访问策略";
  const handleSubmit = isEditMode
    ? handleEditAccessPolicy
    : handleCreateAccessPolicy;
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
                  <FormScopeSelect
                    control={form.control}
                    scopeLevelField="scopeLevel"
                    scopeField="scope"
                    label="访问策略"
                    setValue={form.setValue}
                    containerClassName="border h-9 rounded-lg px-3 py-2 mb-2"
                    policy={
                      isEditMode ? (currentPolicy ?? undefined) : undefined
                    }
                  />
                  <FormResourceSelect
                    control={form.control}
                    resourceTypeField="resourceType"
                    resourceField="resource"
                    setValue={form.setValue}
                    containerClassName="border h-9 rounded-lg px-3 py-2 mb-2"
                    policy={
                      isEditMode ? (currentPolicy ?? undefined) : undefined
                    }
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
                  dir={uploadPaths.accessPolicy.thumbnail(
                    isEditMode && currentPolicy?.id
                      ? currentPolicy.id
                      : undefined,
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
