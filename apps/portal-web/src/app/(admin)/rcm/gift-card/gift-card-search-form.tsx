"use client";

import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormDateRangePicker } from "@/components/forms/date-range-picker";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";
import { FormGeneralCampaignSelect } from "@/features/general-campaign/react/campaign-select";
import { FormGiftCardTagSelect } from "@/features/gift-card/react";

import { useGiftCard } from "./use-gift-card";

export function GiftCardSearchForm() {
  const {
    filterForm,
    reset,
    handleSearch,
    tags,
    mfrOptions,
    sellerOptions,
    planOptions,
  } = useGiftCard();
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
          placeholder="请输入，以GIC开头"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "促销名",
      name: "generalCampaignId",
      width: 400,
      renderComponent: (
        <FormGeneralCampaignSelect
          control={filterForm.control}
          name="generalCampaignId"
          placeholder="请选择"
          allowClear
          searchAble
          classNames="border-0 p-0 text-xs"
          planOptions={planOptions}
        />
      ),
    },
    {
      label: "生产批次",
      name: "week",
      width: 400,
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="week"
          name="week"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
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
        <FormGiftCardTagSelect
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
      label: "销售渠道",
      name: "deviceSellerId",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="deviceSellerId"
          options={sellerOptions}
          placeholder="请选择"
          allowClear
          multiple
          classNames="border-0 p-0 text-xs"
        />
      ),
    },
    {
      label: "制造商",
      name: "deviceMfrId",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="deviceMfrId"
          options={mfrOptions}
          placeholder="请选择"
          allowClear
          multiple
          classNames="border-0 p-0 text-xs"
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
