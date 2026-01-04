"use client";

import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";

import { useDeviceSeries } from "./use-device-series";

function DeviceSeriesSearchForm() {
  const { filterForm, reset, handleSearch } = useDeviceSeries();
  const columns = [
    {
      label: "设备系列名称",
      name: "seriesName_like",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="seriesName_like"
          name="seriesName_like"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "设备系列编号",
      name: "seriesNo",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="seriesNo"
          name="seriesNo"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "商业单位BU",
      name: "bu",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="bu"
          name="bu"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "设备系列 ID",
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

export default DeviceSeriesSearchForm;
