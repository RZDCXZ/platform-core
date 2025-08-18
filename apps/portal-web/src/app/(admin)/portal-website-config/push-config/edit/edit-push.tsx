"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { upsertPushConfig } from "@/app/(admin)/portal-website-config/action";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { FormPushProjectSelect } from "@/features/push/project/react";
import { useToast } from "@/hooks/use-toast";
import { routes } from "@/lib/route";

import {
  portalPushConfigFormSchema,
  PortalPushConfigFormSchemaType,
} from "./schema";

interface EditPortalPushConfigProps {
  projectId?: string;
}

export function EditPortalPushConfig({ projectId }: EditPortalPushConfigProps) {
  const toaster = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<PortalPushConfigFormSchemaType>({
    resolver: zodResolver(portalPushConfigFormSchema),
    defaultValues: {
      projectId: projectId || "",
    },
  });
  const { handleSubmit, setError, control } = form;

  const setErrors = (errors: Record<string, string>) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里受到返回值的问题，只能是 any
    Object.entries(errors).forEach(([key, value]: any[]) => {
      setError(key, { message: value });
    });
  };

  const onSubmit = handleSubmit(async (data) => {
    setIsLoading(true);
    try {
      const response = await upsertPushConfig(data.projectId);
      if (response.success) {
        toaster.success("portal 消息所属项目已更新");
        router.push(routes.apps.portalWebsiteConfig.push.index.path);
      } else if (response.errors) {
        setErrors(response.errors);
      } else {
        toaster.error(response.message || "portal 消息所属项目更新失败");
      }
    } finally {
      setIsLoading(false);
    }
  });

  const handleCancel = () => {
    router.back();
  };

  return (
    <Form {...form}>
      <form onSubmit={onSubmit}>
        <Card className="w-[360px] rounded border-[0.5px] p-5">
          <CardContent className="flex flex-col gap-6 p-0">
            <FormPushProjectSelect
              label="消息所属项目"
              control={control}
              name="projectId"
              placeholder="请选择"
              allowClear
              query={{ withDeleted: false, status: ["ENABLED"] }}
            />
          </CardContent>
        </Card>
        <div className="mt-6 flex justify-start gap-3">
          <Button
            className="h-[32px] w-[70px] rounded text-xs"
            color="primary"
            data-cy="submit-button"
            disabled={isLoading}
            size="sm"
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
            className="h-[32px] w-[70px] rounded text-xs"
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCancel}
          >
            <X size={12} />
            取消
          </Button>
        </div>
      </form>
    </Form>
  );
}
