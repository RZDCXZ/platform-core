"use client";

import { XMarkIcon } from "@heroicons/react/20/solid";
import { t } from "@lingui/core/macro";
import React from "react";
import { useForm } from "react-hook-form";
import {
  createCaptchaAction,
  phoneLoginAction,
} from "src/app/[lang]/(palapp)/actions";
import { AreaCodeSelect } from "src/components/palapp/area-code-select";
import { settings } from "src/config";
import { CaptchaPurpose } from "src/features/auth";
import { useCaptcha } from "src/hooks/use-captcha";

import type { SubmitHandler } from "react-hook-form";
import type { LoginData } from "src/app/[lang]/(palapp)/actions";
import type { Region } from "src/features/auth";

interface Inputs {
  dialingPrefix: string;
  phone: string;
  code: string;
}

interface PhoneLoginFormProps {
  regions: Region[];
  onLogin: (data: LoginData) => void;
}

export function PhoneLoginForm({ regions, onLogin }: PhoneLoginFormProps) {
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
        message: t`wrong captcha`,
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
      className="flex w-full flex-col items-center justify-center"
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className="w-full">
        <div className="flex h-[60px] w-full items-center rounded-[8px] border border-[#D4D4D4] px-3">
          <AreaCodeSelect
            className="outline-hidden focus:outline-hidden grow-0 focus:ring-0"
            onChange={(code) => {
              if (code) {
                setValue("dialingPrefix", code);
              }
            }}
            optionClassName="fixed left-[24px]"
            regions={regions}
          />

          <div className="h-full grow-0 border border-r-0 border-[#D4D4D4]" />
          <div className="flex grow items-center justify-between">
            <input
              className="outline-hidden focus:outline-hidden w-3 grow border-0 placeholder:text-[#D0D0D1] focus:ring-0"
              placeholder={t`enter phone`}
              {...register("phone", {
                required: { value: true, message: t`enter phone` },
                pattern: { value: /^[0-9]+$/i, message: t`invalid phone` },
              })}
            />

            {watch("phone") && (
              <XMarkIcon
                className="size-[24px] grow-0 rounded-full bg-[#D0D0D1] text-white"
                onClick={() => {
                  setValue("phone", "");
                }}
              />
            )}
          </div>
        </div>
        {errors.phone && dirtyFields.phone ? (
          <div className="mt-2 text-start text-red-500">
            {errors.phone.message}
          </div>
        ) : null}
      </div>
      <div className="w-full">
        <div className="mt-[8px] flex h-[60px] w-full items-center justify-between rounded-[8px] border border-[#D4D4D4] px-3">
          <input
            className="outline-hidden focus:outline-hidden h-full w-3 grow border-0 pl-0 placeholder:text-[#D0D0D1] focus:ring-0"
            placeholder={t`enter captcha`}
            {...register("code", {
              required: { value: true, message: t`enter captcha` },
            })}
          />
          <button
            className="w-[160px] grow-0 text-nowrap text-end text-[#94CBFF] disabled:text-[#B8DCFF]"
            disabled={captchaTimer > 0 || !watch("phone")}
            onClick={createCaptcha}
          >
            {captchaTimer > 0 ? captchaTimer + t`retry in` : t`send captcha`}
          </button>
        </div>
        {errors.code && dirtyFields.code ? (
          <div className="mt-2 text-start text-red-500">
            {errors.code.message}
          </div>
        ) : null}
      </div>
      <input
        className="mt-[16px] h-[64px] w-full rounded-full bg-[#94CBFF] text-white disabled:bg-[#B8DCFF]"
        disabled={!isValid}
        type="submit"
        value={t`login`}
      />
    </form>
  );
}
