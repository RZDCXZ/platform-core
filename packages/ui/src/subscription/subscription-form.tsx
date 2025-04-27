"use client";

import type { SubmitHandler } from "react-hook-form";
import { useForm } from "react-hook-form";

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
      <div className="ui-flex ui-items-center ui-w-full ui-relative">
        <input
          className={`ui-w-full ${!dialog ? "ui-h-[60px] customDesktop:ui-h-[102px]" : "ui-h-[54px]"} ui-border ui-border-[#CBCBCB] ui-focus:ring-[#2CADE4] ui-focus:ring-2 ui-rounded-[10px] ui-text-center ui-text-gray-700 ui-placeholder:text-[#999999] ui-placeholder:font-normal ui-placeholder:text-center ${lang === "en" ? "ui-placeholder:italic" : ""} ui-mb-[8px] customDesktop:ui-mb-[18px]`}
          placeholder={emailPlaceholder}
          style={{
            fontSize,
          }}
          type="email"
          {...register("email", { required: true, pattern: /^\S+@\S+\.\S+$/ })}
        />

        {!formState.errors.email && formState.dirtyFields.email ? (
          <span className="ui-absolute ui-right-3 ui-top-1/2 ui-transform -ui-translate-y-1/2 ui-bottom-0 ui-mx-auto ui-text-green-500 ui-pointer-events-none">
            <img alt="check" height={24} src="/assets/check.svg" width={24} />
          </span>
        ) : null}

        {formState.errors.email && formState.dirtyFields.email ? (
          <span className="ui-absolute ui-right-3 ui-top-1/2 ui-transform -ui-translate-y-1/2 ui-bottom-0 ui-mx-auto ui-text-red-500 ui-pointer-events-none">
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
        className={`ui-w-full ${!dialog ? "ui-h-[60px] customDesktop:ui-h-[102px]" : "ui-h-[54px]"} ui-text-white ui-rounded-[10px] ui-font-medium ui-text-center !ui-bg-[#2CADE4]`}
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
