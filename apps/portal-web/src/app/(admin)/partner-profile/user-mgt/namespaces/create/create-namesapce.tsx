"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { createNamespaceWithParent } from "@/app/(admin)/partner-profile/user-mgt/action";
import {
  createNamespaceSchema,
  CreateNamespaceSchemaType,
} from "@/app/(admin)/partner-profile/user-mgt/schema";
import { FormInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { makeErrorSequence } from "@/lib/error";
import { routes } from "@/lib/route";

export function CreateNamespace({ parent }: { parent: string }) {
  const toaster = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const form = useForm<CreateNamespaceSchemaType>({
    resolver: zodResolver(createNamespaceSchema),
    defaultValues: {
      name: "",
      key: "",
    },
  });

  const { handleSubmit, setError } = form;

  const setErrors = makeErrorSequence(setError);

  const onSubmit = handleSubmit(async (data) => {
    setIsLoading(true);
    const response = await createNamespaceWithParent({
      ...data,
      parent,
    });
    if (response.success) {
      toaster.success("部门创建成功");
      router.push(routes.apps.partnerProfile.user.view.path);
    } else if (response.errors) {
      setErrors(response.errors);
    } else {
      toaster.error(response.message || "部门创建失败");
    }
    setIsLoading(false);
  });

  const handleCancel = () => {
    router.back();
  };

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
                label="简称"
                name="key"
                placeholder="请输入部门简称，支持英文和数字"
                labelTooltip="1至30位, 必须以英文字母开头，可以包含数字和以下符号(.-_)"
                control={form.control}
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
