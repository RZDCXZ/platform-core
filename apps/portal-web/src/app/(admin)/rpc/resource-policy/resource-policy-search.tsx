"use client";

import { SearchForm } from "@/components/search-form";
import { FormPartnerSelect } from "@/features/partner/react/partner-select";
import { FormResourceSelect } from "@/features/resource-policy/react/resource-select";

import { useResourcePolicy } from "./use-resource-policy";

export function ResourcePolicySearch() {
  const { filterForm, handleSearch, reset } = useResourcePolicy();

  const searchColumns = [
    {
      label: "合作伙伴",
      name: "scope",
      width: 400,
      renderComponent: (
        <FormPartnerSelect
          control={filterForm.control}
          name="scope"
          placeholder="请选择合作伙伴"
          allowClear
          classNames="border-0 p-0 text-xs"
        />
      ),
    },
    {
      label: "选择资源",
      name: "resource",
      width: 400,
      asChild: true,
      renderComponent: (
        <FormResourceSelect
          control={filterForm.control}
          resourceTypeField="resourceType"
          resourceField="resource"
          setValue={filterForm.setValue}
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
