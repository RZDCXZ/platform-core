"use client";

import { FormLabel } from "@repo/ui/form";
import { FormSelect, FormUpload } from "@repo/ui/forms";
import { Check, Loader2 } from "lucide-react";
import React from "react";

import { FormItem } from "@/components/edit-form";
import { FormInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Form } from "@/components/ui/form";

import { useEditResource } from "./use-edit-resource";

function EditResource() {
  const { form, onSubmit, isLoading, setValue, labelOptions, resource } =
    useEditResource();

  return (
    <Card>
      <Form {...form}>
        <form onSubmit={onSubmit}>
          <CardContent>
            <FormInput
              label="资源名"
              placeholder="请输入"
              name="name"
              control={form.control}
            />
            <FormInput
              label="资源 KEY"
              placeholder="请输入"
              name="key"
              control={form.control}
            />
            <FormItem>
              <FormLabel htmlFor="url" title="内容" />
              <FormUpload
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
                  }
                }}
              />
            </FormItem>

            <FormItem>
              <FormLabel htmlFor="labelIds" title="标签:" />
              <FormSelect
                className="w-full border-0 text-base"
                control={form.control}
                id="labelIds"
                instanceId="labelIds"
                isMulti
                name="labelIds"
                options={labelOptions}
                placeholder="请输入"
                size="sm"
              />
            </FormItem>
            <FormInput
              label="文件类型"
              placeholder="请输入"
              name="contentType"
              control={form.control}
            />
          </CardContent>
          <CardFooter>
            <Button
              className="w-full lg:w-[calc(25%-44px)]"
              color="primary"
              disabled={isLoading}
              size="sm"
              type="submit"
            >
              {isLoading ? (
                <Loader2 className="animate-spin" size={16} />
              ) : (
                <Check size={18} />
              )}
              保存
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}

export { EditResource };
