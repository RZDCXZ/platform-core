"use client";

import React from "react";

import { Button } from "@repo/ui/button";
import { Card, CardBody } from "@repo/ui/cards";
import { FormLabel } from "@repo/ui/form";
import { FormInputPassword } from "@repo/ui/forms";
import { Check, KeyRound } from "@repo/ui/icons";

import {
  FormContainer,
  FormLayout,
  FormItem,
  FormAction,
} from "@/components/edit-form";

import { useUpdatePassword } from "./use-update-password";

export function UpdatePassword() {
  const { isLoading, control, onSubmit } = useUpdatePassword();

  return (
    <Card>
      <CardBody>
        <form onSubmit={onSubmit}>
          <FormLayout className="lg:grid-cols-4">
            <FormContainer className="gap-8">
              <FormItem>
                <FormLabel htmlFor="oldPassword" title="旧密码:" />
                <FormInputPassword
                  borderOffset={false}
                  bordered={false}
                  className="w-full focus:!border-transparent focus:!outline-0"
                  control={control}
                  data-cy="old-password-input"
                  id="oldPassword"
                  name="oldPassword"
                  placeholder="请输入旧密码"
                  showClear={false}
                  size="sm"
                  startIcon={
                    <KeyRound className="text-base-content/80" size={18} />
                  }
                />
              </FormItem>
              <FormItem>
                <FormLabel htmlFor="newPassword" title="新密码:" />
                <FormInputPassword
                  borderOffset={false}
                  bordered={false}
                  className="w-full focus:!border-transparent focus:!outline-0"
                  control={control}
                  data-cy="new-password-input"
                  id="newPassword"
                  name="newPassword"
                  placeholder="请输入新密码"
                  showClear={false}
                  size="sm"
                  startIcon={
                    <KeyRound className="text-base-content/80" size={18} />
                  }
                />
              </FormItem>
            </FormContainer>
            <FormAction className="justify-start">
              <Button
                className="w-full lg:w-[calc(25%-44px)]"
                color="primary"
                data-cy="submit-button"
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
