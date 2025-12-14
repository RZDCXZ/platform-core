"use client";

import { SearchForm } from "@/components/search-form";
import { FormResourceSelect } from "@/features/access-policy/react/resource-select";
import { FormScopeSelect } from "@/features/access-policy/react/scopes-select";

import { useAccessPolicy } from "./use-access-policy";

export function AccessPolicySearch() {
  const { filterForm, handleSearch, reset } = useAccessPolicy();

  const columns = [
    {
      label: "范围",
      name: "scope",
      width: 400,
      asChild: true,
      renderComponent: (
        <FormScopeSelect
          control={filterForm.control}
          scopeLevelField="scopeLevel"
          scopeField="scope"
          setValue={filterForm.setValue}
        />
      ),
    },
    {
      label: "资源",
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
      columns={columns}
      isLoading={false}
      onReset={reset}
      onSearch={handleSearch}
      form={filterForm}
    />
  );
}
