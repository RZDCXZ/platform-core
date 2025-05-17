"use client";

import { FormLabel } from "@repo/ui/form";
import { FormInput, FormInputPassword, FormSelect } from "@repo/ui/forms";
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

import { useCreateUser } from "./use-create-user";

export function CreateUser() {
  const { control, onSubmit, isLoading, roleOptions } = useCreateUser();

  return (
    <Card>
      <CardContent>
        <form onSubmit={onSubmit}>
          <FormLayout className="lg:grid-cols-4">
            <FormContainer className="gap-8">
              <FormItem>
                <FormLabel htmlFor="nickname" title="昵称" />
                <FormInput
                  borderOffset={false}
                  bordered={false}
                  className="w-full focus:!border-transparent focus:!outline-0"
                  control={control}
                  id="nickname"
                  name="nickname"
                  placeholder="请输入昵称"
                  size="sm"
                />
              </FormItem>
              <FormItem>
                <FormLabel htmlFor="password" title="密码" />
                <FormInputPassword
                  borderOffset={false}
                  bordered={false}
                  className="w-full focus:!border-transparent focus:!outline-0"
                  control={control}
                  id="password"
                  name="password"
                  placeholder="请输入密码"
                  size="sm"
                />
              </FormItem>
              <FormItem>
                <FormLabel htmlFor="email" title="邮箱" />
                <FormInput
                  borderOffset={false}
                  bordered={false}
                  className="w-full focus:!border-transparent focus:!outline-0"
                  control={control}
                  id="email"
                  name="email"
                  placeholder="请输入邮箱"
                  size="sm"
                />
              </FormItem>
              <FormItem>
                <FormLabel htmlFor="roles" title="角色" />
                <FormSelect
                  className="w-full border-0 text-base"
                  control={control}
                  id="roles"
                  instanceId="roles"
                  isMulti
                  name="roles"
                  options={roleOptions}
                  placeholder="角色"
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
