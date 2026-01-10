"use client";

import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";

import { useSeries } from "./use-series";

export function SeriesSearchBar() {
  const { filterForm, reset, handleSearch } = useSeries();

  const columns = [
    {
      label: "设备系列编号",
      name: "seriesCode",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="seriesCode"
          name="seriesCode"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "固件仓库",
      name: "depot",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="depot"
          name="depot"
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

