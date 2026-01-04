"use client";

import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormDateRangePicker } from "@/components/forms/date-range-picker";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";

import { useFigurineCardGenRecord } from "./use-figurine-card-gen-record";

export function FigurineCardGenRecordSearchBar() {
  const { filterForm, reset, handleSearch, characterOptions } =
    useFigurineCardGenRecord();
  const columns = [
    {
      label: "角色",
      name: "characterId",
      width: 400,
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="characterId"
          options={characterOptions}
          placeholder="请选择"
          allowClear
          searchAble
          classNames="border-0 p-0 text-xs"
        />
      ),
    },
    {
      label: "备注",
      name: "description_like",
      width: 400,
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="description_like"
          name="description_like"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "创建时间",
      name: "createAt",
      width: 400,
      renderComponent: (
        <FormDateRangePicker
          name="createAt"
          classNames={searchFormInputClassName}
          control={filterForm.control}
          showTime
        />
      ),
    },
    {
      label: "更新时间",
      name: "updateAt",
      width: 400,
      renderComponent: (
        <FormDateRangePicker
          name="updateAt"
          classNames={searchFormInputClassName}
          control={filterForm.control}
          showTime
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
