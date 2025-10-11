"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { CheckboxSearchList } from "@/components/checkbox-list/checkbox-search-list";
import { listCharacters } from "@/features/character/service";

import { OptionType } from "./type";

interface CharacterCheckListProps {
  value: string[] | string;
  disabled?: boolean;
  placeholder?: string;
  multiple?: boolean;
  onChange?: (value: string[]) => void;
}

export function CharacterCheckList({
  value,
  disabled,
  placeholder = "请选择",
  multiple = false,
  onChange,
}: CharacterCheckListProps) {
  const [options, setOptions] = useState<OptionType[]>([]);
  const fetchOptions = async () => {
    try {
      const resp = await listCharacters({ limit: 1000 });
      setOptions(
        resp.result.map((item) => ({
          text: item.name,
          value: item.id,
        })),
      );
    } catch (error) {
      toast.error("角色获取失败");
      console.error(error);
    }
  };
  useEffect(() => {
    fetchOptions();
  }, []);
  return (
    <CheckboxSearchList
      label="角色"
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
