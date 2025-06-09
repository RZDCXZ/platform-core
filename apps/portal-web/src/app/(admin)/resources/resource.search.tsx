"use client";

import React from "react";

import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class.ts";
import { FormSelect } from "@/components/forms/select";
import { searchFormSelectClassNames } from "@/components/forms/select/class.ts";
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
          classNames={searchFormInputClassName}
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
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "标签",
      name: "labelIds",
      renderComponent: (
        <FormSelect
          control={filterForm.control}
          className="overflow-hidden"
          id="labelIds"
          instanceId="labelIds"
          isMulti
          name="labelIds"
          options={resourceLabelOptions}
          placeholder="标签"
          allowClear
          classNames={searchFormSelectClassNames}
          menuPosition="fixed"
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

export default ResourceSearchBar;
