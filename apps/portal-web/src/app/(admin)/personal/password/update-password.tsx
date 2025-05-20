"use client";

import { Check, KeyRound, Loader2 } from "lucide-react";
import React from "react";

import { FormPasswordInput } from "@/components/forms/password-input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form } from "@/components/ui/form";

import { useUpdatePassword } from "./use-update-password";

export function UpdatePassword() {
  const { isLoading, control, onSubmit, form } = useUpdatePassword();

  return (
    <Card>
      <CardContent>
        <Form {...form}>
          <form onSubmit={onSubmit}>
            <FormPasswordInput
              label="旧密码"
              control={control}
              data-cy="old-password-input"
              id="oldPassword"
              name="oldPassword"
              placeholder="请输入旧密码"
              startIcon={
                <KeyRound className="text-base-content/80" size={18} />
              }
            />
            <FormPasswordInput
              label="新密码"
              control={control}
              data-cy="new-password-input"
              id="newPassword"
              name="newPassword"
              placeholder="请输入新密码"
              startIcon={
                <KeyRound className="text-base-content/80" size={18} />
              }
            />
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
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
