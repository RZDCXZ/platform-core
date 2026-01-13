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

import { listUsers } from "../service";

import type { ListUsersQuery, User } from "../types";

interface UserSelectProps extends Omit<ControlledComboboxProps, "options"> {
  query?: ListUsersQuery; // 查询条件
  includePalId?: boolean; // 是否查询展示用户的 palId
  valueField?: "userId" | "palId"; // 选择用户后返回的值字段
}

export function UserSelect({
  query,
  includePalId = false,
  valueField = "userId",
  ...comboboxProps
}: UserSelectProps) {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const result = await listUsers({
          limit: 1000,
          ...query,
          includePalId,
        });
        setUsers(result.result);
      } catch (error) {
        console.error("Failed to fetch users:", error);
        setUsers([]);
      }
    };

    fetchUsers();
  }, [query, includePalId]);

  const options = useMemo(
    () =>
      users.map((user) => {
        const phoneDisplay = `${user.dialingPrefix || "+86"} ${user.phone || ""}`;
        const palIdDisplay = user.palId || "--";

        return {
          label: includePalId
            ? `${palIdDisplay} / ${phoneDisplay} (${user.id})`
            : `${phoneDisplay} (${user.id})`,
          value: valueField === "palId" && user.palId ? user.palId : user.id,
        };
      }),
    [users, includePalId, valueField],
  );

  // 解析用户标签
  const parseUserLabel = (label: string) => {
    if (!includePalId) {
      const match = label.match(/^(.+?)\s+\((.+)\)$/);
      return match ? { phone: match[1], userId: match[2] } : null;
    }

    const match = label.match(/^(.+?)\s+\/\s+(.+?)\s+\((.+)\)$/);
    return match
      ? { palId: match[1], phone: match[2], userId: match[3] }
      : null;
  };

  // 渲染用户信息组件
  const UserDisplay = ({
    data,
    className,
  }: {
    data: ReturnType<typeof parseUserLabel>;
    className?: string;
  }) => {
    if (!data) return null;

    if (!includePalId) {
      return (
        <span className={className}>
          <span className="truncate">{data.phone}</span>
          <span className="text-muted-foreground flex-shrink-0 whitespace-nowrap">
            ({data.userId})
          </span>
        </span>
      );
    }

    return (
      <span className={className}>
        <span className="flex-shrink-0">{data.palId}</span>
        <span className="text-muted-foreground flex-shrink-0">/</span>
        <span className="truncate">{data.phone}</span>
        <span className="text-muted-foreground flex-shrink-0 whitespace-nowrap">
          ({data.userId})
        </span>
      </span>
    );
  };

  // 自定义渲染选项
  const renderOption = (option: { label: string; value: string | number }) => {
    const data = parseUserLabel(option.label);
    return data ? (
      <UserDisplay
        data={data}
        className="flex min-w-0 flex-1 items-center gap-1 text-left"
      />
    ) : (
      <span className="flex-1 truncate text-left">{option.label}</span>
    );
  };

  // 自定义渲染选中值
  const renderValue = (value: string | number) => {
    const option = options.find((opt) => opt.value === value);
    if (!option) return String(value);

    const data = parseUserLabel(option.label);
    return data ? (
      <UserDisplay
        data={data}
        className="inline-flex w-full min-w-0 items-center gap-1"
      />
    ) : (
      option.label
    );
  };

  return (
    <ControlledCombobox
      {...comboboxProps}
      options={options}
      renderOption={renderOption}
      renderValue={renderValue}
      searchAble
    />
  );
}

interface FormUserSelectProps<T extends FieldValues>
  extends Omit<UserSelectProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
}

export function FormUserSelect<T extends FieldValues>({
  name,
  control,
  label,
  description,
  includePalId,
  valueField,
  ...userSelectProps
}: FormUserSelectProps<T>) {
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
            <UserSelect
              {...userSelectProps}
              {...field}
              includePalId={includePalId}
              valueField={valueField}
            />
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
