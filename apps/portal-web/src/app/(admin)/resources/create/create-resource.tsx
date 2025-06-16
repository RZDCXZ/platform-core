"use client";

import { Loader2, Save, X } from "lucide-react";
import React from "react";

import { FormInput } from "@/components/forms/input";
import { FormSelect } from "@/components/forms/select";
import { FormUpload } from "@/components/forms/upload";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form } from "@/components/ui/form";

import { useCreateResource } from "./use-create-resource";

function CreateResource() {
  const { form, onSubmit, isLoading, labelOptions, setValue, handleCancel } =
    useCreateResource();

  return (
    <Form {...form}>
      <form onSubmit={onSubmit}>
        <Card className="border-border w-[360px] rounded border-[0.5px] py-5 shadow-[0px_1px_2px_-1px_rgba(0,0,0,0.1),0px_1px_3px_0px_rgba(0,0,0,0.1)]">
          <CardContent className="flex flex-col gap-4 px-5">
            <FormInput
              control={form.control}
              name="name"
              label="资源名"
              placeholder="请输入"
            />
            <FormInput
              control={form.control}
              name="key"
              label="资源 KEY"
              placeholder="请输入"
            />
            <FormUpload
              label="内容"
              control={form.control}
              dir="portal/resources"
              listType="media"
              mode="media"
              name="url"
              onUploadResult={(files) => {
                if (files[0]) {
                  setValue(
                    "contentType",
                    files[0].mimeType || files[0].extension,
                  );
                  if (files[0].hash) {
                    setValue("key", files[0].hash);
                  }
                  if (
                    files[0].nameWithoutExtension &&
                    !form.getValues("name")
                  ) {
                    setValue("name", files[0].nameWithoutExtension);
                  }
                }
              }}
              uploadInputClassName="w-[120px] h-[120px] rounded bg-[#1E23281A] border-[1px] radius-[4px]"
              uploadItemClassName="w-[120px] h-[120px] rounded border-[1px] radius-[4px]"
              uploadItemPreviewClassName="rounded"
              hashFile
            />
            <FormSelect
              control={form.control}
              className="overflow-hidden text-sm"
              id="labelIds"
              instanceId="labelIds"
              isMulti
              name="labelIds"
              options={labelOptions}
              placeholder="请选择"
              label="标签"
              menuPosition="fixed"
            />
            <FormInput
              control={form.control}
              name="contentType"
              label="文件类型"
              placeholder="请输入"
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

export { CreateResource };
