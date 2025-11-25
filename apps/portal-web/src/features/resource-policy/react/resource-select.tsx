"use client";

import { useEffect, useMemo, useState } from "react";
import {
  type Control,
  type FieldValues,
  type Path,
  type UseFormSetValue,
  useWatch,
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
import { listCharacters } from "@/features/character/service";
import { type Character } from "@/features/character/types";
import { listDeviceGenRecords } from "@/features/device-gen-record/service";
import { DeviceGenRecord } from "@/features/device-gen-record/types";
import { listDeviceMfrs } from "@/features/device-mfr/service";
import { type DeviceMfr } from "@/features/device-mfr/types";
import { listDeviceSellers } from "@/features/device-seller/service";
import { type DeviceSeller } from "@/features/device-seller/types";
import { listDeviceSeries } from "@/features/device-series/service";
import { type DeviceSeries } from "@/features/device-series/types";
import { listProducts } from "@/features/product/service";
import { type Product } from "@/features/product/types";
import { listReseller } from "@/features/reseller/service";
import { type Reseller } from "@/features/reseller/types";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

import type { ResourcePolicyResourceType } from "../types";

interface ResourceOption {
  id: string;
  name: string;
}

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
  [K in ResourcePolicyResourceType]: {
    fetchFn: (query: ResourceQuery) => Promise<ResourceResponse>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里无法确定类型
    transform: (item: any) => ResourceOption;
  };
};

type ResourceTypeOption = {
  value: ResourcePolicyResourceType;
  label: string;
};

const resourceConfig: Partial<ResourceConfigType> = {
  DEVICE_SERIES: {
    fetchFn: listDeviceSeries,
    transform: (item: DeviceSeries) => ({
      id: item.id,
      name: item.seriesName,
    }),
  },
  PRODUCT: {
    fetchFn: listProducts,
    transform: (item: Product) => ({
      id: item.id,
      name: item.name,
    }),
  },
  RESELLER: {
    fetchFn: listReseller,
    transform: (item: Reseller) => ({
      id: item.id,
      name: item.name,
    }),
  },
  CHARACTER: {
    fetchFn: listCharacters,
    transform: (item: Character) => ({
      id: item.id,
      name: item.name,
    }),
  },
  DEVICE_SELLER: {
    fetchFn: listDeviceSellers,
    transform: (item: DeviceSeller) => ({
      id: item.id,
      name: item.sellerName,
    }),
  },
  DEVICE_MFR: {
    fetchFn: listDeviceMfrs,
    transform: (item: DeviceMfr) => ({
      id: item.id,
      name: item.mfrName,
    }),
  },
  DEVICE_GEN_RECORD: {
    fetchFn: listDeviceGenRecords,
    transform: (item: DeviceGenRecord) => ({
      id: item.id,
      name: item.mfrWeek,
    }),
  },
};

const resourceTypeOptions: ResourceTypeOption[] = [
  { value: "DEVICE_SERIES", label: "设备系列" },
  { value: "PRODUCT", label: "产品" },
  { value: "RESELLER", label: "经销商" },
  { value: "CHARACTER", label: "角色" },
  { value: "DEVICE_SELLER", label: "销售渠道" },
  { value: "DEVICE_MFR", label: "制造商" },
  { value: "DEVICE_GEN_RECORD", label: "生产批次" },
];

interface ResourceSelectValue {
  resourceType?: ResourcePolicyResourceType;
  resource?: string;
}

interface ResourceSelectProps
  extends Omit<ControlledComboboxProps, "options" | "value" | "onChange"> {
  value?: ResourceSelectValue;
  onChange?: (value: ResourceSelectValue) => void;
}

// Custom hook for fetching resource options
function useResourceOptions(resourceType?: ResourcePolicyResourceType) {
  const [resources, setResources] = useState<ResourceOption[]>([]);
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (!resourceType) {
      setResources([]);
      return;
    }
    const fetchResources = async () => {
      setLoading(true);
      try {
        const config =
          resourceConfig[resourceType as keyof typeof resourceConfig];
        if (!config) {
          throw new Error(`Unsupported resource type: ${resourceType}`);
        }

        const result = await config.fetchFn({ limit: 1000 });
        const transformedResources = result.result.map((item) =>
          config.transform(item),
        );
        setResources(transformedResources);
      } catch (error) {
        console.error("Failed to fetch resources:", error);
        toast.error("获取资源数据失败");
        setResources([]);
      } finally {
        setLoading(false);
      }
    };

    fetchResources();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 依赖项中添加 resourceType
  }, [resourceType]);

  return { resources, loading };
}

// 资源下拉框组件
interface ResourceDropdownProps {
  resourceType?: ResourcePolicyResourceType;
  value?: string;
  onChange?: (value: string) => void;
}

function ResourceDropdown({
  resourceType,
  value,
  onChange,
}: ResourceDropdownProps) {
  const { resources, loading } = useResourceOptions(resourceType);

  const resourceOptions = useMemo(
    () =>
      resources.map((resourceItem) => {
        const displayName =
          resourceItem.name.length > 20
            ? resourceItem.name.substring(0, 20) + "..."
            : resourceItem.name;
        return {
          label: `${displayName} (${resourceItem.id})`,
          value: resourceItem.id,
        };
      }),
    [resources],
  );

  return (
    <ControlledCombobox
      options={resourceType ? resourceOptions : []}
      value={value}
      onChange={(selectedResource) => onChange?.(selectedResource as string)}
      placeholder={loading ? "加载中..." : "请选择资源"}
      allowClear
      searchAble
      classNames="flex-1 min-w-0 border-0 p-0"
      disabled={!resourceType || loading}
    />
  );
}

export function ResourceSelect({ value = {}, onChange }: ResourceSelectProps) {
  const { resourceType, resource } = value;
  const { resources, loading } = useResourceOptions(resourceType);

  const resourceOptions = useMemo(
    () =>
      resources.map((resourceItem) => {
        const displayName =
          resourceItem.name.length > 20
            ? resourceItem.name.substring(0, 20) + "..."
            : resourceItem.name;
        return {
          label: `${displayName} (${resourceItem.id})`,
          value: resourceItem.id,
        };
      }),
    [resources],
  );

  const handleTypeChange = (
    selectedType: string | number | (string | number)[],
  ) => {
    onChange?.({
      resourceType: selectedType as ResourcePolicyResourceType,
      resource: undefined,
    });
  };

  const handleResourceChange = (
    selectedResource: string | number | (string | number)[],
  ) => {
    onChange?.({
      resourceType,
      resource: selectedResource as string,
    });
  };

  return (
    <div className="flex w-full min-w-0 flex-row items-center gap-2">
      <ControlledCombobox
        options={resourceTypeOptions}
        value={resourceType}
        onChange={handleTypeChange}
        placeholder="资源类型"
        allowClear
        classNames="w-20 border-0 p-0 text-xs"
        popoverClassName="min-w-24"
      />

      <div className="bg-separator mt-[1px] h-4 w-[0.5px]" />

      <ControlledCombobox
        options={resourceType ? resourceOptions : []}
        value={resource}
        onChange={handleResourceChange}
        placeholder={loading ? "加载中..." : "请选择资源"}
        allowClear
        searchAble
        classNames="flex-1 min-w-0 border-0 p-0"
        disabled={!resourceType || loading}
      />
    </div>
  );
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
  });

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
              <ResourceDropdown
                resourceType={resourceType}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </div>
      </FormControl>
      {description ? <FormDescription>{description}</FormDescription> : null}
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
