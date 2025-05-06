"use client";

import React, { useEffect, useState, useCallback } from "react";

import { lodash } from "@repo/ts-utils/lodash";
import { Alert } from "@repo/ui/alert";
import { Button } from "@repo/ui/button";
import { FormLabel } from "@repo/ui/form";
import { FormInput, FormInputPassword } from "@repo/ui/forms";
import { KeyRound, LogIn, Mail, XCircle } from "@repo/ui/icons";
import { useWatch } from "react-hook-form";

import { useLogin } from "./use-login";

function LoginAuth() {
  const {
    isLoading,
    control,
    onSubmit,
    setValue,
    loginFailed,
    partnerNotFound,
    getLoginNsKeyByEmailDomain,
  } = useLogin();
  const [showScopeInput, setShowScopeInput] = useState(false);
  const [scope, setScope] = useState("");

  const emailField = useWatch({
    control,
    name: "email",
  });

  const scopeField = useWatch({
    control,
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
    if (trimmedEmail) {
      debouncedGetScope(trimmedEmail);
    }

    // 清理函数取消待处理的防抖调用
    return () => {
      debouncedGetScope.cancel();
    };
  }, [emailField, setValue, debouncedGetScope]);

  useEffect(() => {
    setScope(scopeField);
  }, [scopeField]);

  return (
    <>
      <form onSubmit={onSubmit}>
        <div>
          {loginFailed && !partnerNotFound ? (
            <Alert icon={<XCircle />} status="error">
              <span>邮箱或密码错误，请重新输入后重试</span>
            </Alert>
          ) : null}
          {partnerNotFound ? (
            <Alert icon={<XCircle />} status="error">
              <span>
                您所属的企业还不是该portal系统的合作伙伴，请联系管理员
              </span>
            </Alert>
          ) : null}
          <div className="form-control">
            <FormLabel htmlFor="email" title="邮箱地址" />
            <FormInput
              borderOffset={false}
              bordered={false}
              className="w-full focus:!border-transparent focus:!outline-0"
              control={control}
              id="email"
              name="email"
              placeholder="请输入邮箱地址"
              size="sm"
              startIcon={<Mail className="text-base-content/80" size={18} />}
            />
          </div>
          <div className="form-control mt-3">
            <FormLabel htmlFor="password" title="密码" />
            <FormInputPassword
              borderOffset={false}
              bordered={false}
              className="w-full focus:!border-transparent focus:!outline-0"
              control={control}
              id="password"
              name="password"
              placeholder="请输入密码"
              showClear={false}
              size="sm"
              startIcon={
                <KeyRound className="text-base-content/80" size={18} />
              }
            />
          </div>
          <div
            className={`mt-3 flex items-center justify-between text-sm ${showScopeInput || !scope ? "hidden" : ""}`}
          >
            <div>企业：{scope}</div>
            <button
              className="text-primary hover:underline"
              onClick={() => {
                setShowScopeInput(true);
              }}
              type="button"
            >
              不是该企业
            </button>
          </div>
          <div
            className={`form-control mt-3 ${!showScopeInput ? "hidden" : ""}`}
          >
            <FormLabel htmlFor="scope" title="企业" />
            <FormInput
              borderOffset={false}
              bordered={false}
              className="w-full focus:!border-transparent focus:!outline-0"
              control={control}
              id="scope"
              name="scope"
              placeholder="请输入scope"
              size="sm"
            />
          </div>
        </div>
        <div className="mt-4 md:mt-6">
          <Button
            className="gap-3 text-base"
            color="primary"
            fullWidth
            loading={isLoading}
            startIcon={<LogIn size={16} />}
            type="submit"
          >
            登录
          </Button>
        </div>
      </form>
    </>
  );
}

export { LoginAuth };
