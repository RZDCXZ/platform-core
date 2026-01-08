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
}

export function UserSelect({ query, ...comboboxProps }: UserSelectProps) {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const result = await listUsers({ limit: 1000, ...query });
        setUsers(result.result);
      } catch (error) {
        console.error("Failed to fetch users:", error);
        setUsers([]);
      }
    };

    fetchUsers();
  }, [query]);

  const options = useMemo(
    () =>
      users.map((user) => ({
        label: `${user.dialingPrefix || "+86"} ${user.phone || ""} (${user.id})`,
        value: user.id,
      })),
    [users],
  );

  // 自定义渲染选项
  const renderOption = (option: { label: string; value: string | number }) => {
    const match = option.label.match(/^(.+?)\s+\((.+)\)$/);
    if (match) {
      const [, phone, id] = match;
      return (
        <span className="flex min-w-0 flex-1 items-center gap-1 text-left">
          <span className="truncate">{phone}</span>
          <span className="text-muted-foreground flex-shrink-0 whitespace-nowrap">
            ({id})
          </span>
        </span>
      );
    }
    return <span className="flex-1 truncate text-left">{option.label}</span>;
  };

  // 自定义渲染选中值
  const renderValue = (value: string | number) => {
    const option = options.find((opt) => opt.value === value);
    if (!option) return String(value);

    const match = option.label.match(/^(.+?)\s+\((.+)\)$/);
    if (match) {
      const [, phone, id] = match;
      return (
        <span className="inline-flex w-full min-w-0 items-center gap-1">
          <span className="min-w-0 truncate">{phone}</span>
          <span className="text-muted-foreground flex-shrink-0">({id})</span>
        </span>
      );
    }
    return option.label;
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
            <UserSelect {...userSelectProps} {...field} />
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
