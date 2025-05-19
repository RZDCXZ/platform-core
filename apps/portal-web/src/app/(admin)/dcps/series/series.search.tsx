"use client";

import { FormInput } from "@/components/forms/input";
import { SearchForm } from "@/components/search-form";

import { useSeries } from "./use-series";

function SeriesSearchBar() {
  const { reset, handleSearch, filterForm } = useSeries();

  const searchColumns = [
    {
      label: "设备系列名称",
      name: "seriesName",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="seriesName"
          name="seriesName"
          placeholder="设备系列名称"
          allowClear
        />
      ),
    },
    {
      label: "系列 ID",
      name: "id",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="id"
          name="id"
          placeholder="系列 ID"
          allowClear
        />
      ),
    },
    {
      label: "系列编号",
      name: "seriesNo",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="seriesNo"
          name="seriesNo"
          placeholder="系列编号"
          allowClear
        />
      ),
    },
  ];

  return (
    <SearchForm
      columns={searchColumns}
      isLoading={false}
      onReset={reset}
      onSearch={handleSearch}
      form={filterForm}
    />
  );
}

export default SeriesSearchBar;
