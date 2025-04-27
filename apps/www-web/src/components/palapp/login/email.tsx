"use client";

import React, { useState } from "react";

import { XMarkIcon } from "@heroicons/react/20/solid";
import { EyeIcon, EyeSlashIcon } from "@heroicons/react/24/outline";
import type { SubmitHandler } from "react-hook-form";
import { useForm } from "react-hook-form";

import type { LoginData } from "src/app/[lang]/(palapp)/actions";
import { emailLoginAction } from "src/app/[lang]/(palapp)/actions";
import { settings } from "src/config";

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
      onLogin(res.data!);
    }
  };

  return (
    <form
      className="w-full flex flex-col justify-center items-center"
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className="w-full">
        <div className="h-[60px] w-full flex justify-between items-center rounded-[8px] border-[#D4D4D4] border-[1px] px-3">
          <input
            className="h-full grow w-3 outline-none border-0 focus:outline-none focus:ring-0 pl-0 placeholder:text-[#D0D0D1]"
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
              className="grow-0 w-[24px] h-[24px] text-white bg-[#D0D0D1] rounded-full"
              onClick={() => {
                setValue("login", "");
              }}
            />
          )}
        </div>
        {errors.login && dirtyFields.login ? (
          <div className="text-start text-red-500 mt-2">
            {errors.login.message}
          </div>
        ) : null}
      </div>
      <div className="w-full">
        <div className="mt-[8px] h-[60px] w-full flex justify-between items-center rounded-[8px] border-[#D4D4D4] border-[1px] px-3">
          <input
            className="h-full grow w-3 outline-none border-0 focus:outline-none focus:ring-0 pl-0 placeholder:text-[#D0D0D1]"
            placeholder={dict["enter password"]}
            type={showPassword ? "text" : "password"}
            {...register("password", {
              required: { value: true, message: dict["enter password"] },
            })}
          />
          {showPassword ? (
            <EyeIcon
              className="grow-0 w-[24px] h-[24px] text-[#D0D0D1] rounded-full"
              onClick={toggleShowPassword}
            />
          ) : null}
          {!showPassword && (
            <EyeSlashIcon
              className="grow-0 w-[24px] h-[24px] text-[#D0D0D1] rounded-full"
              onClick={toggleShowPassword}
            />
          )}
        </div>
        {errors.password && dirtyFields.password ? (
          <div className="text-start text-red-500 mt-2">
            {errors.password.message}
          </div>
        ) : null}
      </div>

      <input
        className="w-full h-[64px] mt-[16px] bg-[#94CBFF] text-white rounded-full disabled:bg-[#B8DCFF]"
        disabled={!isValid}
        type="submit"
        value={dict.login}
      />
    </form>
  );
}
