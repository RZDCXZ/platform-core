"use client";

import React from "react";

import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class.ts";
import { SearchForm } from "@/components/search-form";

import { useReseller } from "./use-reseller";

function ResellerSearchBar() {
  const { reset, handleSearch, filterForm } = useReseller();

  const searchColumns = [
    {
      label: "经销商名",
      name: "name_like",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="name_like"
          name="name_like"
          placeholder="经销商名"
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

export default ResellerSearchBar;
