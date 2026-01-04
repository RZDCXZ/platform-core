"use client";

import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormDateRangePicker } from "@/components/forms/date-range-picker";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";
import { FormGeneralCampaignSelect } from "@/features/general-campaign/react/campaign-select";

import { useGicGenRecord } from "./use-gic-gen-record";

export function GicGenRecordSearchBar() {
  const {
    filterForm,
    reset,
    handleSearch,
    mfrOptions,
    sellerOptions,
    planOptions,
  } = useGicGenRecord();

  const searchColumns = [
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
      label: "销售渠道",
      name: "deviceSellerId",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="deviceSellerId"
          options={sellerOptions}
          placeholder="请选择"
          allowClear
          searchAble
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
          searchAble
          classNames="border-0 p-0 text-xs"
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
