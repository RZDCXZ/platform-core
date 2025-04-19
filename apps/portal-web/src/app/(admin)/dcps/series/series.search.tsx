"use client";

import { FormInput } from "@repo/ui/forms";

import { SearchForm } from "@/components/search-form";

import { useSeries } from "./use-series";

function SeriesSearchBar() {
  const { reset, handleSearch, filterControl } = useSeries();

  const searchColumns = [
    {
      label: "设备系列名称",
      name: "seriesName",
      renderComponent: (
        <FormInput
          className="w-full !border-0 focus:!outline-0"
          control={filterControl}
          id="seriesName"
          name="seriesName"
          placeholder="设备系列名称"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: "系列 ID",
      name: "id",
      renderComponent: (
        <FormInput
          className="w-full !border-0 focus:!outline-0"
          control={filterControl}
          id="id"
          name="id"
          placeholder="系列 ID"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: "系列编号",
      name: "seriesNo",
      renderComponent: (
        <FormInput
          className="w-full !border-0 focus:!outline-0"
          control={filterControl}
          id="seriesNo"
          name="seriesNo"
          placeholder="系列编号"
          showClear
          size="sm"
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
    />
  );
}

export default SeriesSearchBar;
