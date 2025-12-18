"use client";

import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class.ts";
import { SearchForm } from "@/components/search-form";

import { useDeviceSellers } from "./use-device-sellers";

export default function DeviceSellerSearchBar() {
  const { filterForm, reset, handleSearch } = useDeviceSellers();

  const searchColumns = [
    {
      label: "销售渠道名称",
      name: "sellerName_like",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="sellerName_like"
          name="sellerName_like"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "销售渠道编号",
      name: "sellerNo",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="sellerNo"
          name="sellerNo"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "销售渠道 ID",
      name: "id",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="id"
          name="id"
          placeholder="请输入"
          allowClear
          classNames={searchFormInputClassName}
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
