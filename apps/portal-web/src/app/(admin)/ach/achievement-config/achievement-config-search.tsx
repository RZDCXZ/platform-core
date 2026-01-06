"use client";

import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";

import { useAchievementConfig } from "./use-achievement-config";

export function AchievementConfigSearchBar() {
  const { achievementTypeOptions, filterForm, reset, handleSearch } =
    useAchievementConfig();

  const columns = [
    {
      label: "成就名",
      name: "name_like",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="name_like"
          name="name_like"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "成就分类",
      name: "achievementTypeId",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="achievementTypeId"
          options={achievementTypeOptions}
          searchAble
          placeholder="请选择"
          allowClear
          classNames="border-0 p-0 text-xs"
          renderValue={(value) =>
            achievementTypeOptions.find((item) => item.value === value)?.origin
              .name
          }
        />
      ),
    },
    {
      label: "成就 ID",
      name: "id",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="id"
          name="id"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
  ];

  return (
    <SearchForm
      columns={columns}
      isLoading={false}
      onReset={reset}
      onSearch={handleSearch}
      form={filterForm}
    />
  );
}
