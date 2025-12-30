"use client";

import { FormDateRangePicker } from "@/components/forms/date-range-picker";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";

import { useProject } from "./use-project";

function ProjectSearchForm() {
  const { filterForm, reset, handleSearch } = useProject();
  const columns = [
    {
      label: "短ID",
      name: "shortId",
      width: 400,
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="shortId"
          name="shortId"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "项目名称",
      name: "name_like",
      width: 400,
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="name_like"
          name="name_like"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "项目 KEY",
      name: "key",
      width: 400,
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="key"
          name="key"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "项目 ID",
      name: "id",
      width: 400,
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
      label: "创建时间",
      name: "createAt",
      width: 400,
      renderComponent: (
        <FormDateRangePicker
          name="createAt"
          classNames={searchFormInputClassName}
          control={filterForm.control}
          showTime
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

export default ProjectSearchForm;
