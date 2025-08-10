"use client";

import { useEffect, useMemo, useState } from "react";
import {
  type ControllerProps,
  type FieldValues,
  type Path,
} from "react-hook-form";

import {
  ControlledCombobox,
  type ControlledComboboxProps,
} from "@/components/forms/combobox/controlled-combobox";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { listChatTopics } from "../service";

import type { ListChatTopicQuery, ChatTopic } from "../types";

interface ChatTopicSelectProps
  extends Omit<ControlledComboboxProps, "options"> {
  query?: ListChatTopicQuery; // 查询条件
}

export function ChatTopicSelect({
  query,
  ...comboboxProps
}: ChatTopicSelectProps) {
  const [chatTopics, setChatTopics] = useState<ChatTopic[]>([]);

  useEffect(() => {
    const fetchChatTopics = async () => {
      try {
        const result = await listChatTopics({ limit: 1000, ...query });
        setChatTopics(result.result);
      } catch (error) {
        console.error("Failed to fetch chat topics:", error);
        setChatTopics([]);
      }
    };

    fetchChatTopics();
  }, [query]);

  const options = useMemo(
    () =>
      chatTopics.map((topic) => ({
        label: topic.title,
        value: topic.id,
      })),
    [chatTopics],
  );

  return <ControlledCombobox {...comboboxProps} options={options} />;
}

interface FormChatTopicSelectProps<T extends FieldValues>
  extends Omit<ChatTopicSelectProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
}

export function FormChatTopicSelect<T extends FieldValues>({
  name,
  control,
  label,
  description,
  ...chatTopicSelectProps
}: FormChatTopicSelectProps<T>) {
  return (
    <FormField
      name={name}
      control={control}
      render={({ field }) => (
        <FormItem>
          {label ? (
            <FormLabel className="text-foreground/60 text-sm font-normal">
              {label}
            </FormLabel>
          ) : null}
          <FormControl>
            <ChatTopicSelect {...chatTopicSelectProps} {...field} />
          </FormControl>
          {description ? (
            <FormDescription>{description}</FormDescription>
          ) : null}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
