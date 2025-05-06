"use client";

import React from "react";

import { Button } from "@repo/ui/button";
import { Card, CardBody } from "@repo/ui/cards";
import { FormLabel } from "@repo/ui/form";
import { FormInput, FormInputPassword, FormSelect } from "@repo/ui/forms";
import { Check } from "@repo/ui/icons";

import {
  FormContainer,
  FormLayout,
  FormItem,
  FormAction,
} from "@/components/edit-form";

import { useCreateUser } from "./use-create-user";

export function CreateUser() {
  const { control, onSubmit, isLoading, roleOptions } = useCreateUser();

  return (
    <Card>
      <CardBody>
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
                loading={isLoading}
                size="sm"
                startIcon={<Check size={18} />}
                type="submit"
              >
                保存
              </Button>
            </FormAction>
          </FormLayout>
        </form>
      </CardBody>
    </Card>
  );
}
