"use client";

import { FormLabel } from "@repo/ui/form";
import { FormColorPicker, FormInput } from "@repo/ui/forms";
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

import { useEditResourceLabel } from "./use-edit-resource-label";

function EditResourceLabel() {
  const { control, isLoading, onSubmit } = useEditResourceLabel();

  return (
    <Card>
      <CardContent>
        <form onSubmit={onSubmit}>
          <FormLayout className="lg:grid-cols-4">
            <FormContainer className="gap-8">
              <FormItem>
                <FormLabel htmlFor="name" title="标签名:" />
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
                <FormLabel htmlFor="key" title="标签 key:" />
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
                <FormLabel htmlFor="description" title="标签描述:" />
                <FormInput
                  className="w-full !border-0 focus:!outline-0"
                  control={control}
                  id="description"
                  name="description"
                  placeholder="请输入"
                  size="sm"
                />
              </FormItem>

              <FormItem>
                <FormLabel htmlFor="color" title="标签颜色:" />
                <FormColorPicker
                  className="!w-full"
                  control={control}
                  name="color"
                  placeholder="请选择"
                  showText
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

export { EditResourceLabel };
