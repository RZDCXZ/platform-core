"use client";

import { FormLabel } from "@repo/ui/form";
import { FormColorPicker } from "@repo/ui/forms";
import { Check, Loader2 } from "lucide-react";
import React from "react";

import { FormItem } from "@/components/edit-form";
import { FormInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Form } from "@/components/ui/form";

import { useEditResourceLabel } from "./use-edit-resource-label";

function EditResourceLabel() {
  const { form, isLoading, onSubmit } = useEditResourceLabel();

  return (
    <Card>
      <Form {...form}>
        <form onSubmit={onSubmit}>
          <CardContent>
            <FormInput
              control={form.control}
              name="name"
              placeholder="请输入"
              label="标签名"
            />
            <FormInput
              control={form.control}
              name="key"
              placeholder="请输入"
              label="标签 key"
            />
            <FormInput
              control={form.control}
              name="description"
              placeholder="请输入"
              label="标签描述"
            />
            <FormItem>
              <FormLabel htmlFor="color" title="标签颜色:" />
              <FormColorPicker
                className="!w-full"
                control={form.control}
                name="color"
                placeholder="请选择"
                showText
                size="sm"
              />
            </FormItem>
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

export { EditResourceLabel };
