"use client";

import { useForm } from "react-hook-form";

import type { SubmitHandler } from "react-hook-form";

interface FormInput {
  email: string;
}

interface SubscribeFormProps {
  className?: string;
  dialog?: boolean;
  lang: string;
  doPost: (body: Record<string, string>) => Promise<boolean>;
  onSuccess?: () => void;
  fontSize?: string;
  lineHeight?: string;
  emailPlaceholder?: string;
  submitButtonText?: string;
}

export function SubscribeForm({
  className,
  lang,
  dialog = false,
  doPost,
  onSuccess,
  fontSize = "16px",
  lineHeight = "24px",
  emailPlaceholder = "输入你的 Email",
  submitButtonText = "订阅 HAIVIVI",
}: SubscribeFormProps): JSX.Element {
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
      <div className="ui-relative ui-flex ui-w-full ui-items-center">
        <input
          className={`ui-w-full ${
            !dialog ? "customDesktop:ui-h-[102px] ui-h-[60px]" : "ui-h-[54px]"
          } ui-focus:ring-[#2CADE4] ui-focus:ring-2 ui-placeholder:text-[#999999] ui-placeholder:font-normal ui-placeholder:text-center ui-rounded-[10px] ui-border ui-border-[#CBCBCB] ui-text-center ui-text-gray-700 ${lang === "en" ? "ui-placeholder:italic" : ""} customDesktop:ui-mb-[18px] ui-mb-[8px]`}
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
          <span className="ui-pointer-events-none ui-absolute ui-bottom-0 ui-right-3 ui-top-1/2 ui-mx-auto -ui-translate-y-1/2 ui-transform ui-text-green-500">
            <img alt="check" height={24} src="/assets/check.svg" width={24} />
          </span>
        ) : null}

        {formState.errors.email && formState.dirtyFields.email ? (
          <span className="ui-pointer-events-none ui-absolute ui-bottom-0 ui-right-3 ui-top-1/2 ui-mx-auto -ui-translate-y-1/2 ui-transform ui-text-red-500">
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
        className={`ui-w-full ${
          !dialog ? "customDesktop:ui-h-[102px] ui-h-[60px]" : "ui-h-[54px]"
        } ui-rounded-[10px] !ui-bg-[#2CADE4] ui-text-center ui-font-medium ui-text-white`}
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
