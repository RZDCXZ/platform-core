"use client";

import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";

import { useAgent } from "./use-agent";

export function AgentSearchBar() {
  const {
    filterForm,
    reset,
    handleSearch,
  } = useAgent();

  const columns = [
    {
      label: "ID",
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
    {
      label: "对应设备 ID",
      name: "gearId",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="gearId"
          name="gearId"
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

