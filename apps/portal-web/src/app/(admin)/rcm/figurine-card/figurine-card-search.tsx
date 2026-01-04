"use client";

import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormDateRangePicker } from "@/components/forms/date-range-picker";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";

import { useFigurineCard } from "./use-figurine-card";

export function FigurineCardSearchBar() {
  const { filterForm, reset, handleSearch, characterOptions } =
    useFigurineCard();
  const columns = [
    {
      label: "code",
      name: "code",
      width: 400,
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="code"
          name="code"
          placeholder="请输入，以FIG开头"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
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
      label: "兑换用户ID",
      name: "useBy",
      width: 400,
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="useBy"
          name="useBy"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "兑换时间",
      name: "useAt",
      width: 400,
      renderComponent: (
        <FormDateRangePicker
          name="useAt"
          classNames={searchFormInputClassName}
          control={filterForm.control}
          showTime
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
