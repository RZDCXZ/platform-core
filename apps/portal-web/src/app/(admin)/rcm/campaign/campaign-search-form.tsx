"use client";

import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";
import { FormGtmLabelsSelect } from "@/features/campaign/react/gtm-labels-select";

import { useCampaign } from "./use-campaign";

export function CampaignSearchForm() {
  const { filterForm, reset, handleSearch, planOptions, gtmLabelOptions } =
    useCampaign();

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
        <FormGtmLabelsSelect
          control={filterForm.control}
          name="gtmLabels"
          placeholder="请选择"
          classNames="border-0 p-0 text-xs"
          createAble={false}
          suggestedLabels={gtmLabelOptions.map((o) => o.value)}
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
