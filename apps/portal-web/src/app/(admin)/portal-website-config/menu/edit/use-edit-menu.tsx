"use client";

import { useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { upsertMenu } from "@/app/(admin)/portal-website-config/action";
import type { PortalMenuItem } from "@/features/portal-website-config";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { routes } from "@/lib/routes";

import type { MenuFormSchemaType } from "./schema";
import { menuformSchema } from "./schema";

interface HookProp {
  menuItems?: PortalMenuItem[];
}

const useHook = ({ menuItems }: HookProp) => {
  const toaster = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const formMethods = useForm<MenuFormSchemaType>({
    resolver: zodResolver(menuformSchema),
    defaultValues: {
      items: menuItems || [
        {
          title: "",
          url: "",
          children: [],
        },
      ],
    },
  });
  const { control, formState, handleSubmit, setError } = formMethods;
  const setErrors = (errors: Record<string, string>) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里受到返回值的问题，只能是 any
    Object.entries(errors).forEach(([key, value]: any[]) => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment -- 这里受到返回值的问题，只能是 any
      setError(key, { message: value });
    });
  };

  const onSubmit = handleSubmit(async (data) => {
    setIsLoading(true);
    const response = await upsertMenu(data.items);
    if (response.success) {
      toaster.success("portal 菜单已更新");
      router.push(routes.apps.portalWebsiteConfig.menu.index.path);
    } else if (response.errors) {
      setErrors(response.errors);
    } else {
      toaster.error(response.message || "portal 菜单更新失败");
    }
    setIsLoading(false);
  });

  const handleCancel = () => {
    router.back();
  };

  return {
    formState,
    control,
    onSubmit,
    handleCancel,
    isLoading,
    formMethods,
  };
};

const [useEditPortalMenu, EditPortalMenuoProvider] =
  createHookedContext(useHook);
export { EditPortalMenuoProvider, useEditPortalMenu };
