"use client";

import { isMongoId } from "class-validator";
import {
  type Control,
  type FieldValues,
  type Path,
  PathValue,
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
import { settings } from "@/config/settings";
import { Album } from "@/features/album";
import { listAlbums } from "@/features/album/service";
import { Character } from "@/features/character";
import { listCharacters } from "@/features/character/service";
import { DeviceSeries } from "@/features/device-series";
import { listDeviceSeries } from "@/features/device-series/service";
import { Gear } from "@/features/gear";
import { listProjectGears } from "@/features/gear/service";
import { listScopes, Namespace } from "@/features/namespace";
import { User } from "@/features/user";
import { listUsers } from "@/features/user/service";
import {
  listVirtualDevices,
  VirtualDeviceWithChar,
} from "@/features/virtual-devices";
import { useAsyncOptions, type AsyncOption } from "@/hooks/use-async-options";
import { cn } from "@/lib/utils";

import { getScopeDisplay } from "../dto";

import type { AccessPolicy, ApScopeLevel } from "../types";

const scopeLevelOptions: { label: string; value: ApScopeLevel }[] = [
  { label: "域名", value: "USER_SCOPE" },
  { label: "用户", value: "USER" },
  { label: "虚拟设备", value: "VIRTUAL_DEVICE" },
  { label: "设备", value: "DEVICE" },
  { label: "设备系列", value: "DEVICE_SERIES_CODE" },
  { label: "角色", value: "CHARACTER" },
  { label: "专辑", value: "ALBUM" },
];

type ScopeQuery = {
  limit?: number;
  offset?: number;
  search?: string;
  [key: string]: unknown;
};

type ScopeResponse<T = unknown> = {
  result: T[];
  total?: number;
};

type ScopeConfigType = {
  [K in ApScopeLevel]?: {
    fetchFn: (query: ScopeQuery) => Promise<ScopeResponse>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里无法确定类型
    transform: (item: any) => AsyncOption;
  };
};

const scopeConfig: ScopeConfigType = {
  USER: {
    fetchFn: async (q) => {
      const { search, ...rest } = q;
      const query: Record<string, unknown> = {
        ...rest,
        scope: settings.pal.user.scopes.split(","),
      };
      // 判断是 ID 还是昵称搜索
      if (search) {
        if (isMongoId(search)) {
          query.id = [search.trim()];
        } else {
          query.nickname_like = search;
        }
      }
      return listUsers(query);
    },
    transform: (u: User) => ({
      value: u.id,
      label: `${u.nickname ?? u.username ?? "用户"} (${u.id})`,
    }),
  },
  DEVICE: {
    fetchFn: async (q) => {
      const { search, ...rest } = q;
      const query: Record<string, unknown> = { ...rest };
      // 判断是 ID 还是 SN 搜索
      if (search) {
        if (isMongoId(search)) {
          query.id = [search.trim()];
        } else {
          // 使用 sn 精确匹配（注意：接口不支持模糊查询）
          query.sn = search;
        }
      }
      const result = await listProjectGears(
        `key:${settings.aiot.project.key}`,
        query,
      );
      return { result, total: result.length };
    },
    transform: (g: Gear) => ({ value: g.id, label: `${g.sn} (${g.id})` }),
  },
  VIRTUAL_DEVICE: {
    fetchFn: async (q) => {
      const { search, ...rest } = q;
      const query: Record<string, unknown> = { ...rest };
      // 判断是 ID 还是名称搜索
      if (search) {
        if (isMongoId(search)) {
          query.id = [search.trim()];
        } else {
          query.name_like = search;
        }
      }
      const result = await listVirtualDevices(query);
      return { result, total: result.length };
    },
    transform: (vd: VirtualDeviceWithChar) => ({
      value: vd.id,
      label: `${vd.name ?? "虚拟设备"} (${vd.id})`,
    }),
  },
  DEVICE_SERIES_CODE: {
    fetchFn: async (q) => {
      const { search, ...rest } = q;
      const query: Record<string, unknown> = { ...rest };
      // 判断是 ID 还是系列名称搜索
      if (search) {
        if (isMongoId(search)) {
          query.id = [search.trim()];
        } else {
          query.seriesName_like = search;
        }
      }
      return listDeviceSeries(query);
    },
    transform: (s: DeviceSeries) => ({
      value: String(s.seriesNo),
      label: `${s.seriesName ?? "设备系列"} (${s.id})`,
    }),
  },
  CHARACTER: {
    fetchFn: async (q) => {
      const { search, ...rest } = q;
      const query: Record<string, unknown> = { ...rest };
      // 判断是 ID 还是名称搜索
      if (search) {
        if (isMongoId(search)) {
          query.id = [search.trim()];
        } else {
          query.name_like = search;
        }
      }
      return listCharacters(query);
    },
    transform: (c: Character) => ({
      value: c.id,
      label: `${c.name ?? "角色"} (${c.id})`,
    }),
  },
  USER_SCOPE: {
    fetchFn: async (q) => {
      const { search, ...rest } = q;
      const query: Record<string, unknown> = { ...rest };
      // 判断是 ID 还是名称搜索
      if (search) {
        if (isMongoId(search)) {
          query.id = [search.trim()];
        } else {
          query.name_like = search;
        }
      }
      return listScopes(query);
    },
    transform: (s: Namespace) => ({
      value: s.ns,
      label: `${s.name ?? s.ns ?? "域名"} (${s.id})`,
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
    transform: (album: Album) => ({
      value: album.id,
      label: `${album.title} (${album.id})`,
    }),
  },
};

/**
 * 使用异步选项 hook 加载 scope 数据
 */
function useScopeAsyncOptions(
  scopeLevel?: ApScopeLevel,
  defaultOptions?: AsyncOption[],
) {
  const config = scopeLevel ? scopeConfig[scopeLevel] : undefined;

  return useAsyncOptions({
    fetchFn: config?.fetchFn ?? (async () => ({ result: [], total: 0 })),
    transform:
      config?.transform ??
      ((item) => ({ value: String(item), label: String(item) })),
    pageSize: 10,
    debounceMs: 300,
    enabled: !!config,
    resetKey: scopeLevel,
    defaultOptions,
  });
}

interface FormScopesSelectProps<T extends FieldValues> {
  control: Control<T>;
  scopesField: Path<T>;
  setValue: UseFormSetValue<T>;
  containerClassName?: string;
  label?: string;
  /** 编辑时的 AccessPolicy 对象，用于提取已选中值的 label */
  policy?: AccessPolicy;
}

export function FormScopesSelect<T extends FieldValues>({
  control,
  scopesField,
  setValue,
  containerClassName,
  label,
  policy,
}: FormScopesSelectProps<T>) {
  const scopes = useWatch({
    control,
    name: scopesField,
  }) as string[] | string | undefined;

  const current = Array.isArray(scopes) ? scopes[0] : scopes;
  const [rawLevel, rawValue] = current?.includes(":")
    ? current.split(":", 2)
    : [current, undefined];
  const isValidScopeLevel = scopeLevelOptions.some((o) => o.value === rawLevel);

  // 从 policy 中提取初始选项（只有类型匹配时才使用）
  const defaultOptions: AsyncOption[] =
    policy && rawValue && policy.scopeLevel === rawLevel
      ? [
          {
            value: rawValue,
            label: (() => {
              const display = getScopeDisplay(policy);
              return `${display.name} ${display.idText}`;
            })(),
          },
        ]
      : [];

  const asyncOptions = useScopeAsyncOptions(
    isValidScopeLevel ? (rawLevel as ApScopeLevel) : undefined,
    defaultOptions,
  );

  const handleScopeLevelChange = (value?: ApScopeLevel) => {
    setValue(scopesField, (value ? [value] : []) as PathValue<T, Path<T>>);
  };

  const handleScopeChange = (val?: string) => {
    if (!rawLevel) return;
    setValue(
      scopesField,
      (val ? [`${rawLevel}:${val}`] : [rawLevel]) as PathValue<T, Path<T>>,
    );
  };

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
          <ControlledCombobox
            options={scopeLevelOptions}
            value={isValidScopeLevel ? rawLevel : undefined}
            onChange={(value) => handleScopeLevelChange(value as ApScopeLevel)}
            placeholder="范围类型"
            allowClear
            classNames="w-20 border-0 p-0 text-xs"
            popoverClassName="min-w-24"
          />

          <div className="bg-separator mt-[1px] h-4 w-[0.5px]" />

          <AsyncCombobox
            asyncOptions={asyncOptions}
            value={rawValue}
            onChange={(value) => handleScopeChange(value as string)}
            placeholder="请选择范围"
            allowClear
            classNames="flex-1 min-w-0 border-0 p-0"
            disabled={!isValidScopeLevel || !rawLevel}
          />
        </div>
      </FormControl>
    </FormItem>
  );
}

interface FormScopeSelectProps<T extends FieldValues> {
  control: Control<T>;
  scopeLevelField: Path<T>;
  scopeField: Path<T>;
  setValue: UseFormSetValue<T>;
  containerClassName?: string;
  label?: string;
  /** 编辑时的 AccessPolicy 对象，用于提取已选中值的 label */
  policy?: AccessPolicy;
}

export function FormScopeSelect<T extends FieldValues>({
  control,
  scopeLevelField,
  scopeField,
  setValue,
  containerClassName,
  label,
  policy,
}: FormScopeSelectProps<T>) {
  const scopeLevel = useWatch({ control, name: scopeLevelField }) as
    | ApScopeLevel
    | undefined;
  const scopeValue = useWatch({ control, name: scopeField }) as
    | string
    | undefined;

  // 从 policy 中提取初始选项（只有类型匹配时才使用）
  const defaultOptions: AsyncOption[] =
    policy && scopeValue && policy.scopeLevel === scopeLevel
      ? [
          {
            value: scopeValue,
            label: (() => {
              const display = getScopeDisplay(policy);
              return `${display.name} ${display.idText}`;
            })(),
          },
        ]
      : [];

  const asyncOptions = useScopeAsyncOptions(scopeLevel, defaultOptions);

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
            name={scopeLevelField}
            control={control}
            render={({ field }) => (
              <ControlledCombobox
                options={scopeLevelOptions}
                value={field.value}
                onChange={(value) => {
                  field.onChange(value);
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里无法确定类型
                  setValue?.(scopeField, "" as any);
                }}
                placeholder="范围类型"
                allowClear
                classNames="w-20 border-0 p-0 text-xs"
                popoverClassName="min-w-24"
              />
            )}
          />

          <div className="bg-separator mt-[1px] h-4 w-[0.5px]" />

          <FormField
            name={scopeField}
            control={control}
            render={({ field }) => (
              <AsyncCombobox
                asyncOptions={asyncOptions}
                value={field.value}
                onChange={(value) => {
                  field.onChange(value);
                }}
                placeholder="请选择范围"
                allowClear
                classNames="flex-1 min-w-0 border-0 p-0"
                disabled={!scopeLevel}
              />
            )}
          />
        </div>
      </FormControl>
      <FormField
        name={scopeLevelField}
        control={control}
        render={() => <FormMessage />}
      />
      <FormField
        name={scopeField}
        control={control}
        render={() => <FormMessage />}
      />
    </FormItem>
  );
}
