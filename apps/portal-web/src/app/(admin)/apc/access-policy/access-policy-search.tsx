"use client";

import { SearchForm } from "@/components/search-form";
import { FormResourceSelect } from "@/features/access-policy/react/resource-select";
import { FormScopesSelect } from "@/features/access-policy/react/scopes-select";

import { useAccessPolicy } from "./use-access-policy";

export function AccessPolicySearch() {
  const { filterForm, handleSearch, reset } = useAccessPolicy();

  const columns = [
    {
      label: "范围",
      name: "scopes",
      width: 400,
      asChild: true,
      renderComponent: (
        <FormScopesSelect
          control={filterForm.control}
          scopesField="scopes"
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

