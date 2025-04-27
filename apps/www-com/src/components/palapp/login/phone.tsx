"use client";

import React from "react";

import { XMarkIcon } from "@heroicons/react/20/solid";
import type { SubmitHandler } from "react-hook-form";
import { useForm } from "react-hook-form";

import type { LoginData } from "src/app/[lang]/(palapp)/actions";
import {
  createCaptchaAction,
  phoneLoginAction,
} from "src/app/[lang]/(palapp)/actions";
import { AreaCodeSelect } from "src/components/palapp/area-code-select";
import { settings } from "src/config";
import { CaptchaPurpose } from "src/features/auth";
import type { Region } from "src/features/auth";
import { useCaptcha } from "src/hooks/use-captcha";

interface Inputs {
  dialingPrefix: string;
  phone: string;
  code: string;
}

interface PhoneLoginFormProps {
  dict: any;
  regions: Region[];
  onLogin: (data: LoginData) => void;
}

export function PhoneLoginForm({
  dict,
  regions,
  onLogin,
}: PhoneLoginFormProps) {
  const { captchaTimer, startTimer } = useCaptcha();
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isValid, dirtyFields },
    watch,
    trigger,
    setError,
  } = useForm<Inputs>({
    mode: "onChange",
  });

  const onSubmit: SubmitHandler<Inputs> = async (data) => {
    const res = await phoneLoginAction({
      body: {
        phone: data.phone,
        code: data.code,
        scope: settings.scope,
        dialingPrefix: data.dialingPrefix,
      },
    });

    if (res.error) {
      setError("code", {
        message: dict["wrong captcha"],
      });
    } else {
      onLogin(res.data!);
    }
  };

  const createCaptcha = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    try {
      const res = await trigger("phone");
      if (res) {
        await createCaptchaAction({
          body: {
            phone: watch("phone"),
            purpose: CaptchaPurpose.LOGIN,
            scope: settings.scope,
            dialingPrefix: watch("dialingPrefix"),
          },
        });
        startTimer();
      }
    } catch (error) {
      // console.error("Error creating captcha:", error);
    }
  };

  return (
    <form
      className="w-full flex flex-col justify-center items-center"
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className="w-full">
        <div className="w-full h-[60px] flex items-center rounded-[8px] border-[1px] border-[#D4D4D4] px-3">
          <AreaCodeSelect
            className="outline-none focus:outline-none focus:ring-0 grow-0"
            dict={dict}
            onChange={(code) => {
              if (code) {
                setValue("dialingPrefix", code);
              }
            }}
            optionClassName="fixed left-[24px]"
            regions={regions}
          />

          <div className="grow-0 h-full border-[1px] border-r-0 border-[#D4D4D4]" />
          <div className="grow flex justify-between items-center">
            <input
              className="grow w-3 border-0 outline-none focus:outline-none focus:ring-0 placeholder:text-[#D0D0D1]"
              placeholder={dict["enter phone"]}
              {...register("phone", {
                required: { value: true, message: dict["enter phone"] },
                pattern: { value: /^[0-9]+$/i, message: dict["invalid phone"] },
              })}
            />

            {watch("phone") && (
              <XMarkIcon
                className="grow-0 w-[24px] h-[24px] text-white bg-[#D0D0D1] rounded-full"
                onClick={() => {
                  setValue("phone", "");
                }}
              />
            )}
          </div>
        </div>
        {errors.phone && dirtyFields.phone ? (
          <div className="text-start text-red-500 mt-2">
            {errors.phone.message}
          </div>
        ) : null}
      </div>
      <div className="w-full">
        <div className="mt-[8px] h-[60px] w-full flex justify-between items-center rounded-[8px] border-[#D4D4D4] border-[1px] px-3">
          <input
            className="h-full grow w-3 outline-none border-0 focus:outline-none focus:ring-0 pl-0 placeholder:text-[#D0D0D1]"
            placeholder={dict["enter captcha"]}
            {...register("code", {
              required: { value: true, message: dict["enter captcha"] },
            })}
          />
          <button
            className="text-[#94CBFF] grow-0 w-[160px] text-end text-nowrap disabled:text-[#B8DCFF]"
            disabled={captchaTimer > 0 || !watch("phone")}
            onClick={createCaptcha}
          >
            {captchaTimer > 0
              ? captchaTimer + dict["retry in"]
              : dict["send captcha"]}
          </button>
        </div>
        {errors.code && dirtyFields.code ? (
          <div className="text-start text-red-500 mt-2">
            {errors.code.message}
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
