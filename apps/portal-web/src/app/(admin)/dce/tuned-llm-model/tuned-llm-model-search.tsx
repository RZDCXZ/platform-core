"use client";

import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";

import { useTunedLlmModel } from "./use-tuned-llm-model";

export function TunedLlmModelSearchForm() {
  const { filterForm, reset, handleSearch } = useTunedLlmModel();

  const columns = [
    {
      label: "预训练大模型名",
      name: "name_like",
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
      label: "预训练大模型 KEY",
      name: "key",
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
      label: "大模型",
      name: "llm",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="llm"
          name="llm"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "预训练大模型 ID",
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
