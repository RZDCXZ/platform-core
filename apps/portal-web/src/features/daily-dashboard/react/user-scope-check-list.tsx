"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { CheckboxSearchList } from "@/components/checkbox-list/checkbox-search-list";

import { getUserScope } from "./action";
import { OptionType } from "./type";

interface UserScopeCheckListProps {
  value: string[] | string;
  disabled?: boolean; // 是否禁用
  placeholder?: string;
  multiple?: boolean; // 是否多选
  onChange?: (value: string[]) => void;
}

export function UserScopeCheckList({
  value,
  disabled,
  placeholder = "请选择",
  multiple = false,
  onChange,
}: UserScopeCheckListProps) {
  const [options, setOptions] = useState<OptionType[]>([]);
  const fetchOptions = async () => {
    try {
      const resp = await getUserScope();
      if (resp.success && resp.data) {
        const scopeOptions = resp.data
          .split(",")
          .map((item) => ({ text: item, value: item }));
        setOptions(scopeOptions);
      }
    } catch (error) {
      toast.error("获取用户来源失败");
      console.error(error);
    }
  };
  useEffect(() => {
    fetchOptions();
  }, []);
  return (
    <CheckboxSearchList
      label="用户来源"
      options={options}
      value={value}
      disabled={disabled}
      placeholder={placeholder}
      multiple={multiple}
      className="w-[280px]"
      onChange={onChange}
    />
  );
}
