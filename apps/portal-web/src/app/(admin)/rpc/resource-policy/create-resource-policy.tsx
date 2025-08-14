"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Check, X } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { FormInput } from "@/components/forms/input";
import { FormNumberInput } from "@/components/forms/number-input";
import { FormUpload } from "@/components/forms/upload";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { FormPartnerSelect } from "@/features/partner/react";
import { FormResourceSelect } from "@/features/resource-policy/react";

import { createResourcePolicyAction } from "./action";
import { createResourcePolicySchema, CreateResourcePolicySchemaType } from "./schema";
import { useResourcePolicy } from "./use-resource-policy";

export function CreateResourcePolicyModal() {
  const { showCreateModal, setShowCreateModal, toaster } = useResourcePolicy();
  const [isLoading, setIsLoading] = useState(false);

  const createForm = useForm<CreateResourcePolicySchemaType>({
    resolver: zodResolver(createResourcePolicySchema),
    defaultValues: {
      scopeLevel: 'PARTNER',
      resourceType: undefined,
      displayName: '',
      title: '',
      scope: '',
      resource: '',
      displayOrder: undefined,
      description: '',
      thumbnail: '',
    },
  });

  const {
    handleSubmit: handleSubmitCreate,
    reset: resetCreate,
    setError: setErrorCreate,
  } = createForm;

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

  return (
    <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
      <DialogContent className="bg-card gap-0 p-0 w-[460px]">
        <DialogHeader className="border-b-[0.5px] border-[#2222220D] px-5 py-4">
          <DialogTitle className="text-sm font-medium">新建资源访问策略</DialogTitle>
        </DialogHeader>
        <Form {...createForm}>
          <form onSubmit={handleCreateResourcePolicy}>
            <div className="flex flex-col gap-6 border-b-[0.5px] border-[#2222220D] p-5">
              <FormInput
                name="title"
                label="标题 (非必填)"
                control={createForm.control}
                placeholder="请输入"
                allowClear
              />
              <div className="flex flex-col gap-2">
                <FormPartnerSelect
                  control={createForm.control}
                  name="scope"
                  label="资源访问策略"
                  placeholder="请选择合作伙伴"
                  allowClear
                  classNames="h-9"
                />
                <FormResourceSelect
                  control={createForm.control}
                  resourceTypeField="resourceType"
                  resourceField="resource"
                  setValue={createForm.setValue}
                  containerClassName="border h-9 rounded-lg px-3 py-2 mb-2"
                />
              </div>
              <FormNumberInput
                name="displayOrder"
                label="展示顺序"
                placeholder="请输入正整数"
                control={createForm.control}
                min={1}
              />
              <FormInput
                name="displayName"
                label="显示名称 (非必填)"
                placeholder="请输入"
                control={createForm.control}
                allowClear
              />
              <FormInput
                name="description"
                label="描述 (非必填)"
                control={createForm.control}
                placeholder="请输入"
                allowClear
              />
              <FormUpload
                className="mb-6"
                label="缩略图 (非必填)"
                accept="image/*"
                control={createForm.control}
                dir="portal/resource-policy"
                listType="media"
                mode="media"
                name="thumbnail"
                uploadInputClassName="w-[120px] h-[120px] rounded-lg"
                uploadItemPreviewClassName="w-[120px] h-[120px] rounded-lg"
                uploadItemClassName="w-[120px] h-[120px] rounded-lg"
                fileThumbnailClassName="w-[120px] h-[120px] rounded-lg"
              />
            </div>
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
