"use client";

import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";

import { useDeviceMfr } from "./use-device-mfr";

export function DeviceMfrSearchForm() {
  const { filterForm, reset, handleSearch } = useDeviceMfr();

  const columns = [
    {
      label: "制造商名称",
      name: "mfrName_like",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="mfrName_like"
          name="mfrName_like"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "制造商编号",
      name: "mfrNo",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="mfrNo"
          name="mfrNo"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "制造商 ID",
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

