"use client";

import { Loader2, Save, X } from "lucide-react";
import React from "react";

import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { getRoleText } from "@/features/role";

import { useEditUser } from "./use-edit-user";

export function EditUser() {
  const { form, onSubmit, isLoading, roleOptions, handleCancel } =
    useEditUser();

  return (
    <div>
      <Form {...form}>
        <form onSubmit={onSubmit}>
          <Card className="w-[360px] rounded-lg py-5">
            <CardContent className="flex h-full flex-col justify-between space-y-6">
              <FormInput
                label="昵称"
                control={form.control}
                placeholder="请输入昵称"
                name="nickname"
              />
              <FormInput
                label="邮箱"
                control={form.control}
                placeholder="请输入邮箱"
                name="email"
              />
              <FormCombobox
                control={form.control}
                multiple
                maxTagCount={1}
                name="roles"
                options={roleOptions}
                placeholder="角色"
                label="角色"
                searchAble
                allowClear
                placeholderClassName="text-sm"
                getLabelByValue={(value) => getRoleText(String(value))}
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
