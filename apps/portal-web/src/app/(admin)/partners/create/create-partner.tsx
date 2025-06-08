"use client";

import { Loader2, Save, X } from "lucide-react";
import { useRouter } from "next/navigation";

import { FormInput } from "@/components/forms/input";
import { FormSelect } from "@/components/forms/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form } from "@/components/ui/form";

import { useCreatePartner } from "./use-create-partner";

function CreatePartner() {
  const { form, onSubmit, isLoading, scopeOptions } = useCreatePartner();
  const router = useRouter();

  return (
    <Form {...form}>
      <form onSubmit={onSubmit}>
        <Card className="bg-card border-border w-[360px] rounded-lg border-[0.5px] py-5 shadow-[0px_1px_2px_-1px_rgba(0,0,0,0.1),0px_1px_3px_0px_rgba(0,0,0,0.1)]">
          <CardContent className="space-y-6 px-5">
            <FormInput
              label="名称"
              placeholder="请输入"
              name="name"
              control={form.control}
            />
            <FormSelect
              className="w-full border-0 text-base"
              control={form.control}
              data-cy="partner-login-ns-key"
              id="loginNsKey"
              instanceId="loginNsKey"
              name="loginNsKey"
              options={scopeOptions}
              placeholder="请选择"
              label="登录命名空间"
              classNames={{
                placeholder: () => "text-sm! text-foreground/40!",
                singleValue: () => "text-foreground! text-sm",
                input: () => "[&>input]:h-0!",
              }}
            />
            <FormInput
              label="登录邮箱域"
              placeholder="请输入"
              name="loginEmailDomain"
              control={form.control}
            />
          </CardContent>
        </Card>
        <div className="mt-6 flex items-center justify-start gap-3">
          <Button
            className="rounded-lg text-xs"
            data-cy="save-button"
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
            variant="outline"
            size="sm"
            type="button"
            className="rounded-lg text-xs"
            onClick={() => {
              form.reset();
              router.back();
            }}
          >
            <X size={16} />
            取消
          </Button>
        </div>
      </form>
    </Form>
  );
}

export { CreatePartner };
