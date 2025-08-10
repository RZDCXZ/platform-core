"use client";

import { useSeries } from "@/app/(admin)/dcpam/partners/[id]/series/use-series.tsx";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";

function SeriesSearchBar() {
  const {
    reset,
    handleSearch,
    filterForm,
  } = useSeries();

  const searchColumns = [
    {
      label: "系列名称",
      name: "seriesName",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="seriesName"
          name="seriesName"
          placeholder="系列名称"
          allowClear
          classNames={searchFormInputClassName}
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
          classNames={searchFormInputClassName}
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
