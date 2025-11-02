"use client";

import { FormDateRangePicker } from "@/components/forms/date-range-picker";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";
import { FormDeliveryRecordStatusSelect } from "@/features/delivery-record/react";

import { useDeliveryRecord } from "./use-delivery-record";

export function DeliveryRecordSearchBar() {
  const { filterForm, reset, handleSearch } = useDeliveryRecord();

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
          id="tags"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },

    {
      label: "状态",
      name: "status",
      width: 400,
      renderComponent: (
        <FormDeliveryRecordStatusSelect
          multiple
          control={filterForm.control}
          name="status"
          placeholder="请选择"
          allowClear
          classNames="border-0 p-0 text-xs"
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
          showTime
          classNames={searchFormInputClassName}
          control={filterForm.control}
        />
      ),
    },
    {
      label: "发送时间",
      name: "sendAt",
      width: 340,
      renderComponent: (
        <FormDateRangePicker
          name="sendAt"
          showTime
          classNames={searchFormInputClassName}
          control={filterForm.control}
        />
      ),
    },
    {
      label: "送达时间",
      name: "deliveredAt",
      width: 400,
      renderComponent: (
        <FormDateRangePicker
          name="deliveredAt"
          showTime
          classNames={searchFormInputClassName}
          control={filterForm.control}
        />
      ),
    },
    {
      label: "阅读时间",
      name: "readAt",
      width: 400,
      renderComponent: (
        <FormDateRangePicker
          name="readAt"
          showTime
          classNames={searchFormInputClassName}
          control={filterForm.control}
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
