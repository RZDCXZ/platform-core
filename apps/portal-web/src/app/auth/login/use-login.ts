"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { getPartnerByScope } from "@/app/action";
import { useAuthContext } from "@/contexts/auth";
import { useToast } from "@/hooks/use-toast";
import { routes } from "@/lib/route";

const useLogin = () => {
  const { login, logout, getLoginNsKeyByEmailDomain } = useAuthContext();
  const toaster = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [loginFailed, setLoginFailed] = useState(false);
  const [partnerNotFound, setPartnerNotFound] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  const loginSchema = z.object({
    email: z.string().min(1, "请输入邮箱地址").email("邮箱地址格式不正确"),
    password: z.string().min(1, "请输入密码"),
    scope: z.string().min(1, "请输入正确的企业组织 ID"),
  });

  type LoginSchemaType = z.infer<typeof loginSchema>;

  const form = useForm<LoginSchemaType>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      scope: "",
    },
  });

  const { handleSubmit, setError, setValue } = form;

  const setErrors = (errors: Record<string, string>) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里受到返回值的问题，只能是 any
    Object.entries(errors).forEach(([key, value]: any[]) => {
      setError(key, { message: value });
    });
  };

  const onSubmit = handleSubmit(async (data) => {
    setIsLoading(true);
    setLoginFailed(false);
    setPartnerNotFound(false);
    try {
      // 先验证用户账号密码
      const loginResponse = await login(data);

      if (!loginResponse.success) {
        if (loginResponse.errors) {
          setErrors(loginResponse.errors);
        } else {
          toaster.error(loginResponse.message || "登录失败");
          setLoginFailed(true);
        }
        return;
      }

      // 验证成功后，检查 partner 是否存在
      const partnerResponse = await getPartnerByScope(data.scope);
      if (!partnerResponse.data) {
        // 如果 partner 不存在，需要清除登录状态
        await logout(); // 登出以清除登录状态
        setLoginFailed(true);
        setPartnerNotFound(true);
        return;
      }

      // 所有验证都通过
      toaster.success("登录成功，正在跳转页面");
      // Handle redirection in redirect-if-authed wrapper
      router.replace(searchParams?.get("redirectTo") ?? routes.home.index.path);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- The error type from the catch block is unknown, so we use 'any' to handle it.
    } catch (e: any) {
      // toaster.error("服务器错误，请联系管理员");
      setLoginFailed(true);

      console.error(e);
    } finally {
      setIsLoading(false);
    }
  });

  return {
    isLoading,
    loginFailed,
    partnerNotFound,
    form,
    onSubmit,
    setValue,
    getLoginNsKeyByEmailDomain,
  };
};

export { useLogin };
