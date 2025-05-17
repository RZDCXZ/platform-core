"use client";

import { FormLabel } from "@repo/ui/form";
import { FormInput, FormSelect } from "@repo/ui/forms";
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

import { useCreateNamespace } from "./use-create-namespace";

export function CreateNamespace() {
  const { control, onSubmit, isLoading, roleOptions } = useCreateNamespace();

  return (
    <Card>
      <CardContent>
        <FormLayout className="lg:grid-cols-4">
          <FormContainer className="gap-8">
            <FormItem>
              <FormLabel htmlFor="name" title="部门名称" />
              <FormInput
                borderOffset={false}
                bordered={false}
                className="w-full focus:!border-transparent focus:!outline-0"
                control={control}
                id="name"
                name="name"
                placeholder="请输入部门名称"
                size="sm"
              />
            </FormItem>
            <FormItem>
              <FormLabel htmlFor="key" title="ID" />
              <FormInput
                borderOffset={false}
                bordered={false}
                className="w-full focus:!border-transparent focus:!outline-0"
                control={control}
                id="key"
                name="key"
                placeholder="请输入部门 ID"
                size="sm"
              />
            </FormItem>
            <FormItem>
              <FormLabel htmlFor="registerDefaultRoles" title="默认角色" />
              <FormSelect
                className="w-full border-0 text-base"
                control={control}
                id="registerDefaultRoles"
                instanceId="registerDefaultRoles"
                isMulti
                name="registerDefaultRoles"
                options={roleOptions}
                placeholder="默认角色"
                size="sm"
              />
            </FormItem>
          </FormContainer>
          <FormAction className="justify-start">
            <Button
              className="w-full lg:w-[calc(25%-44px)]"
              color="primary"
              onClick={onSubmit}
              size="sm"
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
      </CardContent>
    </Card>
  );
}
