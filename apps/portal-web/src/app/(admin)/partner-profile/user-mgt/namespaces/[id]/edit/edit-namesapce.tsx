"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { updateNamespaceById } from "@/app/(admin)/partner-profile/user-mgt/action";
import {
  updateNamespaceSchema,
  UpdateNamespaceSchemaType,
} from "@/app/(admin)/partner-profile/user-mgt/schema";
import { FormInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { Namespace } from "@/features/namespace";
import { useToast } from "@/hooks/use-toast";
import { makeErrorSequence } from "@/lib/error";
import { routes } from "@/lib/route";

export function EditNamespace({ namespace }: { namespace: Namespace }) {
  const toaster = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const form = useForm<UpdateNamespaceSchemaType>({
    resolver: zodResolver(updateNamespaceSchema),
    defaultValues: {
      name: namespace.name || "",
    },
  });

  const { handleSubmit, setError } = form;

  const setErrors = makeErrorSequence(setError);

  const onSubmit = handleSubmit(async (data) => {
    setIsLoading(true);
    const response = await updateNamespaceById(namespace.id, data);
    if (response.success) {
      toaster.success("部门已更新");
      router.push(routes.apps.partnerProfile.namespace.show.path(namespace.id));
    } else if (response.errors) {
      setErrors(response.errors);
    } else {
      toaster.error(response.message || "部门更新失败");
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
