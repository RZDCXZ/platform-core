"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Loader2, Save, X } from "lucide-react";
import React from "react";

import { FormInput } from "@/components/forms/input";
import { FormUpload } from "@/components/forms/upload";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form } from "@/components/ui/form";

import { useEditUserProfile } from "./use-edit-user-profile";

export function EditUserProfile() {
  const { form, onSubmit, handleCancel, isLoading, myInfo } =
    useEditUserProfile();

  return (
    <Form {...form}>
      <form onSubmit={onSubmit}>
        <Card className="w-[360px] rounded py-5">
          <CardContent className="px-5">
            <FormUpload
              className="mb-6"
              label="头像（建议尺寸 144*144像素）"
              accept="image/*"
              control={form.control}
              defaultFiles={myInfo?.avatar ? [myInfo.avatar] : []}
              dir={uploadPaths.userProfile.avatar(myInfo?.id)}
              listType="media"
              mode="media"
              name="avatar"
              uploadInputClassName="w-[144px] h-[144px] rounded-full bg-[#1E23281A] border-0"
              uploadItemClassName="w-[144px] h-[144px] rounded-full border-0"
              uploadItemPreviewClassName="rounded-full"
            />

            <FormInput
              control={form.control}
              name="nickname"
              placeholder="请输入昵称"
              label="昵称"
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
