"use client";

import { FormLabel } from "@repo/ui/form";
import { FormInputPassword } from "@repo/ui/forms";
import { Check, KeyRound, Loader2 } from "@repo/ui/icons";
import React from "react";

import {
  FormContainer,
  FormLayout,
  FormItem,
  FormAction,
} from "@/components/edit-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

import { useUpdatePassword } from "./use-update-password";

export function UpdatePassword() {
  const { isLoading, control, onSubmit } = useUpdatePassword();

  return (
    <Card>
      <CardContent>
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
