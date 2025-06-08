"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { useAuthContext } from "@/contexts/auth";
import { useToast } from "@/hooks/use-toast";
import { routes } from "@/lib/route";

const useUpdatePassword = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const { updatePassword, logout } = useAuthContext();
  const toaster = useToast();

  const formSchema = z.object({
    oldPassword: z.string().min(1, "旧密码不能为空"),
    newPassword: z.string().min(1, "新密码不能为空"),
  });

  type FormSchemaType = z.infer<typeof formSchema>;

  const form = useForm<FormSchemaType>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      oldPassword: "",
      newPassword: "",
    },
  });

  const { handleSubmit, setError, control } = form;

  const setErrors = (errors: Record<string, string>) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里受到返回值的问题，只能是 any
    Object.entries(errors).forEach(([key, value]: any[]) => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment -- 这里受到返回值的问题，只能是 any
      setError(key, { message: value });
    });
  };

  const onSubmit = handleSubmit(async (data) => {
    setIsLoading(true);
    const response = await updatePassword(data);
    if (response.success) {
      toaster.success("密码修改成功，请重新登录");
      await logout();
      router.push(routes.pages.auth.login);
    } else if (response.errors) {
      setErrors(response.errors);
    } else {
      toaster.error("密码修改失败，请稍后重试");
    }
    setIsLoading(false);
  });

  return {
    isLoading,
    control,
    onSubmit,
    form,
  };
};

export { useUpdatePassword };
