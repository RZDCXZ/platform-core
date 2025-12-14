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
import { Character } from "@/features/character";
import { listCharacters } from "@/features/character/service";
import { ChatTopic } from "@/features/chat-topics";
import { listChatTopics } from "@/features/chat-topics/service";
import { useAsyncOptions, type AsyncOption } from "@/hooks/use-async-options";
import { cn } from "@/lib/utils";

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

type DigitalContentResourceType = "CHARACTOR" | "CHAT_TOPIC";

type ResourceConfigType = {
  [K in DigitalContentResourceType]: {
    fetchFn: (query: ResourceQuery) => Promise<ResourceResponse>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里无法确定类型
    transform: (item: any) => AsyncOption;
  };
};

const resourceConfig: ResourceConfigType = {
  CHARACTOR: {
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
};

const resourceTypeOptions: { label: string; value: DigitalContentResourceType }[] = [
  { label: "角色", value: "CHARACTOR" },
  { label: "聊天主题", value: "CHAT_TOPIC" },
];

/**
 * 使用异步选项 hook 加载 resource 数据
 */
function useResourceAsyncOptions(
  resourceType?: DigitalContentResourceType,
) {
  const config = resourceType ? resourceConfig[resourceType] : undefined;

  return useAsyncOptions({
    fetchFn: config?.fetchFn ?? (async () => ({ result: [], total: 0 })),
    transform:
      config?.transform ??
      ((item) => ({ value: String(item), label: String(item) })),
    pageSize: 20,
    debounceMs: 300,
    enabled: !!config,
    resetKey: resourceType,
  });
}

interface FormResourceSelectProps<T extends FieldValues> {
  control: Control<T>;
  resourceTypeField: Path<T>;
  resourceField: Path<T>;
  label?: string;
  description?: string;
  setValue?: UseFormSetValue<T>;
  containerClassName?: string;
}

export function FormResourceSelect<T extends FieldValues>({
  control,
  resourceTypeField,
  resourceField,
  label,
  description,
  setValue,
  containerClassName,
}: FormResourceSelectProps<T>) {
  const resourceType = useWatch({
    control,
    name: resourceTypeField,
  }) as DigitalContentResourceType | undefined;

  const asyncOptions = useResourceAsyncOptions(resourceType);

  return (
    <FormItem className="w-full gap-0">
      {label ? (
        <FormLabel className="text-foreground/60 text-sm font-normal">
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
                placeholder="选择类型"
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
                placeholder="请选择数字内容"
                allowClear
                classNames="flex-1 min-w-0 border-0 p-0"
                disabled={!resourceType}
              />
            )}
          />
        </div>
      </FormControl>
      {description ? (
        <div className="text-muted-foreground text-xs">{description}</div>
      ) : null}
      {/* 针对两个字段分别渲染错误信息 */}
      <div className="space-y-1">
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
      </div>
    </FormItem>
  );
}

