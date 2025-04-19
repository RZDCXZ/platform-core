"use client";

import React from "react";

import { FormInput, FormSelect } from "@repo/ui/forms";

import { SearchForm } from "@/components/search-form";

import { useResource } from "./use-resource";

function ResourceSearchBar() {
  const { reset, handleSearch, resourceLabelOptions, filterControl } =
    useResource();

  const searchColumns = [
    {
      label: "资源 ID",
      name: "id",
      renderComponent: (
        <FormInput
          className="w-full !border-0 focus:!outline-0"
          control={filterControl}
          id="id"
          name="id"
          placeholder="资源 ID"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: "资源名",
      name: "name",
      renderComponent: (
        <FormInput
          className="w-full !border-0 focus:!outline-0"
          control={filterControl}
          id="name"
          name="name"
          placeholder="资源名"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: "标签",
      name: "labelIds",
      renderComponent: (
        <FormSelect
          className="w-full flex-grow border-0 text-base"
          control={filterControl}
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
          className="w-full !border-0 focus:!outline-0"
          control={filterControl}
          id="contentTypeStart"
          name="contentTypeStart"
          placeholder="请输入前缀或全部"
          showClear
          size="sm"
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
    />
  );
}

export default ResourceSearchBar;
