"use client";

import { Loader2, Save, X } from "lucide-react";
import React from "react";

import { FormColorPicker } from "@/components/forms/color-picker";
import { FormInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form } from "@/components/ui/form";

import { useEditResourceLabel } from "./use-edit-resource-label";

function EditResourceLabel() {
  const { form, isLoading, onSubmit, handleCancel } = useEditResourceLabel();

  return (
    <Form {...form}>
      <form onSubmit={onSubmit}>
        <Card className="w-[360px] rounded border-[0.5px] p-5">
          <CardContent className="flex flex-col gap-6 p-0">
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
            <FormColorPicker
              label="标签颜色"
              control={form.control}
              name="color"
              placeholder="请选择"
              showText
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
              <Loader2 className="animate-spin" size={16} />
            ) : (
              <Save size={16} />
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
            <X size={16} />
            取消
          </Button>
        </div>
      </form>
    </Form>
  );
}

export { EditResourceLabel };
