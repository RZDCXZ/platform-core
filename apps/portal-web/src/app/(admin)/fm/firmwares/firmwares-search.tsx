"use client";

import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";

import { useFirmwares } from "./use-firmwares";

export function FirmwaresSearchBar() {
  const { filterForm, reset, handleSearch } = useFirmwares();

  const columns = [
    {
      label: "仓库",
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
    {
      label: "版本",
      name: "version",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="version"
          name="version"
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
