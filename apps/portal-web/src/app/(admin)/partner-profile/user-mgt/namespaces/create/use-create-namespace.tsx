"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { crerateNamespaceWithParent } from "@/app/(admin)/partner-profile/user-mgt/action";
import type { CreateNamespaceSchemaType } from "@/app/(admin)/partner-profile/user-mgt/schema";
import { createNamespaceSchema } from "@/app/(admin)/partner-profile/user-mgt/schema";
import { getRoleText } from "@/features/role";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { routes } from "@/lib/route";

interface HookProp {
  parent: string;
  roles: string[];
}

const useHook = ({ parent, roles }: HookProp) => {
  const toaster = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const roleOptions = useMemo(
    () =>
      roles.map((role) => ({
        label: getRoleText(role),
        value: role,
      })),
    [roles],
  );

  const { control, handleSubmit, setError, formState } =
    useForm<CreateNamespaceSchemaType>({
      resolver: zodResolver(createNamespaceSchema),
      defaultValues: {
        name: "",
        registerDefaultRoles: [],
        key: "",
      },
    });

  const setErrors = (errors: Record<string, string>) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里受到返回值的问题，只能是 any
    Object.entries(errors).forEach(([key, value]: any[]) => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument -- 这里受到返回值的问题，只能是 any
      setError(key, { message: value });
    });
  };

  const onSubmit = handleSubmit(async (data) => {
    setIsLoading(true);
    const response = await crerateNamespaceWithParent({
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

  return {
    control,
    onSubmit,
    handleCancel,
    isLoading,
    roleOptions,
    formState,
  };
};

const [useCreateNamespace, CreateNamespaceProvider] =
  createHookedContext(useHook);
export { CreateNamespaceProvider, useCreateNamespace };
