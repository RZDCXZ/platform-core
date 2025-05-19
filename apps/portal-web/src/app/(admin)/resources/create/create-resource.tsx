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

import { useCreateResource } from "./use-create-resource";

function CreateResource() {
  const { form, onSubmit, isLoading, labelOptions, setValue } =
    useCreateResource();

  return (
    <Card>
      <Form {...form}>
        <form onSubmit={onSubmit}>
          <CardContent>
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
            <FormItem>
              <FormLabel htmlFor="url" title="内容:" />
              <FormUpload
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
                placeholder="请选择"
                size="sm"
              />
            </FormItem>
            <FormInput
              control={form.control}
              name="contentType"
              label="文件类型"
              placeholder="请输入"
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

export { CreateResource };
