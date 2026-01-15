"use client";

import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormDateRangePicker } from "@/components/forms/date-range-picker";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { SearchForm } from "@/components/search-form";
import { stateOptions } from "@/features/user-figurine-tokens";

import { useUft } from "./use-uft";

export function UftSearchBar() {
  const {
    filterForm,
    reset,
    handleSearch,
    characterOptions,
    figurineOptions,
  } = useUft();

  const columns = [
    {
      label: "名称",
      name: "nickname",
      width: 400,
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="nickname"
          name="nickname"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "状态",
      name: "state",
      width: 400,
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="state"
          options={stateOptions}
          placeholder="请选择"
          allowClear
          classNames="border-0 p-0 text-xs"
        />
      ),
    },
    {
      label: "小塑像",
      name: "figurineId",
      width: 400,
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="figurineId"
          options={figurineOptions}
          placeholder="请选择"
          allowClear
          searchAble
          classNames="border-0 p-0 text-xs"
        />
      ),
    },
    {
      label: "角色",
      name: "characterId",
      width: 400,
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="characterId"
          options={characterOptions}
          placeholder="请选择"
          allowClear
          searchAble
          classNames="border-0 p-0 text-xs"
        />
      ),
    },
    {
      label: "所属用户ID",
      name: "owner",
      width: 400,
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="owner"
          name="owner"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "转移目标用户ID",
      name: "transferringTo",
      width: 400,
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="transferringTo"
          name="transferringTo"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "可以交易",
      name: "isTradable",
      width: 400,
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="isTradable"
          options={[
            { label: "是", value: "true" },
            { label: "否", value: "false" },
          ]}
          placeholder="请选择"
          allowClear
          classNames="border-0 p-0 text-xs"
        />
      ),
    },
    {
      label: "正在交易",
      name: "transferringTo_exists",
      width: 400,
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="transferringTo_exists"
          options={[
            { label: "是", value: "true" },
            { label: "否", value: "false" },
          ]}
          placeholder="请选择"
          allowClear
          classNames="border-0 p-0 text-xs"
        />
      ),
    },
    {
      label: "交易保护期中",
      name: "isInProtectionPeriod",
      width: 400,
      renderComponent: (
        <FormCombobox
          control={filterForm.control}
          name="isInProtectionPeriod"
          options={[
            { label: "是", value: "true" },
            { label: "否", value: "false" },
          ]}
          placeholder="请选择"
          allowClear
          classNames="border-0 p-0 text-xs"
        />
      ),
    },
    {
      label: "开始转移时间",
      name: "startTransferAt",
      width: 400,
      renderComponent: (
        <FormDateRangePicker
          name="startTransferAt"
          classNames={searchFormInputClassName}
          control={filterForm.control}
          showTime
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
      columns={columns}
      isLoading={false}
      onReset={reset}
      onSearch={handleSearch}
      form={filterForm}
    />
  );
}
