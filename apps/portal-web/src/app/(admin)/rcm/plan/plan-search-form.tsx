"use client";

import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";
import {
  planChannelOptions,
  planPeriodOptions,
  planTypeOptions,
} from "@/features/plan/dto";

import { usePlan } from "./use-plan";

export function PlanSearchForm() {
  const { filterForm, reset, handleSearch } = usePlan();

  const columns = [
    {
      label: "套餐名",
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
      label: "支付渠道",
      name: "channels",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="channels"
          options={planChannelOptions}
          placeholder="请选择"
          allowClear
          classNames="border-0 p-0 text-xs"
        />
      ),
    },
    {
      label: "属性",
      name: "type",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="type"
          options={planTypeOptions}
          placeholder="请选择"
          allowClear
          classNames="border-0 p-0 text-xs"
        />
      ),
    },
    {
      label: "时长",
      name: "period",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="period"
          options={planPeriodOptions}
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

