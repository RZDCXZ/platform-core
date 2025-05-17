"use client";

import { FormLabel } from "@repo/ui/form";
import { FormInput, FormSelect, FormUpload } from "@repo/ui/forms";
import { Check, Loader2 } from "@repo/ui/icons";
import React from "react";

import {
  FormContainer,
  FormLayout,
  FormItem,
  FormAction,
} from "@/components/edit-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

import { useEditResource } from "./use-edit-resource";

function EditResource() {
  const { control, onSubmit, isLoading, setValue, labelOptions, resource } =
    useEditResource();

  return (
    <Card>
      <CardContent>
        <form onSubmit={onSubmit}>
          <FormLayout className="lg:grid-cols-4">
            <FormContainer className="gap-8">
              <FormItem>
                <FormLabel htmlFor="name" title="资源名:" />
                <FormInput
                  className="w-full !border-0 focus:!outline-0"
                  control={control}
                  id="name"
                  name="name"
                  placeholder="请输入"
                  size="sm"
                />
              </FormItem>
              <FormItem>
                <FormLabel htmlFor="key" title="资源 KEY:" />
                <FormInput
                  className="w-full !border-0 focus:!outline-0"
                  control={control}
                  id="key"
                  name="key"
                  placeholder="请输入"
                  size="sm"
                />
              </FormItem>
              <FormItem>
                <FormLabel htmlFor="url" title="内容" />
                <FormUpload
                  control={control}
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
                  control={control}
                  id="labelIds"
                  instanceId="labelIds"
                  isMulti
                  name="labelIds"
                  options={labelOptions}
                  placeholder="请输入"
                  size="sm"
                />
              </FormItem>
              <FormItem>
                <FormLabel htmlFor="contentType" title="文件类型:" />
                <FormInput
                  className="w-full !border-0 focus:!outline-0"
                  control={control}
                  id="contentType"
                  name="contentType"
                  placeholder="请输入"
                  size="sm"
                />
              </FormItem>
            </FormContainer>
            <FormAction className="justify-start">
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
            </FormAction>
          </FormLayout>
        </form>
      </CardContent>
    </Card>
  );
}

export { EditResource };
