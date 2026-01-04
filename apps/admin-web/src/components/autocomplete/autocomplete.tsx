import { Select } from "antd";
import type { SelectProps } from "antd";
import React, { useEffect, useId, useState } from "react";

type OptionType = {
  [key: string]: any;
};

export interface AutocompleteProps<T extends OptionType = OptionType>
  extends Omit<
    SelectProps<string | string[]>,
    "options" | "onChange" | "defaultValue" | "value" | "mode" | "placeholder" | "showSearch" | "onSelect"
  > {
  key?: string;
  options?: T[];
  loadOptions?: () => Promise<T[]>;
  allowCreate?: boolean;
  onCreate?: (inputValue: string) => Promise<T | null>;
  multiple?: boolean;
  defaultValue?: string | string[];
  value?: string | string[];
  onChange?: (value: string | string[]) => void;
  placeholder?: string;
  labelKey?: keyof T;
  valueKey?: keyof T;
  addText?: string;
  emptyText?: string;
  loadingText?: string;
}

const Autocomplete = <T extends OptionType = OptionType>({
  key,
  options: initialOptions,
  loadOptions,
  allowCreate = false,
  onCreate,
  multiple = false,
  defaultValue,
  value,
  onChange,
  placeholder = "请选择",
  labelKey = "name" as keyof T,
  valueKey = "id" as keyof T,
  addText = "新增",
  emptyText = "找不到相关内容",
  loadingText = "加载中...",
  ...restProps
}: AutocompleteProps<T>) => {
  const id = useId();
  const baseKey = key ?? id;
  const [options, setOptions] = useState<T[]>(initialOptions ?? []);
  const [loading, setLoading] = useState<boolean>(false);
  const [displayOptions, setDisplayOptions] = useState<OptionType[]>([]);
  const [inputValue, setInputValue] = useState<string>("");
  const [internalValue, setInternalValue] = useState<string | string[]>(defaultValue || (multiple ? [] : ""));
  const [fetched, setFetched] = useState<boolean>(options.length > 0);

  useEffect(() => {
    if (!fetched && loadOptions) {
      setLoading(true);
      loadOptions()
        .then((options) => {
          setOptions(options);
          setFetched(true);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, []);

  useEffect(() => {
    if (!initialOptions) {
      return;
    }
    setOptions(initialOptions);
  }, [initialOptions]);

  useEffect(() => {
    setInternalValue(value);
  }, [value]);

  useEffect(() => {
    const selectOptions = options.map((option) => ({
      label: String(option[labelKey]),
      value: String(option[valueKey]),
    }));

    if (allowCreate && inputValue && !options.some((option) => String(option[labelKey]) === inputValue)) {
      selectOptions.unshift({
        label: `${addText} "${inputValue}"`,
        value: inputValue,
      });
    }

    setDisplayOptions(selectOptions);
  }, [options, inputValue]);

  const handleSearch = (value: string) => {
    setInputValue(value);
  };

  const handleChange = async (value: any) => {
    const values = multiple ? (value as string[]) : [value as string];
    const newValues = [];
    const newOptions = [...options];

    for (const val of values) {
      if (!options.some((option) => String(option[valueKey]) === val)) {
        if (onCreate) {
          setLoading(true);
          try {
            const createdOption = await onCreate(val);
            if (!createdOption) {
              continue;
            }
            setOptions((prevOptions) => [...prevOptions, createdOption]);
            newValues.push(String(createdOption[valueKey]));
          } catch (e) {
            console.error(e);
            continue;
          } finally {
            setInputValue("");
            setLoading(false);
          }
        } else {
          const newOption = {
            [valueKey]: val,
            [labelKey]: val,
          } as T;

          newOptions.push(newOption);
          setOptions(newOptions);
          newValues.push(val);
        }
      } else {
        newValues.push(val);
      }
    }

    const newValue = multiple ? newValues : newValues[0];
    setInternalValue(newValue);
    onChange?.(newValue);
  };

  const filterOption = (input: string, option: any) => {
    if (option.value === inputValue && allowCreate) {
      return true;
    }
    return (option?.label as string).toLowerCase().includes(input.toLowerCase());
  };

  return (
    <Select
      {...restProps}
      mode={multiple ? "multiple" : undefined}
      showSearch
      onChange={handleChange}
      onSearch={handleSearch}
      filterOption={filterOption}
      notFoundContent={emptyText}
      options={displayOptions}
      value={fetched ? (internalValue as any) : []}
      placeholder={fetched ? placeholder : loadingText}
      loading={fetched && !loading ? restProps.loading : true}
      disabled={fetched && !loading ? restProps.disabled : true}
      key={fetched && !loading ? baseKey : `${baseKey}_loading`}
    />
  );
};

export default Autocomplete;
