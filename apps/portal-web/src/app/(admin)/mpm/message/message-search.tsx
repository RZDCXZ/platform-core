"use client";

import { FormDateRangePicker } from "@/components/forms/date-range-picker";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";
import { FormMessageStatusSelect } from "@/features/push/message/react";

import { useMessages } from "./use-message";

export function MessageSearchBar() {
  const { filterForm, reset, handleSearch } = useMessages();

  const columns = [
    {
      label: "消息标题",
      name: "title_like",
      width: 400,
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
      label: "标签",
      name: "tags",
      width: 400,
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
    {
      label: "状态",
      name: "messageStatus",
      width: 400,
      renderComponent: (
        <FormMessageStatusSelect
          multiple
          control={filterForm.control}
          name="messageStatus"
          placeholder="请选择"
          allowClear
          classNames="border-0 p-0 text-xs"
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
