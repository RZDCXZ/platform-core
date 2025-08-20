"use client";

import { FormDateRangePicker } from "@/components/forms/date-range-picker";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";
import { FormMessageStatusSelect } from "@/features/message/react";

import { useMessages } from "./use-message";

export function MessageSearchBar() {
  const { filterForm, reset, handleSearch } = useMessages();

  const columns = [
    {
      label: "消息标题",
      name: "title",
      width: 340,
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="title"
          name="title"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },

    {
      label: "标签",
      name: "tags",
      width: 340,
      renderComponent: (
        <FormInput
          control={filterForm.control}
          name="tags"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "创建时间",
      name: "createAt",
      width: 340,
      renderComponent: (
        <FormDateRangePicker
          name="createAt"
          control={filterForm.control}
        />
      ),
    },
    {
      label: "状态",
      name: "messageStatus",
      width: 340,
      renderComponent: (
        <FormMessageStatusSelect
          multiple
          control={filterForm.control}
          name="messageStatus"
          placeholder="请选择"
          allowClear
          classNames="border-0 p-0"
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
