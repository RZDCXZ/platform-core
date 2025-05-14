"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { upsertBaseInfo } from "@/app/(admin)/portal-website-config/action";
import type { PortalBaseInfo } from "@/features/portal-website-config";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { routes } from "@/lib/route";

interface HookProp {
  baseInfo?: PortalBaseInfo | null;
}

const useHook = ({ baseInfo }: HookProp) => {
  const toaster = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const formSchema = z.object({
    logo: z.string(),
    contactNum: z.string().min(1, "联系电话不能为空"),
    welcomeMessage: z
      .string()
      .min(1, "欢迎语不能为空")
      .max(15, "请勿超过15字。"),
  });

  type FormSchemaType = z.infer<typeof formSchema>;

  const { control, formState, handleSubmit, setError } =
    useForm<FormSchemaType>({
      resolver: zodResolver(formSchema),
      defaultValues: {
        logo: baseInfo?.logo || "",
        contactNum: baseInfo?.contactNum || "",
        welcomeMessage: baseInfo?.welcomeMessage || "",
      },
    });

  const setErrors = (errors: Record<string, string>) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里受到返回值的问题，只能是 any
    Object.entries(errors).forEach(([key, value]: any[]) => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment -- 这里受到返回值的问题，只能是 any
      setError(key, { message: value });
    });
  };

  const onSubmit = handleSubmit(async (data) => {
    setIsLoading(true);
    const response = await upsertBaseInfo(data);
    if (response.success) {
      toaster.success("portal 基本信息已更新");
      router.push(routes.apps.portalWebsiteConfig.baseInfo.index.path);
    } else if (response.errors) {
      setErrors(response.errors);
    } else {
      toaster.error(response.message || "portal 基本信息更新失败");
    }
    setIsLoading(false);
  });

  const handleCancel = (): void => {
    router.back();
  };

  return {
    formState,
    control,
    onSubmit,
    handleCancel,
    baseInfo,
    isLoading,
  };
};

const [useEditPortalBaseInfo, EditPortalBaseInfoProvider] =
  createHookedContext(useHook);
export { EditPortalBaseInfoProvider, useEditPortalBaseInfo };
