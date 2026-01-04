"use client";

import { FormDateRangePicker } from "@/components/forms/date-range-picker";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";
import { FormCampaignSelect } from "@/features/campaign";
import { FormDeviceGiftCardTagSelect } from "@/features/device-gift-card/react";

import { useDeviceGiftCard } from "./use-device-gift-card";

export function DeviceGiftCardSearchForm() {
  const { filterForm, reset, handleSearch, tags, planOptions } =
    useDeviceGiftCard();
  const columns = [
    {
      label: "code",
      name: "code",
      width: 400,
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="code"
          name="code"
          placeholder="请输入，以DGC开头"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "促销名",
      name: "campaignId",
      width: 400,
      renderComponent: (
        <FormCampaignSelect
          control={filterForm.control}
          name="campaignId"
          placeholder="请选择"
          allowClear
          searchAble
          classNames="border-0 p-0 text-xs"
          planOptions={planOptions}
        />
      ),
    },
    {
      label: "兑换截止日期",
      name: "expireAt",
      width: 400,
      renderComponent: (
        <FormDateRangePicker
          name="expireAt"
          classNames={searchFormInputClassName}
          control={filterForm.control}
          showTime
        />
      ),
    },
    {
      label: "标签",
      name: "tags",
      width: 400,
      renderComponent: (
        <FormDeviceGiftCardTagSelect
          name="tags"
          classNames="border-0 p-0 text-xs"
          control={filterForm.control}
          allowClear
          searchAble
          createAble={false}
          tags={tags}
        />
      ),
    },
    {
      label: "使用设备 SN",
      name: "sn",
      width: 400,
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="sn"
          name="sn"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "使用时间",
      name: "useAt",
      width: 400,
      renderComponent: (
        <FormDateRangePicker
          name="useAt"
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
