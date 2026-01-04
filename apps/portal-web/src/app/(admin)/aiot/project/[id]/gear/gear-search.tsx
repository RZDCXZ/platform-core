"use client";

import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";

import { useGear } from "./use-gear";

export function GearSearchBar() {
  const {
    filterForm,
    reset,
    handleSearch,
  } = useGear();

  const columns = [
    {
      label: "EID",
      name: "eid",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="eid"
          name="eid"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "SN",
      name: "sn",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="sn"
          name="sn"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "设备 ID",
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

