"use client";

import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { FormTimeRangePicker } from "@/components/forms/time-range-picker";
import { SearchForm } from "@/components/search-form";

import { usePodcast } from "./use-podcast";

export function PodcastSearchBar() {
  const {
    filterForm,
    reset,
    handleSearch,
    tunedLlmOptions,
    labelOptions,
    scopesOptions,
    deviceSeriesOptions,
    characterOptions,
  } = usePodcast();

  const columns = [
    {
      label: "播客标题",
      name: "title_like",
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
      label: "播客简介",
      name: "description_like",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="description_like"
          name="description_like"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "预训练大模型",
      name: "tunedLLMId",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="tunedLLMId"
          options={tunedLlmOptions}
          placeholder="请选择"
          allowClear
          searchAble
          classNames="border-0 p-0 text-xs"
        />
      ),
    },
    {
      label: "开放时间",
      name: "openTime",
      renderComponent: (
        <FormTimeRangePicker
          control={filterForm.control}
          name="openTime"
          classNames="border-0 p-0 text-xs"
        />
      ),
    },
    {
      label: "上下架状态",
      name: "status",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="status"
          options={[
            { label: "已上架", value: "put" },
            { label: "未上架", value: "remove" },
          ]}
          placeholder="请选择"
          allowClear
          classNames="border-0 p-0 text-xs"
        />
      ),
    },
    {
      label: "Label",
      name: "labelIds",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="labelIds"
          options={labelOptions}
          multiple
          searchAble
          placeholder="请选择Label"
          allowClear
          classNames="border-0 p-0 text-xs"
        />
      ),
    },
    {
      label: "已上架于 APP",
      name: "searchShelfToScopes",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="searchShelfToScopes"
          options={scopesOptions}
          placeholder="请选择"
          allowClear
          searchAble
          classNames="border-0 p-0 text-xs"
          multiple
        />
      ),
    },
    {
      label: "已上架于设备系列",
      name: "searchShelfToDeviceSeries",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="searchShelfToDeviceSeries"
          options={deviceSeriesOptions}
          placeholder="请选择"
          allowClear
          searchAble
          classNames="border-0 p-0 text-xs"
          multiple
        />
      ),
    },
    {
      label: "已上架于角色",
      name: "searchShelfToCharacters",
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="searchShelfToCharacters"
          options={characterOptions}
          placeholder="请选择"
          allowClear
          searchAble
          classNames="border-0 p-0 text-xs"
          multiple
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
