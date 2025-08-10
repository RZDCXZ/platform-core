"use client";

import { Loader2, Save, X } from "lucide-react";
import React from "react";

import { FormInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { FormUploadWithResource } from "@/components/upload-with-resource/form-upload-with-resource";
import { PresetLabelKey } from "@/features/resource-label";

import { useEditPortalBaseInfo } from "./use-edit-base-info";

export function EditPortalBaseInfo() {
  const { form, baseInfo, onSubmit, isLoading, handleCancel } =
    useEditPortalBaseInfo();

  return (
    <Form {...form}>
      <form onSubmit={onSubmit}>
        <Card className="w-[360px] rounded border-[0.5px] p-5">
          <CardContent className="flex flex-col gap-6 p-0">
            <FormUploadWithResource
              label="Logo (建议尺寸240x80像素)"
              accept="image/*"
              control={form.control}
              defaultFiles={baseInfo?.logo ? [baseInfo.logo] : []}
              dir="portal/settings"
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
