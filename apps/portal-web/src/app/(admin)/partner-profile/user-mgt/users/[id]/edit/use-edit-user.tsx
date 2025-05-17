"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { updqateUserById } from "@/app/(admin)/partner-profile/user-mgt/action";
import type { UpdateUserSchemaType } from "@/app/(admin)/partner-profile/user-mgt/schema";
import { updateUserSchema } from "@/app/(admin)/partner-profile/user-mgt/schema";
import { getRoleText } from "@/features/role";
import type { User } from "@/features/user";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { routes } from "@/lib/route";

interface HookProp {
  user: User;
  roles: string[];
}

const useHook = ({ user, roles }: HookProp) => {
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
    useForm<UpdateUserSchemaType>({
      resolver: zodResolver(updateUserSchema),
      defaultValues: {
        nickname: user.nickname || "",
        roles: user.roles || [],
        email: user.email || "",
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
    const response = await updqateUserById(user.id, data);
    if (response.success) {
      toaster.success("用户已更新");
      router.push(routes.apps.partnerProfile.user.show.path(user.id));
    } else if (response.errors) {
      setErrors(response.errors);
    } else {
      toaster.error(response.message || "用户更新失败");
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

const [useEditUser, EditUserProvider] = createHookedContext(useHook);
export { EditUserProvider, useEditUser };
