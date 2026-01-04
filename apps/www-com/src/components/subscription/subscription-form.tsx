/* eslint-disable @next/next/no-img-element -- allow img*/
"use client";
import { useForm } from "react-hook-form";

import { LANGUAGES, useLang } from "src/lib/i18n";
import type { JSX } from "react";
import type { SubmitHandler } from "react-hook-form";

interface FormInput {
  email: string;
}

interface SubscribeFormProps {
  className?: string;
  dialog?: boolean;
  doPost: (body: Record<string, string>) => Promise<boolean>;
  onSuccess?: () => void;
  fontSize?: string;
  lineHeight?: string;
  emailPlaceholder?: string;
  submitButtonText?: string;
}

export function SubscribeForm({
  className,
  dialog = false,
  doPost,
  onSuccess,
  fontSize = "16px",
  lineHeight = "24px",
  emailPlaceholder = "输入你的 Email",
  submitButtonText = "订阅 HAIVIVI",
}: SubscribeFormProps): JSX.Element {
  const lang = useLang();
  const { register, handleSubmit, formState } = useForm<FormInput>({
    mode: "onChange",
  });

  const onSubmit: SubmitHandler<FormInput> = async (data) => {
    const ret = await doPost({
      email: data.email,
    });
    if (ret) {
      localStorage.setItem("subscribe", data.email);
      onSuccess?.() ?? null;
    }
  };

  return (
    <form
      className={`${className}`}
      onSubmit={(e) => {
        e.preventDefault();
        void handleSubmit(onSubmit)(e);
      }}
    >
      <div className="customDesktop:mb-[18px] relative mb-[8px] flex w-full items-center">
        <input
          className={`w-full ${
            !dialog ? "customDesktop:h-[102px] h-[60px]" : "h-[54px]"
          } rounded-[5.62px] border border-[#CBCBCB] text-center text-gray-700 placeholder:text-center placeholder:font-normal placeholder:text-[#999999] focus:ring-2 focus:ring-[#2CADE4] sm:rounded-[15px] ${lang === LANGUAGES.EN ? "placeholder:italic" : ""}`}
          placeholder={emailPlaceholder}
          style={{
            fontSize,
          }}
          type="email"
          {...register("email", {
            required: true,
            pattern: /^\S+@\S+\.\S+$/,
          })}
        />

        {!formState.errors.email && formState.dirtyFields.email ? (
          <span className="pointer-events-none absolute right-3 top-1/2 mx-auto -translate-y-1/2 text-green-500">
            <img alt="check" height={24} src="/assets/check.svg" width={24} />
          </span>
        ) : null}

        {formState.errors.email && formState.dirtyFields.email ? (
          <span className="pointer-events-none absolute right-3 top-1/2 mx-auto -translate-y-1/2 text-red-500">
            <img
              alt="error"
              height={24}
              src="/assets/close-red.svg"
              width={24}
            />
          </span>
        ) : null}
      </div>
      <button
        className={`w-full ${
          !dialog ? "customDesktop:h-[102px] h-[60px]" : "h-[54px]"
        } rounded-[5.62px] !bg-[#2CADE4] text-center font-medium text-white sm:rounded-[15px]`}
        disabled={!formState.isValid}
        style={{
          fontSize,
          lineHeight,
        }}
        type="submit"
      >
        {submitButtonText}
      </button>
    </form>
  );
}
