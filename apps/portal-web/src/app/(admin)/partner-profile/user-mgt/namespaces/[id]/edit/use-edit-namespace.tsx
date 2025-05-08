"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { updqateNamespaceById } from "@/app/(admin)/partner-profile/user-mgt/action";
import type { UpdateNamespaceSchemaType } from "@/app/(admin)/partner-profile/user-mgt/schema";
import { updateNamespaceSchema } from "@/app/(admin)/partner-profile/user-mgt/schema";
import type { Namespace } from "@/features/namespace";
import { getRoleText } from "@/features/role";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { routes } from "@/lib/route";

interface HookProp {
  namespace: Namespace;
  roles: string[];
}

const useHook = ({ namespace, roles }: HookProp) => {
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
    useForm<UpdateNamespaceSchemaType>({
      resolver: zodResolver(updateNamespaceSchema),
      defaultValues: {
        name: namespace.name || "",
        registerDefaultRoles: namespace.registerDefaultRoles || [],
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
    const response = await updqateNamespaceById(namespace.id, data);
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

  return {
    control,
    onSubmit,
    handleCancel,
    isLoading,
    roleOptions,
    formState,
  };
};

const [useEditNamespace, EditNamespaceProvider] = createHookedContext(useHook);
export { EditNamespaceProvider, useEditNamespace };
