"use client";

import { Loader2, Save, X } from "lucide-react";
import { useRouter } from "next/navigation";

import { FormPasswordInput } from "@/components/forms/password-input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form } from "@/components/ui/form";

import { useUpdatePassword } from "./use-update-password";

export function UpdatePassword() {
  const { isLoading, control, onSubmit, form } = useUpdatePassword();
  const router = useRouter();

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="bg-background flex flex-col gap-6">
        <Card className="w-[360px] rounded-lg border-[0.5px] p-5 shadow-[0px_1px_2px_-1px_rgba(0,0,0,0.1),0px_1px_3px_0px_rgba(0,0,0,0.1)]">
          <CardContent className="p-0! flex flex-col gap-6">
            <FormPasswordInput
              label="旧密码"
              control={control}
              data-cy="old-password-input"
              id="oldPassword"
              name="oldPassword"
              placeholder="请输入"
            />
            <FormPasswordInput
              label="新密码"
              control={control}
              data-cy="new-password-input"
              id="newPassword"
              name="newPassword"
              placeholder="请输入"
            />
          </CardContent>
        </Card>
        <div className="flex gap-3">
          <Button
            className="h-8 w-[70px] gap-2 rounded-lg text-[12px] leading-[18px]"
            color="primary"
            data-cy="submit-button"
            disabled={isLoading}
            type="submit"
          >
            {isLoading ? (
              <Loader2 className="animate-spin" size={12} />
            ) : (
              <Save size={12} />
            )}
            保存
          </Button>
          <Button
            className="h-8 w-[70px] gap-2 rounded-lg border-[0.5px] bg-transparent text-[12px] leading-[18px]"
            variant="outline"
            onClick={() => {
              router.back();
            }}
            type="button"
          >
            <X size={12} />
            取消
          </Button>
        </div>
      </form>
    </Form>
  );
}
