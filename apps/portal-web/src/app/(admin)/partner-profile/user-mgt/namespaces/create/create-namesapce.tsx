"use client";

import { Loader2, Save, X } from "lucide-react";
import React from "react";

import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form } from "@/components/ui/form";

import { useCreateNamespace } from "./use-create-namespace";

export function CreateNamespace() {
  const { form, onSubmit, isLoading, roleOptions, handleCancel } =
    useCreateNamespace();

  return (
    <div>
      <Form {...form}>
        <form onSubmit={onSubmit}>
          <Card className="w-[360px] rounded-lg py-5">
            <CardContent className="flex h-full flex-col justify-between space-y-6">
              <FormInput
                label="部门名称"
                name="name"
                placeholder="请输入部门名称"
                control={form.control}
              />
              <FormInput
                label="ID"
                name="key"
                placeholder="请输入部门 ID"
                control={form.control}
              />
              <FormCombobox
                control={form.control}
                multiple
                maxTagCount={1}
                name="registerDefaultRoles"
                options={roleOptions}
                placeholder="默认角色"
                label="默认角色"
                allowClear
                searchAble
                placeholderClassName="text-sm"
              />
            </CardContent>
          </Card>
          <div className="mt-6 space-x-3">
            <Button
              color="primary"
              className="rounded-lg"
              disabled={isLoading}
              size="sm"
              type="submit"
            >
              {isLoading ? (
                <Loader2 className="animate-spin" size={16} />
              ) : (
                <Save size={18} />
              )}
              保存
            </Button>
            <Button
              color="primary"
              className="rounded-lg"
              disabled={isLoading}
              size="sm"
              type="button"
              variant="outline"
              onClick={handleCancel}
            >
              <X size={18} />
              取消
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
