"use client";

import { useEffect, useState } from "react";
import {
  type Control,
  type FieldValues,
  type Path,
  type UseFormSetValue,
  useWatch,
} from "react-hook-form";

import { ControlledCombobox } from "@/components/forms/combobox/controlled-combobox";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Character } from "@/features/character";
import { listCharacters } from "@/features/character/service";
import { ChatTopic } from "@/features/chat-topics";
import { listChatTopics } from "@/features/chat-topics/service";
import { Podcast } from "@/features/podcast";
import { listPodcast } from "@/features/podcast/service";
import { Voice } from "@/features/voice";
import { listVoices } from "@/features/voice/service";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

import type { ResourceType } from "../types";

type ResourceOption = {
  value: string;
  label: string;
};

type ResourceQuery = {
  limit?: number;
  offset?: number;
  [key: string]: unknown;
};

type ResourceResponse<T = unknown> = {
  result: T[];
  total?: number;
};

type ResourceConfigType = {
  [K in ResourceType]?: {
    fetchFn: (query: ResourceQuery) => Promise<ResourceResponse>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里无法确定类型
    transform: (item: any) => ResourceOption;
  };
};

const resourceConfig: ResourceConfigType = {
  CHARACTER: {
    fetchFn: listCharacters,
    transform: (item: Character) => ({ value: item.id, label: `${item.name} (${item.id})` }),
  },
  CHARACTER_FIGURINE: {
    fetchFn: listCharacters,
    transform: (item: Character) => ({ value: item.id, label: `${item.name} (${item.id})` }),
  },
  VOICE: {
    fetchFn: (q) => listVoices({ ...(q || {}), count: false }),
    transform: (item: Voice) => ({ value: item.id, label: `${item.name} (${item.id})` }),
  },
  CHAT_TOPIC: {
    fetchFn: (q) => listChatTopics({ ...(q || {}), count: false }),
    transform: (item: ChatTopic) => ({ value: item.id, label: `${item.title} (${item.id})` }),
  },
  PODCAST: {
    fetchFn: listPodcast,
    transform: (item: Podcast) => ({ value: item.id, label: `${item.title} (${item.id})` }),
  },
};

const resourceTypeOptions: { label: string; value: ResourceType }[] = [
  { label: "角色", value: "CHARACTER" },
  { label: "声音", value: "VOICE" },
  { label: "聊天主题", value: "CHAT_TOPIC" },
  { label: "小塑像角色", value: "CHARACTER_FIGURINE" },
  { label: "播客", value: "PODCAST" },
];

function useResourceOptions(resourceType?: ResourceType) {
  const [options, setOptions] = useState<ResourceOption[]>([]);
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (!resourceType) {
      setOptions([]);
      return;
    }

    const fetchOptions = async () => {
      setLoading(true);
      try {
        const config = resourceConfig[resourceType];
        if (!config) {
          setOptions([]);
          return;
        }
        const res = await config.fetchFn({ limit: 1000 });
        setOptions(res.result.map((it) => config.transform(it)));
      } catch (err) {
        console.error(err);
        toast.error("获取资源数据失败");
        setOptions([]);
      } finally {
        setLoading(false);
      }
    };
    fetchOptions();
     // eslint-disable-next-line react-hooks/exhaustive-deps -- 依赖项中添加 resourceType
  }, [resourceType]);

  return { options, loading };
}

interface FormResourceSelectProps<T extends FieldValues> {
  control: Control<T>;
  resourceTypeField: Path<T>;
  resourceField: Path<T>;
  setValue?: UseFormSetValue<T>;
  containerClassName?: string;
  label?: string;
}

export function FormResourceSelect<T extends FieldValues>({
  control,
  resourceTypeField,
  resourceField,
  setValue,
  containerClassName,
  label,
}: FormResourceSelectProps<T>) {
  const resourceType = useWatch({ control, name: resourceTypeField }) as
    | ResourceType
    | undefined;

  const { options, loading } = useResourceOptions(resourceType);

  return (
    <FormItem className="w-full gap-0 ">
      {label ? (
        <FormLabel className="text-foreground/60 text-sm font-normal mb-2">{label}</FormLabel>
      ) : null}
      <FormControl>
        <div
          className={cn(
            "flex w-full min-w-0 flex-row items-center gap-2",
            containerClassName,
          )}
        >
          <FormField
            name={resourceTypeField}
            control={control}
            render={({ field }) => (
              <ControlledCombobox
                options={resourceTypeOptions}
                value={field.value}
                onChange={(value) => {
                  field.onChange(value);
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里无法确定类型
                  setValue?.(resourceField, "" as any);
                }}
                placeholder="资源类型"
                allowClear
                classNames="w-20 border-0 p-0 text-xs"
                popoverClassName="min-w-24"
              />
            )}
          />

          <div className="bg-separator mt-[1px] h-4 w-[0.5px]" />

          <FormField
            name={resourceField}
            control={control}
            render={({ field }) => (
              <ControlledCombobox
                options={resourceType ? options : []}
                value={field.value}
                onChange={(value) => {
                  field.onChange(value);
                }}
                placeholder={loading ? "加载中..." : "请选择资源"}
                allowClear
                searchAble
                classNames="flex-1 min-w-0 border-0 p-0"
                disabled={!resourceType || loading}
              />
            )}
          />
        </div>
      </FormControl>
      <FormField
        name={resourceTypeField}
        control={control}
        render={() => <FormMessage />}
      />
      <FormField
        name={resourceField}
        control={control}
        render={() => <FormMessage />}
      />
    </FormItem>
  );
}

