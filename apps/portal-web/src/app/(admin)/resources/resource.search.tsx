"use client";

import { FormSelect } from "@repo/ui/forms";
import React from "react";

import { FormInput } from "@/components/forms/input";
import { SearchForm } from "@/components/search-form";

import { useResource } from "./use-resource";

function ResourceSearchBar() {
  const { reset, handleSearch, resourceLabelOptions, filterForm } =
    useResource();

  const searchColumns = [
    {
      label: "资源 ID",
      name: "id",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="id"
          name="id"
          placeholder="资源 ID"
          allowClear
        />
      ),
    },
    {
      label: "资源名",
      name: "name",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="name"
          name="name"
          placeholder="资源名"
          allowClear
        />
      ),
    },
    {
      label: "标签",
      name: "labelIds",
      renderComponent: (
        <FormSelect
          className="w-full grow border-0 text-base"
          control={filterForm.control}
          id="labelIds"
          instanceId="labelIds"
          isMulti
          name="labelIds"
          options={resourceLabelOptions}
          placeholder="标签"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: "文件类型",
      name: "contentTypeStart",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="contentTypeStart"
          name="contentTypeStart"
          placeholder="请输入前缀或全部"
          allowClear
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

export default ResourceSearchBar;
