"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { CheckboxSearchList } from "@/components/checkbox-list/checkbox-search-list";
import { listChatTopics } from "@/features/chat-topics";

import { OptionType } from "./type";

interface ChatTopicCheckListProps {
  value: string[] | string;
  disabled?: boolean; // 是否禁用
  placeholder?: string;
  multiple?: boolean; // 是否多选
  onChange?: (value: string[]) => void;
}

export function ChatTopicCheckList({
  value,
  disabled,
  placeholder = "请选择",
  multiple = false,
  onChange,
}: ChatTopicCheckListProps) {
  const [options, setOptions] = useState<OptionType[]>([]);
  const fetchOptions = async () => {
    try {
      const resp = await listChatTopics({ limit: 1000 });
      const chatTopics = resp.result;
      setOptions(
        chatTopics.map((item) => ({
          text: item.title,
          value: item.id,
        })),
      );
    } catch (error) {
      toast.error("聊天主题获取失败");
      console.error(error);
    }
  };
  useEffect(() => {
    fetchOptions();
  }, []);
  return (
    <CheckboxSearchList
      label="聊天主题"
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
