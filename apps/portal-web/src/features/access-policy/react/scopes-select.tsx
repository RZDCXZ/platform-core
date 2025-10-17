"use client";

import { useEffect, useState } from "react";
import {
  type Control,
  type FieldValues,
  type Path,
  PathValue,
  type UseFormSetValue,
  useWatch,
} from "react-hook-form";

import { ControlledCombobox } from "@/components/forms/combobox/controlled-combobox";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { settings } from "@/config/settings";
import { Character } from "@/features/character";
import { listCharacters } from "@/features/character/service";
import { DeviceSeries } from "@/features/device-series";
import { listDeviceSeries } from "@/features/device-series/service";
import { Gear } from "@/features/gear";
import { listProjectGears } from "@/features/gear/service";
import { listScopes, Namespace } from "@/features/namespace";
import { User } from "@/features/user";
import { listUsers } from "@/features/user/service";
import { listVirtualDevices, VirtualDeviceWithChar } from "@/features/virtual-devices";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

import type { ScopeLevel } from "../types";

const scopeLevelOptions: { label: string; value: ScopeLevel }[] = [
  { label: "域名", value: "USER_SCOPE" },
  { label: "用户", value: "USER" },
  { label: "虚拟设备", value: "VIRTUAL_DEVICE" },
  { label: "设备", value: "DEVICE" },
  { label: "设备系列", value: "DEVICE_SERIES_CODE" },
  { label: "角色", value: "CHARACTER" },
];

type ScopeOption = {
  value: string;
  label: string;
};

type ScopeQuery = {
  limit?: number;
  offset?: number;
  [key: string]: unknown;
};

type ScopeResponse<T = unknown> = {
  result: T[];
  total?: number;
};

type ScopeConfigType = {
  [K in ScopeLevel]?: {
    fetchFn: (query: ScopeQuery) => Promise<ScopeResponse>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里无法确定类型
    transform: (item: any) => ScopeOption;
  };
};

const scopeConfig: ScopeConfigType = {
  USER: {
    fetchFn: (q) => listUsers({ ...(q || {}), scope: settings.pal.user.scopes.split(",") }),
    transform: (u: User) => ({ value: u.id, label: `${u.nickname ?? u.username ?? "用户"} (${u.id})` }),
  },
  DEVICE: {
    fetchFn: async (q) => {
      const result = await listProjectGears(`key:${settings.aiot.project.key}`, { ...(q || {}) });
      return { result };
    },
    transform: (g: Gear) => ({ value: g.id, label: `${g.sn} (${g.id})` }),
  },
  VIRTUAL_DEVICE: {
    fetchFn: async (q) => {
      const result = await listVirtualDevices({ ...(q || {}) });
      return { result };
    },
    transform: (vd: VirtualDeviceWithChar) => ({ value: vd.id, label: `${vd.name ?? "虚拟设备"} (${vd.id})` }),
  },
  DEVICE_SERIES_CODE: {
    fetchFn: (q) => listDeviceSeries({ ...(q || {}) }),
    transform: (s: DeviceSeries) => ({ value: String(s.seriesNo), label: `${s.seriesName ?? "设备系列"} (${s.id})` }),
  },
  CHARACTER: {
    fetchFn: (q) => listCharacters({ ...(q || {}) }),
    transform: (c: Character) => ({ value: c.id, label: `${c.name ?? "角色"} (${c.id})` }),
  },
  USER_SCOPE: {
    fetchFn: (q) => listScopes({ ...(q || {}) }),
    transform: (s: Namespace) => ({ value: s.ns, label: `${s.name ?? s.ns ?? "域名"} (${s.id})` }),
  },
};

function useScopeOptions(scopeLevel?: ScopeLevel) {
  const [options, setOptions] = useState<ScopeOption[]>([]);
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (!scopeLevel) {
      setOptions([]);
      return;
    }

    const fetchOptions = async () => {
      setLoading(true);
      try {
        const config = scopeConfig[scopeLevel];
        if (!config) {
          setOptions([]);
          return;
        }
        const res = await config.fetchFn({ limit: 1000 });
        const items = Array.isArray(res) ? res : (res.result ?? []);
        setOptions(items.map((it) => config.transform(it)));
      } catch (err) {
        console.error(err);
        toast.error("获取范围数据失败");
        setOptions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchOptions();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 依赖项中添加 scopeLevel
  }, [scopeLevel]);

  return { options, loading };
}

interface FormScopesSelectProps<T extends FieldValues> {
  control: Control<T>;
  scopesField: Path<T>;
  setValue: UseFormSetValue<T>;
  containerClassName?: string;
  label?: string;
}

export function FormScopesSelect<T extends FieldValues>({
  control,
  scopesField,
  setValue,
  containerClassName,
  label,
}: FormScopesSelectProps<T>) {
  const scopes = useWatch({
    control, name: scopesField
  }) as string[] | string | undefined;

  const current = Array.isArray(scopes) ? scopes[0] : scopes;
  const [rawLevel, rawValue] = current?.includes(":") ? current.split(":", 2) : [current, undefined];
  const isValidScopeLevel = scopeLevelOptions.some((o) => o.value === rawLevel);

  const handleScopeLevelChange = (value?: ScopeLevel) => {
    setValue(scopesField, (value ? [value] : []) as PathValue<T, Path<T>>);
  };

  const handleScopeChange = (val?: string) => {
    if (!rawLevel) return;
    setValue(scopesField, (val ? [`${rawLevel}:${val}`] : [rawLevel]) as PathValue<T, Path<T>>);
  };

  const { options, loading } = useScopeOptions(
    isValidScopeLevel ? (rawLevel as ScopeLevel) : undefined
  );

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
          <ControlledCombobox
            options={scopeLevelOptions}
            value={isValidScopeLevel ? rawLevel : undefined}
            onChange={(value) => handleScopeLevelChange(value as ScopeLevel)}
            placeholder="范围类型"
            allowClear
            classNames="w-20 border-0 p-0 text-xs"
            popoverClassName="min-w-24"
          />

          <div className="bg-separator mt-[1px] h-4 w-[0.5px]" />

          <ControlledCombobox
            options={isValidScopeLevel && rawLevel ? options : []}
            value={rawValue}
            onChange={(value) => handleScopeChange(value as string)}
            placeholder={loading ? "加载中..." : "请选择范围"}
            allowClear
            searchAble
            classNames="flex-1 min-w-0 border-0 p-0"
            disabled={!isValidScopeLevel || !rawLevel || loading}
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
}

export function FormScopeSelect<T extends FieldValues>({
  control,
  scopeLevelField,
  scopeField,
  setValue,
  containerClassName,
  label,
}: FormScopeSelectProps<T>) {
  const scopeLevel = useWatch(
    { control, name: scopeLevelField }
  ) as ScopeLevel | undefined;
  const { options, loading } = useScopeOptions(scopeLevel);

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
              <ControlledCombobox
                options={scopeLevel ? options : []}
                value={field.value}
                onChange={(value) => {
                  field.onChange(value);
                }}
                placeholder={loading ? "加载中..." : "请选择范围"}
                allowClear
                searchAble
                classNames="flex-1 min-w-0 border-0 p-0"
                disabled={!scopeLevel || loading}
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
