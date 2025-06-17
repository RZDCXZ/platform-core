"use client";

import { XMarkIcon } from "@heroicons/react/20/solid";
import { EyeIcon, EyeSlashIcon } from "@heroicons/react/24/outline";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { emailLoginAction } from "src/app/[lang]/(palapp)/actions";
import { settings } from "src/config";

import type { SubmitHandler } from "react-hook-form";
import type { LoginData } from "src/app/[lang]/(palapp)/actions";

interface Inputs {
  login: string;
  password: string;
}

interface EmailLoginFormProps {
  dict: any;
  onLogin: (data: LoginData) => void;
}

export function EmailLoginForm({ dict, onLogin }: EmailLoginFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isValid, dirtyFields },
    watch,
    setError,
  } = useForm<Inputs>({
    mode: "onChange",
  });

  // show password
  const [showPassword, setShowPassword] = useState(false);
  const toggleShowPassword = () => {
    setShowPassword((oldValue) => !oldValue);
  };

  const onSubmit: SubmitHandler<Inputs> = async (data) => {
    const res = await emailLoginAction({
      body: {
        login: data.login,
        password: data.password,
        scope: settings.scope,
      },
    });

    if (res.error) {
      setError("password", {
        message: dict["wrong email or password"],
      });
    } else {
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- 历史遗留问题
      onLogin(res.data!);
    }
  };

  return (
    <form
      className="flex w-full flex-col items-center justify-center"
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className="w-full">
        <div className="flex h-[60px] w-full items-center justify-between rounded-[8px] border border-[#D4D4D4] px-3">
          <input
            className="outline-hidden focus:outline-hidden h-full w-3 grow border-0 pl-0 placeholder:text-[#D0D0D1] focus:ring-0"
            placeholder={dict["enter email"]}
            {...register("login", {
              required: { value: true, message: dict["enter email"] },
              pattern: {
                value: /^\S+@\S+\.\S+$/,
                message: dict["invalid email"],
              },
            })}
          />

          {watch("login") && (
            <XMarkIcon
              className="size-[24px] grow-0 rounded-full bg-[#D0D0D1] text-white"
              onClick={() => {
                setValue("login", "");
              }}
            />
          )}
        </div>
        {errors.login && dirtyFields.login ? (
          <div className="mt-2 text-start text-red-500">
            {errors.login.message}
          </div>
        ) : null}
      </div>
      <div className="w-full">
        <div className="mt-[8px] flex h-[60px] w-full items-center justify-between rounded-[8px] border border-[#D4D4D4] px-3">
          <input
            className="outline-hidden focus:outline-hidden h-full w-3 grow border-0 pl-0 placeholder:text-[#D0D0D1] focus:ring-0"
            placeholder={dict["enter password"]}
            type={showPassword ? "text" : "password"}
            {...register("password", {
              required: { value: true, message: dict["enter password"] },
            })}
          />
          {showPassword ? (
            <EyeIcon
              className="size-[24px] grow-0 rounded-full text-[#D0D0D1]"
              onClick={toggleShowPassword}
            />
          ) : null}
          {!showPassword && (
            <EyeSlashIcon
              className="size-[24px] grow-0 rounded-full text-[#D0D0D1]"
              onClick={toggleShowPassword}
            />
          )}
        </div>
        {errors.password && dirtyFields.password ? (
          <div className="mt-2 text-start text-red-500">
            {errors.password.message}
          </div>
        ) : null}
      </div>

      <input
        className="mt-[16px] h-[64px] w-full rounded-full bg-[#94CBFF] text-white disabled:bg-[#B8DCFF]"
        disabled={!isValid}
        type="submit"
        value={dict.login}
      />
    </form>
  );
}
