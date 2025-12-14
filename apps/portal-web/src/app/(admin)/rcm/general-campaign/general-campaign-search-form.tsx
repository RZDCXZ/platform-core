"use client";

import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";
import { FormGCGtmLabelsSelect } from "@/features/general-campaign/react";

import { useGeneralCampaign } from "./use-general-campaign";

export function GeneralCampaignSearchForm() {
  const { filterForm, reset, handleSearch, planOptions, labels } =
    useGeneralCampaign();

  const columns = [
    {
      label: "促销名",
      name: "name",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="name"
          name="name"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "套餐",
      name: "planId",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="planId"
          options={planOptions}
          placeholder="请选择"
          allowClear
          classNames="border-0 p-0 text-xs"
          searchAble
        />
      ),
    },
    {
      label: "GTM标记",
      name: "gtmLabels",
      renderComponent: (
        <FormGCGtmLabelsSelect
          control={filterForm.control}
          name="gtmLabels"
          placeholder="请选择"
          classNames="border-0 p-0 text-xs"
          createAble={false}
          suggestedLabels={labels}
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
