"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { useAuthContext } from "@/contexts/auth";
import { useToast } from "@/hooks/use-toast";
import { routes } from "@/lib/route";

const useRegister = () => {
  const router = useRouter();
  const { register } = useAuthContext();

  const [isLoading, setIsLoading] = useState(false);
  const toaster = useToast();

  const registerSchema = z.object({
    firstName: z.string(),
    lastName: z.string(),
    username: z.string(),
    email: z.string().email(),
    password: z.string(),
  });

  type RegisterSchemaType = z.infer<typeof registerSchema>;

  const form = useForm<RegisterSchemaType>({
    resolver: zodResolver(registerSchema),
  });

  const { handleSubmit, setError } = form;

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

    const response = await register(data);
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
    form,
    onSubmit,
  };
};

export { useRegister };
