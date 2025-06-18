"use client";

import { Loader2, Save, X } from "lucide-react";
import React from "react";

import { DuplicateConfirmDialog } from "@/app/(admin)/resources/resource-duplicate-confirm-dialog";
import { FormInput } from "@/components/forms/input";
import { FormSelect } from "@/components/forms/select";
import { FormUpload } from "@/components/forms/upload";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form } from "@/components/ui/form";

import { useEditResource } from "./use-edit-resource";

function EditResource() {
  const {
    form,
    onSubmit,
    isLoading,
    setValue,
    labelOptions,
    resource,
    handleCancel,
    showDuplicateConfirm,
    handleOverwrite,
    handleCancelOverwrite,
  } = useEditResource();

  return (
    <Form {...form}>
      <form onSubmit={onSubmit}>
        <Card className="border-border w-[360px] rounded border-[0.5px] py-5 shadow-[0px_1px_2px_-1px_rgba(0,0,0,0.1),0px_1px_3px_0px_rgba(0,0,0,0.1)]">
          <CardContent className="flex flex-col gap-4 px-5">
            <FormUpload
              label="内容"
              control={form.control}
              defaultFiles={resource.url ? [resource.url] : []}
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
            <FormInput
              control={form.control}
              name="name"
              label="资源名"
              placeholder="文件名"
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
              styles={{
                multiValue: (base, state) => {
                  const data = state.data as {
                    label: string;
                    value: string;
                    color: string | undefined;
                  };
                  const color = data.color || "";
                  return {
                    ...base,
                    color: color,
                    backgroundColor: `${color}70`,
                  };
                },
                input: (base) => ({
                  ...base,
                  caretColor: "transparent",
                }),
              }}
              classNames={{
                valueContainer: () => "p-2!",
              }}
              menuPosition="fixed"
            />
            <FormInput
              control={form.control}
              name="contentType"
              label="文件类型"
              placeholder="文件类型"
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

      <DuplicateConfirmDialog
        open={showDuplicateConfirm}
        isLoading={isLoading}
        onConfirm={handleOverwrite}
        onCancel={handleCancelOverwrite}
      />
    </Form>
  );
}

export { EditResource };
