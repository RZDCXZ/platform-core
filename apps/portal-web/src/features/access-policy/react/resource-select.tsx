"use client";

import { isMongoId } from "class-validator";
import {
  type Control,
  type FieldValues,
  type Path,
  type UseFormSetValue,
  useWatch,
} from "react-hook-form";

import { AsyncCombobox } from "@/components/forms/combobox/async-combobox";
import { ControlledCombobox } from "@/components/forms/combobox/controlled-combobox";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Album } from "@/features/album";
import { listAlbums } from "@/features/album/service";
import { AudioTrack } from "@/features/audio-track";
import { listAudioTrack } from "@/features/audio-track/service";
import { Character } from "@/features/character";
import { listCharacters } from "@/features/character/service";
import { ChatTopic } from "@/features/chat-topics";
import { listChatTopics } from "@/features/chat-topics/service";
import { Podcast } from "@/features/podcast";
import { listPodcast } from "@/features/podcast/service";
import { Voice } from "@/features/voice";
import { listVoices } from "@/features/voice/service";
import { useAsyncOptions, type AsyncOption } from "@/hooks/use-async-options";
import { cn } from "@/lib/utils";

import { getResourceDisplay } from "../dto";

import type { AccessPolicy, ApResourceType } from "../types";

type ResourceQuery = {
  limit?: number;
  offset?: number;
  search?: string;
  [key: string]: unknown;
};

type ResourceResponse<T = unknown> = {
  result: T[];
  total?: number;
};

type ResourceConfigType = {
  [K in ApResourceType]?: {
    fetchFn: (query: ResourceQuery) => Promise<ResourceResponse>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里无法确定类型
    transform: (item: any) => AsyncOption;
  };
};

const resourceConfig: ResourceConfigType = {
  CHARACTER: {
    fetchFn: async (q) => {
      const { search, ...rest } = q;
      const query: Record<string, unknown> = { ...rest };
      // 如果有搜索词，判断是 ID 还是名称搜索
      if (search) {
        if (isMongoId(search)) {
          query.id = [search.trim()];
        } else {
          query.name_like = search;
        }
      }
      return listCharacters(query);
    },
    transform: (item: Character) => ({
      value: item.id,
      label: `${item.name} (${item.id})`,
    }),
  },
  CHARACTER_FIGURINE: {
    fetchFn: async (q) => {
      const { search, ...rest } = q;
      const query: Record<string, unknown> = { ...rest };
      // 如果有搜索词，判断是 ID 还是名称搜索
      if (search) {
        if (isMongoId(search)) {
          query.id = [search.trim()];
        } else {
          query.name_like = search;
        }
      }
      return listCharacters(query);
    },
    transform: (item: Character) => ({
      value: item.id,
      label: `${item.name} (${item.id})`,
    }),
  },
  VOICE: {
    fetchFn: async (q) => {
      const { search, ...rest } = q;
      const query: Record<string, unknown> = { ...rest, count: false };
      // 如果有搜索词，判断是 ID 还是名称搜索
      if (search) {
        if (isMongoId(search)) {
          query.id = [search.trim()];
        } else {
          query.name_like = search;
        }
      }
      return listVoices(query);
    },
    transform: (item: Voice) => ({
      value: item.id,
      label: `${item.name} (${item.id})`,
    }),
  },
  CHAT_TOPIC: {
    fetchFn: async (q) => {
      const { search, ...rest } = q;
      const query: Record<string, unknown> = { ...rest, count: false };
      // 如果有搜索词，判断是 ID 还是标题搜索
      if (search) {
        if (isMongoId(search)) {
          query.id = [search.trim()];
        } else {
          query.title_like = search;
        }
      }
      return listChatTopics(query);
    },
    transform: (item: ChatTopic) => ({
      value: item.id,
      label: `${item.title} (${item.id})`,
    }),
  },
  PODCAST: {
    fetchFn: async (q) => {
      const { search, ...rest } = q;
      const query: Record<string, unknown> = { ...rest };
      // 如果有搜索词，判断是 ID 还是标题搜索
      if (search) {
        if (isMongoId(search)) {
          query.id = [search.trim()];
        } else {
          query.title_like = search;
        }
      }
      return listPodcast(query);
    },
    transform: (item: Podcast) => ({
      value: item.id,
      label: `${item.title} (${item.id})`,
    }),
  },
  ALBUM: {
    fetchFn: async (q) => {
      const { search, ...rest } = q;
      const query: Record<string, unknown> = { ...rest };
      if (search) {
        if (isMongoId(search)) {
          query.id = [search.trim()];
        } else {
          query.title_like = search;
        }
      }
      return listAlbums(query);
    },
    transform: (item: Album) => ({
      value: item.id,
      label: `${item.title} (${item.id})`,
    }),
  },
  AUDIO_TRACK: {
    fetchFn: async (q) => {
      const { search, ...rest } = q;
      const query: Record<string, unknown> = { ...rest };
      if (search) {
        if (isMongoId(search)) {
          query.id = [search.trim()];
        } else {
          query.title_like = search;
        }
      }
      return listAudioTrack(query);
    },
    transform: (item: AudioTrack) => ({
      value: item.id,
      label: `${item.title} (${item.id})`,
    }),
  },
};

const resourceTypeOptions: { label: string; value: ApResourceType }[] = [
  { label: "角色", value: "CHARACTER" },
  { label: "声音", value: "VOICE" },
  { label: "聊天主题", value: "CHAT_TOPIC" },
  { label: "小塑像角色", value: "CHARACTER_FIGURINE" },
  { label: "播客", value: "PODCAST" },
  { label: "专辑", value: "ALBUM" },
  { label: "歌曲", value: "AUDIO_TRACK" },
];

/**
 * 使用异步选项 hook 加载 resource 数据
 */
function useResourceAsyncOptions(
  resourceType?: ApResourceType,
  defaultOptions?: AsyncOption[],
) {
  const config = resourceType ? resourceConfig[resourceType] : undefined;

  return useAsyncOptions({
    fetchFn: config?.fetchFn ?? (async () => ({ result: [], total: 0 })),
    transform:
      config?.transform ??
      ((item) => ({ value: String(item), label: String(item) })),
    pageSize: 10,
    debounceMs: 300,
    enabled: !!config,
    resetKey: resourceType,
    defaultOptions,
  });
}

interface FormResourceSelectProps<T extends FieldValues> {
  control: Control<T>;
  resourceTypeField: Path<T>;
  resourceField: Path<T>;
  setValue?: UseFormSetValue<T>;
  containerClassName?: string;
  label?: string;
  /** 编辑时的 AccessPolicy 对象，用于提取已选中值的 label */
  policy?: AccessPolicy;
}

export function FormResourceSelect<T extends FieldValues>({
  control,
  resourceTypeField,
  resourceField,
  setValue,
  containerClassName,
  label,
  policy,
}: FormResourceSelectProps<T>) {
  const resourceType = useWatch({ control, name: resourceTypeField }) as
    | ApResourceType
    | undefined;
  const resourceValue = useWatch({ control, name: resourceField }) as
    | string
    | undefined;

  // 从 policy 中提取初始选项（只有类型匹配时才使用）
  const defaultOptions: AsyncOption[] =
    policy && resourceValue && policy.resourceType === resourceType
      ? [
          {
            value: resourceValue,
            label: (() => {
              const display = getResourceDisplay(policy);
              return `${display.name} ${display.idText}`;
            })(),
          },
        ]
      : [];

  const asyncOptions = useResourceAsyncOptions(resourceType, defaultOptions);

  return (
    <FormItem className="w-full gap-0">
      {label ? (
        <FormLabel className="text-foreground/60 mb-2 text-sm font-normal">
          {label}
        </FormLabel>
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
              <AsyncCombobox
                asyncOptions={asyncOptions}
                value={field.value}
                onChange={(value) => {
                  field.onChange(value);
                }}
                placeholder="请选择资源"
                allowClear
                classNames="flex-1 min-w-0 border-0 p-0"
                disabled={!resourceType}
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
