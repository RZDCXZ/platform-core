"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { useAuthContext } from "@/contexts/auth";
import { useToast } from "@/hooks/use-toast";
import { routes } from "@/lib/route";

const useResetPassword = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const { resetPassword } = useAuthContext();
  const toaster = useToast();

  const formSchema = z
    .object({
      password: z.string(),
      confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: "Passwords don't match",
      path: ["confirmPassword"],
    });

  type FormSchemaType = z.infer<typeof formSchema>;

  const form = useForm<FormSchemaType>({
    resolver: zodResolver(formSchema),
  });

  const { control, handleSubmit, setError } = form;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 模板遗留问题，暂时忽略
  const setErrors = (errors: Record<string, any>) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 模板遗留问题，暂时忽略
    Object.entries(errors).forEach(([key, value]: any[]) => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument -- 模板遗留问题，暂时忽略
      setError(key, { message: value });
    });
  };

  const onSubmit = handleSubmit(async (data) => {
    setIsLoading(true);
    const response = await resetPassword(data);
    // eslint-disable-next-line eqeqeq -- 模板遗留问题，暂时忽略
    if (response.status == "success") {
      toaster.success(response.data);
      router.push(routes.pages.auth.login);
    } else {
      setErrors(response.errors);
    }
    setIsLoading(false);
  });

  return {
    isLoading,
    control,
    form,
    onSubmit,
  };
};

export { useResetPassword };
