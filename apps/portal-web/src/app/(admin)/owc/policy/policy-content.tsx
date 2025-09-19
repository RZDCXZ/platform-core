"use client";

import { NakedCard } from "@/components/card-container";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";

import { usePolicy } from "./use-policy";

function PolicySettings() {
  const { form, documentOptions } = usePolicy();

  return (
    <div className="space-y-6">
      <FormCombobox
        name="privacyPolicyContentId"
        control={form.control}
        label="隐私政策"
        placeholder="请选择文档设置菜单下配置的文档"
        allowClear
        options={documentOptions}
        classNames="w-[400px]"
      />
      <FormCombobox
        name="userAgreementContentId"
        control={form.control}
        label="用户协议"
        placeholder="请选择文档设置菜单下配置的文档"
        allowClear
        options={documentOptions}
        classNames="w-[400px]"
      />
    </div>
  );
}

export function PolicyContent() {
  return (
    <div className="w-full grow overflow-hidden">
      <NakedCard className="max-h-full w-full overflow-hidden">
        <div className="w-full p-5">
          <PolicySettings />
        </div>
      </NakedCard>
    </div>
  );
}
