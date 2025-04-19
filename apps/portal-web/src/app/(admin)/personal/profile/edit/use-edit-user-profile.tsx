"use client";

import { useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";

import type { MyInfo } from "@/features/auth";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { routes } from "@/lib/routes";

import { updateUserProfile } from "./action";

interface EditUserProfileProps {
  myInfo?: MyInfo;
}

const useHook = ({ myInfo }: EditUserProfileProps) => {
  const toaster = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const formSchema = z.object({
    avatar: z.string().min(1, "头像不能为空"),
    nickname: z.string().min(1, "昵称不能为空"),
  });

  type FormSchemaType = z.infer<typeof formSchema>;

  const { control, formState, handleSubmit, setError } =
    useForm<FormSchemaType>({
      resolver: zodResolver(formSchema),
      defaultValues: {
        nickname: myInfo?.nickname || "",
        avatar: myInfo?.avatar || "",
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
    const response = await updateUserProfile(data);
    if (response.success) {
      toaster.success("个人信息已更新");
      router.push(routes.apps.personal.profile.index.path);
    } else if (response.errors) {
      setErrors(response.errors);
    } else {
      toaster.error(response.message || "个人信息更新失败");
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
    myInfo,
    isLoading,
  };
};

const [useEditUserProfile, EditUserProfileProvider] =
  createHookedContext(useHook);
export { EditUserProfileProvider, useEditUserProfile };
