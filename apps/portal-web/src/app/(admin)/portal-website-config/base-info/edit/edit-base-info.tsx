"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Loader2, Save, X } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { useForm } from "react-hook-form";

import { upsertBaseInfo } from "@/app/(admin)/portal-website-config/action";
import { FormInput } from "@/components/forms/input";
import { FormUploader } from "@/components/forms/upload";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
// import { FormUploadWithResource } from "@/components/upload-with-resource/form-upload-with-resource";
import { FileTypeAlias } from "@/components/uploader/types";
import { PortalBaseInfo } from "@/features/portal-website-config";
import { PresetLabelKey } from "@/features/resource-label";
import { useToast } from "@/hooks/use-toast";
import { routes } from "@/lib/route";

import { formSchema, FormSchemaType } from "./schema";
interface HookProp {
  baseInfo?: PortalBaseInfo | null;
}
export function EditPortalBaseInfo({ baseInfo }: HookProp) {
  const toaster = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<FormSchemaType>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      logo: baseInfo?.logo || "",
      contactNum: baseInfo?.contactNum || "",
      welcomeMessage: baseInfo?.welcomeMessage || "",
    },
  });
  const { handleSubmit, setError } = form;
  const setErrors = (errors: Record<string, string>) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里受到返回值的问题，只能是 any
    Object.entries(errors).forEach(([key, value]: any[]) => {
      setError(key, { message: value });
    });
  };
  const onSubmit = handleSubmit(async (data) => {
    setIsLoading(true);
    const response = await upsertBaseInfo(data);
    if (response.success) {
      toaster.success("portal 基本信息已更新");
      router.push(routes.apps.portalWebsiteConfig.baseInfo.index.path);
    } else if (response.errors) {
      setErrors(response.errors);
    } else {
      toaster.error(response.message || "portal 基本信息更新失败");
    }
    setIsLoading(false);
  });
  const handleCancel = (): void => {
    router.back();
  };
  return (
    <Form {...form}>
      <form onSubmit={onSubmit}>
        <Card className="w-[360px] rounded border-[0.5px] p-5">
          <CardContent className="flex flex-col gap-6 p-0">
            {/* <FormUploadWithResource
              label="Logo (建议尺寸240x80像素)"
              accept="image/*"
              control={form.control}
              defaultFiles={baseInfo?.logo ? [baseInfo.logo] : []}
              dir={uploadPaths.portalWebsiteConfig.basicInfo.logo}
              listType="media"
              mode="media"
              name="logo"
              syncResource
              presetLabelKeys={[PresetLabelKey.PORTAL_LOGO]}
              showResourceSelect={false}
              className="mb-[-20px]"
              uploadInputClassName="w-[320px] h-[106px] rounded bg-[#1E23281A] border-0"
              uploadItemClassName="w-[320px] h-[106px] rounded border-0"
              fileThumbnailClassName="object-contain"
              filePreviewClassName="object-contain"
              uploadItemPreviewClassName="rounded"
            /> */}
            <FormUploader
              accept={FileTypeAlias.IMAGE}
              control={form.control}
              name="logo"
              layout={{
                listConfigs: {
                  fileItemMedia: {
                    className: "w-[320px] h-[106px]",
                  },
                  fileListMedia: {
                    columns: 1,
                  },
                },
                selectorConfigs: {
                  media: {
                    className: "w-[320px] h-[106px]",
                  },
                },
              }}
              syncResource
              upload={{
                uploadDir: uploadPaths.portalWebsiteConfig.basicInfo.logo,
              }}
              resourcePickerConfig={{
                presetLabelKeys: [PresetLabelKey.PORTAL_LOGO],
              }}
            />
            <FormInput
              label="联系电话"
              placeholder="请输入"
              name="contactNum"
              control={form.control}
            />
            <FormInput
              label="欢迎语"
              placeholder="请输入15字以内的欢迎语"
              name="welcomeMessage"
              control={form.control}
            />
          </CardContent>
        </Card>
        <div className="mt-6 flex justify-start gap-3">
          <Button
            className="h-[32px] w-[70px] rounded text-xs"
            color="primary"
            data-cy="submit-button"
            disabled={isLoading}
            size="sm"
            type="submit"
          >
            {isLoading ? (
              <Loader2 className="animate-spin" size={12} />
            ) : (
              <Save size={12} />
            )}
            保存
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
  );
}
