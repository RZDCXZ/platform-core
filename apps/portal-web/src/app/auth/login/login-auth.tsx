"use client";

import { lodash } from "@repo/ts-utils/lodash";
import { KeyRound, Loader2, LogIn, Mail, XCircle } from "lucide-react";
import React, { useEffect, useState, useCallback } from "react";
import { useWatch } from "react-hook-form";

import { FormInput } from "@/components/forms/input";
import { FormPasswordInput } from "@/components/forms/password-input";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";

import { useLogin } from "./use-login";

function LoginAuth() {
  const {
    isLoading,
    form,
    onSubmit,
    setValue,
    loginFailed,
    partnerNotFound,
    getLoginNsKeyByEmailDomain,
  } = useLogin();
  const [showScopeInput, setShowScopeInput] = useState(false);
  const [scope, setScope] = useState("");

  const emailField = useWatch({
    control: form.control,
    name: "email",
  });

  const scopeField = useWatch({
    control: form.control,
    name: "scope",
  });

  // 创建防抖的域名查询函数
  // eslint-disable-next-line react-hooks/exhaustive-deps -- lodash.debounce
  const debouncedGetScope = useCallback(
    lodash.debounce((email: string) => {
      getLoginNsKeyByEmailDomain(email)
        .then((newScope) => {
          setValue("scope", newScope || email.split("@")[1]);
        })
        .catch(() => {
          // ignore
        });
    }, 200),
    [getLoginNsKeyByEmailDomain, setValue],
  );

  useEffect(() => {
    const trimmedEmail = (emailField || "").trim();
    if (trimmedEmail !== emailField) {
      setValue("email", trimmedEmail);
    }
    if (trimmedEmail && !showScopeInput) {
      debouncedGetScope(trimmedEmail);
    }

    // 清理函数取消待处理的防抖调用
    return () => {
      debouncedGetScope.cancel();
    };
  }, [emailField, setValue, debouncedGetScope, showScopeInput]);

  useEffect(() => {
    setScope(scopeField);
  }, [scopeField]);

  return (
    <Form {...form}>
      <form onSubmit={onSubmit}>
        <div className="space-y-3">
          {loginFailed && !partnerNotFound ? (
            <Alert variant="destructive">
              <XCircle className="size-4" />
              <span>邮箱或密码错误，请重新输入后重试</span>
            </Alert>
          ) : null}
          {partnerNotFound ? (
            <Alert variant="destructive">
              <XCircle className="size-4" />
              <span>
                您所属的企业还不是该portal系统的合作伙伴，请联系管理员
              </span>
            </Alert>
          ) : null}
          <FormInput
            label="邮箱地址"
            control={form.control}
            name="email"
            placeholder="请输入邮箱地址"
            prefix={<Mail className="text-base-content/80" size={14} />}
          />
          <FormPasswordInput
            label="密码"
            control={form.control}
            id="password"
            name="password"
            placeholder="请输入密码"
            size={16}
            startIcon={<KeyRound className="text-base-content/80" size={14} />}
          />
          <div
            className={`text-foreground/60 flex items-center justify-between text-sm ${showScopeInput || !scope ? "hidden" : ""}`}
          >
            <div>企业：{scope}</div>
            <Button
              variant="link"
              className="text-primary cursor-pointer hover:underline"
              onClick={() => {
                setShowScopeInput(true);
                void form.trigger("scope");
              }}
              type="button"
            >
              不是该企业
            </Button>
          </div>
          {showScopeInput ? (
            <FormInput
              label="企业"
              control={form.control}
              name="scope"
              placeholder="请输入 scope"
            />
          ) : null}
        </div>
        <div className="mt-4 md:mt-6">
          <Button
            className="w-full gap-3 rounded-lg text-sm"
            color="primary"
            type="submit"
          >
            {isLoading ? (
              <Loader2 className="animate-spin" size={12} />
            ) : (
              <LogIn size={12} />
            )}
            登录
          </Button>
        </div>
      </form>
    </Form>
  );
}

export { LoginAuth };
