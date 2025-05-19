"use client";

import { FormLabel } from "@repo/ui/form";
import { FormSelect } from "@repo/ui/forms";
import { Check, Loader2 } from "lucide-react";
import React from "react";

import { FormItem } from "@/components/edit-form";
import { FormInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Form } from "@/components/ui/form";

import { useEditUser } from "./use-edit-user";

export function EditUser() {
  const { form, onSubmit, isLoading, roleOptions } = useEditUser();

  return (
    <Card>
      <Form {...form}>
        <form onSubmit={onSubmit}>
          <CardContent>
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
            <FormItem>
              <FormLabel htmlFor="roles" title="角色" />
              <FormSelect
                className="w-full border-0 text-base"
                control={form.control}
                id="roles"
                instanceId="roles"
                isMulti
                name="roles"
                options={roleOptions}
                placeholder="角色"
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
