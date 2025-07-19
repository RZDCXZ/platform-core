"use client";

import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";

import { useDigitalContentDraft } from "./use-digital-content-draft";

function DcaSearch() {
  const {
    filterForm,
    handleReset,
    handleSearch,
    typeOptions,
    statusSearchOptions,
    userOptions,
  } = useDigitalContentDraft();

  const searchColumns = [
    {
      label: "数字内容名称",
      name: "title_like",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="title_like"
          name="title_like"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "类型",
      name: "type",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="type"
          options={typeOptions}
          placeholder="请选择"
          allowClear
          multiple
          classNames="border-0 p-0"
        />
      ),
    },
    {
      label: "状态",
      name: "status",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="status"
          options={statusSearchOptions}
          placeholder="请选择，可多选"
          allowClear
          multiple
          classNames="border-0 p-0"
        />
      ),
    },
    {
      label: "评审人",
      name: "assignTo",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="assignTo"
          options={userOptions}
          placeholder="请选择评审人"
          allowClear
          classNames="border-0 p-0"
          searchAble
        />
      ),
    },
    {
      label: "作者",
      name: "author",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="author"
          name="author"
          placeholder="请输入"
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
      onReset={handleReset}
      onSearch={handleSearch}
      form={filterForm}
    />
  );
}

export default DcaSearch;
