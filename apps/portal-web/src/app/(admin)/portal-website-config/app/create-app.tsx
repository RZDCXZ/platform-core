import { zodResolver } from "@hookform/resolvers/zod";
import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Check, Loader2, X } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { upsertAppList } from "@/app/(admin)/portal-website-config/action";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { FormUploader } from "@/components/forms/upload";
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
import { FileTypeAlias } from "@/components/uploader/types";
import { useToast } from "@/hooks/use-toast";

import { portalAppEditSchema, PortalAppEditSchemaType } from "./schema";
import { useEditPortalAppList } from "./use-edit-app";

export function CreateAppModal() {
  const { showCreateModal, setShowCreateModal, appList } =
    useEditPortalAppList();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const toaster = useToast();

  const form = useForm<PortalAppEditSchemaType>({
    resolver: zodResolver(portalAppEditSchema),
    defaultValues: {
      icon: "",
      name: "",
      notes: "",
      appId: "",
      runParams: "",
      appPermId: "",
      showInList: "true",
    },
  });
  const { handleSubmit, setError } = form;

  const handleCreatePortalApp = handleSubmit(async (data) => {
    setIsLoading(true);
    const response = await upsertAppList([
      {
        ...data,
        showInList: data.showInList === "true",
      },
      ...appList,
    ]);
    if (response.success) {
      toaster.success("portal App 创建成功");
      setShowCreateModal(false);
    } else if (response.errors) {
      setErrors(response.errors);
    } else {
      toaster.error(response.message || "portal App 列表创建失败");
    }
    form.reset();
    setIsLoading(false);
  });
  const setErrors = (errors: Record<string, string>) => {
    Object.entries(errors).forEach(([key, value]) => {
      setError(key as keyof PortalAppEditSchemaType, { message: value });
    });
  };
  return (
    <Dialog
      open={showCreateModal}
      onOpenChange={(open) => {
        if (!open) {
          form.reset();
        }
        setShowCreateModal(open);
      }}
    >
      <DialogContent className="bg-card gap-0 p-0">
        <DialogHeader className="border-border border-b-[0.5px] px-5 py-4">
          <DialogTitle className="text-sm font-normal">新增APP</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleCreatePortalApp} className="contents">
            <DialogBody className="p-0">
              <div className="border-border flex flex-col gap-6 border-b-[0.5px] p-5">
                <FormUploader
                  className="mb-6"
                  label="APP 图标"
                  accept={FileTypeAlias.IMAGE}
                  control={form.control}
                  upload={{
                    uploadDir: uploadPaths.portalWebsiteConfig.app.icon,
                  }}
                  name="icon"
                  enableResourcePicker
                  resourcePickerConfig={{
                    allowedTypes: ["image"],
                  }}
                />
                {/*
                <FormUploadWithResource
                  accept="image/*"
                  allowedResourceTypes={["image"]}
                  control={form.control}
                  dir={uploadPaths.portalWebsiteConfig.app.icon}
                  listType="media"
                  mode="media"
                  name="icon"
                  label="APP 图标"
                  uploadItemClassName="size-24"
                /> */}
                <FormInput
                  name="name"
                  placeholder="请输入"
                  label="APP 名称"
                  control={form.control}
                />
                <FormInput
                  name="appId"
                  placeholder="请输入"
                  label="APP ID"
                  control={form.control}
                />
                <FormInput
                  name="notes"
                  placeholder="请输入"
                  label="备注"
                  control={form.control}
                />
                <FormInput
                  name="runParams"
                  placeholder="请输入"
                  label="APP Run Params"
                  control={form.control}
                />
                <FormInput
                  name="appPermId"
                  placeholder="请输入"
                  label="APP Permission ID"
                  control={form.control}
                />
                <FormCombobox
                  control={form.control}
                  name="showInList"
                  options={[
                    { label: "是", value: "true" },
                    { label: "否", value: "false" },
                  ]}
                  placeholder="请选择"
                  label="是否上线"
                  allowClear
                  placeholderClassName="text-sm"
                />
              </div>
            </DialogBody>
            <DialogFooter className="gap-3 px-5 py-3">
              <Button
                color="primary"
                disabled={isLoading}
                type="submit"
                size="sm"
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
        </Form>
      </DialogContent>
    </Dialog>
  );
}
