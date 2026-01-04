"use client";

import { FormDateRangePicker } from "@/components/forms/date-range-picker";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";
import { FormCampaignSelect } from "@/features/campaign";

import { useDgcGenRecord } from "./use-dgc-gen-record";

export function DgcGenRecordSearchBar() {
  const { filterForm, reset, handleSearch, planOptions } = useDgcGenRecord();

  const searchColumns = [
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
      columns={searchColumns}
      isLoading={false}
      onReset={reset}
      onSearch={handleSearch}
      form={filterForm}
    />
  );
}
